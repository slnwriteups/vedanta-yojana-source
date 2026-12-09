# Source note: Śrī Padmavathi Ammavaru Kārtika Brahmotsavam (Tiruchanur, 2026)

Companion editorial note for the 12-section series in `content/library/temples-and-festivals/` (part 4, group "Tiruchanur"). Not reader-facing.

## Source

- **Canonical English:** the owner's draft "Śrī Padmavathi Ammavaru Kārtika Brahmotsavam: Nine Days at Tiruchanur, from the Elephant Flag to Pañcamī Tīrtham", supplied in the Claude Code session of 9 December 2026 (embedded between `BEGIN/END ENGLISH SOURCE` markers).
- **Editorial model:** the Tirumala Navarātri Brahmotsavam part of the same blog (`the-festival-of-brahma` … `the-ninth-day-chakrasnanam`).

## Editorial references (18 links): NOT SUPPLIED

The assignment asks for the 18 links under the draft's editorial-references heading to be kept here. The embedded draft has no such heading and no links. Nothing has been invented in their place.

**Needed from the owner:** the 18 reference links (or the draft section that holds them), to be pasted below.

<!-- Paste the 18 editorial reference links here. -->

## What was done to the English

Wording, facts and attributions are unchanged. Only these schema and typography changes were made:

1. Curly quotes and apostrophes became straight ones (`"`, `'`), the house convention (TRANSLATION-GUIDE §4).
2. Each of the 12 headed sections became one chapter, in the draft's order. Its heading is the chapter title, and its date label is the first body paragraph.
3. The subtitle "Nine Days at Tiruchanur, from the Elephant Flag to Pañcamī Tīrtham" became the first paragraph of the opening chapter. The schema has no field for a part subtitle.
4. The verse excerpt `maṅgalaṃ maṅgalānām`, its gloss and the attribution "— Swami Vedanta Desika, Śrī Stuti, verse 1" are three separate paragraphs, in their original order. The excerpt is a single romanised line with no Devanagari and no verse bars. The engine therefore classifies it as prose, as with the romanised verse opening `the-festival-of-brahma`. Each locale's script form was produced with the engine's own converter (`iastToDeva` and `devaToScript`) and returned in the reply: मङ्गलं मङ्गलानाम् / மங்கலம் மங்கலானாம் / ಮಂಗಲಂ ಮಂಗಲಾನಾಮ್ / మంగలం మంగలానామ్. The words were not changed.
5. The tagline "Vedanta Yojana — Yatra Jñānam Pravāhati" is left out of the chapter bodies. The project uses that brand lockup only in the welcome screens (`components/WelcomeGate.tsx`, `mobile/components/WelcomeScreen.tsx`), and no chapter carries it.
6. Slugs: `where-sri-padmavathi-appeared`, then `padmavathi-*` for the rest. The prefix avoids collisions with the Tirumala chapters in the same book (for example "The Rituals at the Heart of the Festival").

## Time perspective (kept in every locale)

| Layer | Where | Tense kept |
|---|---|---|
| The temple's sthala purāṇam | Opening ¶5; Day 9 ¶2 ("According to Tiruchanur's temple tradition") | narrative past, attributed |
| TTD's reports of 6–9 December 2026 | Rituals ¶3 (third-day example; "TTD recorded it on the second day"); Days 1–4 | past: what occurred |
| TTD's programme for 10–15 December, as of 9 December 2026 | Days 5–9, Puṣpayāgam | scheduled or future ("is scheduled", "is due to") and descriptive present |
| Earlier festival reports used for ritual context | Rituals ¶2 ("TTD describes … Gaja Patākam"); Day 5 ¶2 ("TTD describes the elephant"); Day 9 ¶3 ("TTD's account of the previous year") | attributed to TTD |

## Concerns for the owner (English unchanged pending a decision)

Recorded by the engine in `source-concerns.json`:

1. **Day 5 title "Garland" vs body "necklace".** The title calls the Lakṣmī Kāsula Hāram a garland; the body calls it a necklace. The translations follow the English: "garland" (माला / மாலை / ಮಾಲೆ / మాల) in the title, "necklace" (हार / ஆரம் / ಹಾರ / హారం) in the body.
2. **Day 9 ¶3: who received the sari.** "The offering of a sari and a Snāpana Tirumañjanam for Ammavaru and Chakrattāzhwār" leaves open whether the sari went to both or to Ammavaru only. The translations keep the same ambiguity.

No factual or theological correction is proposed.

## Distinctions checked in every locale

- **Vāhanam and alankāram** stay distinct terms. For example, Day 3: the pearl canopy is the vāhanam and Kāliya Mardana the alankāram.
- **Day 5 and Day 9 offerings** stay distinct. The Lakṣmī Kāsula Hāram (Day 5, worn on Gaja Vāhanam) is never conflated with the Śrīvāri Paḍi Sāre (Day 9, Pañcamī Tīrtham).
- **The Śrī Stuti excerpt, its gloss and its attribution** are three separate paragraphs in every locale.

## Terms

45 proposed terms, each with its hi/ta/kn/te forms, are in `pending-terms.json`, for the owner's `approve-terms`. Nothing was written to the glossaries.

- **Ammavaru:** hi अम्मवारु, ta அம்மவாரு, kn ಅಮ್ಮವಾರು, te అమ్మవారు (part title genitive అమ్మవారి).
- **Tiruchanur:** तिरुचानूर / திருச்சானூர் / ತಿರುಚಾನೂರು / తిరుచానూరు. Hindi, Tamil and Telugu match the live Tiruvenkatam page; Kannada follows the Kannada place-name pattern.
- **Glossary warnings left for the reviewer:**
  - "the offering (to the Lord)" (ta அமுது செய்தல், kn ನಿವೇದನೆ, te నివేదన). Tamil uses சமர்ப்பணம் because அமுது செய்தல் is a food offering, and here a sari and flowers are offered.
  - "Lord" in Day 2 ¶3, where "the Lord of Paramapadam" is rendered as a title.
