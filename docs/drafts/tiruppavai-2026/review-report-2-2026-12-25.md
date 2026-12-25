# Independent review 2: review-diff-2026-12-25.md (25 Dec 2026)

Read-only review. I checked the translations against the owner-approved English AFTER and compared BEFORE and AFTER character by character, so I can confirm that only the intended text moved. I also checked the live JSON files directly where the diff alone could not settle a point.

Verdict: 6 required CHANGEs (2 in Part A, 4 Kannada pronoun ambiguities in Part B) and 6 optional ones. Everything else is OK.

## Part A: Days 1–3

Integrity: in all five languages, Days 1–3 differ from git HEAD only by the intended insertions and the Tamil P13 space fix. Day 3 P0–P4 are byte-identical to HEAD in all languages, so Srimad Āṇḍavan's account in P4 is intact ("Mahābali bowed and asked Him to place His foot on his head"). The new "Another commentary asks…" paragraph sits at P5 in all five languages, and only P8 and P14 changed after it.

### Day 1
- P6, "this open call": OK in all four. ta அனைவருக்கும் விடுக்கப்பட்ட இந்த அழைப்பை, kn ಎಲ್ಲರಿಗೂ ತೆರೆದಿರುವ ಈ ಕರೆಯನ್ನು, hi इस खुले आह्वान को, te అందరికీ ఇచ్చిన ఈ పిలుపును. Each rendering clearly points back to the open invitation, not to the lemon.
- P13 ta, space removed before the full stop: OK (குறிக்கும்.).
- P5, P7, P13 additions: OK in all four.
- **CHANGE, te, Day 1, P6.** Current: `చెలుల మధ్య "స్నానానికి రండి" అని సాదాగా అనవచ్చు;` Replacement: `చెలుల మధ్య "స్నానానికి రండి" అని సాదాగా అనగలిగేవారు;` Reason: the English is "could have said" (counterfactual past). అనవచ్చు means "one may say" (present). The other three languages correctly use the counterfactual (சொல்லியிருக்கலாம் / ಹೇಳಬಹುದಿತ್ತು / कह सकती थीं).
- **CHANGE, hi, Day 1, P7.** Current: `परमपदम् में केवल उनकी परता दिखती है;` Replacement: `परमपदम् में केवल उनका परत्व दिखता है;` Reason: the library's Hindi uses परत्व for paratva (six other occurrences). परता is unusual and reads oddly.
- Optional, kn, Day 1, P6: `ಆದರೆ ಅವರು ಗೌರವದಿಂದ,` → `ಆದರೆ ಆಂಡಾಳ್ ಗೌರವದಿಂದ,`. ಗೆಳತಿಯರ comes just before, so ಅವರು could be read as the friends.
- Optional, hi, Day 1, P6: `फिर भी इच्छा उसे कमाती नहीं।` → `फिर भी इच्छा से वह अर्जित नहीं होता।` This is more idiomatic.

### Day 2
- P11, the new opening: OK in all four. ta மற்றோர் உரை மேலும் சில விளக்கங்களைப் பதிவுசெய்கிறது: … பொருள் கொள்வர்; kn ಇನ್ನೊಂದು ವ್ಯಾಖ್ಯಾನ ಇನ್ನೂ ಕೆಲವು ಅರ್ಥಗಳನ್ನು ದಾಖಲಿಸುತ್ತದೆ: ಕೆಲವರು … ಇನ್ನು ಕೆಲವರು; hi एक अन्य टीका कुछ और अर्थ दर्ज करती है: कुछ लोग … और कुछ; te మరొక వ్యాఖ్యానం మరికొన్ని అర్థాలను నమోదు చేస్తుంది: కొందరు … మరికొందరు. Each one is clearly set apart from the 44th Azhagiya Singar's explanation.
- P5, P9, P13 additions: OK.
- P10: **CHANGE, ta, Day 2, P10.** Current: `தனித்திருந்தபோதும் இறைவனிடம் சொல்லாத பிராட்டியைப் போல.` Replacement: `இறைவனுடன் தனித்திருந்தபோதும் அவனிடம் சொல்லாத பிராட்டியைப் போல.` Reason: the English is "even alone with the Lord". As it stands, the Tamil can be read as "even when she was alone" (that is, in Laṅkā). kn, hi and te are OK.
- Optional, hi, Day 2, P9: `इसका एक और पूरा कारण भी है।` → `इसका एक और भी पूर्ण कारण है।` The current wording reads as "another complete reason".
- Optional, te, Day 2, P10: in `మాకు నాయకురాలు కావలసిన పిల్లా`, the girls are speaking among themselves, so the inclusive మనకు is more natural.

