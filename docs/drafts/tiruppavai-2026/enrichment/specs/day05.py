OPS=[
('after',7,"Mathurā is one of the seven sacred cities that give liberation.","Āṇḍāl calls it \"mannu\", enduring, because the Lord's bond with it has never lapsed. As Vāmana He performed penance there at Siddhāśrama; Śatrughna took it from his enemy and long ruled from it as his own seat; and Krishna Himself was born there."),
('after',9,"We are born because of karma; He comes of His own will.","The word follows an old Purāṇic image: Krishna appeared from Devakī as the sun appears in the eastern sky. The sun rises in the east but is not bound to the east; He rose from Devakī's womb but was not bound by it. Why then does Āṇḍāl place His appearing in the cowherd clan, when He was born in Mathurā? Because the place where a child drinks his mother's milk and cries is counted as his birthplace. Or because He lay hidden in Mathurā and came to light among the cowherds."),
('end',11,"The purity of the flowers lies in how they are offered: not in the hope of any return. And \"tūvi\", scattering, tells us there is no rule that they must be laid at His feet with great care. Flowers simply strewn before Him, in no order at all, are enough."),
('end',12,"There is another way to see it. So great is the girls' longing that they forget the usual order. One who is very hungry does not eat his meal course by course."),
]
PLAN="""
| Item | Decision | Placement |
|---|---|---|
| 5-1 "Mannu": Mathurā's lasting bond with the Lord (Vāmana, Śatrughna, Krishna) | Add | P7, after the seven-cities sentence, before the gloss of "maindan" |
| 5-2 Purity of the flowers: offered for no return; "tūvi" needs no elaborate care | Add | End of P11; the existing point on personally grown flowers and Tulasi stays |
| 5-3 Order reversed through longing (the hungry man) | Add as a second reading | End of P12, after Srimad Āṇḍavan's explanation, introduced as "another way to see it" so the two readings stay distinct |
| 5-4 "Tōnṟum": the sun in the east; why the cowherd clan is called His birthplace | Add | P9, after "He comes of His own will", before the lamp |
"""
LEDGER="""
| Item | Source (PDF / printed) | Tamil anchor (read on scan) | Type | Placement | Reader gain |
|---|---|---|---|---|---|
| 5-1 | 55 / 54 | "திருவடமதுரையில் ஸித்தாச்ரமத்தில் ஸ்ரீவாமனனாய்த் தவம்புரிந்திருந்தமையாலும், ஸ்ரீசத்ருக்நாழ்வான் படையெடுத்துப் பகையறுத்துத் தனக்குப் படைவீடாகப்பெற்று நெடுநாள் அரசாண்டமையாலும், க்ருஷ்ணனாய்வந்து பிறந்தமையாலும் … மதுரைக்குப் பகவத்ஸம்பந்தம் நித்தியமாயிருக்குந்தன்மைபற்றி, மன்னு என்று வடமதுரைக்கு அடைமொழி கொடுக்கப்பட்டது" | New detail | P7 | An adjective becomes a short sacred history of the city |
| 5-2 | 57 / 56 | "தூமலர்கள்—மலர்க்குத் தூய்மையாவது ஒரு ப்ரயோஜநத்தை விரும்பி இடப்படாதொழிகை. தூவி என்ற சொற்போக்கால் … மிக்க ஆதரத்துடன் ஸமர்ப்பிக்கவேணுமென்றொரு நியதியில்லை; அடைவுகெடத் தூவினமையுமமையும்" | New nuance | End of P11 | Unselfish worship within anyone's reach, with or without ritual means |
| 5-3 | 57 / 56 | "ஆற்றாமையின் மிகுதியாலே முறைமறந்து கூறுகின்றனரெனக்கொள்க; பெரும்பசியுற்றவன் உண்ணப்புக்கால் முறைமாறாது உண்ண வல்லனல்லனே" | Alternative reading | End of P12 | Adds love's urgency beside the existing practical reason |
| 5-4 | 56 / 55 | "'தேவகீ பூர்வ ஸந்த்யாயாம் ஆவிர்பூதம்' … கிழக்குத்திசையில் உதிக்கின்ற ஆதித்யனுக்கு அத்திசையில் பற்றுண்டாகாதது போல"; "முலைப்பால் குடித்து அழுதவிடமே பிறந்த இடமாதல்பற்றியென்க. அன்றி, மதுரையில் மறைந்திருந்து ஆய்க்குலத்தில் வெளிப்பட்டமை பற்றியுமாம்" | New illustration and two readings | P9 | A familiar image for birth that is not bound by karma; settles Mathurā against the cowherd clan |
"""
NOTES="""
- **Timing:** Day 5 opens tomorrow, 20 December, at 06:30 IST. If you want these additions in it at launch, Day 5 has to be approved first, and its four translations done, before then. Otherwise it can be updated after it opens.
- **Separate open item:** the handoff of 18 December lists the prārabdha wording in P13 as unverified. The Dīpikai discusses the destruction of past sins and the non-clinging of later ones on PDF 58–59 (printed 57–58), citing the Brahma Sūtra. That may help settle P13. It is outside this exercise and I have not changed P13. Want me to look at it separately?
"""
