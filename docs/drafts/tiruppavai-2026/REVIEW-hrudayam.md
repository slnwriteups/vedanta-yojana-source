# Review: Tiruppāvai Hṛdayam against the 30-day Tiruppāvai series

Internal review report. Evidence stays here and in commit messages, never in
reader-facing text. Nothing in the series has been edited on the strength of
this report; every change below awaits the owner's decision.

- Reviewed: 18 December 2026, on branch `claude/relaxed-allen-brczay`.
- Source: `source-material/tiruppavai-hrudayam/` (from draft PR #268, head
  `361e8883`), brought into this branch unchanged.
- Series compared: `content/library/margazhi-thingalil-tiruppavai/chapters/`
  as on main `08143c31` (identical on this branch). Days 1–3 are live; Days
  4–30 are merged and scheduled for 06:30 IST, 19 December to 14 January.
- Paragraphs are cited as P0, P1, … (the English `body` split on blank lines).

## 1. Verdict

The book confirms the series. It contains no doctrinal contradiction of
our approved wording. It identifies **two necessary corrections** (Day 2
P13 and Day 5 P13) and resolves **one dangling sentence** (Day 25 P14).
It also gives a fair number of optional gap-fillers. Most of what the book
says either repeats what we already have or is a separate reading that
should stay separate.

## 2. The book and how it was read

- *Tiruppāvai Hṛdayam*, in Kannada, by S. Sampath(?) Iyengar, M.A., retired
  principal of Sree Siddalingeswara Sanskrit College. Navabharat Press,
  Bangalore, 1 May 1967. The author's name is only partly legible.
- The preface (spread 004, right) describes the book as a synthesis of seven
  commentaries, with Srimad Āṇḍavan's 1965 Dhanurmāsa discourses inserted
  "here and there".
  - The book as a whole is **not** Āṇḍavan's. A point found in it may be
    credited to him only where the page itself marks it as his.
  - None of the proposals below adds an attribution.
- For each Pāsuram the book gives the verse, then ಅನ್ಯಾಪದೇಶ (the outer
  meaning), then ಸ್ವಾಪದೇಶ (the inner meaning).
- Page mapping, checked on spreads 029, 033 and 062: on PDF spread *s*, the
  left page is printed page 2*s* − 56 and the right page is 2*s* − 55.
  Spread files are `scan-spreads-NNN-NNN.pdf`; for example, spread 037 is in
  `scan-spreads-033-048.pdf`.
- **Method.** Each spread was rendered at 85 dpi and read as an image.
  - Every finding cited below was checked on the scan, not the OCR. The OCR
    has not been corrected.
  - The one exception is the Day 20 optional note (spread 134, left), which
    was located through the OCR. It is marked "OCR only".

### Coverage record

| Range | Spreads | Status |
|---|---|---|
| Front matter | 001–027 | Only the contents and preface (001–005) were read. Not otherwise reviewed. |
| Pāsurams 1–13 (Days 1–13) | 028–098 | Every spread read visually. |
| Pāsurams 14–30 (Days 14–30) | 098R–177L | The core spreads for each Pāsuram were read visually: 099–101, 103–112, 114–121, 123–129, 135–137, 139–141, 146–147, 149–158, 160–161, 163, 166–171, 174–177. |
| Skipped within Pāsurams 14–30 | 102, 113, 122, 130–134, 138, 142–145, 148, 159, 162, 164–165, 172–173 | Not read visually. These are mostly the later inner-meaning sections and Sanskrit quotations. Spread 134 was checked by OCR only. |
| Ṭippaṇi (end notes) | 177R–186 | Spreads 177–178 were skimmed. 179–186 were not reviewed. |

So this is a full review of Days 1–13 and a substantial but not exhaustive
review of Days 14–30. The skipped spreads could hold further optional
material. They are unlikely to change the corrections below, because each
of those rests on pages that were read in full.

## 3. Necessary corrections

### C1. Day 2, P13: "to dance" is not in the verse; "He" has no antecedent