### Day 3
- New P5 ("Another commentary asks…"): ta, kn and te are OK. Every language keeps the claim limited to the worlds not having asked ("the worlds He measured had not asked"). None of them turns it into "no one asked", so Mahābali's request in P4 is not contradicted.
- **CHANGE, hi, Day 3, P5.** Current: `हमारे जन्म, हमारा छोटापन और बड़प्पन कर्म से आते हैं; उनके करुणा से।` Replacement: `हमारे जन्म, हमारा छोटापन और बड़प्पन कर्म से आते हैं; उनके ये सब करुणा से आते हैं।` Reason: the elliptical उनके करुणा से reads as a gender error for उनकी करुणा.
- Optional, hi, Day 3, P5: `उनमें के हर सिर पर` → `उनमें से हर एक के सिर पर`, and `क्या वह अधूरा छोड़ देंगे` → `क्या वह नहीं करेंगे`. The English is "leave undone", not "leave incomplete".
- P8: OK in all four. Optional, hi: in `जहाँ वे … मंगल गाती हैं`, use गाएँगी to match लौटेंगी.
- P14: OK in all four. Optional, kn: `ಮಹಾನುಭಾವೆಯರಾದ` → `ಮಹಾನುಭಾವರಾದ`, which is the more usual form.

## Part B

### Kannada Nappinnai honorifics, Days 18–20
Every narrative verb that has Nappinnai as its subject is now -ರು/-ರೆ (ಉತ್ತರಿಸುತ್ತಾರೆ, ಕೇಳುತ್ತಾರೆ, ತೊಟ್ಟಿದ್ದಾರೆ, ತಡೆದರು, ಎದ್ದರು, ಇಟ್ಟುಕೊಂಡಿದ್ದಾರೆ, ಕಾಯುತ್ತಿದ್ದರು), and her reflexive is ತಮ್ಮ/ತಾವು. Vocatives and direct speech are unchanged (…ವಳೇ, ನೀನು, ನಿನ್ನ, ತೆರೆ, ತಾ, ಕೊಡು, and ಮೂರ್ತಿವೆತ್ತವಳು inside quoted speech). **No singular narrative references to Nappinnai remain in Days 18, 19 or 20.** The remaining singular forms belong to other people: Śūrpaṇakhā (ಯತ್ನಿಸಿದಳು), "every girl" (ಭಾವಿಸಿದಳು), Attuzhāy (ನಿಂತಿದ್ದಳು, ಅವಳಲ್ಲಿ) and a generic mother (ಉಣ್ಣುತ್ತಾಳೆಯೇ).

