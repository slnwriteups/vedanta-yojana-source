OPS=[
('after', 4, 'like a physician with a different medicine for each patient.', 'An old commentary puts it this way: those who come to Him He wins by His gentle goodness, those who keep away by His valour. An arrow goes only skin-deep, and medicine can heal its wound; His goodness and beauty go on wounding, and His beauty strikes at the very life.'),
('after', 7, 'the honour we will receive by singing of You and taking the drum will be such that the whole land praises it.', "For a long time they have suffered humiliation at everyone's hands. Now they ask Him to honour them so that the old humiliation is forgotten, and everyone celebrates them, saying: see what these girls have won by keeping their vow for Krishna!"),
('end', 9, 'Not clothes and jewels they put on for themselves: they want Him to put the jewels on them with His own hands, and to dress them Himself.'),
('after', 10, 'The girls gave up ghee and milk at the start of the vow, in the second Pāsuram.', 'And Krishna, thinking how the cowherd girls had gone without food all this while, ate nothing either; so milk and ghee now lie in plenty throughout the village.'),
]
PLAN="""
| Item | Decision | Placement |
|---|---|---|
| 27-1 The arrow wounds the skin; goodness and beauty wound the soul | Add | P4, after the physician image, before the Indra sentence |
| 27-2 Public honour that wipes out the humiliation of separation | Add | P7, after the gloss, before "What honours do you want?" |
| 27-3 Krishna adorns and dresses them with His own hands | Add | End of P9, which is otherwise one sentence |
| 27-4 Krishna also abstained, hence the abundance of milk and ghee | Add | P10, after the reference to the second Pāsuram |
"""
LEDGER="""
| Item | Source (PDF / printed) | Tamil anchor (read on scan) | Type | Placement | Reader gain |
|---|---|---|---|---|---|
| 27-1 | 154 / 153 | Āṟāyirappaḍi: "கூடுவாரை சீலத்தாலே வெல்லும்; கூடாதாரை சௌர்யத்தாலே வெல்லும் … அம்புக்கு இலக்கானார்க்கு மருந்திட்டு ஆற்றலாம்; சீலமும் அழகும் … அம்பு தோல்புரையே போம்; அழகு உயிர்க்கொலையாக்கும்" | Poetic image | P4 | The paradox of the unbeatable Lord won over by love |
| 27-2 | 155 / 154 | "நெடுநாளாக நாங்கள் எல்லாராலும் பட்ட அவமானம் மறக்கும்படியாக, 'ஆ! பெண்கள் கண்ணபிரானைக் குறித்து நோன்பு நோற்றுப் பெறுபெற்றபடி என்னே!' என்று அனைவரும் கொண்டாடும்படி நீ எம்மை பஹுமானிக்க வேணும்" | Emotional arc | P7 | From exclusion to restoration; why the honour must be public |
| 27-3 | 155 / 154 | "நீ உன்கையால் எங்களுக்குப் பூட்ட, நாங்கள் அணிந்தோமாக வேணும்; … ஆடைகளையும் நீ உன்கையால் எங்களுக்கு உடுத்த நாம் உடுத்தோமாக வேணும்" | Intimacy | End of P9 | The reward is His care, not objects |
| 27-4 | 155 / 154 | "'நெய்யுண்ணோம் பாலுண்ணோம்' என்று ப்ரதிஜ்ஞை பண்ணின இவர்கள் … ஆய்ச்சிகள் உணவைத் தவிர்ந்திருக்கையில் கண்ணபிரான்றானும் உண்ணாதிருந்தமையால் … 'பாற்சோறு மூட நெய்பெய்து முழங்கை வழிவார'" | Mutual abstention | P10 | The fulfilment is shared, not a transaction |
"""
