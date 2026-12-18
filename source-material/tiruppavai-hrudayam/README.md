# Tiruppavai Hrudayam - owner-supplied reference

Added 18 December 2026 for assessing the current **Mārgazhi Thingalil Tiruppāvai** series. Reference material only; no series text, schedule, translation, announcement or application code is changed by this import.

## Contents and provenance

- Source: owner-uploaded `TiruppavaiHrudayam.pdf`, 165,936,502 bytes, 186 PDF pages (scanned spreads, usually two printed pages each).
- Original SHA-256 and scan part checksums are in `manifest.json`. The original stays in the owner's saved files; these PDFs are derived reading copies, not byte-identical splits.
- `scan-spreads-NNN-NNN.pdf`: all 186 spreads, in original order, rendered at 220 dpi grayscale and thresholded at 185 into monochrome PNGs. This reduces repository size. Each filename gives inclusive original PDF page indices. Part-local page = original spread minus first spread + 1. The original's unusable OCR layer is omitted.
- `ocr-spreads-NNN-NNN.md`: fresh Tesseract 5 OCR, Kannada + English, page segmentation mode 3. Each spread was rendered at 220 dpi and split into left/right halves before recognition. This is raw, uncorrected OCR. It is a search aid, not an approved transcription, translation or source of exact quotations.

## Reading and review cautions

The old scan contains ink noise, broken characters, skew and gutter interference. OCR often misrecognizes names, Sanskrit/Tamil passages in Kannada script, digits, diacritics and word boundaries; it can insert Latin garbage. A few blank leaves are real. All 186 spreads have an OCR entry, but presence of an entry does not establish accurate recognition. No full scholarly proofreading or per-page visual certification is claimed.

Read the scan for every substantive finding. If the monochrome copy loses an essential detail, request the corresponding original PDF spread. Cite the printed page when legible, plus original PDF spread and left/right side so a reader can locate the evidence. Do not infer a printed page number from the spread index.

The title leaf is on PDF spread 2, right side. It describes a synthesis of seven commentaries with special meanings attributed to Srimad Andavan. Verify exact author spelling and individual scholar attributions in the scan before using them; do not assume every interpretation is Andavan's.

This is third-party scholarly material supplied by the owner. Existing rights remain with their respective holders. Importing a reference does not mark it as original Vedanta Yojana prose or authorize copying it wholesale into the series.

## Claude task

Use `CLAUDE-REVIEW-PROMPT.md` in this directory. Compare with the latest current series, including any active review branch and already approved corrections. This branch is only the source package; it may not contain the latest unpublished editorial changes.
