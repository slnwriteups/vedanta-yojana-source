/**
 * The day-by-day schedule of the Adhyayana Utsavam (Vaikuntha Ekadasi
 * Utsavam) at Srirangam, December 2026, as the Panchangam calendar shows
 * it under the selected day (web and app).
 *
 * Source: the schedule posters the owner supplied on 8 December 2026
 * (Srinidhim Foundation, @srirangam_ranganathar): Thirunedunthandakam
 * (9 Dec), Pagal Pathu / Thirumozhi Thirunal (10-19 Dec), Raapathu /
 * Thiruvaymozhi Thirunal (20-30 Dec) and Iyarpa Saatrumurai (30-31 Dec).
 * Times are transcribed exactly; only the wording of recurring items is
 * made uniform ("sponsor honours" and "Ubayadharar Mariyadhai" are the
 * same item on the posters).
 *
 * Times are the temple's, on Indian Standard Time, whichever place the
 * calendar is set to: 24-hour "HH:MM" or "HH:MM-HH:MM", with " (+1)" on
 * a time past midnight (lib/panchangam-timings.ts formats them). A
 * schedule belongs to the poster's date, and its after-midnight items
 * stay with it.
 *
 * Every phrase is a key of PHRASES, which carries its Tamil, Kannada,
 * Hindi and Telugu (docs/TRANSLATION-GUIDE.md; the terms are in each
 * docs/translation-glossaries/<lang>.md). A test enforces it.
 */

import type { LanguageCode } from "./schemas/language.ts";

type Localized = Record<LanguageCode, string>;

export interface UtsavamEvent {
  /** "07:45", "08:30-09:30" or "23:00-03:00 (+1)", IST. */
  time: string;
  /** A key of PHRASES. */
  text: string;
}

export interface UtsavamSection {
  /** Keys of PHRASES, joined with " · " ("Raapathu – Day 7", "Thirukkaithala Sevai"). */
  title: string[];
  /** The Paramapada Vasal's hours ("05:15-22:00"), "closed", or absent before Vaikuntha Ekadasi. */
  paramapadaVasal?: string;
  events: UtsavamEvent[];
}

export interface UtsavamDay {
  /** Gregorian civil date, YYYY-MM-DD (IST). */
  date: string;
  sections: UtsavamSection[];
}

