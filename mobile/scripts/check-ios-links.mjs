#!/usr/bin/env node
/**
 * Checks that an iOS app's binaries can link at launch, the way iOS's
 * loader (dyld) does: every symbol one bundled framework imports from
 * another bundled framework must be exported by that framework.
 *
 * iOS 1.3.1 and 1.3.2 both passed CI and App Review and then died at
 * launch with "Symbol not found", before any JavaScript ran: prebuilt
 * Expo frameworks had been compiled against newer ExpoModulesCore /
 * React Native versions than the app shipped. Only the finished app shows
 * this, so the iOS release workflow runs this on the built .ipa before it
 * goes to App Store Connect.
 *
 * Usage: node scripts/check-ios-links.mjs <app.ipa | Foo.app | dir of .framework binaries>
 * Needs llvm-nm (any version). Exits 1 and lists every missing symbol.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

function findNm() {
  for (const nm of ["llvm-nm", ...Array.from({ length: 14 }, (_, i) => `llvm-nm-${24 - i}`)]) {
    try {
      execFileSync(nm, ["--version"], { stdio: "ignore" });
      return nm;
    } catch {}
  }
  throw new Error("llvm-nm is not installed");
}

/** Mach-O binaries to check: the app executable and each Frameworks/*.framework. */
export function appBinaries(target) {
  let dir = target;
  let cleanup = null;
  if (target.endsWith(".ipa")) {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "ipa-"));
    cleanup = dir;
    execFileSync("unzip", ["-q", target, "-d", dir]);
    const payload = path.join(dir, "Payload");
    dir = path.join(payload, fs.readdirSync(payload).find((n) => n.endsWith(".app")));
  }
  const binaries = new Map();
  const frameworks = fs.existsSync(path.join(dir, "Frameworks")) ? path.join(dir, "Frameworks") : dir;
  for (const f of fs.readdirSync(frameworks)) {
    if (!f.endsWith(".framework")) continue;
    const name = f.slice(0, -".framework".length);
    const bin = path.join(frameworks, f, name);
    if (fs.existsSync(bin)) binaries.set(name, bin);
  }
  if (dir.endsWith(".app")) {
    const exe = path.join(dir, path.basename(dir, ".app"));
    if (fs.existsSync(exe)) binaries.set(path.basename(dir, ".app"), exe);
  }
  return { binaries, cleanup };
}

/** Symbols each binary imports from another binary in the set, missing from that binary's exports. */
export function missingLinks(binaries, nm = findNm()) {
  const run = (args) => execFileSync(nm, args, { encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });
  const exports = new Map();
  for (const [name, bin] of binaries) {
    exports.set(name, new Set(run(["--defined-only", "--extern-only", "--just-symbol-name", bin]).split("\n")));
  }
  const missing = [];
  for (const [name, bin] of binaries) {
    // e.g. "                 (undefined) external _OBJC_CLASS_$_RCTFoo (from React)"
    for (const line of run(["-m", "--undefined-only", bin]).split("\n")) {
      const m = line.match(/\(undefined\) (weak )?external (\S+) \(from ([^)]+)\)/);
      if (!m || m[1]) continue; // weak imports may be absent
      const [, , symbol, from] = m;
      const provider = exports.get(from);
      if (provider && !provider.has(symbol)) missing.push(`${name} needs ${symbol} from ${from}`);
    }
  }
  return missing;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const target = process.argv[2];
  if (!target) {
    console.error("usage: check-ios-links.mjs <app.ipa | Foo.app | frameworks dir>");
    process.exit(2);
  }
  const { binaries, cleanup } = appBinaries(target);
  try {
    if (binaries.size < 2) throw new Error(`found only ${binaries.size} binaries in ${target}`);
    const missing = missingLinks(binaries);
    if (missing.length) {
      console.error(`${missing.length} symbol(s) will not link at launch -- the app would crash:`);
      for (const m of missing) console.error(`  ${m}`);
      process.exit(1);
    }
    console.log(`OK: ${binaries.size} binaries, every cross-framework import resolves.`);
  } finally {
    if (cleanup) fs.rmSync(cleanup, { recursive: true, force: true });
  }
}
