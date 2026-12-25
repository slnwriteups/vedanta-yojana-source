OPS=[
('end', 5, 'Krishna offers them one more way out: as cowherds, tending cows is the duty of their clan; staying in the forest can count as the forest-dweller\'s discipline; and grazing cows in the forest at a teacher\'s bidding is also called dharma. So what they do might be counted as the path of action. The girls brush it all aside with a single word, "uṇbōm", we eat. We did not follow the cows into the forest as a duty of clan or stage of life, nor for a teacher\'s sake, nor for some unseen merit, nor to earn merit by tiring our bodies; we did it to fill our stomachs.'),
('end', 9, 'Just as a quality cannot stand apart from the thing it belongs to, this bond cannot be separated from us. Tirumazhisai Āzhwār says it to the Lord directly: I do not exist without You, Nārāyaṇa, and You do not exist without me.'),
('end', 10, 'Another commentary records the opposite reading: some take the "little name" to be "Nārāyaṇa" itself. Krishna teases them: only now do you call yourselves cowherd girls and Me Govinda, and make much of the bond; before this you all called Me "Nārāyaṇa". How can I trust girls whose words change with the occasion? The girls fall at His feet: You were born as one of us, easy to reach, gracious and loving, and it is true that out of love we wronged You by calling You "Nārāyaṇa"; You have the great names Gopāla and Govinda, yet we called You by that little name; forgive us. "Nārāyaṇa" names Him as the Lord crowned over both worlds, in Paramapadam; to call the One who is theirs alone by a name He bears for all is a fault. Once Indra had come and crowned Him Govinda, calling Him Nārāyaṇa was like calling a crowned king by the name he had before. Though Indra had some idea that He already wore the crown of both worlds, he crowned Him the cowherd: a glory beyond even that crown. And they had called Him so more than once, which is why the verse says "azaittana", in the plural: "nārāyaṇanē" in the first Pāsuram, "nārāyaṇan mūrtti" in the seventh, "nāṭra ttuzāy muḍi nārāyaṇan" in the tenth.'),
('end', 12, 'The verse gives each of these its own line. Following the cows: no good deeds of one\'s own. "Aṟivonṟum illāda": one\'s lowliness. "Kuṟai onṟum illāda kōvindā": the Lord\'s fullness. "Uṟavēl … oziyādu": the eternal bond. "Śīṟi aruḻādē": the plea for pardon. And "iṟaivā nī tārāy paṟai": asking the Lord, who is Himself the means, for the goal.'),
('replace', 12, 'and that He alone is the protector.', 'and that one asks Him, who is Himself the means, for the goal.'),
]
PLAN="""
| Item | Decision | Placement |
|---|---|---|
| 28-1 The six reflections mapped to six lines | Add the line mapping only. P12 already lists the six points, so they are not restated or called the technical "six limbs of śaraṇāgati" | End of P12 |
| 28-2 "Uṇbōm": food, not merit | Add | End of P5 |
| 28-3 The bond like a thing and its quality; Nānmukan Tiruvandādi | Add | End of P9, after the nine relations |
| 28-4 The "little name" as Nārāyaṇa; the Govinda coronation; the three earlier uses | Add as a separate reading after Srimad Āṇḍavan's | End of P10, before "Iṟaivā" in P11 |
"""
LEDGER="""
| Item | Source (PDF / printed) | Tamil anchor (read on scan) | Type | Placement | Reader gain |
|---|---|---|---|---|---|
| 28-1 | 157 / 156 | "ஸாத்யோபாயங்களை ஒழித்து ஸித்தோபாயத்தை ஸ்வீகரிக்கும் அதிகாரிகளுக்கு …"; (1) முதலடியில் … ஸத்கருமமொன்றுமில்லாமையும், (2) இரண்டாமடியில் … அபகர்ஷாநுஸந்தாநமும், (3) நான்காமடியில் … குணபூர்த்தியின் அநுஸந்தாநமும், (4) ஐந்தாமடியில் … ஸம்பந்தவுணர்ச்சியும், (5) ஏழாமடியில் … பூர்வாபராதங்களுக்கு க்ஷாமணமும், (6) எட்டாமடியில் … உபேயாபேக்ஷையும் | Line-by-line map | End of P12 | Readers find the wording behind each point, including the unity of means and goal |
| 28-2 | 158 / 157 | Krishna: herding as dharma; girls: "'உண்போம்' என்ற ஒரு சொல்லாலே"; "உண்போம்—வர்ணாச்ரம தர்மாநுஷ்டாந புத்தியாலும், ஆசார்யார்த்தமாகவும் … நாங்கள் கறவைகளின்பின் சென்று கானஞ்சேர்ந்ததல்லோம்; காயக்லேசத்தைப் போக்கி … வயிறு வளர்க்கைக்காக" | Close reading of one verb | End of P5 | Supports their confession that they have no means |
| 28-3 | 160 / 159 | "குணியை விட்டுக் குணம் பிரிந்து நிற்கமாட்டாதவாறுபோல"; "'நான் உன்னையன்றி இலேன் கண்டாய் நாரணனே! நீ என்னையன்றி இலை' என்ற நான்முகன்திருவந்தாதி" | Āzhwār image | End of P9 | A mutual, unbreakable bond in an Āzhwār's words |
| 28-4 | 160–161 / 159–160 | Krishna: "இதற்குமுன்பெல்லாம் நீங்கள் 'நாராயணன்' என்றன்றோ சொன்னீர்கள்"; "சிறுபேர் என்றது நாராயண நாமத்தை யென்பர்; இந்திரன் வந்து கண்ணபிரானுக்குக் கோவிந்தாபிஷேகம் பண்ணின பின்பு, அவனை நாராயணனென்றது குற்றமிறே; ஒருவன் முடிசூட்டப்பெற்றபின்னர், அவனை முன்னைப் பெயரிட்டழைக்கை …" (Āṟāயிரப்படி); "அஸாதாரணமிருக்கிறவனை ஸாதாரணனென்று சொல்லுகை குற்றமிறே"; "அழைத்தன—'நாராயணனே நமக்கே', 'நாராயணன் மூர்த்தி', 'நாற்றத்துழாய் முடி நாராயணன்'" | Distinct traditional reading | End of P10 | Shows "Govinda" as the fullest expression of accessibility; rewards serial readers |
"""
NOTES="""
- 28-4 is the report's top item for Day 28. It sits beside Srimad Āṇḍavan's reading and does not replace it, and it is worded so the name Nārāyaṇa is never belittled ("Great as it is…").
"""