/** Every phrase the schedule uses, in English and each language. */
const PHRASES: Record<string, Localized> = {
  // Block labels
  "Srirangam · Adhyayana Utsavam": {
    ta: "ஸ்ரீரங்கம் · அத்யயன உற்சவம்",
    kn: "ಶ್ರೀರಂಗಂ · ಅಧ್ಯಯನ ಉತ್ಸವ",
    hi: "श्रीरंगम् · अध्ययन उत्सवम्",
    te: "శ్రీరంగం · అధ్యయన ఉత్సవం",
  },
  "Paramapada Vasal open": {
    ta: "பரமபத வாசல் திறந்திருக்கும் நேரம்",
    kn: "ಪರಮಪದ ವಾಸಲ್ ತೆರೆದಿರುವ ಸಮಯ",
    hi: "परमपद वासल् खुला रहने का समय",
    te: "పరమపద వాసల్ తెరిచి ఉండే సమయం",
  },
  "Paramapada Vasal is closed": {
    ta: "பரமபத வாசல் மூடப்பட்டிருக்கும்",
    kn: "ಪರಮಪದ ವಾಸಲ್ ಮುಚ್ಚಿರುತ್ತದೆ",
    hi: "परमपद वासल् बंद रहेगा",
    te: "పరమపద వాసల్ మూసి ఉంటుంది",
  },
  "Temple times, Indian Standard Time. (+1): after midnight, the next day.": {
    ta: "கோயில் நேரங்கள், இந்திய நேரப்படி. (+1): நள்ளிரவுக்குப் பின், மறுநாள்.",
    kn: "ದೇವಾಲಯದ ಸಮಯಗಳು, ಭಾರತೀಯ ಕಾಲಮಾನದಲ್ಲಿ. (+1): ಮಧ್ಯರಾತ್ರಿಯ ನಂತರ, ಮರುದಿನ.",
    hi: "मंदिर का समय, भारतीय मानक समय में। (+1): आधी रात के बाद, अगला दिन।",
    te: "ఆలయ సమయాలు, భారత కాలమానం ప్రకారం. (+1): అర్ధరాత్రి తర్వాత, మరుసటి రోజు.",
  },

  // Titles
  Thirunedunthandakam: { ta: "திருநெடுந்தாண்டகம்", kn: "ತಿರುನೆಡುಂದಾಂಡಕಂ", hi: "तिरुनेडुन्दाण्डकम्", te: "తిరునెడుందాండకం" },
  "Pagal Pathu – Day 1": { ta: "பகல் பத்து – 1-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 1", hi: "पगल् पत्तु – दिन 1", te: "పగల్ పత్తు – 1వ రోజు" },
  "Pagal Pathu – Day 2": { ta: "பகல் பத்து – 2-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 2", hi: "पगल् पत्तु – दिन 2", te: "పగల్ పత్తు – 2వ రోజు" },
  "Pagal Pathu – Day 3": { ta: "பகல் பத்து – 3-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 3", hi: "पगल् पत्तु – दिन 3", te: "పగల్ పత్తు – 3వ రోజు" },
  "Pagal Pathu – Day 4": { ta: "பகல் பத்து – 4-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 4", hi: "पगल् पत्तु – दिन 4", te: "పగల్ పత్తు – 4వ రోజు" },
  "Pagal Pathu – Day 5": { ta: "பகல் பத்து – 5-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 5", hi: "पगल् पत्तु – दिन 5", te: "పగల్ పత్తు – 5వ రోజు" },
  "Pagal Pathu – Day 6": { ta: "பகல் பத்து – 6-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 6", hi: "पगल् पत्तु – दिन 6", te: "పగల్ పత్తు – 6వ రోజు" },
  "Pagal Pathu – Day 7": { ta: "பகல் பத்து – 7-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 7", hi: "पगल् पत्तु – दिन 7", te: "పగల్ పత్తు – 7వ రోజు" },
  "Pagal Pathu – Day 8": { ta: "பகல் பத்து – 8-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 8", hi: "पगल् पत्तु – दिन 8", te: "పగల్ పత్తు – 8వ రోజు" },
  "Pagal Pathu – Day 9": { ta: "பகல் பத்து – 9-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 9", hi: "पगल् पत्तु – दिन 9", te: "పగల్ పత్తు – 9వ రోజు" },
  "Pagal Pathu – Day 10": { ta: "பகல் பத்து – 10-ஆம் நாள்", kn: "ಪಗಲ್ ಪತ್ತು – ದಿನ 10", hi: "पगल् पत्तु – दिन 10", te: "పగల్ పత్తు – 10వ రోజు" },
  "Raapathu – Day 1": { ta: "இராப்பத்து – 1-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 1", hi: "रापत्तु – दिन 1", te: "రాపత్తు – 1వ రోజు" },
  "Raapathu – Day 2": { ta: "இராப்பத்து – 2-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 2", hi: "रापत्तु – दिन 2", te: "రాపత్తు – 2వ రోజు" },
  "Raapathu – Day 3": { ta: "இராப்பத்து – 3-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 3", hi: "रापत्तु – दिन 3", te: "రాపత్తు – 3వ రోజు" },
  "Raapathu – Day 4": { ta: "இராப்பத்து – 4-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 4", hi: "रापत्तु – दिन 4", te: "రాపత్తు – 4వ రోజు" },
  "Raapathu – Day 5": { ta: "இராப்பத்து – 5-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 5", hi: "रापत्तु – दिन 5", te: "రాపత్తు – 5వ రోజు" },
  "Raapathu – Day 6": { ta: "இராப்பத்து – 6-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 6", hi: "रापत्तु – दिन 6", te: "రాపత్తు – 6వ రోజు" },
  "Raapathu – Day 7": { ta: "இராப்பத்து – 7-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 7", hi: "रापत्तु – दिन 7", te: "రాపత్తు – 7వ రోజు" },
  "Raapathu – Day 8": { ta: "இராப்பத்து – 8-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 8", hi: "रापत्तु – दिन 8", te: "రాపత్తు – 8వ రోజు" },
  "Raapathu – Day 9": { ta: "இராப்பத்து – 9-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 9", hi: "रापत्तु – दिन 9", te: "రాపత్తు – 9వ రోజు" },
  "Raapathu – Day 10": { ta: "இராப்பத்து – 10-ஆம் நாள்", kn: "ರಾಪತ್ತು – ದಿನ 10", hi: "रापत्तु – दिन 10", te: "రాపత్తు – 10వ రోజు" },
  Muthukkuri: { ta: "முத்துக்குறி", kn: "ಮುತ್ತುಕ್ಕುಱಿ", hi: "मुत्तुक्कुऱि", te: "ముత్తుక్కుఱి" },
  "Nachiyar Thirukkolam": { ta: "நாச்சியார் திருக்கோலம்", kn: "ನಾಚ್ಚಿಯಾರ್ ತಿರುಕ್ಕೋಲ", hi: "नाच्चियार् तिरुक्कोलम्", te: "నాచ్చియార్ తిరుక్కోలం" },
  "Vaikuntha Ekadasi": { ta: "வைகுண்ட ஏகாதசி", kn: "ವೈಕುಂಠ ಏಕಾದಶಿ", hi: "वैकुण्ठ एकादशी", te: "వైకుంఠ ఏకాదశి" },
  "Rathnangi Sevai": { ta: "ரத்னாங்கி சேவை", kn: "ರತ್ನಾಂಗಿ ಸೇವೈ", hi: "रत्नांगी सेवै", te: "రత్నాంగి సేవై" },
  "Vairamudi Sevai": { ta: "வைரமுடி சேவை", kn: "ವೈರಮುಡಿ ಸೇವೈ", hi: "वैरमुडि सेवै", te: "వైరముడి సేవై" },
  "Thirukkaithala Sevai": { ta: "திருக்கைத்தல சேவை", kn: "ತಿರುಕ್ಕೈತ್ತಲ ಸೇವೈ", hi: "तिरुक्कैत्तल सेवै", te: "తిరుక్కైత్తల సేవై" },
  "Thirumangai Mannan Vedupari": {
    ta: "திருமங்கை மன்னன் வேடுபறி",
    kn: "ತಿರುಮಂಗೈ ಮನ್ನನ್ ವೇಡುಪಱಿ",
    hi: "तिरुमंगै मन्नन् वेडुपऱि",
    te: "తిరుమంగై మన్నన్ వేడుపఱి",
  },
  "Theerthavari and Thirumanjanam": {
    ta: "தீர்த்தவாரி மற்றும் திருமஞ்சனம்",
    kn: "ತೀರ್ಥವಾರಿ ಮತ್ತು ತಿರುಮಂಜನಂ",
    hi: "तीर्थवारी और तिरुमंजनम्",
    te: "తీర్థవారి మరియు తిరుమంజనం",
  },
  "Nammalvar Moksham": { ta: "நம்மாழ்வார் மோக்ஷம்", kn: "ನಮ್ಮಾಳ್ವಾರ್ ಮೋಕ್ಷ", hi: "नम्माळ्वार् मोक्षम्", te: "నమ్ ఆళ్వార్ మోక్షం" },
  "Thiruvaaymozhi Thirunaal Saatrumurai": {
    ta: "திருவாய்மொழித் திருநாள் சாற்றுமுறை",
    kn: "ತಿರುವಾಯ್ಮೊೞಿ ತಿರುನಾಳ್ ಸಾಱ್ಱುಮುಱೈ",
    hi: "तिरुवाय्मोऴि तिरुनाळ् साऱ्ऱुमुऱै",
    te: "తిరువాయ్మొళి తిరునాళ్ సాట్రుముఱై",
  },
  "Iyarpa Saatrumurai": { ta: "இயற்பா சாற்றுமுறை", kn: "ಇಯಱ್ಪಾ ಸಾಱ್ಱುಮುಱೈ", hi: "इयऱ्पा साऱ्ऱुमुऱै", te: "ఇయఱ్పా సాట్రుముఱై" },

  // Schedule items
  "Thirunedunthandakam begins in the sanctum": {
    ta: "கருவறையில் திருநெடுந்தாண்டகம் தொடக்கம்",
    kn: "ಗರ್ಭಗುಡಿಯಲ್ಲಿ ತಿರುನೆಡುಂದಾಂಡಕಂ ಆರಂಭ",
    hi: "गर्भगृह में तिरुनेडुन्दाण्डकम् का आरम्भ",
    te: "గర్భగుడిలో తిరునెడుందాండకం ప్రారంభం",
  },
  "Enactment and commentary at Santhanu Mandapam": {
    ta: "சந்தனு மண்டபத்தில் அபிநயமும் வியாக்கியானமும்",
    kn: "ಸಂತನು ಮಂಟಪದಲ್ಲಿ ಅಭಿನಯ ಮತ್ತು ವ್ಯಾಖ್ಯಾನ",
    hi: "सन्तनु मण्डपम् में अभिनय और व्याख्यान",
    te: "సంతను మండపంలో అభినయం మరియు వ్యాఖ్యానం",
  },
  "Thiruppaniyaram offering": {
    ta: "திருப்பணியாரம் அமுது செய்தல்",
    kn: "ತಿರುಪ್ಪಣಿಯಾರಂ ನಿವೇದನೆ",
    hi: "तिरुप्पणियारम् निवेदन",
    te: "తిరుప్పణియారం నివేదన",
  },
  "Thiruppaavadai Goshti": { ta: "திருப்பாவாடை கோஷ்டி", kn: "ತಿರುಪ್ಪಾವಾಡೈ ಗೋಷ್ಠಿ", hi: "तिरुप्पावाडै गोष्ठी", te: "తిరుప్పావాడై గోష్ఠి" },
  Thiruvaradhanam: { ta: "திருவாராதனம்", kn: "ತಿರುವಾರಾಧನ", hi: "तिरुवाराधनम्", te: "తిరువారాధనం" },
  "Special Alankaram from Thirukkottaram": {
    ta: "திருக்கொட்டாரத்திலிருந்து சிறப்பு அலங்காரம்",
    kn: "ತಿರುಕ್ಕೊಟ್ಟಾರದಿಂದ ವಿಶೇಷ ಅಲಂಕಾರ",
    hi: "तिरुक्कोट्टारम् से विशेष अलंकारम्",
    te: "తిరుక్కొట్టారం నుండి ప్రత్యేక అలంకారం",
  },
  "Theertha Goshti": { ta: "தீர்த்த கோஷ்டி", kn: "ತೀರ್ಥ ಗೋಷ್ಠಿ", hi: "तीर्थ गोष्ठी", te: "తీర్థ గోష్ఠి" },
  "Namperumal starts from Moolasthanam (Dhanur Lagnam)": {
    ta: "நம்பெருமாள் மூலஸ்தானத்திலிருந்து புறப்பாடு (தனுர் லக்னம்)",
    kn: "ನಂಪೆರುಮಾಳ್ ಮೂಲಸ್ಥಾನದಿಂದ ಹೊರಡುವಿಕೆ (ಧನುರ್ ಲಗ್ನ)",
    hi: "नम्पेरुमाल का मूलस्थानम् से प्रस्थान (धनुर् लग्न)",
    te: "నంపెరుమాళ్ మూలస్థానం నుండి బయలుదేరుట (ధనుర్ లగ్నం)",
  },
  "Namperumal starts from Moolasthanam": {
    ta: "நம்பெருமாள் மூலஸ்தானத்திலிருந்து புறப்பாடு",
    kn: "ನಂಪೆರುಮಾಳ್ ಮೂಲಸ್ಥಾನದಿಂದ ಹೊರಡುವಿಕೆ",
    hi: "नम्पेरुमाल का मूलस्थानम् से प्रस्थान",
    te: "నంపెరుమాళ్ మూలస్థానం నుండి బయలుదేరుట",
  },
  "Namperumal reaches Arjuna Mandapam": {
    ta: "நம்பெருமாள் அர்ஜுன மண்டபம் சேருதல்",
    kn: "ನಂಪೆರುಮಾಳ್ ಅರ್ಜುನ ಮಂಟಪ ತಲುಪುವಿಕೆ",
    hi: "नम्पेरुमाल का अर्जुन मण्डपम् पहुँचना",
    te: "నంపెరుమాళ్ అర్జున మండపం చేరుట",
  },
  "Screen (Thirai)": { ta: "திரை", kn: "ಪರದೆ (ತಿರೈ)", hi: "पर्दा (तिरै)", te: "తెర (తిరై)" },
  "Araiyar Sevai": { ta: "அரையர் சேவை", kn: "ಅರೈಯರ್ ಸೇವೈ", hi: "अरैयर् सेवै", te: "అరైయర్ సేవై" },
  "Second Araiyar Sevai": { ta: "இரண்டாம் அரையர் சேவை", kn: "ಎರಡನೇ ಅರೈಯರ್ ಸೇವೈ", hi: "दूसरी अरैयर् सेवै", te: "రెండవ అరైయర్ సేవై" },
  "Second Araiyar Sevai – Muthukkuri": {
    ta: "இரண்டாம் அரையர் சேவை – முத்துக்குறி",
    kn: "ಎರಡನೇ ಅರೈಯರ್ ಸೇವೈ – ಮುತ್ತುಕ್ಕುಱಿ",
    hi: "दूसरी अरैयर् सेवै – मुत्तुक्कुऱि",
    te: "రెండవ అరైయర్ సేవై – ముత్తుక్కుఱి",
  },
  "Second Araiyar Sevai – Ravana Vadham": {
    ta: "இரண்டாம் அரையர் சேவை – இராவண வதம்",
    kn: "ಎರಡನೇ ಅರೈಯರ್ ಸೇವೈ – ರಾವಣ ವಧ",
    hi: "दूसरी अरैयर् सेवै – रावण वधम्",
    te: "రెండవ అరైయర్ సేవై – రావణ వధ",
  },
  "Araiyar Sevai with public darshan": {
    ta: "பொது தரிசனத்துடன் அரையர் சேவை",
    kn: "ಸಾರ್ವಜನಿಕ ದರ್ಶನದೊಂದಿಗೆ ಅರೈಯರ್ ಸೇವೈ",
    hi: "सार्वजनिक दर्शन के साथ अरैयर् सेवै",
    te: "సర్వదర్శనంతో అరైయర్ సేవై",
  },
  "Araiyar Sevai and Thiruppaavadai Goshti": {
    ta: "அரையர் சேவை மற்றும் திருப்பாவாடை கோஷ்டி",
    kn: "ಅರೈಯರ್ ಸೇವೈ ಮತ್ತು ತಿರುಪ್ಪಾವಾಡೈ ಗೋಷ್ಠಿ",
    hi: "अरैयर् सेवै और तिरुप्पावाडै गोष्ठी",
    te: "అరైయర్ సేవై మరియు తిరుప్పావాడై గోష్ఠి",
  },
  "Screen for Alankaram and the offering": {
    ta: "அலங்காரம் மற்றும் அமுது செய்தலுக்குத் திரை",
    kn: "ಅಲಂಕಾರ ಮತ್ತು ನಿವೇದನೆಗಾಗಿ ಪರದೆ",
    hi: "अलंकारम् और निवेदन के लिए पर्दा",
    te: "అలంకారం మరియు నివేదన కోసం తెర",
  },
  "Screen for the Velli Chambaa offering": {
    ta: "வெள்ளிச் சம்பா அமுது செய்தலுக்குத் திரை",
    kn: "ವೆಳ್ಳಿ ಚಂಬಾ ನಿವೇದನೆಗಾಗಿ ಪರದೆ",
    hi: "वेळ्ळि चम्बा निवेदन के लिए पर्दा",
    te: "వెళ్ళి చంబా నివేదన కోసం తెర",
  },
  "Public darshan and Ubayadharar Mariyadhai (sponsor honours)": {
    ta: "பொது தரிசனம் மற்றும் உபயதாரர் மரியாதை",
    kn: "ಸಾರ್ವಜನಿಕ ದರ್ಶನ ಮತ್ತು ಉಭಯದಾರರ ಮರ್ಯಾದೆ (ದಾನಿಗಳಿಗೆ ಗೌರವ)",
    hi: "सार्वजनिक दर्शन और उभयदार मर्यादा (दानदाताओं का सम्मान)",
    te: "సర్వదర్శనం మరియు ఉభయదారుల మర్యాద (దాతలకు సన్మానం)",
  },
  "Ubayadharar Mariyadhai (sponsor honours)": {
    ta: "உபயதாரர் மரியாதை",
    kn: "ಉಭಯದಾರರ ಮರ್ಯಾದೆ (ದಾನಿಗಳಿಗೆ ಗೌರವ)",
    hi: "उभयदार मर्यादा (दानदाताओं का सम्मान)",
    te: "ఉభయదారుల మర్యాద (దాతలకు సన్మానం)",
  },
  "Screen for the next procession": {
    ta: "அடுத்த புறப்பாட்டிற்குத் திரை",
    kn: "ಮುಂದಿನ ಮೆರವಣಿಗೆಗಾಗಿ ಪರದೆ",
    hi: "अगली शोभायात्रा के लिए पर्दा",
    te: "తదుపరి ఊరేగింపు కోసం తెర",
  },
  "Namperumal starts from Arjuna Mandapam": {
    ta: "நம்பெருமாள் அர்ஜுன மண்டபத்திலிருந்து புறப்பாடு",
    kn: "ನಂಪೆರುಮಾಳ್ ಅರ್ಜುನ ಮಂಟಪದಿಂದ ಹೊರಡುವಿಕೆ",
    hi: "नम्पेरुमाल का अर्जुन मण्डपम् से प्रस्थान",
    te: "నంపెరుమాళ్ అర్జున మండపం నుండి బయలుదేరుట",
  },
  "Namperumal reaches Moolasthanam": {
    ta: "நம்பெருமாள் மூலஸ்தானம் சேருதல்",
    kn: "ನಂಪೆರುಮಾಳ್ ಮೂಲಸ್ಥಾನ ತಲುಪುವಿಕೆ",
    hi: "नम्पेरुमाल का मूलस्थानम् पहुँचना",
    te: "నంపెరుమాళ్ మూలస్థానం చేరుట",
  },
  "Namperumal leaves Moolasthanam in Nachiyar Thirukkolam": {
    ta: "நம்பெருமாள் நாச்சியார் திருக்கோலத்தில் மூலஸ்தானத்திலிருந்து புறப்பாடு",
    kn: "ನಂಪೆರುಮಾಳ್ ನಾಚ್ಚಿಯಾರ್ ತಿರುಕ್ಕೋಲದಲ್ಲಿ ಮೂಲಸ್ಥಾನದಿಂದ ಹೊರಡುವಿಕೆ",
    hi: "नाच्चियार् तिरुक्कोलम् में नम्पेरुमाल का मूलस्थानम् से प्रस्थान",
    te: "నాచ్చియార్ తిరుక్కోలంలో నంపెరుమాళ్ మూలస్థానం నుండి బయలుదేరుట",
  },
  "Arrival at Arjuna Mandapam": {
    ta: "அர்ஜுன மண்டபம் சேருதல்",
    kn: "ಅರ್ಜುನ ಮಂಟಪಕ್ಕೆ ಆಗಮನ",
    hi: "अर्जुन मण्डपम् में आगमन",
    te: "అర్జున మండపానికి రాక",
  },
  "Departure from Arjuna Mandapam": {
    ta: "அர்ஜுன மண்டபத்திலிருந்து புறப்பாடு",
    kn: "ಅರ್ಜುನ ಮಂಟಪದಿಂದ ನಿರ್ಗಮನ",
    hi: "अर्जुन मण्डपम् से प्रस्थान",
    te: "అర్జున మండపం నుండి బయలుదేరుట",
  },
  "Arrival at Ariyapadal Vasal": {
    ta: "ஆரியபடாள் வாசல் சேருதல்",
    kn: "ಆರಿಯಪಡಾಳ್ ವಾಸಲ್‌ಗೆ ಆಗಮನ",
    hi: "आरियपडाळ् वासल् पर आगमन",
    te: "ఆరియపడాళ్ వాసల్‌కు రాక",
  },
  "Via Thirukkottara Prakaram to Garuda Mandapam": {
    ta: "திருக்கொட்டாரப் பிராகாரம் வழியாகக் கருட மண்டபம்",
    kn: "ತಿರುಕ್ಕೊಟ್ಟಾರ ಪ್ರಾಕಾರದ ಮೂಲಕ ಗರುಡ ಮಂಟಪಕ್ಕೆ",
    hi: "तिरुक्कोट्टार प्राकारम् होते हुए गरुड मण्डपम् तक",
    te: "తిరుక్కొట్టార ప్రాకారం మీదుగా గరుడ మండపానికి",
  },
  "After honours to the Azhwars, departure from Garuda Mandapam": {
    ta: "ஆழ்வார்களுக்கு மரியாதைக்குப் பின், கருட மண்டபத்திலிருந்து புறப்பாடு",
    kn: "ಆಳ್ವಾರರಿಗೆ ಮರ್ಯಾದೆಯ ನಂತರ, ಗರುಡ ಮಂಟಪದಿಂದ ನಿರ್ಗಮನ",
    hi: "आळ्वारों के सम्मान के बाद, गरुड मण्डपम् से प्रस्थान",
    te: "ఆళ్వార్లకు మర్యాద తర్వాత, గరుడ మండపం నుండి బయలుదేరుట",
  },
  "Return to Moolasthanam": {
    ta: "மூலஸ்தானம் திரும்புதல்",
    kn: "ಮೂಲಸ್ಥಾನಕ್ಕೆ ಹಿಂತಿರುಗುವಿಕೆ",
    hi: "मूलस्थानम् में वापसी",
    te: "మూలస్థానానికి తిరిగి రాక",
  },
  "Namperumal leaves Moolasthanam in Rathnangi": {
    ta: "நம்பெருமாள் ரத்னாங்கியில் மூலஸ்தானத்திலிருந்து புறப்பாடு",
    kn: "ನಂಪೆರುಮಾಳ್ ರತ್ನಾಂಗಿಯಲ್ಲಿ ಮೂಲಸ್ಥಾನದಿಂದ ಹೊರಡುವಿಕೆ",
    hi: "रत्नांगी में नम्पेरुमाल का मूलस्थानम् से प्रस्थान",
    te: "రత్నాంగిలో నంపెరుమాళ్ మూలస్థానం నుండి బయలుదేరుట",
  },
  "Paramapada Vasal opens (Vrischika Lagnam)": {
    ta: "பரமபத வாசல் திறப்பு (விருச்சிக லக்னம்)",
    kn: "ಪರಮಪದ ವಾಸಲ್ ತೆರೆಯುವಿಕೆ (ವೃಶ್ಚಿಕ ಲಗ್ನ)",
    hi: "परमपद वासल् का खुलना (वृश्चिक लग्न)",
    te: "పరమపద వాసల్ తెరచుట (వృశ్చిక లగ్నం)",
  },
  "Paramapada Vasal opens": {
    ta: "பரமபத வாசல் திறப்பு",
    kn: "ಪರಮಪದ ವಾಸಲ್ ತೆರೆಯುವಿಕೆ",
    hi: "परमपद वासल् का खुलना",
    te: "పరమపద వాసల్ తెరచుట",
  },
  "Namperumal enters Thirukkottagai": {
    ta: "நம்பெருமாள் திருக்கொட்டகை எழுந்தருளுதல்",
    kn: "ನಂಪೆರುಮಾಳ್ ತಿರುಕ್ಕೊಟ್ಟಗೈ ಪ್ರವೇಶ",
    hi: "नम्पेरुमाल का तिरुक्कोट्टगै में प्रवेश",
    te: "నంపెరుమాళ్ తిరుక్కొట్టగై ప్రవేశం",
  },
  "Saadharaa Mariyadhai": { ta: "சாதரா மரியாதை", kn: "ಸಾದರಾ ಮರ್ಯಾದೆ", hi: "सादरा मर्यादा", te: "సాదరా మర్యాద" },
  "Arrival at Thirumamani Asthana Mandapam": {
    ta: "திருமாமணி ஆஸ்தான மண்டபம் சேருதல்",
    kn: "ತಿರುಮಾಮಣಿ ಆಸ್ಥಾನ ಮಂಟಪಕ್ಕೆ ಆಗಮನ",
    hi: "तिरुमामणि आस्थान मण्डपम् में आगमन",
    te: "తిరుమామణి ఆస్థాన మండపానికి రాక",
  },
  "Arrival at Thirumamani Asthana Mandapam (Vairamudi Sevai begins after arrival)": {
    ta: "திருமாமணி ஆஸ்தான மண்டபம் சேருதல் (சேர்ந்த பின் வைரமுடி சேவை தொடங்கும்)",
    kn: "ತಿರುಮಾಮಣಿ ಆಸ್ಥಾನ ಮಂಟಪಕ್ಕೆ ಆಗಮನ (ಆಗಮನದ ನಂತರ ವೈರಮುಡಿ ಸೇವೈ ಆರಂಭ)",
    hi: "तिरुमामणि आस्थान मण्डपम् में आगमन (आगमन के बाद वैरमुडि सेवै आरम्भ)",
    te: "తిరుమామణి ఆస్థాన మండపానికి రాక (రాక తర్వాత వైరముడి సేవై ప్రారంభం)",
  },
  "Public darshan": { ta: "பொது தரிசனம்", kn: "ಸಾರ್ವಜನಿಕ ದರ್ಶನ", hi: "सार्वजनिक दर्शन", te: "సర్వదర్శనం" },
  "Departure from Thirumamani Mandapam": {
    ta: "திருமாமணி மண்டபத்திலிருந்து புறப்பாடு",
    kn: "ತಿರುಮಾಮಣಿ ಮಂಟಪದಿಂದ ನಿರ್ಗಮನ",
    hi: "तिरुमामणि मण्डपम् से प्रस्थान",
    te: "తిరుమామణి మండపం నుండి బయలుదేరుట",
  },
  "Veenai Ekantham": { ta: "வீணை ஏகாந்தம்", kn: "ವೀಣೆ ಏಕಾಂತ", hi: "वीणा एकान्तम्", te: "వీణ ఏకాంతం" },
  "Namperumal leaves Moolasthanam": {
    ta: "நம்பெருமாள் மூலஸ்தானத்திலிருந்து புறப்பாடு",
    kn: "ನಂಪೆರುಮಾಳ್ ಮೂಲಸ್ಥಾನದಿಂದ ಹೊರಡುವಿಕೆ",
    hi: "नम्पेरुमाल का मूलस्थानम् से प्रस्थान",
    te: "నంపెరుమాళ్ మూలస్థానం నుండి బయలుదేరుట",
  },
  "Namperumal leaves Santhanu Mandapam on the horse vahanam": {
    ta: "நம்பெருமாள் குதிரை வாகனத்தில் சந்தனு மண்டபத்திலிருந்து புறப்பாடு",
    kn: "ನಂಪೆರುಮಾಳ್ ಕುದುರೆ ವಾಹನದಲ್ಲಿ ಸಂತನು ಮಂಟಪದಿಂದ ಹೊರಡುವಿಕೆ",
    hi: "अश्व वाहनम् पर नम्पेरुमाल का सन्तनु मण्डपम् से प्रस्थान",
    te: "అశ్వ వాహనంపై నంపెరుమాళ్ సంతను మండపం నుండి బయలుదేరుట",
  },
  "Vaiyaali and associated rites": {
    ta: "வையாளி மற்றும் அதைச் சார்ந்த சடங்குகள்",
    kn: "ವೈಯಾಳಿ ಮತ್ತು ಸಂಬಂಧಿತ ವಿಧಿಗಳು",
    hi: "वैयाळि और सम्बन्धित विधियाँ",
    te: "వైయాళి మరియు సంబంధిత విధులు",
  },
  "Theerthavari at Chandra Pushkarani": {
    ta: "சந்திர புஷ்கரணியில் தீர்த்தவாரி",
    kn: "ಚಂದ್ರ ಪುಷ್ಕರಣಿಯಲ್ಲಿ ತೀರ್ಥವಾರಿ",
    hi: "चंद्र पुष्करिणी में तीर्थवारी",
    te: "చంద్ర పుష్కరిణిలో తీర్థవారి",
  },
  Thirumanjanam: { ta: "திருமஞ்சனம்", kn: "ತಿರುಮಂಜನಂ", hi: "तिरुमंजनम्", te: "తిరుమంజనం" },
  "Sacred tulasi distribution and Theertha Goshti": {
    ta: "திருத்துழாய் விநியோகம் மற்றும் தீர்த்த கோஷ்டி",
    kn: "ತುಳಸಿ ಪ್ರಸಾದ ವಿತರಣೆ ಮತ್ತು ತೀರ್ಥ ಗೋಷ್ಠಿ",
    hi: "पवित्र तुलसी वितरण और तीर्थ गोष्ठी",
    te: "తులసి ప్రసాద వితరణ మరియు తీర్థ గోష్ఠి",
  },
  "Namperumal leaves Thirumamani Mandapam": {
    ta: "நம்பெருமாள் திருமாமணி மண்டபத்திலிருந்து புறப்பாடு",
    kn: "ನಂಪೆರುಮಾಳ್ ತಿರುಮಾಮಣಿ ಮಂಟಪದಿಂದ ಹೊರಡುವಿಕೆ",
    hi: "नम्पेरुमाल का तिरुमामणि मण्डपम् से प्रस्थान",
    te: "నంపెరుమాళ్ తిరుమామణి మండపం నుండి బయలుదేరుట",
  },
  "After recitations and honours for the Azhwars and Acharyas, Namperumal reaches Moolasthanam": {
    ta: "ஆழ்வார், ஆசாரியர்களுக்குப் பாராயணம், மரியாதைக்குப் பின் நம்பெருமாள் மூலஸ்தானம் சேருதல்",
    kn: "ಆಳ್ವಾರರು ಮತ್ತು ಆಚಾರ್ಯರಿಗೆ ಪಾರಾಯಣ ಮತ್ತು ಮರ್ಯಾದೆಯ ನಂತರ, ನಂಪೆರುಮಾಳ್ ಮೂಲಸ್ಥಾನ ತಲುಪುವಿಕೆ",
    hi: "आळ्वारों और आचार्यों के लिए पाठ और सम्मान के बाद, नम्पेरुमाल का मूलस्थानम् पहुँचना",
    te: "ఆళ్వార్లు, ఆచార్యులకు పారాయణం మరియు మర్యాద తర్వాత, నంపెరుమాళ్ మూలస్థానం చేరుట",
  },
  "Aravanai puja": { ta: "அரவணை பூஜை", kn: "ಅರವಣೈ ಪೂಜೆ", hi: "अरवणै पूजा", te: "అరవణై పూజ" },
  "Iyarpa Prabandham begins at Moolasthanam": {
    ta: "மூலஸ்தானத்தில் இயற்பா பிரபந்தம் தொடக்கம்",
    kn: "ಮೂಲಸ್ಥಾನದಲ್ಲಿ ಇಯಱ್ಪಾ ಪ್ರಬಂಧ ಆರಂಭ",
    hi: "मूलस्थानम् में इयऱ्पा प्रबंधम् का आरम्भ",
    te: "మూలస్థానంలో ఇయఱ్పా ప్రబంధం ప్రారంభం",
  },
  "Iyarpa Prabandha Sevai at Santhanu Mandapam": {
    ta: "சந்தனு மண்டபத்தில் இயற்பா பிரபந்த சேவை",
    kn: "ಸಂತನು ಮಂಟಪದಲ್ಲಿ ಇಯಱ್ಪಾ ಪ್ರಬಂಧ ಸೇವೈ",
    hi: "सन्तनु मण्डपम् में इयऱ्पा प्रबंध सेवै",
    te: "సంతను మండపంలో ఇయఱ్పా ప్రబంధ సేవై",
  },
  "Thiruvaradhanam and associated rites": {
    ta: "திருவாராதனம் மற்றும் அதைச் சார்ந்த சடங்குகள்",
    kn: "ತಿರುವಾರಾಧನ ಮತ್ತು ಸಂಬಂಧಿತ ವಿಧಿಗಳು",
    hi: "तिरुवाराधनम् और सम्बन्धित विधियाँ",
    te: "తిరువారాధనం మరియు సంబంధిత విధులు",
  },
  Saatrumurai: { ta: "சாற்றுமுறை", kn: "ಸಾಱ್ಱುಮುಱೈ", hi: "साऱ्ऱुमुऱै", te: "సాట్రుముఱై" },
  "Theertham distribution and Goshti": {
    ta: "தீர்த்த விநியோகம் மற்றும் கோஷ்டி",
    kn: "ತೀರ್ಥ ವಿತರಣೆ ಮತ್ತು ಗೋಷ್ಠಿ",
    hi: "तीर्थ वितरण और गोष्ठी",
    te: "తీర్థ వితరణ మరియు గోష్ఠి",
  },

};

