import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

/**
 * Pending terms under the one-language-at-a-time rule (hi → ta → kn → te):
 * a term first proposed in the Hindi batch must still collect the Tamil,
 * Kannada and Telugu forms proposed by later batches. Runs proposeTerms in a
 * child process against a fixture root (VY_TRANSLATION_ROOT), never against
 * the real translation-work/.
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const FIX = fs.mkdtempSync(path.join(os.tmpdir(), "vy-pending-"));
const BOOK = "demo-book";
const LEDGER = path.join(FIX, "translation-work", BOOK, "pending-terms.json");
for (const l of ["ta", "kn", "hi", "te"]) {
  fs.mkdirSync(path.join(FIX, "docs/translation-glossaries"), { recursive: true });
  fs.writeFileSync(path.join(FIX, "docs/translation-glossaries", `${l}.md`), `# ${l} glossary\nSri Rāma = ${{ ta: "ஸ்ரீ ராமன்", kn: "ಶ್ರೀ ರಾಮ", hi: "श्री राम", te: "శ్రీ రాముడు" }[l]}\n`);
}

/** Calls proposeTerms(BOOK, terms, batch) in the fixture and returns the ledger. */
function propose(batch: number, terms: unknown): any[] {
  const code = `import { proposeTerms } from ${JSON.stringify(path.join(ROOT, "tools/translation-engine/pending-terms.ts"))};
proposeTerms(${JSON.stringify(BOOK)}, ${JSON.stringify(terms)}, ${batch});`;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: ROOT, encoding: "utf8", env: { ...process.env, VY_TRANSLATION_ROOT: FIX } });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(fs.readFileSync(LEDGER, "utf8")).terms;
}

test("later language batches add their forms to a term already pending", () => {
  propose(1, [{ en: "Ammavaru", hi: "अम्मवारु" }]);
  propose(14, [{ en: "Ammavaru", ta: "அம்மவாரு" }]);
  propose(27, [{ en: "ammavaru", kn: "ಅಮ್ಮವಾರು" }]); // matched case- and diacritic-insensitively
  const terms = propose(40, [{ en: "Ammavaru", te: "అమ్మవారు" }]);
  assert.equal(terms.length, 1, "one entry, not a duplicate per language");
  assert.deepEqual(terms[0].forms, { hi: "अम्मवारु", ta: "அம்மவாரு", kn: "ಅಮ್ಮವಾರು", te: "అమ్మవారు" });
  assert.equal(terms[0].en, "Ammavaru");
  assert.equal(terms[0].batch, 1, "first proposal's batch kept");
  assert.equal(terms[0].status, "pending");
});

test("an existing form is never replaced, and a badly scripted form is ignored", () => {
  const terms = propose(41, [{ en: "Ammavaru", hi: "अम्मा", ta: "அம்மா", kn: "ಅಮ್ಮవారు" }]); // kn with a Telugu leak
  assert.deepEqual(terms[0].forms, { hi: "अम्मवारु", ta: "அம்மவாரு", kn: "ಅಮ್ಮವಾರು", te: "అమ్మవారు" });
});

test("approved or rejected terms are not reopened or extended", () => {
  const ledger = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
  ledger.terms.push({ en: "Tiruchanur", forms: { hi: "तिरुचानूर" }, batch: 2, proposedAt: "2026-12-09", status: "approved" });
  ledger.terms.push({ en: "Māḍa streets", forms: { hi: "माड वीथियाँ" }, batch: 2, proposedAt: "2026-12-09", status: "rejected" });
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 2));
  const terms = propose(15, [{ en: "Tiruchanur", ta: "திருச்சானூர்" }, { en: "Māḍa streets", ta: "மாட வீதிகள்" }]);
  const by = Object.fromEntries(terms.map((t) => [t.en, t]));
  assert.deepEqual(by["Tiruchanur"].forms, { hi: "तिरुचानूर" });
  assert.equal(by["Tiruchanur"].status, "approved");
  assert.deepEqual(by["Māḍa streets"].forms, { hi: "माड वीथियाँ" });
  assert.equal(by["Māḍa streets"].status, "rejected");
});

test("a term already in a glossary is still skipped", () => {
  const terms = propose(16, [{ en: "Sri Rāma", ta: "ஸ்ரீ ராமன்" }]);
  assert.ok(!terms.some((t) => t.en === "Sri Rāma"));
});
