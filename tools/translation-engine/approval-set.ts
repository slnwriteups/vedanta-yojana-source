import fs from "node:fs";
import path from "node:path";
import type { LanguageCode } from "../../content-lib/schemas/language.ts";
import { splitParagraphs } from "../../scripts/translation/mechanical.ts";
import { hash, readJson, workDir } from "../../scripts/translation/work.ts";
import type { PendingTerm } from "./pending-terms.ts";
import { chapterHash, type Ledger } from "./review.ts";

/**
 * Batch owner approval for a series (approve-set). One confirmation at the
 * owner's terminal records theological approval for every chapter-language
 * pair in the set, and approves every pending term of the book, but only for
 * the exact text whose linguistic review is approved. The owner's typed
 * phrase carries a digest of what was shown; the files are read again before
 * anything is written, and any change in between records nothing.
 *
 * The set file (translation-work/<book>/approval-sets/<name>.json) lists the
 * chapters, the languages, and the theological statements to display, as
 * paragraph references. The English is always printed from the live chapter,
 * never copied into the set file.
 *
 * Chat approval (exception the owner authorised on 10 December 2026): when
 * the owner approves a set in a chat with an agent session, the session may
 * record it with --chat-approval, naming the digest the owner saw and quoting
 * the owner's words. The same exact-text and digest checks apply, and every
 * record says it was given in chat and which session recorded it.
 */

export interface StatementRef { chapter: string; paragraph: number }
export interface StatementGroup { id: string; title: string; refs: StatementRef[]; concerns?: string }
export interface ApprovalSet { book: string; title: string; chapters: string[]; langs: LanguageCode[]; statements: StatementGroup[] }

export interface ApprovalPlan {
  set: ApprovalSet;
  pairs: Array<{ chapter: string; lang: LanguageCode; textHash: string; reviewer: string }>;
  terms: PendingTerm[];
  statements: Array<{ group: StatementGroup; english: Array<StatementRef & { text: string }> }>;
  problems: string[];
  digest: string;
}

export const setPath = (book: string, name: string) => path.join(workDir(book), "approval-sets", `${name}.json`);

export function loadApprovalSet(book: string, name: string): ApprovalSet {
  const f = setPath(book, name);
  if (!fs.existsSync(f)) throw new Error(`No approval set ${path.relative(process.cwd(), f)}`);
  const set = readJson<ApprovalSet>(f);
  if (set.book !== book) throw new Error(`${name} belongs to ${set.book}, not ${book}`);
  return set;
}

/** Works out what one confirmation would record. Any problem means nothing may be recorded. */
export function planApprovalSet(set: ApprovalSet, records: Record<string, any>, ledger: Ledger, pending: PendingTerm[]): ApprovalPlan {
  const problems: string[] = [];
  const pairs: ApprovalPlan["pairs"] = [];
  for (const chapter of set.chapters) {
    const record = records[chapter];
    if (!record) {
      problems.push(`${chapter}: chapter not found`);
      continue;
    }
    for (const lang of set.langs) {
      const textHash = chapterHash(record, lang);
      const ling = ledger[`${chapter}.${lang}`]?.linguistic;
      if (!record.translations?.[lang]?.body) problems.push(`${chapter} [${lang}]: no translation`);
      else if (ling?.status !== "approved") problems.push(`${chapter} [${lang}]: no approved linguistic review`);
      else if (ling.textHash !== textHash) problems.push(`${chapter} [${lang}]: text changed since its linguistic review (${ling.textHash} reviewed, ${textHash} now)`);
      else pairs.push({ chapter, lang, textHash, reviewer: ling.by });
    }
  }
  const statements = set.statements.map((group) => ({
    group,
    english: group.refs.map((r) => {
      const text = records[r.chapter] ? splitParagraphs(records[r.chapter].body)[r.paragraph - 1] : undefined;
      if (text === undefined) problems.push(`${group.id}: ${r.chapter} ¶${r.paragraph} does not exist`);
      return { ...r, text: text ?? "(missing)" };
    }),
  }));
  for (const r of set.statements.flatMap((g) => g.refs)) if (!set.chapters.includes(r.chapter)) problems.push(`statement ref ${r.chapter} is not in the set`);
  const terms = pending.filter((t) => t.status === "pending");
  const digest = hash(JSON.stringify({ set, pairs: pairs.map((p) => [p.chapter, p.lang, p.textHash]), terms: terms.map((t) => [t.en, t.forms]) }));
  return { set, pairs, terms, statements, problems, digest };
}

