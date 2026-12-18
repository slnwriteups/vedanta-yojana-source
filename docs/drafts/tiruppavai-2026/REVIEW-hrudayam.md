# Review: Tiruppāvai Hṛdayam against the 30-day Tiruppāvai series

Internal review report. Evidence stays here and in commit messages, never in
reader-facing text.

- Reviewed: 18 December 2026, on branch `claude/relaxed-allen-brczay`.
  Revised the same day: citations re-derived from the scans, coverage
  completed, corrections C1–C3 and I1 applied at the owner's direction.
- Source: `source-material/tiruppavai-hrudayam/` (from draft PR #268, head
  `361e8883`), brought into this branch unchanged.
- Series compared: `content/library/margazhi-thingalil-tiruppavai/chapters/`
  as on main `08143c31`. Days 1–3 are live; Days 4–30 are merged and
  scheduled for 06:30 IST, 19 December to 14 January.
- Paragraphs are cited as P0, P1, … (the English `body` split on blank lines).

## 1. Verdict

The book confirms the series. It contains no doctrinal contradiction of
our approved wording. It identified **two necessary corrections** (Day 2
P13 and Day 5 P13) and resolved **one dangling sentence** (Day 25 P14).
All three, plus one English punctuation fix (Day 5 P7), are now applied on
this branch and await merge approval. Most of what the book says either
repeats what we already have or is a separate reading that should stay
separate.

## 2. The book and how it was read

- *Tiruppāvai Hṛdayam*, in Kannada, by S. Sampath Iyengar
  (ಎಸ್. ಸಂಪತ್ತೈಯ್ಯಂಗಾರ್), M.A., retired principal of Sree Siddalingeswara
  Sanskrit College. Navabharat Press, Bangalore, 1 May 1967 (title page,
  spreads 001–003; signature at the end of the text, spread 177, left,
  p.298).
- The subtitle calls it the essence of seven famous commentaries, with the
  special meanings given by Śrīmad Āṇḍavan.
  - **Which Āṇḍavan.** The preface (spread 004, right, p.i) names
    "Āṇḍavan Vedānta Rāmānuja Mahādeśikar", whose 1965 Dhanurmāsa
    discourses are inserted "here and there". The praśasti (spread 006,
    right, p.v, dated 20 April 1967) comes from the Śrīraṅgam Āṇḍavan
    Sannidhi. So the book's Āṇḍavan is the Thirukkuḍandai Āṇḍavan of the
    Śrīraṅgam Āṇḍavan Āśramam, **not** Srimad Āṇḍavan of Poundarikapuram.
    The earlier version of this report implied the second; that was wrong.
  - Nothing from this book may therefore be credited to "Srimad Āṇḍavan" in
    our posts, which name only Srimad Āṇḍavan of Poundarikapuram. None of
    the applied corrections adds an attribution.
  - The seven commentaries are listed on spread 020, pp.xxxii–xxxiii.
- For each Pāsuram the book gives the verse, then ಅನ್ಯಾಪದೇಶ (the outer
  meaning), then ಸ್ವಾಪದೇಶ (the inner meaning).
- **Page mapping.** On PDF spread *s*, the left page is printed page
  2*s* − 56 and the right page is 2*s* − 55. This was confirmed from the
  printed page numbers on spreads 029, 030, 033, 037, 038, 040, 059, 060,
  090, 100, 110, 120, 126, 130, 140, 150, 154, 156, 158, 160, 163, 166,
  168, 170, 172, 174 and 176. Front matter uses Roman numerals.
  - The first version of this report had the right spreads but many wrong
    page numbers (spread 040, left, was given as p.20; it is p.24). Every
    citation below has been re-derived from spread and side.
  - Spread files are `scan-spreads-NNN-NNN.pdf`; for example, spread 037 is
    in `scan-spreads-033-048.pdf`.
- **Method.** Each spread was rendered at 85 dpi (key pages at higher
  resolution) and read as an image. Every finding below was checked on the
  scan, not the OCR. The OCR has not been corrected.

### Coverage record

| Range | Spreads | Status |
|---|---|---|
| Front matter | 001–027 | Read visually. |
| Pāsurams 1–30 | 028–177L | Every spread read visually. |
| Ṭippaṇi (end notes) and errata | 177R–186 | Read visually. |

All 186 spreads have been read. The second pass (front matter, the spreads
skipped in the first pass, the notes and the errata) changed none of the
corrections. It added the confirmations marked "second pass" in section 7.
The errata (spreads 183–186) have no entries for pp.18, 24, 25, 63, 64 or
252, the pages the corrections rest on.

## 3. Necessary corrections (applied)

### C1. Day 2, P13: "to dance" is not in the verse; "He" had no antecedent