const ev = (time: string, text: string): UtsavamEvent => ({ time, text });

const PAGAL_PATHU_COMMON = (screenEnd: string): UtsavamEvent[] => [
  ev("06:30", "Namperumal starts from Moolasthanam"),
  ev("07:30", "Namperumal reaches Arjuna Mandapam"),
  ev("07:30-08:00", "Screen (Thirai)"),
  ev("08:30-13:00", "Araiyar Sevai"),
  ev("13:00-14:00", "Screen for Alankaram and the offering"),
  ev("14:00-15:00", "Thiruppaavadai Goshti"),
  ev("15:00-16:00", "Screen for the Velli Chambaa offering"),
  ev("16:00-18:00", "Public darshan and Ubayadharar Mariyadhai (sponsor honours)"),
  ev(`18:00-${screenEnd}`, "Screen for the next procession"),
  ev("19:30", "Namperumal starts from Arjuna Mandapam"),
  ev("21:45", "Namperumal reaches Moolasthanam"),
];

const PAGAL_PATHU_TWO_SEVAIS = (secondSevai: string): UtsavamEvent[] => [
  ev("06:30", "Namperumal starts from Moolasthanam"),
  ev("07:30", "Namperumal reaches Arjuna Mandapam"),
  ev("07:30-07:45", "Screen (Thirai)"),
  ev("07:45-12:00", "Araiyar Sevai"),
  ev("12:00-13:00", "Screen for Alankaram and the offering"),
  ev("13:00-15:30", secondSevai),
  ev("15:30-16:15", "Thiruppaavadai Goshti"),
  ev("16:15-17:00", "Screen for the Velli Chambaa offering"),
  ev("17:00-18:00", "Public darshan and Ubayadharar Mariyadhai (sponsor honours)"),
  ev("18:00-19:30", "Screen for the next procession"),
  ev("19:30", "Namperumal starts from Arjuna Mandapam"),
  ev("21:45", "Namperumal reaches Moolasthanam"),
];