/** The exact phrase the owner types; it names the counts and the digest of what was shown. */
export const confirmationPhrase = (name: string, plan: ApprovalPlan) => `approve ${name} ${plan.pairs.length} pairs ${plan.terms.length} terms ${plan.digest}`;

/**
 * Records the approval. `fresh` is the plan rebuilt from disk after the owner
 * confirmed; if it differs from the plan shown, nothing changes. Only the
 * theological entry of each pair and the status of the shown terms change;
 * linguistic reviews are left as they are. Returns the approved terms.
 */
export interface ChatApproval { recordedBy: string; statement: string }

export function applyApprovalSet(shown: ApprovalPlan, fresh: ApprovalPlan, ledger: Ledger, pending: PendingTerm[], owner: string, at: string, name: string, chat?: ChatApproval): PendingTerm[] {
  if (chat && (!chat.recordedBy.trim() || !/\bapprove/i.test(chat.statement))) throw new Error("Not recorded: a chat approval needs the recording session and the owner's own words of approval.");
  if (shown.problems.length || fresh.problems.length) throw new Error(`Not recorded: ${[...shown.problems, ...fresh.problems].join("; ")}`);
  if (fresh.digest !== shown.digest) throw new Error("Not recorded: the text, the reviews or the pending terms changed after they were shown. Run the command again.");
  const want = new Set(shown.terms.map((t) => t.en));
  const approved = pending.filter((t) => t.status === "pending" && want.has(t.en));
  if (approved.length !== shown.terms.length) throw new Error("Not recorded: the pending terms changed after they were shown.");
  for (const p of shown.pairs) {
    const entry = (ledger[`${p.chapter}.${p.lang}`] ??= {});
    entry.theological = chat
      ? { status: "approved", by: owner, kind: "owner", at, textHash: p.textHash, channel: "chat", recordedBy: chat.recordedBy, ownerStatement: chat.statement, note: `batch approval: ${name} @ ${shown.digest}; given by ${owner} in chat, recorded by ${chat.recordedBy}, not at the owner's terminal` }
      : { status: "approved", by: owner, kind: "owner", at, textHash: p.textHash, note: `batch approval: ${name} @ ${shown.digest}` };
  }
  for (const t of approved) {
    t.status = "approved";
    if (chat) t.approval = `approved by ${owner} in chat ${at.slice(0, 10)} (${name} @ ${shown.digest}), recorded by ${chat.recordedBy}`;
  }
  return approved;
}

/** What the owner reads before confirming. */
export function describePlan(name: string, plan: ApprovalPlan): string {
  const L: string[] = [];
  L.push(`# Owner approval: ${plan.set.title} (${name})`, "");
  L.push(`You are approving, theologically, the FULL reviewed text of ${plan.pairs.length} chapter-language pairs, and approving ${plan.terms.length} pending terms into the glossaries.`);
  L.push("The statements below are the theological points within that text. Linguistic reviews are kept as they are.", "");
  L.push(`## Pairs (${plan.pairs.length})`, "");
  for (const c of plan.set.chapters) {
    const ps = plan.pairs.filter((p) => p.chapter === c);
    L.push(`- ${c}: ${ps.map((p) => `${p.lang} @${p.textHash}`).join(", ") || "none"}`);
  }
  L.push("", `## Theological statements (${plan.statements.length} groups; every pair listed above carries them in its language)`, "");
  for (const s of plan.statements) {
    L.push(`### ${s.group.id}. ${s.group.title}`);
    for (const e of s.english) L.push(`  ${e.chapter} ¶${e.paragraph}: "${e.text}"`);
    if (s.group.concerns) L.push(`  Translation notes: ${s.group.concerns}`);
    L.push("");
  }
  L.push(`## Pending terms (${plan.terms.length})`, "");
  for (const t of plan.terms) L.push(`- ${t.en} = ${Object.entries(t.forms).map(([l, f]) => `${l} ${f}`).join(" | ")}`);
  L.push("");
  if (plan.problems.length) L.push("## NOT APPROVABLE", "", ...plan.problems.map((p) => `- ${p}`), "");
  return L.join("\n");
}