Because ಅವರು now refers to Nappinnai as well as to the girls and the Āchārya, four places have become ambiguous:
- **CHANGE, kn, Day 18, P5.** Current: `ಅದಕ್ಕಾಗಿಯೇ ಹುಡುಗಿಯರು ನಂತರ ನಪ್ಪಿನ್ನೈಯನ್ನು ಅವರದೇ ಹೆಸರಿನಿಂದ ಕರೆಯುತ್ತಾರೆ.` Replacement: `ಅದಕ್ಕಾಗಿಯೇ ಹುಡುಗಿಯರು ನಂತರ ನಪ್ಪಿನ್ನೈಯನ್ನು ಹೆಸರು ಹಿಡಿದು ಕರೆಯುತ್ತಾರೆ.` Reason: with ಹುಡುಗಿಯರು as the subject, ಅವರದೇ can be read as "the girls' own name". The earlier ಅವಳದೇ was unambiguous.
- **CHANGE, kn, Day 18, P9.** Current: `ಈಗ ಅವರು ಒಂದು ಕೈಯಿಂದ ಕೃಷ್ಣನನ್ನೂ` Replacement: `ಈಗ ನಪ್ಪಿನ್ನೈ ಒಂದು ಕೈಯಿಂದ ಕೃಷ್ಣನನ್ನೂ` Reason: the clause before it ends "…ಎಂದು ಶ್ರೀಮದ್ ಆಂಡವನ್ ಕಲ್ಪಿಸುತ್ತಾರೆ;", so ಅವರು can be read as Srimad Āṇḍavan.
- **CHANGE, kn, Day 18, P11.** Current: `ತಾವು ಪಡೆಯುವುದೆಲ್ಲ ನಪ್ಪಿನ್ನೈಯ ಮೂಲಕವೇ ಎಂದೂ ಅವರು ಉತ್ತರಿಸುತ್ತಾರೆ.` Replacement: `ತಾವು ಪಡೆಯುವುದೆಲ್ಲ ನಪ್ಪಿನ್ನೈಯ ಮೂಲಕವೇ ಎಂದೂ ಹುಡುಗಿಯರು ಉತ್ತರಿಸುತ್ತಾರೆ.` Reason: the previous sentence has Nappinnai as its subject (ನಪ್ಪಿನ್ನೈ ಹೇಳಬಹುದು). Now that her verbs are plural, "ಅವರು ಉತ್ತರಿಸುತ್ತಾರೆ" can be read as her answering.
- **CHANGE, kn, Day 20, P0.** Current: `ಇದನ್ನು ತಿಳಿಯದೆ ಅವರು ಮೊದಲು ಮತ್ತೊಮ್ಮೆ ಕೃಷ್ಣನ ಕಡೆಗೆ ತಿರುಗುತ್ತಾರೆ, ನಂತರ ನಪ್ಪಿನ್ನೈಯ ಕಡೆಗೆ.` Replacement: `ಇದನ್ನು ತಿಳಿಯದೆ ಹುಡುಗಿಯರು ಮೊದಲು ಮತ್ತೊಮ್ಮೆ ಕೃಷ್ಣನ ಕಡೆಗೆ ತಿರುಗುತ್ತಾರೆ, ನಂತರ ನಪ್ಪಿನ್ನೈಯ ಕಡೆಗೆ.` Reason: the last subjects mentioned are Nappinnai (ಕಾಯುತ್ತಿದ್ದರು) and Srimad Āṇḍavan, so ಅವರು no longer clearly means the girls.
- Optional, kn, Day 19, P13: in `ಮತ್ತು ಬೀಸಣಿಗೆ, ಕನ್ನಡಿ ಹಾಗೂ ಅವರ ಪತಿಯನ್ನು ಕೇಳುತ್ತಾ ನಪ್ಪಿನ್ನೈಯೊಡನೆ.`, ಅವರ ಪತಿ comes before Nappinnai is named, so it can be read as "the girls' husband". Suggested: `ಮತ್ತು ನಪ್ಪಿನ್ನೈಯೊಡನೆ, ಅವರಿಂದ ಬೀಸಣಿಗೆ, ಕನ್ನಡಿ ಹಾಗೂ ಅವರ ಪತಿಯನ್ನು ಕೇಳುತ್ತಾ.`
- Optional, kn, Day 20, P10: `ಶ್ರೀಮದ್ ಆಂಡವನ್ ಅವರ ಬಾಯಲ್ಲಿ ಹೀಗೆ ಹೇಳಿಸುತ್ತಾರೆ` → `ಶ್ರೀಮದ್ ಆಂಡವನ್ ಹುಡುಗಿಯರ ಬಾಯಲ್ಲಿ ಹೀಗೆ ಹೇಳಿಸುತ್ತಾರೆ`. This matches P8. "ಆಂಡವನ್ ಅವರ" is used elsewhere to mean "Āṇḍavan's", which makes the current wording ambiguous.