- **Status:** live since 17 December. Needs a deploy and OTA after merge.
- **Was:** "There are six things to be done in this Pāsuram: to dance, to
  sing, to bathe, to give "aiyam", to give "piccai" and to rejoice. He counts
  six things to be given up: ghee, milk, kohl, flowers in the hair, what must
  not be done, and harmful words."
- **Now:** "There are six things to be done in this Pāsuram: to sing of His
  feet, to bathe, to give "aiyam", to give "piccai", to think of the way to
  be saved and to rejoice. There are six things to be given up: ghee, milk,
  kohl, flowers in the hair, what must not be done, and harmful words."
- **Evidence** (visually verified):
  - Spread 037, left, p.18 (bottom): the six are 1) paraman aḍi pāḍi,
    2) nīrāḍi, 3) aiyam kai kāṭṭi, 4) piccai kai kāṭṭi, 5) eṇṇi, 6) ugandu.
  - Spread 040, left, p.24: the list repeated, with the six parts of
    Prapatti from Ahirbudhnya Saṃhitā 37.18.
  - Spread 040, right, p.25 (top): *eṇṇi* is the thought "Your lotus feet
    alone are my refuge", the act of surrender.
- **Rest of P13:** unchanged. The five-parts mapping does not use "dance".
- **Translations:** all four had "dance" (ஆடுதல் / ನರ್ತಿಸುವುದು /
  नृत्य करना / నాట్యం చేయడం) and are now synchronized. None had the
  dangling "He".

### C2. Day 5, P13: which past sins are destroyed at Prapatti

- **Status:** opens 20 December, 06:30 IST. Must merge before then.
- **Was:** "The vast store of past sins and the sins already bearing fruit,
  up to the moment of Prapatti, are burnt away."
- **Now:** "At the moment of Prapatti the vast store of past sins is burnt
  away, and so is that part of the sins already bearing fruit which would
  have been experienced in births still to come. Only what is already
  working itself out in this present body remains, and it ends when this
  body falls."
- **Evidence** (visually verified):
  - Spread 059, right, p.63: the three kinds of karma. Prārabdha is of two
    kinds. *Abhyupagata* prārabdha is what is working in the present birth;
    it ends when this body falls. *Anabhyupagata* prārabdha is what was due
    to be experienced in later births; Prapatti destroys it.
  - Spread 060, left, p.64 (top): *pōya pizai* is the stored karma;
    *pugudaruvān ninṟanavum* covers the anabhyupagata prārabdha and the
    karma yet to come. Swami Deshikan's ślōka "prārabdhetara-pūrva-pāpam
    akhilam … anabhyupagata-prārabdha-khaṇḍam" is quoted in support. The
    lotus-leaf image (Chāndogya IV.14) on the same page supports the
    following sentence of P13, which is unchanged.
- **Nuance kept, nothing added.** An earlier proposal said "what the
  Prapanna accepts to experience". The scan does not say the Prapanna
  chooses, so that wording was dropped. The new text keeps only the book's
  two points: what belongs to later births is destroyed; what is working in
  this body remains until it falls. No name is added.

### C3. Day 25, P14: dangling last sentence

- **Status:** opens 9 January.
- **Was:** "… One is truly born only on the day one knows oneself to be the
  Lord's servant. Another inner reading follows the same thread."
- **Now:** "… One is truly born only on the day one knows oneself to be the
  Lord's servant. Another reading says it more simply: born of a mother's
  womb, one grows up in the Tirumantram."
- **Evidence** (visually verified): spread 154, left, p.252 (inner meaning).
  Both readings are on this page:
  - (a) born in the Aṣṭākṣarī and raised in the Dvaya, which matches ours;
  - (b) "athavā …" born in a mother's womb, raised in the Tirumantram.

## 4. English-only fix (applied; not from the book)

- **I1. Day 5, P7.** "…one who is strong and clever; The newborn was clever
  enough…" is now "…strong and clever. The newborn was clever enough…".
  Translations unaffected.

## 5. Optional additions (owner's choice; none applied)

The most useful, ranked:

1. **Structure of the thirty.** Would give readers a map of the series
   (Day 16, 21 or 26).
   - Pāsurams 1–5 surrender, 6–10 growth of devotion, 11–15 its nurture,
     16–20 the approach through those dear to the Lord (spread 108, left,
     p.160; also spread 017, left, p.xxvi).
   - Pāsurams 16–20 expound "Om", 21–25 "namaḥ", 26–30 "nārāyaṇāya"
     (spread 134, left, p.212, now visually verified; also spread 154,
     left–right, pp.252–253).
   - Day 15: the three names in Pāsuram 15 close the three groups of five
     (spreads 106 right – 107 left, pp.157–158).