- **Status:** live since 17 December. This would be a post-publication fix.
- **Current:** "There are six things to be done in this Pāsuram: to dance, to
  sing, to bathe, to give "aiyam", to give "piccai" and to rejoice. He counts
  six things to be given up: ghee, milk, kohl, flowers in the hair, what must
  not be done, and harmful words."
- **Problems:**
  1. The Pāsuram contains no dancing. Our own P11 and the verse list singing
     His feet, bathing, aiyam, piccai, thinking of the way to be saved
     (*uyyumāṟu eṇṇi*) and rejoicing.
  2. "He" refers to no one. It was left behind when a commentator's name was
     removed on 16 December.
- **Proposed:** "There are six things to be done in this Pāsuram: to sing of
  His feet, to bathe, to give "aiyam", to give "piccai", to think of the way
  to be saved and to rejoice. There are six things to be given up: ghee,
  milk, kohl, flowers in the hair, what must not be done, and harmful words."
- **Evidence** (visually verified):
  - `scan-spreads-033-048.pdf`, spread 037, left, printed p.18 (bottom): the
    six are listed as 1) paraman aḍi pāḍi, 2) nīrāḍi, 3) aiyam kai kāṭṭi,
    4) piccai kai kāṭṭi, 5) eṇṇi, 6) ugandu.
  - Repeated at spread 040, left, p.20.
- **Category:** 2, a genuine error in our draft.
- **Effect on the rest of P13:** the five-parts mapping that follows needs no
  change. It does not use "dance". The book's p.20 mapping of aiyam, piccai
  and ugandu agrees with ours.

### C2. Day 5, P13: which past sins are destroyed at Prapatti

- **Status:** opens 20 December, 06:30 IST, so it is not yet live.
- **Current:** "The vast store of past sins and the sins already bearing
  fruit, up to the moment of Prapatti, are burnt away."
- **Problem:** the sentence says without qualification that sins already
  bearing fruit (prārabdha) are destroyed.
  - The book divides prārabdha into two parts. The *abhyupagata* part is
    what the Prapanna accepts to experience, and it remains until the body
    falls. The *anabhyupagata* part is destroyed.
  - It reads *pōya pizai* as the stored karma (sañcita), and *pugudaruvān
    ninṟanavum* as the anabhyupagata prārabdha together with the karma yet
    to come (āgāmi). In support it quotes Swami Deshikan's ślōka
    "prārabdhetara-pūrva-pāpam akhilam … anabhyupagata-prārabdha-khaṇḍam".
  - As written, our sentence would tell readers that a Prapanna's present
    karmic experience ends at Prapatti.
- **Proposed:** "At the moment of Prapatti the vast store of past sins is
  burnt away, together with whatever part of the sins already bearing fruit
  would have led to further births. Only what the Prapanna accepts to
  experience in this body remains, and it ends when the body falls."
- **Evidence** (visually verified):
  - `scan-spreads-049-064.pdf`, spread 059, right, printed p.62: the three
    karmas and the two kinds of prārabdha.
  - Spread 060, left, p.63 (top): the word-by-word mapping and Deshikan's
    ślōka.
- **Category:** 1, resolves an unsupported claim. It is also partly 2, a
  doctrinal imprecision.
- **Note:** the proposed text does not name Swami Deshikan. If the owner
  prefers, "as Swami Deshikan explains" may be added. Deshikan is already
  named elsewhere in the series.

### C3. Day 25, P14: dangling last sentence

- **Status:** opens 9 January.
- **Current:** "The Āchāryas see the soul's own story in the first two lines:
  born in the Tirumantram and raised in the Dvayam. One is truly born only
  on the day one knows oneself to be the Lord's servant. Another inner
  reading follows the same thread."
- **Problem:** the last sentence announces a second reading but gives none.
  It is very likely another leftover from removing an attribution.
- **Proposed:** replace the last sentence with "Another reading says it more
  simply: born of a mother's womb, one grows up in the Tirumantram."
  Deleting the sentence is the alternative.
