# Tiruppāvai Divyārtha Dīpikā enrichment: working drafts

Internal working folder, not reader-facing. Nothing here is committed or published without the owner's approval.

- `base/dayNN.md`: the English body of each chapter as it stands on main (41b3a89), split into numbered paragraphs (P0 = first). This matches the paragraph numbering in the ChatGPT report.
- `dayNN.md`: for each day, the incorporation plan, the enriched English draft and the ledger entries.
  - In the draft, `[[ … ]]` marks added or changed wording. `▶` marks a paragraph that is new or changed. `[Pn]` labels keep the baseline numbering; a new paragraph is labelled `[Pn+]`.
  - Strip the markers to get the reader text: `python3 strip.py dayNN.md`.
- `LEDGER.md`: the daily incorporation ledger, one row per report item. Each row gives the item, the source page (PDF/printed), the Tamil anchor, the decision, the placement, and what it adds for the reader.

Source: Sri P. B. Aṇṇaṅgarāchāriar Swami, *Tiruppāvai Divyārtha Dīpikai* (Madras, 1915), scan as uploaded (171 PDF pages). Every Tamil anchor in the ledger was read on the rendered scan, not taken from OCR.

Attribution: per the owner's directions of 16 and 18 December 2026, additions from the Dīpikai are written as unattributed paraphrase. The source is named only in this folder.

## Owner direction, 19 December 2026: live versions are the base

The live Day 4 (merged from PR #269) is the base, and replaces this folder's
Day 4 draft; `check.py 4` no longer applies. Before working on any day, check
`origin/main`: if that day's enrichment is already merged there, it is the
base, and only further Dīpikai additions go on top of it.