2. **Day 19, P5:** the standing lamps are five: Śruti, Smṛti,
   Itihāsa-Purāṇa, Pāñcarātra and the words of the earlier Āchāryas (spread
   124, right, p.193).
3. **Day 2, P13:** the six parts of Prapatti from Ahirbudhnya Saṃhitā 37.18
   (spread 040, left, p.24) and *eṇṇi* as bharasamarpaṇa (spread 040,
   right, p.25).
4. **Day 17:** Krishna Himself gave the same three gifts as His father:
   clothing to Draupadī, water to Bhīṣma, food that satisfied Durvāsa
   (spread 114, left, p.172).
5. **Day 22:** Arjuna stood at Krishna's feet while Duryodhana sat at His
   head; the girls likewise come "to the foot of Your bed" (spread 140,
   left, p.224).

Lower value, recorded for completeness:

- **Day 1:** Mārgaśīrṣa as "head of the path" (spread 032, pp.8–9).
- **Day 8:** *śiṟu vīḍu* as kaivalya (spread 072, left, p.88; spread 074,
  left, p.92).
- **Day 10:** Kumbhakarṇa had urged Rāvaṇa to return Sītā (spread 081,
  right, p.107).
- **Day 13:** the five daily periods (spreads 097 right – 098 left,
  pp.139–140).
- **Day 14:** the eight flowers of ahiṃsā and the rest (spread 101, left,
  p.146).
- **Day 18:** the number eighteen (spread 121, right, p.187).
- **Day 23:** Kuchela forgot his request (spreads 147 right – 148 left,
  pp.239–240).
- **Day 24:** the spear as the Āchārya's teaching (spread 150, right,
  p.245).
- **Day 27:** Sītā's necklace to Hanumān as the "honour" (spread 163,
  pp.270–271).
- **Day 28:** the "little names" listed (spread 167, left, p.278).
- **Day 29:** three hours of the morning (spread 169, pp.282–283).

## 6. Distinct readings: keep ours, do not merge

The book gives a different but legitimate reading in each case below. Ours
come from our other supplied sources. Neither side is an error. If any of
the book's readings is ever added, it must be set out as a separate
reading.

- **Day 3, P12:** the four teats. Ours: Veda, Smṛti, Sāttvika Purāṇas and
  Pāsurams. Book: Upaniṣads, Brahma Sūtras, Gītā and Bhagavad-viṣaya
  (spread 045, right, p.35).
- **Day 9, P14:** blind, mute and deaf. The book's third term is
  "napuṃsaka to others' wives" (spread 079, left, p.102).
- **Day 14, P5:** who the ascetics are. The book records three views,
  naming Embār, Raṅgarāmānuja and Nambiyār (spread 099, right, p.143).
- **Day 15, P14:** our likeness of the girl is Tirumaṅgai Āzhwār. The book's
  is a learned disciple (spread 107, left, p.158).
- **Day 21, P6–P7:**
  - The generous cows: ours are Āḷavandār's disciples. The book's are the
    twelve Āzhwārs, with Nammāzhwār as their owner (spreads 136 right –
    137 left, pp.217–218). The book names Uttamūr Vīrarāghavācārya in this
    section. Do not import the name.
  - *ūṭram*: the book reads it as an unfailing spring (spread 135, right,
    p.215).
- **Day 23, P11:** the waking lion as the Lord waking from yoga-nidrā to
  create (spreads 146 right – 147 left, pp.237–238). Ours reads the soul's
  waking.
- **Day 26, P9:** the drum and the canopy as "namaḥ" and clear knowledge
  (spread 158, right, p.261). Ours: praise and detachment.
- **Day 27, P4:** "kūḍārai". The book gives five readings (spread 159,
  right, p.263, to spread 161, pp.264–267). Ours gives four kinds of people
  who do not come.

## 7. Confirmations (selected)

- **Day 3:** Vāmana clears the spout (spread 042, right, p.29).
- **Day 5:** the Yamunā (spreads 055 right – 056 left, pp.55–56); *tōnṟum*
  as appearing rather than being born (spread 056, right, p.57).
- **Day 12:** "nityāt naimittikaṃ prabalam", Lakshmaṇa, Brahma Sūtra III.4.1
  (spread 091, left, p.126).
- **Day 15:** the grades of admitting fault (spread 105, right, p.155;
  spread 107, right, p.159).
- **Day 16:** the guard's dialogue about Śūrpaṇakhā and Pūtanā (spread 111,
  left, p.166).
- **Day 17 (second pass):** Uṣā and Chitralekhā carried off Aniruddha
  (spread 113, left, p.170). The facing page (spread 113, right, p.171)
  notes that neither the Bhārata nor the Bhāgavata says Nandagopa gave
  clothes.
