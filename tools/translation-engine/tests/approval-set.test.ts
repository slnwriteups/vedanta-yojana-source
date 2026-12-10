import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { applyApprovalSet, confirmationPhrase, planApprovalSet, type ApprovalSet } from "../approval-set.ts";
import type { PendingTerm } from "../pending-terms.ts";
import { chapterHash, type Ledger } from "../review.ts";

/**
 * Batch owner approval (approve-set): one confirmation, only for the exact
 * reviewed text, linguistic reviews untouched, and nothing recorded if
 * anything changed after it was shown. Synthetic data; the CLI cases never
 * record (the agent guard refuses, --show only reads).
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const rec = (en: string) => ({
  title: "T",
  body: `First.\n\n${en}`,
  translations: { hi: { title: "ट", body: "पहला।\n\nदूसरा।" }, ta: { title: "த", body: "முதல்.\n\nஇரண்டு." } },
});
const SET: ApprovalSet = { book: "b", title: "Demo", chapters: ["c1", "c2"], langs: ["hi", "ta"], statements: [{ id: "A", title: "Point", refs: [{ chapter: "c1", paragraph: 2 }] }] };
const reviewed = (records: Record<string, any>): Ledger =>
  Object.fromEntries(SET.chapters.flatMap((c) => SET.langs.map((l) => [`${c}.${l}`, { linguistic: { status: "approved", by: "reviewer-x", kind: "ai", at: "2026-12-09", textHash: chapterHash(records[c], l) } }])));
const terms = (): PendingTerm[] => [
  { en: "Ammavaru", forms: { hi: "अम्मवारु", ta: "அம்மவாரு" }, batch: 1, proposedAt: "2026-12-09", status: "pending" },
  { en: "Old", forms: { hi: "पुराना" }, batch: 1, proposedAt: "2026-12-01", status: "rejected" },
];
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

test("a fully reviewed set is approvable: every pair, the English of each statement, only pending terms", () => {
  const records = { c1: rec("Second."), c2: rec("Other.") };
  const plan = planApprovalSet(SET, records, reviewed(records), terms());
  assert.deepEqual(plan.problems, []);
  assert.equal(plan.pairs.length, 4);
  assert.equal(plan.statements[0].english[0].text, "Second.");
  assert.deepEqual(plan.terms.map((t) => t.en), ["Ammavaru"]);
  assert.equal(confirmationPhrase("demo", plan), `approve demo 4 pairs 1 terms ${plan.digest}`);
});

test("a missing review, changed text or bad reference blocks the whole set and records nothing", () => {
  const records = { c1: rec("Second."), c2: rec("Other.") };
  const ledger = reviewed(records);
  delete ledger["c2.ta"].linguistic;
  const changed = { ...records, c1: rec("Second, edited after review.") };
  const set = { ...SET, statements: [{ id: "A", title: "Point", refs: [{ chapter: "c1", paragraph: 9 }] }] };
  const plan = planApprovalSet(set, changed, ledger, terms());
  assert.equal(plan.problems.length, 4, plan.problems.join("\n"));
  assert.ok(plan.problems.some((p) => /c1 \[hi\]: text changed since its linguistic review/.test(p)));
  assert.ok(plan.problems.some((p) => /c2 \[ta\]: no approved linguistic review/.test(p)));
  assert.ok(plan.problems.some((p) => /¶9 does not exist/.test(p)));
  const before = clone(ledger);
  assert.throws(() => applyApprovalSet(plan, plan, ledger, terms(), "Owner", "now", "demo"), /Not recorded/);
  assert.deepEqual(ledger, before);
});

test("approval records theology for the reviewed hash, approves the shown terms and leaves linguistic reviews as they were", () => {
  const records = { c1: rec("Second."), c2: rec("Other.") };
  const ledger = reviewed(records);
  const linguistic = clone(Object.fromEntries(Object.entries(ledger).map(([k, v]) => [k, v.linguistic])));
  const pending = terms();
  const plan = planApprovalSet(SET, records, ledger, pending);
  const approved = applyApprovalSet(plan, planApprovalSet(SET, records, ledger, pending), ledger, pending, "Owner Name", "2026-12-10T00:00:00Z", "demo");
  for (const [k, v] of Object.entries(ledger)) {
    assert.deepEqual(v.linguistic, linguistic[k], `${k} linguistic review unchanged`);
    const [c, l] = k.split(".");
    assert.deepEqual(v.theological, { status: "approved", by: "Owner Name", kind: "owner", at: "2026-12-10T00:00:00Z", textHash: chapterHash((records as any)[c], l as any), note: `batch approval: demo @ ${plan.digest}` });
  }
  assert.deepEqual(approved.map((t) => t.en), ["Ammavaru"]);
  assert.deepEqual(pending.map((t) => t.status), ["approved", "rejected"]);
});

test("a change between showing and confirming (text or terms) records nothing", () => {
  const records = { c1: rec("Second."), c2: rec("Other.") };
  const ledger = reviewed(records);
  const shown = planApprovalSet(SET, records, ledger, terms());
  const before = clone(ledger);

  const edited = { ...records, c2: rec("Other, edited.") };
  assert.throws(() => applyApprovalSet(shown, planApprovalSet(SET, edited, ledger, terms()), ledger, terms(), "Owner", "now", "demo"), /Not recorded/);

  const more = [...terms(), { en: "New", forms: { hi: "नया" }, batch: 2, proposedAt: "2026-12-10", status: "pending" as const }];
  assert.throws(() => applyApprovalSet(shown, planApprovalSet(SET, records, ledger, more), ledger, more, "Owner", "now", "demo"), /changed after they were shown/);
  assert.deepEqual(ledger, before);
});

test("approve-set refuses to record in an agent session, and --show only reads", () => {
  const cli = path.join(ROOT, "tools/translation-engine/cli.ts");
  const ledgerFile = path.join(ROOT, "translation-work/temples-and-festivals/certification.json");
  const pendingFile = path.join(ROOT, "translation-work/temples-and-festivals/pending-terms.json");
  const before = [fs.readFileSync(ledgerFile, "utf8"), fs.readFileSync(pendingFile, "utf8")];
  const env = { ...process.env, CLAUDECODE: "1" };
  const base = [cli, "approve-set", "--book=temples-and-festivals", "--set=padmavathi-brahmotsavam"];
  const refused = spawnSync(process.execPath, base, { cwd: ROOT, encoding: "utf8", env });
  assert.equal(refused.status, 3, refused.stderr);
  assert.match(refused.stderr, /refused/);
  const shown = spawnSync(process.execPath, [...base, "--show"], { cwd: ROOT, encoding: "utf8", env });
  assert.equal(shown.status, 0, shown.stderr);
  assert.match(shown.stdout, /Shown only \(--show\)/);
  assert.deepEqual([fs.readFileSync(ledgerFile, "utf8"), fs.readFileSync(pendingFile, "utf8")], before);
});
