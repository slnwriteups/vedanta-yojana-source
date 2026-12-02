import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Expo modules ship prebuilt iOS frameworks, each compiled against some
 * version of ExpoModulesCore. If the app bundles an older ExpoModulesCore
 * than a module was built against, a symbol the module needs is missing and
 * iOS's loader kills the app at launch, before any JavaScript runs -- so no
 * over-the-air update can fix it.
 *
 * That shipped in iOS 1.3.1 (build 30): expo-video 58.0.14's prebuilt
 * ExpoVideo needed `AnyModule._classTypes`, first in expo-modules-core
 * 58.0.27, while the lockfile held 58.0.26 ("Symbol not found ...
 * Referenced from ExpoVideo.framework, Expected in ExpoModulesCore").
 *
 * This checks every prebuilt module's ExpoModulesCore references against
 * the prebuilt ExpoModulesCore the app installs.
 */
const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NODE_MODULES = path.join(MOBILE, "node_modules");

/** Every package's release xcframework tarballs, including packages nested in another's node_modules. */
function releaseTarballs(): string[] {
  const out: string[] = [];
  const visit = (nodeModules: string) => {
    if (!fs.existsSync(nodeModules)) return;
    for (const e of fs.readdirSync(nodeModules, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith(".")) continue;
      const dir = path.join(nodeModules, e.name);
      const pkgs = e.name.startsWith("@") ? fs.readdirSync(dir).map((s) => path.join(dir, s)) : [dir];
      for (const pkg of pkgs) {
        const xcf = path.join(pkg, "prebuilds", "output", "release", "xcframeworks");
        if (fs.existsSync(xcf)) for (const f of fs.readdirSync(xcf)) if (f.endsWith(".tar.gz")) out.push(path.join(xcf, f));
        visit(path.join(pkg, "node_modules"));
      }
    }
  };
  visit(NODE_MODULES);
  return out;
}

/** The device (ios-arm64) binary inside an xcframework tarball. */
function deviceBinary(tarball: string, scratch: string): string | null {
  const dest = fs.mkdtempSync(path.join(scratch, "x-"));
  execFileSync("tar", ["-xzf", tarball, "-C", dest]);
  const name = path.basename(tarball, ".tar.gz");
  const binary = path.join(dest, `${name}.xcframework`, "ios-arm64", `${name}.framework`, name);
  return fs.existsSync(binary) ? binary : null;
}

/** ExpoModulesCore symbols a binary imports (`undefined`) or exports (`defined`). */
function coreSymbols(binary: string, kind: "undefined" | "defined"): Set<string> {
  const args = kind === "undefined" ? ["--undefined-only", "--just-symbol-name"] : ["--defined-only", "--extern-only", "--just-symbol-name"];
  const out = execFileSync(NM!, [...args, binary], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  return new Set(out.split("\n").filter((s) => s.startsWith("_$s15ExpoModulesCore")));
}

function findNm(): string | null {
  for (const nm of ["llvm-nm", ...Array.from({ length: 12 }, (_, i) => `llvm-nm-${22 - i}`)]) {
    try {
      execFileSync(nm, ["--version"], { stdio: "ignore" });
      return nm;
    } catch {}
  }
  return null;
}
const NM = findNm();

test("every prebuilt Expo iOS module finds the ExpoModulesCore symbols it needs", (t) => {
  const tarballs = releaseTarballs();
  const core = tarballs.filter((f) => path.basename(f) === "ExpoModulesCore.tar.gz");
  if (core.length === 0) {
    t.skip("no prebuilt ExpoModulesCore installed (run npm ci in mobile/)");
    return;
  }
  if (!NM) {
    t.skip("llvm-nm is not installed");
    return;
  }
  assert.equal(core.length, 1, `more than one ExpoModulesCore installed: ${core.join(", ")}`);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "ios-prebuilt-"));
  try {
    const coreBinary = deviceBinary(core[0], scratch);
    assert.ok(coreBinary, "ExpoModulesCore tarball has no ios-arm64 framework");
    const defined = coreSymbols(coreBinary!, "defined");
    assert.ok(defined.size > 1000, `read only ${defined.size} ExpoModulesCore exports -- the check itself is broken`);
    const missing: string[] = [];
    for (const tarball of tarballs) {
      if (tarball === core[0]) continue;
      const binary = deviceBinary(tarball, scratch);
      if (!binary) continue;
      for (const sym of coreSymbols(binary, "undefined")) {
        if (!defined.has(sym)) missing.push(`${path.relative(NODE_MODULES, tarball)}: ${sym}`);
      }
    }
    assert.deepEqual(missing, [], "prebuilt modules need ExpoModulesCore symbols the installed core lacks -- update expo-modules-core");
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
});