const RAAPATHU_COMMON = (honours: string): UtsavamEvent[] => [
  ev("12:00", "Namperumal leaves Moolasthanam"),
  ev("13:00", "Paramapada Vasal opens"),
  ev("15:00", "Arrival at Thirumamani Asthana Mandapam"),
  ev("15:00-15:30", "Screen for Alankaram and the offering"),
  ev("15:30-17:00", "Public darshan"),
  ev("17:00-19:00", "Araiyar Sevai"),
  ev("19:00-19:30", "Thiruppaavadai Goshti"),
  ev("19:30-20:00", "Screen for the Velli Chambaa offering"),
  ev("20:00-21:00", honours),
  ev("21:00-21:30", "Screen for the next procession"),
  ev("21:30", "Departure from Thirumamani Mandapam"),
  ev("22:30", "Veenai Ekantham"),
];

const pagal = (date: string, day: number, screenEnd: "19:00" | "19:30", twoSevais?: string): UtsavamDay => ({
  date,
  sections: [
    {
      title: [`Pagal Pathu – Day ${day}`],
      events: twoSevais ? PAGAL_PATHU_TWO_SEVAIS(twoSevais) : PAGAL_PATHU_COMMON(screenEnd),
    },
  ],
});

// Raapathu Days 2, 3, 4, 6 and 9 share one poster: the sponsor honours
// are "with public darshan on 23, 25 and 28 Dec", so not on 21 and 22 Dec.
const raapathu = (date: string, day: number, withDarshan: boolean): UtsavamDay => ({
  date,
  sections: [
    {
      title: [`Raapathu – Day ${day}`],
      paramapadaVasal: "13:00-20:00",
      events: RAAPATHU_COMMON(
        withDarshan
          ? "Public darshan and Ubayadharar Mariyadhai (sponsor honours)"
          : "Ubayadharar Mariyadhai (sponsor honours)"
      ),
    },
  ],
});

