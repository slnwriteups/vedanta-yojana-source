import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

/** A usage mistake is reported in one line with exit code 2, not as a crash with a stack trace. */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const cli = (...args: string[]) => spawnSync(process.execPath, [path.join(ROOT, "tools/translation-engine/cli.ts"), ...args], { cwd: ROOT, encoding: "utf8", env: { ...process.env, VY_DEBUG: "" } });

test("check without a target is a usage error, not a crash", () => {
  const r = cli("check");
  assert.equal(r.status, 2, r.stderr);
  assert.equal(r.stderr.trim(), "check: Give --book=<slug>, --file=<record.json>, --changed or --all");
  assert.doesNotMatch(r.stderr, /\n\s+at /);
});

test("other commands report missing arguments the same way", () => {
  for (const [cmd, msg] of [["status", /^status: Give --book=<slug>$/], ["approve-set", /^approve-set: Give --book=<slug> and --set=<name>/]] as const) {
    const r = cli(cmd);
    assert.equal(r.status, 2, r.stderr);
    assert.match(r.stderr.trim(), msg);
  }
});
