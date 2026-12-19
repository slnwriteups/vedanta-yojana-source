# Review sheet: Day 10: Nōṟṟu Śuvarkkam  (publishAt 2026-12-25T06:30:00+05:30, status published)

Status: incorporated in the chapter file on the working branch `claude/happy-edison-hcr0zg`. Not merged, deployed or published.

## Matters for your approval

1. **English corrected against the Dīpikai (applied locally, please confirm):** "lies dull" → "lies in darkness" (இருள்மூடிக் கிடக்கிறது); "a necklace that has lost its centre stone" → "a necklace without its central gem" (நாயகமணி இல்லாத ஹாரம்).
2. Day 10 opens 25 December at 06:30 IST. Nothing reaches readers until you approve a commit and deploy.

## Source references

| Item | Source (PDF / printed) | Tamil anchor (read on scan) | Type | Placement | Reader gain |
|---|---|---|---|---|---|
| 10-1 | 82 / 81 | "அவள் தங்கள் திரளில் வந்து கூடினால் நவரத்நமாலையில் நாயகக்கல் அழுத்தினாற்போலாமெனக் கருதி, அருங்கலமே! என்கின்றனர். நாயகமணி இல்லாத ஹாரம்போல் இத்திரள் இருள்மூடிக் கிடக்கிறது; இதனை நீ விளக்க வாராய்" | New relational image | End of P11 | One devotee's worth to the whole company; makes the summons affectionate |

## Additions in all five languages

### 1. End of P11

**English:** The girls mean something more as well. If she joins them, it will be like setting the central gem into a necklace of nine gems. Without her the company lies in darkness, like a necklace without its central gem. Come, they say, and make it shine.

**Tamil:** சிறுமியர் இன்னொன்றையும் கருதுகிறார்கள். அவள் இவர்கள் திரளில் வந்து கூடினால், நவரத்தின மாலையில் நாயகக்கல்லைப் பதித்தது போல ஆகும். அவள் இல்லாமல் இத்திரள் நாயகமணி இல்லாத ஹாரம் போல இருள் மூடிக் கிடக்கிறது. "இதனை நீ விளக்க வாராய்" என்கிறார்கள்.

**Kannada:** ಹುಡುಗಿಯರ ಮಾತಿನಲ್ಲಿ ಇನ್ನೊಂದು ಅರ್ಥವೂ ಇದೆ. ಅವಳು ಬಂದು ಅವರ ಗುಂಪನ್ನು ಸೇರಿದರೆ, ನವರತ್ನಮಾಲೆಯ ನಡುವೆ ನಾಯಕಮಣಿಯನ್ನು ಕೂರಿಸಿದಂತಾಗುತ್ತದೆ. ಅವಳಿಲ್ಲದೆ ಈ ಗುಂಪು ನಡುವಿನ ಮಣಿಯಿಲ್ಲದ ಹಾರದಂತೆ ಕತ್ತಲು ಕವಿದು ಬಿದ್ದಿದೆ. "ಬಾ, ಇದನ್ನು ಬೆಳಗಿಸು" ಎನ್ನುತ್ತಾರೆ.

**Hindi:** कन्याओं के मन में एक और भाव भी है। यदि वह उनकी टोली में आ मिले, तो मानो नवरत्नों के हार के बीच नायक-मणि जड़ दी गई हो। उसके बिना यह टोली बीच की मणि से रहित हार की तरह अँधेरे में पड़ी है। वे उसे पुकारती हैं कि आकर इसे जगमगा दे।

**Telugu:** కన్యల మాటలో మరొక భావం కూడా ఉంది. ఆమె వచ్చి వారి గుంపులో కలిస్తే, నవరత్నాల హారం మధ్యలో నాయకమణిని పొదిగినట్లు అవుతుంది. ఆమె లేకుండా ఈ గుంపు మధ్య మణి లేని హారంలా చీకటి కమ్మి పడి ఉంది. "రా, దీనిని ప్రకాశింపజేయి" అంటారు.

## Translation decisions

- Rendered from the Dīpikai Tamil (PDF 82) within the scope of the English; one addition at the end of P11.
- Tamil keeps the source's own words (நவரத்தின மாலை, நாயகக்கல், "இதனை நீ விளக்க வாராய்"); kn, hi and te give the sense.
- Hindi ends in indirect speech so that the sentence closes with ।.

## Glossary

- No new terms.

## Reviews

- **Structural (automated):** paragraph parity with English, every addition present verbatim, no gloss echo, no Kannada/Telugu script leak, typography (comma/semicolon spacing, brackets, straight quotes, Hindi ।), no stray Latin; then the repository's `npm run test:content`, `npm run test:translations` and `npm run typecheck`.
- **Independent linguistic review:** a separate reviewer read each addition against the Dīpikai scan, the English, the glossary and the surrounding live paragraphs.

- Must-fixes applied: Kannada and Telugu reflexive ತಮ್ಮ / తమ wrongly pointing to the sleeping girl → ಅವರ / వారి; Telugu colloquial ప్రకాశింపజెయ్యి → ప్రకాశింపజేయి; ledger misreading இருளமூடிக் → இருள்மூடிக்.
- Suggestions applied: "without its central gem" in all five; Tamil இவர்கள் திரளில்; stray commas removed (ta, kn, te); Hindi word order and dropped इसलिए.