export const SRIRANGAM_UTSAVAM_2026: UtsavamDay[] = [
  {
    date: "2026-12-09",
    sections: [
      {
        title: ["Thirunedunthandakam"],
        events: [
          ev("19:00", "Thirunedunthandakam begins in the sanctum"),
          ev("19:45-21:00", "Enactment and commentary at Santhanu Mandapam"),
          ev("21:00-21:30", "Thiruppaniyaram offering"),
          ev("21:30-22:00", "Thiruppaavadai Goshti"),
          ev("22:00-22:30", "Thiruvaradhanam"),
          ev("22:30-23:00", "Special Alankaram from Thirukkottaram"),
          ev("23:00-23:30", "Theertha Goshti"),
        ],
      },
    ],
  },
  {
    date: "2026-12-10",
    sections: [
      {
        title: ["Pagal Pathu – Day 1"],
        events: [
          ev("07:45", "Namperumal starts from Moolasthanam (Dhanur Lagnam)"),
          ev("08:30", "Namperumal reaches Arjuna Mandapam"),
          ev("08:30-09:30", "Screen (Thirai)"),
          ev("09:30-12:00", "Araiyar Sevai"),
          ev("12:00-13:00", "Screen for Alankaram and the offering"),
          ev("14:00-15:00", "Thiruppaavadai Goshti"),
          ev("15:00-16:00", "Screen for the Velli Chambaa offering"),
          ev("16:00-18:00", "Public darshan and Ubayadharar Mariyadhai (sponsor honours)"),
          ev("18:00-19:30", "Screen for the next procession"),
          ev("19:30", "Namperumal starts from Arjuna Mandapam"),
          ev("21:45", "Namperumal reaches Moolasthanam"),
        ],
      },
    ],
  },
  pagal("2026-12-11", 2, "19:00"),
  pagal("2026-12-12", 3, "19:00"),
  pagal("2026-12-13", 4, "19:30", "Second Araiyar Sevai"),
  pagal("2026-12-14", 5, "19:30"),
  pagal("2026-12-15", 6, "19:30"),
  pagal("2026-12-16", 7, "19:30", "Second Araiyar Sevai"),
  pagal("2026-12-17", 8, "19:30", "Second Araiyar Sevai"),
  {
    date: "2026-12-18",
    sections: [
      {
        title: ["Pagal Pathu – Day 9", "Muthukkuri"],
        events: PAGAL_PATHU_TWO_SEVAIS("Second Araiyar Sevai – Muthukkuri"),
      },
    ],
  },
  {
    date: "2026-12-19",
    sections: [
      {
        title: ["Pagal Pathu – Day 10", "Nachiyar Thirukkolam"],
        events: [
          ev("06:00", "Namperumal leaves Moolasthanam in Nachiyar Thirukkolam"),
          ev("07:00", "Arrival at Arjuna Mandapam"),
          ev("07:00-07:30", "Screen (Thirai)"),
          ev("07:30-11:00", "Araiyar Sevai"),
          ev("11:00-11:30", "Screen for Alankaram and the offering"),
          ev("11:30-14:30", "Second Araiyar Sevai – Ravana Vadham"),
          ev("14:30-15:00", "Screen for the Velli Chambaa offering"),
          ev("15:00-16:30", "Public darshan and Ubayadharar Mariyadhai (sponsor honours)"),
          ev("16:30-17:00", "Screen for the next procession"),
          ev("17:00", "Departure from Arjuna Mandapam"),
          ev("17:30", "Arrival at Ariyapadal Vasal"),
          ev("19:00", "Via Thirukkottara Prakaram to Garuda Mandapam"),
          ev("20:00", "After honours to the Azhwars, departure from Garuda Mandapam"),
          ev("20:30", "Return to Moolasthanam"),
        ],
      },
    ],
  },
  {
    date: "2026-12-20",
    sections: [
      {
        title: ["Vaikuntha Ekadasi", "Raapathu – Day 1", "Rathnangi Sevai"],
        paramapadaVasal: "05:15-22:00",
        events: [
          ev("04:15", "Namperumal leaves Moolasthanam in Rathnangi"),
          ev("05:15", "Paramapada Vasal opens (Vrischika Lagnam)"),
          ev("06:00", "Namperumal enters Thirukkottagai"),
          ev("07:00", "Saadharaa Mariyadhai"),
          ev("08:30", "Arrival at Thirumamani Asthana Mandapam"),
          ev("08:30-09:30", "Screen for Alankaram and the offering"),
          ev("09:30-17:30", "Public darshan"),
          ev("17:30-19:30", "Araiyar Sevai with public darshan"),
          ev("19:30-20:30", "Thiruppaavadai Goshti"),
          ev("20:30-21:30", "Screen for the Velli Chambaa offering"),
          ev("21:30-23:00", "Public darshan and Ubayadharar Mariyadhai (sponsor honours)"),
          ev("23:00-00:00 (+1)", "Screen for the next procession"),
          ev("00:00 (+1)", "Departure from Thirumamani Mandapam"),
          ev("01:15 (+1)", "Veenai Ekantham"),
        ],
      },
    ],
  },
  raapathu("2026-12-21", 2, false),
  raapathu("2026-12-22", 3, false),
  raapathu("2026-12-23", 4, true),
  {
    date: "2026-12-24",
    sections: [
      {
        title: ["Raapathu – Day 5", "Vairamudi Sevai"],
        paramapadaVasal: "13:00-20:00",
        events: RAAPATHU_COMMON("Public darshan and Ubayadharar Mariyadhai (sponsor honours)").map((e) =>
          e.text === "Arrival at Thirumamani Asthana Mandapam"
            ? ev(e.time, "Arrival at Thirumamani Asthana Mandapam (Vairamudi Sevai begins after arrival)")
            : e
        ),
      },
    ],
  },
  raapathu("2026-12-25", 6, true),
  {
    date: "2026-12-26",
    sections: [
      {
        title: ["Raapathu – Day 7", "Thirukkaithala Sevai"],
        paramapadaVasal: "16:00-21:00",
        events: [
          ev("15:00", "Namperumal leaves Moolasthanam"),
          ev("16:00", "Paramapada Vasal opens"),
          ev("17:45", "Arrival at Thirumamani Asthana Mandapam"),
          ev("18:00-18:15", "Thirukkaithala Sevai"),
          ev("18:15-18:30", "Screen for Alankaram and the offering"),
          ev("18:30-21:30", "Araiyar Sevai"),
          ev("21:30-22:00", "Thiruppaavadai Goshti"),
          ev("22:00-22:30", "Screen for the Velli Chambaa offering"),
          ev("22:30-23:00", "Public darshan and Ubayadharar Mariyadhai (sponsor honours)"),
          ev("23:00-23:30", "Screen for the next procession"),
          ev("23:30", "Departure from Thirumamani Mandapam"),
          ev("00:45 (+1)", "Veenai Ekantham"),
        ],
      },
    ],
  },
  {
    date: "2026-12-27",
    sections: [
      {
        title: ["Raapathu – Day 8", "Thirumangai Mannan Vedupari"],
        paramapadaVasal: "closed",
        events: [
          ev("17:00", "Namperumal leaves Santhanu Mandapam on the horse vahanam"),
          ev("17:30-18:00", "Vaiyaali and associated rites"),
          ev("19:30", "Arrival at Thirumamani Asthana Mandapam"),
          ev("19:30-20:00", "Screen for Alankaram and the offering"),
          ev("20:15-21:30", "Araiyar Sevai"),
          ev("21:30-22:00", "Screen for the Velli Chambaa offering"),
          ev("22:30-23:00", "Screen for the next procession"),
          ev("23:00", "Departure from Thirumamani Mandapam"),
          ev("00:15 (+1)", "Veenai Ekantham"),
        ],
      },
    ],
  },
  raapathu("2026-12-28", 9, true),
  {
    date: "2026-12-29",
    sections: [
      {
        title: ["Raapathu – Day 10", "Theerthavari and Thirumanjanam"],
        paramapadaVasal: "10:30-21:00",
        events: [
          ev("09:30", "Namperumal leaves Moolasthanam"),
          ev("10:30", "Paramapada Vasal opens"),
          ev("11:00", "Theerthavari at Chandra Pushkarani"),
          ev("13:00", "Arrival at Thirumamani Asthana Mandapam"),
          ev("13:00-13:30", "Screen (Thirai)"),
          ev("13:30-18:30", "Public darshan"),
          ev("18:30-20:30", "Thirumanjanam"),
          ev("20:30-23:00", "Screen for Alankaram and the offering"),
          ev("23:00-03:00 (+1)", "Araiyar Sevai and Thiruppaavadai Goshti"),
        ],
      },
    ],
  },
  {
    date: "2026-12-30",
    sections: [
      {
        title: ["Nammalvar Moksham", "Thiruvaaymozhi Thirunaal Saatrumurai"],
        events: [
          ev("03:00-04:00", "Screen for the Velli Chambaa offering"),
          ev("04:00-06:00", "Public darshan"),
          ev("06:00-07:00", "Nammalvar Moksham"),
          ev("07:00-08:00", "Sacred tulasi distribution and Theertha Goshti"),
          ev("08:00-09:00", "Public darshan and Ubayadharar Mariyadhai (sponsor honours)"),
          ev("09:00-09:30", "Screen for the next procession"),
          ev("09:30", "Namperumal leaves Thirumamani Mandapam"),
          ev("10:30", "After recitations and honours for the Azhwars and Acharyas, Namperumal reaches Moolasthanam"),
          ev("11:00", "Aravanai puja"),
        ],
      },
      {
        title: ["Iyarpa Saatrumurai"],
        events: [
          ev("20:30-21:00", "Iyarpa Prabandham begins at Moolasthanam"),
          ev("21:00-02:00 (+1)", "Iyarpa Prabandha Sevai at Santhanu Mandapam"),
          ev("02:00-04:00 (+1)", "Thiruvaradhanam and associated rites"),
          ev("04:00-05:00 (+1)", "Saatrumurai"),
          ev("05:00-06:00 (+1)", "Theertham distribution and Goshti"),
        ],
      },
    ],
  },
];

/** `key` in `language`; English (null) as stored, and an unmapped key degrades to English, never blank. */
export function utsavamText(key: string, language: LanguageCode | null): string {
  return language ? PHRASES[key]?.[language] ?? key : key;
}

/** Whether `key` has a translation in every language -- lets tests enforce it. */
export function isKnownUtsavamPhrase(key: string): boolean {
  return key in PHRASES;
}

/** The block's own labels, as PHRASES keys. */
export const UTSAVAM_LABELS = {
  heading: "Srirangam · Adhyayana Utsavam",
  vasalOpen: "Paramapada Vasal open",
  vasalClosed: "Paramapada Vasal is closed",
  timesNote: "Temple times, Indian Standard Time. (+1): after midnight, the next day.",
} as const;

/** The schedule for `dateKey` (YYYY-MM-DD), or null on a day the utsavam has none. */
export function srirangamUtsavamFor(
  dateKey: string,
  days: UtsavamDay[] = SRIRANGAM_UTSAVAM_2026
): UtsavamDay | null {
  return days.find((d) => d.date === dateKey) ?? null;
}
