# Gita Jayanti Post Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a beginner Gita Jayanti post as chapter 1 of a new blog book.
**Architecture:** Content-only: one `book.json` plus one chapter JSON under `content/library/srimad-bhagavad-gita/`, in the shape of `margazhi-thingalil-tiruppavai`.
**Tech Stack:** JSON content, validated by `npm run test:content`.
**Spec:** docs/superpowers/specs/2026-12-20-gita-jayanti-post-design.md

## Global Constraints
- Sources: only the 26 sadagopan.org Gita ebooks; no "Source:" lines in the post.
- `publishAt`: `2026-12-20T06:30:00+05:30`; author `Vishnu Sreenivas`; `kind: "blog"`.
- House spellings: Sri, Krishna, Narayana, Āzhwār; readable IAST elsewhere.

## Review Focus
- A verse or quotation not found in the source text → remove it or trace it to a page.
- The 18-chapter summaries drift from Yāmunāchārya's verse for each chapter → check each one against `gs.txt`.
- The Charama Shlokam explained beyond what the sources support → keep it to the Bhāshyam's reading.
- Loader/search rejects a new book (missing field) → `npm run test:content` passes.

---

### Task 1: Research notes
- [ ] Extract from the sources: Ramanuja's avatārikā, Gītārtha Sangraham verses 1–4 and 5–22 (one per chapter), 10.35, 18.66 in the Bhāshyam and Saroja Ramanujam v3. Save the notes to the scratchpad.

### Task 2: Draft the post
**Files:** Create `content/library/srimad-bhagavad-gita/book.json`, `content/library/srimad-bhagavad-gita/chapters/gita-jayanti.json`
- [ ] Write the body (about 2,000 words) with sections: why today, Gītāchāryan, the Gita in one verse, three groups of six, the 18 chapters, the Charama Shlokam.
- [ ] Run `npm run test:content`; expected: pass.
- [ ] Check every quotation against the source text (grep).
- [ ] Commit with the sources in the message; push to `claude/serene-bohr-oj7ou9`.

### Task 3: Owner review
- [ ] Send the draft plus the proposed What's New wording; add the entry only after approval.
- [ ] After the English is approved: ta/kn/hi/te per docs/TRANSLATION-GUIDE.md.
