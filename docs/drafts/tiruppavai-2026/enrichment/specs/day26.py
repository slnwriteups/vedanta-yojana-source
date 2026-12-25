OPS=[
('end', 5, 'Krishna presses them: for the good of the world the wise do many things; surely you cannot do them all as they do? They answer that they ask only for what this vow needs and what does not go against their own nature.'),
('end', 7, 'The words that follow, "pōy ppāḍuḍaiyanavē", can also be read with the conches: conches of great renown. Āṇḍāl\'s Nāchiyār Tirumozhi sings of that renown, praising the conch that day after day drinks the nectar of His lips and sleeps in His hand.'),
('end', 8, 'Together they make a procession. The conches are for waking the Lord and the drums for setting out; as the drums beat, the Araiyars stand before them and sing "Pallāṇḍu". The lamps let the singers and the girls see each other\'s faces as they go, and the flags, carried in front, let people far off see the throng and rejoice.'),
('end', 10, 'Another commentary gives Krishna this reply: for "Pallāṇḍu" you have Periyāzhwār, who blessed you and Me together; take Nammāzhwār along too, who blesses you alone with "poliga, poliga, poliga"; for a lamp, take Nappinnai, who lights up both sides.'),
('replace', 10, 'Krishna protests: "I don\'t have all these.', 'In Srimad Āṇḍavan\'s account, Krishna protests: "I don\'t have all these.'),
]
PLAN="""
| Item | Decision | Placement |
|---|---|---|
| 26-1 What to take from the elders: what the vow needs and what does not go against their nature | Add | End of P5, after "not blindly" |
| 26-2 "Pōy ppāḍuḍaiyana" read with the conches; Nāchiyār Tirumozhi on the conch | Add as an alternative reading; the existing punctuation stays | End of P7 |
| 26-3 The procession: the Araiyars, faces seen by lamplight, flags for distant darśan | Add, without repeating P8's item-by-item glosses | End of P8 |
| 26-4 Krishna's answer: Periyāzhwār and Nammāzhwār for Pallāṇḍu; Nappinnai as the lamp | Add the Nammāzhwār and Nappinnai readings only; Garuḍa and Ādishesha are already in P10 | End of P10 |
"""
LEDGER="""
| Item | Source (PDF / printed) | Tamil anchor (read on scan) | Type | Placement | Reader gain |
|---|---|---|---|---|---|
| 26-1 | 152 / 151 | Krishna: "லோகஸங்க்ரஹார்த்தமாக அவர்கள் அநேகங்களையுஞ் செய்யாநிற்பர்"; girls: "அவர்கள் செய்தது போருமவற்றில் இப்போது அதிகரித்த காரியத்திற்கு அபேக்ஷிதமுமாய் ஸ்வரூபத்திற்கு அவிருத்தமுமாயிருக்குமவற்றைக் கேட்கிறோம்" | Criterion for practice | End of P5 | A real test for inherited practice, beyond "not blindly" |
| 26-2 | 152 / 151 | "'போய்ப்பாடுடையன' என்பதைச் சங்கங்களுக்கு அடைமொழியாக்கி, 'மிகவும் புகழுடையன' என்று பொருளுரைத்தலும் ஒக்கும்"; Nāchiyār Tirumozhi on Pāñchajanya ("உண்பது சொல்லில் உலகளந்தான் வாயமுதம்") | Alternative construction | End of P7 | Shows Tamil's flexible phrasing; links to Āṇḍāl's other work |
| 26-3 | 152 / 151 | "திருப்பள்ளியெழுச்சிக்குச் சங்குகள் வேணும்; புறப்பாட்டுக்குப் பறை வேணும்; … எதிரே நின்று திருப்பல்லாண்டு பாட அரையர் வேணும்; … ஒருவர் முகத்தை ஒருவர் பார்த்துக்கொண்டு போம்படி மங்களதீபம் வேணும்; நெடுந்தூரத்திலேயே … கொடி வேணும்" | Liturgical coherence | End of P8 | The list becomes a procession readers can picture |
| 26-4 | 154 / 153 (Day 27 introduction) | "பல்லாண்டு பாடுதற்குப் பெரியாழ்வாருண்டு; … 'பொலிக பொலிக பொலிக' என்று காப்பிடும் நம்மாழ்வாருமுண்டு; கோலவிளக்குக்காக உபயப்ரகாசிகையான நப்பின்னையைக் கொள்ளுங்கள்" | Alternative reading (Krishna's reply) | End of P10 | Both Āzhwārs and Nappinnai join the celebration |
"""
NOTES="""
- 26-4: in the Dīpikai these are Krishna's words, answering the girls at the start of Day 27. I placed them at the end of Day 26, as His reply to P10, and kept the girls' own list in P10 as it is.
"""