- **Evidence** (visually verified): `scan-spreads-145-160.pdf`, spread 154,
  left, printed p.252 (inner meaning). Both readings are on this page:
  - (a) born in the Aṣṭākṣarī and raised in the Dvaya, which matches ours;
  - (b) "athavā": born in a mother's womb, raised in the Tirumantram.
- **Category:** 1, resolves an ambiguity.

## 4. English-only fix (incidental, not from the book)

- **I1. Day 5, P7 (opens 20 December).** The sentence reads "…one who is
  strong and clever; The newborn was clever enough…". The capital after the
  semicolon is a leftover. Proposed: "…strong and clever. The newborn was
  clever enough…". This does not affect the translations.

## 5. Optional additions (owner's choice; none required)

The most useful of these, ranked:

1. **Structure of the thirty.** Adding this to Day 16, Day 21 or Day 26
   would give readers a map of the whole series.
   - Pāsurams 1–5 are surrender, 6–10 the growth of devotion and 11–15 its
     nurture; 16–20 approach the Lord through those dear to Him (p.160,
     spread 108, left).
   - Pāsurams 16–20 expound "Om" of the mūla-mantra, 21–25 "namaḥ", and
     26–30 "nārāyaṇāya" (p.211, spread 134, left, OCR only; p.252, spread
     154, left; p.253, spread 154, right).
   - Day 15: the three names in Pāsuram 15 (vallānai konṟānai; māṭrārai
     māṭrazikka vallānai; māyanai) close the three groups of five
     (pp.157–158, spreads 106R–107L).
2. **Day 19, P5:** the standing lamps are five: Śruti, Smṛti,
   Itihāsa-Purāṇa, Pāñcarātra and the words of the earlier Āchāryas (p.191,
   spread 124, right). This fills out our "light of the Āchārya's teaching".