### Hindi names, Days 23–30
OK. Every prose occurrence is पेरियाळ्वार् / नम्माळ्वार्. No ऴ forms of either name remain in Hindi Days 17–30. Verse lines and quotations are untouched (in the verses, Day 21's पॆरियाय् is a different word). The Day 30 closing line reads पेरियाळ्वार् तिरुवडिगळे शरणम्।

### Kannada names, Days 23, 24, 26, 29, 30
OK. The prose uses ಪೆರಿಯಾಳ್ವಾರರು/-ರ/-ರಲ್ಲಿ/-ರನ್ನೂ and ನಮ್ಮಾಳ್ವಾರರು/-ರನ್ನೂ. The bare ಪೆರಿಯಾಳ್ವಾರ್ appears only in the name-giving phrase in Day 24 P4 (…ಎಂಬ ಹೆಸರು ಬಂದಿತು) and in the Day 30 closing line, and both are correct citation forms. Optional, outside scope: Day 22 P4 has `ನಮ್ಮಾಳ್ವಾರ್ ಹಾಡುತ್ತಾರೆ` where the series elsewhere uses ನಮ್ಮಾಳ್ವಾರರು.

### Telugu Day 18 P4, రాక్షసీలను
OK. The strict grammatical plural of రాక్షసి is రాక్షసులు, but that is the same as the masculine form, which is exactly the problem being fixed. రాక్షసీలు is the accepted feminine plural, and the library already uses it in published Śrī Rāma Charitham chapters and in Day 2 P10 (రాక్షసీల). Optional alternative if the owner wants it: రాక్షస స్త్రీలను.

### Earlier fixes: all present
- Day 20 kn ಹಲವು ಬಗೆಯ ಜನರೊಡನೆ; te అనేక రకాల మనుషులతో.
- Day 20 P11, all languages: singers are listed without "Pallāṇḍu" (பாடுபவர்கள் / ಹಾಡುವವರು / गाने वाले / పాడేవారు).
- Day 23 P10, subjects present: ta அவர்கள் தங்கள் வேண்டுகோளை, kn ಹುಡುಗಿಯರು ತಮ್ಮ ಬೇಡಿಕೆಯನ್ನು, te వారు తమ కోరికను.
- Day 30 te P13: మనం పూర్తి చేసుకుంటున్న and తినే.
- Day 19 hi P7: उनके साथ मिलन से.
- Day 28 P12: kn ಸ್ವತಃ ಉಪಾಯವಾದ (×2), te స్వయంగా ఉపాయమైన (×2).
- Spot-check of the rest of Part B (Days 17, 19, 21–30): nothing new found.

## Part C: Day 30 announcement
OK. content/announcements.json matches the approved bodies exactly, including Tamil முடிவடைகிறது. publishAt is 2027-01-14T06:30:00+05:30.

| Language | Body length | Title length |
|---|---|---|
| en | 167 | 41 |
| ta | 188 | 39 |
| kn | 184 | 36 |
| hi | 173 | 38 |
| te | 167 | 37 |

All bodies are within 220 characters and all titles within 120.

## Part D: check.py
OK, the changes are sound.
- The Hindi sentence-end check now accepts a closing straight quote after ।/?/!. The added `added.strip() and` guard stops it from failing when a day has no additions.
- The no-space-after rule now accepts `,"` and `,'`, which is legitimate before a closing quote (for example kn Day 19 `ಹೇಳಿದನು," ಎನ್ನುತ್ತಾರೆ`).
- Optional: both checks are now slightly looser than before.
  - The comma rule would also accept a missing space before an opening quote (`,"text`). A stricter pattern: `r'[,;](?!\s|["\'](?:\s|$|[.,;:!?।]))'`.
  - The Hindi end check tests only the end of the concatenated additions. Looping over each `x[-1]` would test every addition.