- **Day 18:** Nappinnai is Kumbha's daughter (spread 119, left, p.182);
  Rāmānuja loved this Pāsuram (spread 118, right, p.181).
- **Day 19:** the five qualities of the bed (spread 124, right, p.193).
- **Day 20:** the 33 gods (spread 127, left, p.198).
- **Day 22:** Muṇḍaka II.1.4 (spread 141, right, p.227).
- **Day 23 (second pass):** the lion as Narasiṃha (spread 144, pp.232–233).
- **Day 25:** Śrī Jayantī and the four-armed birth (spreads 152 right –
  153 left, pp.249–250).
- **Day 26:** Sītā's "one month" against Rāma's "not a moment" (spread 156,
  right, p.257).
- **Day 27 (second pass):** in the Kauṣītaki account, apsaras meet the freed
  soul with garlands, clothes and jewels (spread 164, right, p.273, to
  spread 165, left, p.274).
- **Day 29:** the real drums offered and refused (spreads 170 right –
  171 left, pp.285–286).
- **Day 30:** the first Pāsuram is the Tirumantram and the last the Dvaya
  (spread 174, left, p.292). The book glosses *vaṅgam* as ships only (same
  page); our "both waves and ships" comes from our other sources. No
  change.

## 8. Āzhwār associations and Parāśara Bhaṭṭar (resolved from the supplied sources)

The supplied ebooks (listed in `CHATGPT-REVIEW-PROMPT.md`) were read on
18 December.

1. **Two schemes, both from supplied sources.**
   - Srimad Āṇḍavan (C. G. Balaji ebook): Pāsuram 6 wakes Poygai Āzhwār
     (PDF p.28) and Pāsuram 7 wakes Bhūtattāzhwār (PDF p.32). These match
     Day 6 P6 and Day 7 P13, which present it as "another tradition".
   - Anbil Ramaswamy ebook: 6 Periyāzhwār, 7 Kulaśekhara, 8
     Toṇḍaraḍippoḍi, 9 Tirumazhisai, 10 Pēy, 11 Bhūtattāzhwār, 12 Poygai,
     13 Toṇḍaraḍippoḍi, 14 Tiruppāṇ, 15 Tirumaṅgai. These match Days 6–15.
   - So the Poygai repeat (Days 6 and 12) and the Bhūtattāzhwār repeat
     (Days 7 and 11) come from the two schemes. The posts already mark
     Āṇḍavan's as a separate tradition.
2. **Toṇḍaraḍippoḍi on Day 8 and Day 13.** The Anbil Ramaswamy ebook itself
   assigns him to both Pāsuram 8 (PDF p.36: "a gOpi who is like
   ThoNDaraDippoDi Azhwar … like a mukta jivan") and Pāsuram 13 (PDF p.56,
   on "kaLLam tavirndu"). Our posts follow the source faithfully, and that
   source names no Āzhwār for Nammāzhwār or Madhurakavi in this series. No
   change.
3. **The Hṛdayam gives no scheme.** Its preface says some read Pāsurams
   6–15 as waking the ten Āzhwārs, but opinions differ, so it leaves the
   scheme out (spread 005, left, p.ii).
4. **Day 30, P8: Parāśara Bhaṭṭar.** The V. Sadagopan ebook (printed p.149,
   PDF p.153, "Parasara Bhattar's Upadesam") attributes to Parāśara Bhaṭṭar
   both the stuffed-calf saying ("kanRizhantha talai nAkku, thOl kanRai
   madukka …") and the advice to recite all thirty, or at least
   "Śiṭram śiṟugālē", or at least remember them. Day 30 P8 matches. Bhaṭṭar
   is the classical Āchārya who wrote the Sanskrit taniyan (also in the
   Hṛdayam, spread 024, left, p.xl, and spread 025, left, p.xlii), not a
   modern commentator, so the 16 December naming rule does not apply. No
   change.

No unresolved issue remains from these points.

## 9. Translations

Following `docs/TRANSLATION-GUIDE.md` and the glossaries:

| Fix | ta | kn | hi | te |
|---|---|---|---|---|
| C1, Day 2 P13 | done | done | done | done |
| C2, Day 5 P13 | done | done | done | done |
| C3, Day 25 P14 | done | done | done | done |
| I1, Day 5 P7 | not applicable | not applicable | not applicable | not applicable |

- No What's New entry is affected. These are corrections.
- The Day 2 and Day 5 social kits do not quote these sentences.
- The English drafts `day5.en.txt`, `translations/day5.en.body.txt` and
  `day25.en.txt` were brought into line.