3. **Day 2, P13:** the book explains *eṇṇi* (thinking "Your feet alone are
   my refuge") as the act of surrender itself, and gives six parts of
   Prapatti from Ahirbudhnya Saṃhitā 37.18 (p.20, spread 040, left). This is
   useful if C1 is applied.
4. **Day 17:** Krishna Himself gave the same three gifts as His father:
   clothing to Draupadī, water to Bhīṣma and food that satisfied Durvāsa
   (p.173, spread 114, left).
5. **Day 22:** Arjuna stood at Krishna's feet at the bedside while Duryodhana
   sat at His head; the girls likewise come "to the foot of Your bed"
   (p.223, spread 140, left).

Lower value, recorded for completeness:

- **Day 1:** Mārgaśīrṣa read as "head of the path" (p.8).
- **Day 8:** *śiṟu vīḍu* read as kaivalya (p.88, p.92).
- **Day 10:** Kumbhakarṇa had urged Rāvaṇa to return Sītā (p.107).
- **Day 13:** the five daily periods (p.138–140).
- **Day 14:** the eight flowers of ahiṃsā and the rest (p.146).
- **Day 18:** the number eighteen (p.186).
- **Day 23:** Kuchela forgot his request (p.238–239).
- **Day 24:** the spear as the Āchārya's teaching (p.245).
- **Day 27:** Sītā's necklace to Hanumān as the "honour" (p.270–271).
- **Day 28:** the "little names" listed (p.282).
- **Day 29:** three hours of the morning (p.287–288).

## 6. Distinct readings: keep ours, do not merge

The book gives a different but legitimate reading in each case below. Ours
come from our earlier commentary sources. Neither side is an error. If any
of the book's readings is ever added, it must be set out as a separate
reading, without being merged into ours.

- **Day 3, P12:** the four teats. Ours: Veda, Smṛti, Sāttvika Purāṇas and
  Pāsurams. Book: Upaniṣads, Brahma Sūtras, Gītā and Bhagavad-viṣaya (p.35,
  spread 045, right).
- **Day 9, P14:** blind, mute and deaf. The book's third term is
  "napuṃsaka to others' wives" (p.101, spread 079, left).
- **Day 14, P5:** who the ascetics are. The book records three views,
  naming Embār, Raṅgarāmānuja and Nambiyār (p.141, spread 099, right). Ours
  stays general.
- **Day 15, P14:** our likeness of the girl is Tirumaṅgai Āzhwār. The book's
  is a learned disciple (p.158, spread 107, left).
- **Day 21, P6–P7:**
  - The generous cows: ours are Āḷavandār's disciples. The book's are the
    twelve Āzhwārs, with Nammāzhwār as the one who owns them (pp.215–216,
    spreads 136R–137L).
  - *ūṭram*: the book reads it as an unfailing spring (p.213). The book
    names Uttamur Vīrarāghavācārya on p.217. Do not import the name.
- **Day 23, P11:** the waking lion. The book reads it as the Lord waking from
  yoga-nidrā to create (pp.237–238). Ours reads the soul's waking.
- **Day 26, P9:** the drum and the canopy. The book gives "namaḥ" and clear
  knowledge (p.260, spread 158, right). Ours: praise and detachment.
- **Day 27, P4:** "kūḍārai". The book gives five readings (pp.262–266). Ours
  gives four kinds of people who do not come.

## 7. Confirmations (selected)

The book supports our text at these points, among many others:

- **Day 3:** Vāmana clears the spout (p.27).
- **Day 5:** the Yamunā, and *tōnṟum* as appearing rather than being born
  (pp.57–58).
- **Day 12:** "nityāt naimittikaṃ prabalam", Lakshmaṇa, and Brahma Sūtra
  III.4.1 (p.125).
- **Day 15:** the grades of admitting fault (pp.153, 159).
- **Day 16:** the guard's dialogue about Śūrpaṇakhā and Pūtanā (p.168).
- **Day 18:** Nappinnai is Kumbha's daughter, and Rāmānuja loved this
  Pāsuram (pp.181–182).
- **Day 19:** the five qualities of the bed (p.191).
- **Day 20:** the 33 gods (p.198).
- **Day 22:** Muṇḍaka II.1.4 (p.226).
- **Day 25:** Śrī Jayantī and the four-armed birth (pp.249–250).
- **Day 26:** Sītā's "one month" against Rāma's "not a moment" (p.258).
- **Day 29:** the real drums offered and refused (pp.292–293).
- **Day 30:** the first Pāsuram is the Tirumantram and the last the Dvaya,
  and *vaṅgam* means both waves and ships (p.297; p.304).

The full working notes, day by day with spread and page, were used to build
this report.

## 8. Effect on ta / kn / hi / te

Settle the English first, then bring each translation into line, following
`docs/TRANSLATION-GUIDE.md` and the glossaries.

| Fix | ta | kn | hi | te | Notes |
|---|---|---|---|---|---|
| C1, Day 2 P13 | yes | yes | yes | yes | All four currently say "dance" (ஆடுதல் / ನರ್ತಿಸುವುದು / नृत्य करना / నాట్యం చేయడం). Check also for the dangling "He". Live post: needs a deploy and OTA. |
| C2, Day 5 P13 | yes | yes | yes | yes | Must be fixed before 20 December 06:30 IST if it is to land before release. |
| C3, Day 25 P14 | yes | yes | yes | yes | Check each translation's equivalent of the last sentence. |
| I1, Day 5 P7 | no | no | no | no | English only. |

- No What's New entry is affected. These are corrections, not reader-visible
  features.
- The Day 2 and Day 5 social kits do not quote these sentences.

## 9. Internal notes (not from the book; for the owner)

1. **Āzhwār likenesses.** Day 8 P15 and Day 13 P12 both liken the girl to
   Toṇḍaraḍippoḍi Āzhwār. Day 6 and Day 12 both name Poygai Āzhwār. The
   owner should confirm this is deliberate.
2. **Day 30, P8.** It names Parāśara Bhaṭṭar for the stuffed-calf saying.
   This is a classical Āchārya, not a modern commentator, so it probably
   falls outside the commentator-naming rule. Flagged for confirmation only.
   The saying itself is not in this book.
