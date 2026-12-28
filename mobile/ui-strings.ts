import { useLanguage } from "./language-context.ts";
import type { LanguageCode } from "./content-lib/preferences.ts";

/**
 * App-chrome (navigation labels, buttons, headings, empty states)
 * translated strings -- distinct from content-lib/i18n.ts, which
 * localizes the actual book/temple/chapter TEXT records carry. Content
 * language and UI language are the same single `language` preference
 * (LanguageProvider) -- this module just covers the surrounding frame
 * the content sits in, so picking Tamil/Kannada/Hindi translates the
 * whole app, not only the prose.
 *
 * Same three languages as content translation (ta/kn/hi), English
 * (`language === null`) as the untranslated base -- every key must have
 * all four so there's never a silent fallback to the wrong script.
 */
interface UiStringEntry {
  en: string;
  ta: string;
  kn: string;
  hi: string;
  te: string;
}

const UI_STRINGS = {
  pushTitle: {"en": "Announcement notifications", "ta": "அறிவிப்பு நினைவூட்டல்கள்", "kn": "ಪ್ರಕಟಣೆ ಸೂಚನೆಗಳು", "hi": "घोषणाओं की सूचनाएँ", "te": "ప్రకటనల నోటిఫికేషన్లు"},
  pushDescription: {"en": "Receive new announcements on your phone. Translations use your selected language when available. This is optional.", "ta": "புதிய அறிவிப்புகளை உங்கள் கைப்பேசியில் பெறலாம். மொழிபெயர்ப்பு உள்ளபோது நீங்கள் தேர்ந்தெடுத்த மொழியில் காட்டப்படும். இது விருப்பத்திற்குரியது.", "kn": "ಹೊಸ ಪ್ರಕಟಣೆಗಳನ್ನು ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಪಡೆಯಿರಿ. ಲಭ್ಯವಿದ್ದಾಗ ನೀವು ಆಯ್ಕೆಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ. ಇದು ಐಚ್ಛಿಕ.", "hi": "अपने फ़ोन पर नई घोषणाओं की सूचनाएँ पाएँ। अनुवाद उपलब्ध होने पर आपकी चुनी हुई भाषा में दिखेगा। यह वैकल्पिक है।", "te": "మీ ఫోన్‌లో కొత్త ప్రకటనలను పొందండి. అనువాదం అందుబాటులో ఉన్నప్పుడు మీరు ఎంచుకున్న భాషలో చూపబడుతుంది. ఇది ఐచ్ఛికం."},
  pushEnable: {"en": "Enable notifications", "ta": "அறிவிப்புகளை இயக்கவும்", "kn": "ಸೂಚನೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ", "hi": "सूचनाएँ चालू करें", "te": "నోటిఫికేషన్లను ప్రారంభించండి"},
  pushDisable: {"en": "Turn off notifications", "ta": "அறிவிப்புகளை நிறுத்தவும்", "kn": "ಸೂಚನೆಗಳನ್ನು ನಿಲ್ಲಿಸಿ", "hi": "सूचनाएँ बंद करें", "te": "నోటిఫికేషన్లను ఆపివేయండి"},
  pushEnabled: {"en": "Notifications are on.", "ta": "அறிவிப்புகள் இயக்கப்பட்டுள்ளன.", "kn": "ಸೂಚನೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ.", "hi": "सूचनाएँ चालू हैं।", "te": "నోటిఫికేషన్లు ప్రారంభించబడ్డాయి."},
  pushDisabled: {"en": "Notifications are off.", "ta": "அறிவிப்புகள் நிறுத்தப்பட்டுள்ளன.", "kn": "ಸೂಚನೆಗಳು ನಿಷ್ಕ್ರಿಯವಾಗಿವೆ.", "hi": "सूचनाएँ बंद हैं।", "te": "నోటిఫికేషన్లు ఆపివేయబడ్డాయి."},
  pushDenied: {"en": "Allow notifications in your phone settings to receive announcements.", "ta": "அறிவிப்புகளைப் பெற உங்கள் கைப்பேசி அமைப்புகளில் அனுமதி அளிக்கவும்.", "kn": "ಪ್ರಕಟಣೆಗಳನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಸೂಚನೆಗಳಿಗೆ ಅನುಮತಿ ನೀಡಿ.", "hi": "घोषणाओं की सूचनाएँ पाने के लिए अपने फ़ोन की सेटिंग्स में अनुमति दें।", "te": "ప్రకటనలను పొందడానికి మీ ఫోన్ సెట్టింగ్‌లలో నోటిఫికేషన్లకు అనుమతి ఇవ్వండి."},
  pushUnavailable: {"en": "Notifications are not available yet. Please try again later.", "ta": "அறிவிப்புகள் இன்னும் கிடைக்கவில்லை. பின்னர் மீண்டும் முயலவும்.", "kn": "ಸೂಚನೆಗಳು ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "hi": "सूचनाएँ अभी उपलब्ध नहीं हैं। कृपया बाद में फिर प्रयास करें।", "te": "నోటిఫికేషన్లు ఇంకా అందుబాటులో లేవు. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి."},
  pushFailed: {"en": "Could not save your notification preference. Please try again.", "ta": "அறிவிப்பு விருப்பத்தைச் சேமிக்க இயலவில்லை. மீண்டும் முயலவும்.", "kn": "ಸೂಚನೆಗಳ ಆಯ್ಕೆಯನ್ನು ಉಳಿಸಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "hi": "सूचनाओं की पसंद सहेजी नहीं जा सकी। कृपया फिर प्रयास करें।", "te": "నోటిఫికేషన్ల ఎంపికను సేవ్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి."},
  pushOpenSettings: {"en": "Open phone settings", "ta": "கைப்பேசி அமைப்புகளைத் திறக்கவும்", "kn": "ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆಯಿರಿ", "hi": "फ़ोन की सेटिंग्स खोलें", "te": "ఫోన్ సెట్టింగ్‌లను తెరవండి"},
  tabHome: { en: "Home", ta: "முகப்பு", kn: "ಮುಖಪುಟ", hi: "होम", te: "హోమ్" },
  tabDivyaDesams: { en: "Divya Desams", ta: "திவ்ய தேசங்கள்", kn: "ದಿವ್ಯ ದೇಶಗಳು", hi: "दिव्य देशम", te: "దివ్య దేశాలు" },
  tabLibrary: { en: "Library", ta: "நூலகம்", kn: "ಗ್ರಂಥಾಲಯ", hi: "पुस्तकालय", te: "గ్రంథాలయం" },
  /** Library shelf headings: published books, and the author's blog series (Book.kind === "blog"). */
  libraryBooksHeading: { en: "Books", ta: "நூல்கள்", kn: "ಪುಸ್ತಕಗಳು", hi: "पुस्तकें", te: "పుస్తకాలు" },
  libraryBlogsHeading: { en: "Blogs", ta: "வலைப்பதிவுகள்", kn: "ಬ್ಲಾಗ್‌ಗಳು", hi: "ब्लॉग", te: "బ్లాగులు" },
  tabSearch: { en: "Search", ta: "தேடல்", kn: "ಹುಡುಕಾಟ", hi: "खोज", te: "శోధన" },
  tabSettings: { en: "Settings", ta: "அமைப்புகள்", kn: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು", hi: "सेटिंग्स", te: "సెట్టింగ్స్" },

  homeContinueSubtitle: {
    en: "Pick up right where you left off.",
    ta: "நீங்கள் நிறுத்திய இடத்திலிருந்து தொடரவும்.",
    kn: "ನೀವು ನಿಲ್ಲಿಸಿದ ಸ್ಥಳದಿಂದ ಮುಂದುವರಿಸಿ.",
    hi: "जहाँ आपने छोड़ा था वहीं से जारी रखें।",
    te: "మీరు ఎక్కడ ఆపారో అక్కడి నుంచే కొనసాగించండి.",
  },
  homeStartSubtitle: {
    en: "A reference for Divya Desams, the Library, and supporting Knowledge material.",
    ta: "திவ்ய தேசங்கள், நூலகம் மற்றும் துணை அறிவுத் தகவல்களுக்கான ஒரு களஞ்சியம்.",
    kn: "ದಿವ್ಯ ದೇಶಗಳು, ಗ್ರಂಥಾಲಯ ಮತ್ತು ಪೂರಕ ಜ್ಞಾನ ಸಾಮಗ್ರಿಗಳಿಗೆ ಒಂದು ಆಕರ.",
    hi: "दिव्य देशम, पुस्तकालय, और सहायक ज्ञान सामग्री के लिए एक संदर्भ।",
    te: "దివ్య దేశాలు, గ్రంథాలయం మరియు సంబంధిత ఆధ్యాత్మిక సమాచారానికి సమగ్ర వేదిక.",
  },
  homeContinueReadingLabel: {
    en: "Continue Reading",
    ta: "படிப்பைத் தொடரவும்",
    kn: "ಓದುವುದನ್ನು ಮುಂದುವರಿಸಿ",
    hi: "पढ़ना जारी रखें",
    te: "పఠనాన్ని కొనసాగించండి",
  },
  homeGetStartedLabel: { en: "Get Started", ta: "தொடங்குங்கள்", kn: "ಪ್ರಾರಂಭಿಸಿ", hi: "शुरू करें", te: "ప్రారంభించండి" },
  homeBookmarksLabel: { en: "Bookmarks", ta: "புக்மார்க்குகள்", kn: "ಬುಕ್‌ಮಾರ್ಕ್‌ಗಳು", hi: "बुकमार्क", te: "బుక్‌మార్క్‌లు" },
  /**
   * Warm, welcoming time-of-day greetings blending everyday greetings
   * with traditional Sanskrit-rooted salutations (Suprabhatham, Shubha Madhyahnam,
   * Shubha Sandhya, Shubha Ratri) for morning, afternoon, evening, and night.
   */
  homeGreetingMorning: {
    en: "Good morning • Suprabhatham",
    ta: "காலை வணக்கம் • சுப்ரபாதம்",
    kn: "ಶುಭೋದಯ • ಸುಪ್ರಭಾತ",
    hi: "शुभ प्रभात • सुप्रभात",
    te: "శుభోదయం • సుప్రభాతం",
  },
  homeGreetingAfternoon: {
    en: "Good afternoon • Shubha Madhyahnam",
    ta: "மதிய வணக்கம் • சுப மத்யான்னம்",
    kn: "ಶುಭ ಮಧ್ಯಾಹ್ನ",
    hi: "शुभ दोपहर • शुभ मध्याह्न",
    te: "శుభ మధ్యాహ్నం",
  },
  homeGreetingEvening: {
    en: "Good evening • Shubha Sandhya",
    ta: "மாலை வணக்கம் • சுப சந்தியா",
    kn: "ಶುಭ ಸಂಜೆ • ಶುಭ ಸಂಧ್ಯಾ",
    hi: "शुभ संध्या",
    te: "శుభ సాయంత్రం • శుభ సంధ్య",
  },
  homeGreetingNight: {
    en: "Good night • Shubha Ratri",
    ta: "இனிய இரவு • சுப ராத்திரி",
    kn: "ಶುಭ ರಾತ್ರಿ",
    hi: "शुभ रात्रि",
    te: "శుభ రాత్రి",
  },
  homeReaderNoun: { en: "Reader", ta: "வாசகரே", kn: "ಓದುಗರೇ", hi: "पाठक", te: "పాఠకులారా" },
  homeGreetingSubtitle: {
    en: "Your daily companion for scripture and pilgrimage.",
    ta: "வேதநூல்களுக்கும் திருத்தல யாத்திரைக்கும் உங்கள் தினசரித் துணை.",
    kn: "ಗ್ರಂಥಗಳಿಗೂ ತೀರ್ಥಯಾತ್ರೆಗೂ ನಿಮ್ಮ ದೈನಂದಿನ ಒಡನಾಡಿ.",
    hi: "शास्त्र और तीर्थयात्रा के लिए आपका दैनिक साथी।",
    te: "పవిత్ర గ్రంథాలు మరియు పుణ్యక్షేత్ర యాత్రలకు మీ నిత్య సహచరి.",
  },
  homeSpotlightLabel: {
    en: "Divya Desam Spotlight",
    ta: "திவ்ய தேச சிறப்புக் காட்சி",
    kn: "ದಿವ್ಯ ದೇಶ ವಿಶೇಷ ನೋಟ",
    hi: "दिव्य देशम स्पॉटलाइट",
    te: "దివ్య దేశ విశేష దర్శనం",
  },
  /** What's New -- the announcements list (content/announcements.json, content-lib/announcements.ts). */
  whatsNewLabel: { en: "What's New", ta: "புதியவை", kn: "ಹೊಸತೇನು", hi: "नया क्या है", te: "కొత్తవి" },
  whatsNewSubtitle: {
    en: "New books, translations and features on the Vedanta Yojana app and website.",
    ta: "வேதாந்த யோஜனா செயலி மற்றும் இணையதளத்தில் புதிய நூல்கள், மொழிபெயர்ப்புகள் மற்றும் வசதிகள்.",
    kn: "ವೇದಾಂತ ಯೋಜನಾ ಆ್ಯಪ್ ಮತ್ತು ಜಾಲತಾಣದಲ್ಲಿ ಹೊಸ ಪುಸ್ತಕಗಳು, ಅನುವಾದಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳು.",
    hi: "वेदांत योजना ऐप और वेबसाइट पर नई पुस्तकें, अनुवाद और सुविधाएँ।",
    te: "వేదాంత యోజన యాప్ మరియు వెబ్‌సైట్‌లో కొత్త పుస్తకాలు, అనువాదాలు మరియు సౌకర్యాలు.",
  },
  whatsNewSeeAll: {
    en: "See all updates",
    ta: "அனைத்துப் புதுப்பிப்புகளையும் காண்க",
    kn: "ಎಲ್ಲಾ ನವೀಕರಣಗಳನ್ನು ನೋಡಿ",
    hi: "सभी अपडेट देखें",
    te: "అన్ని నవీకరణలను చూడండి",
  },
  whatsNewNewBadge: { en: "New", ta: "புதிது", kn: "ಹೊಸದು", hi: "नया", te: "కొత్తది" },
  whatsNewWatchVideo: { en: "Watch the video", ta: "காணொளியைப் பாருங்கள்", kn: "ವೀಡಿಯೊ ನೋಡಿ", hi: "वीडियो देखें", te: "వీడియో చూడండి" },
  whatsNewAppTag: { en: "App", ta: "செயலி", kn: "ಆ್ಯಪ್", hi: "ऐप", te: "యాప్" },
  whatsNewWebsiteTag: { en: "Website", ta: "இணையதளம்", kn: "ಜಾಲತಾಣ", hi: "वेबसाइट", te: "వెబ్‌సైట్" },
  resumeButtonLabel: { en: "Resume", ta: "தொடரவும்", kn: "ಮುಂದುವರಿಸಿ", hi: "जारी रखें", te: "కొనసాగించండి" },
  homeSankalpamLabel: {
    en: "Sankalpam",
    ta: "சங்கல்பம்",
    kn: "ಸಂಕಲ್ಪ",
    hi: "संकल्प",
    te: "సంకల్పం",
  },
  homeCalendarLabel: {
    en: "Today's Panchangam",
    ta: "இன்றைய பஞ்சாங்கம்",
    kn: "ಇಂದಿನ ಪಂಚಾಂಗ",
    hi: "आज का पंचांग",
    te: "నేటి పంచాంగం",
  },
  /** Labels the Panchangam card's row naming the place the day's figures were computed for -- a Panchangam is location-specific, so "Tithi" alone is an incomplete statement without it. */
  homeCalendarLocationLabel: { en: "Location", ta: "இருப்பிடம்", kn: "ಸ್ಥಳ", hi: "स्थान", te: "స్థలం" },
  homeCalendarSunriseLabel: { en: "Sunrise", ta: "சூரிய உதயம்", kn: "ಸೂರ್ಯೋದಯ", hi: "सूर्योदय", te: "సూర్యోదయం" },
  homeCalendarSunsetLabel: { en: "Sunset", ta: "சூரிய அஸ்தமனம்", kn: "ಸೂರ್ಯಾಸ್ತ", hi: "सूर्यास्त", te: "సూర్యాస్తమయం" },
  homeCalendarRahuKaalamLabel: { en: "Rahu Kaalam", ta: "ராகு காலம்", kn: "ರಾಹು ಕಾಲ", hi: "राहु काल", te: "రాహు కాలం" },
  homeCalendarYamagandamLabel: { en: "Yamagandam", ta: "எமகண்டம்", kn: "ಯಮಗಂಡ ಕಾಲ", hi: "यमगंड काल", te: "యమగండం" },
  homeCalendarGulikaKaalamLabel: { en: "Gulika Kaalam", ta: "குளிகை காலம்", kn: "ಗುಳಿಕ ಕಾಲ", hi: "गुलिक काल", te: "గుళిక కాలం" },
  homeCalendarTithiLabel: { en: "Tithi", ta: "திதி", kn: "ತಿಥಿ", hi: "तिथि", te: "తిథి" },
  homeCalendarNakshatramLabel: { en: "Nakshatram", ta: "நட்சத்திரம்", kn: "ನಕ್ಷತ್ರ", hi: "नक्षत्र", te: "నక్షత్రం" },
  homeCalendarFestivalLabel: { en: "Festival", ta: "விழா", kn: "ಹಬ್ಬ", hi: "पर्व", te: "పండుగ / ఉత్సవం" },
  homeCalendarEkadashiLabel: {
    en: "Upcoming Ekadashi",
    ta: "வரவிருக்கும் ஏகாதசி",
    kn: "ಮುಂಬರುವ ಏಕಾದಶಿ",
    hi: "आगामी एकादशी",
    te: "రాబోయే ఏకాదశి",
  },
  homeCalendarBrowseTitle: {
    en: "Panchangam & Calendar",
    ta: "பஞ்சாங்கம் & காலண்டர்",
    kn: "ಪಂಚಾಂಗ & ಕ್ಯಾಲೆಂಡರ್",
    hi: "पंचांग और कैलेंडर",
    te: "పంచాంగం & క్యాలెండర్",
  },
  homeCalendarBrowseSubtitle: {
    en: "Browse daily tithi, nakshatram, sankalpam, and upcoming observances across dates.",
    ta: "பல்வேறு தேதிகளுக்கான திதி, நட்சத்திரம், சங்கல்பம் மற்றும் நிகழ்வுகளைக் காண்க.",
    kn: "ದಿನಾಂಕಗಳಾದ್ಯಂತ ದಿನನಿತ್ಯದ ತಿಥಿ, ನಕ್ಷತ್ರ, ಸಂಕಲ್ಪ ಮತ್ತು ಮುಂಬರುವ ಆಚರಣೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ.",
    hi: "विभिन्न तिथियों के अनुसार दैनिक तिथि, नक्षत्र, संकल्प और आगामी पर्व देखें।",
    te: "వివిధ తేదీలలో తిథి, నక్షత్రం, సంకల్పం మరియు విశేష ఉత్సవాలను వీక్షించండి.",
  },
  calendarPreviousDay: { en: "Previous Day", ta: "முந்தைய நாள்", kn: "ಹಿಂದಿನ ದಿನ", hi: "पिछला दिन", te: "మునుపటి రోజు" },
  calendarNextDay: { en: "Next Day", ta: "அடுத்த நாள்", kn: "ಮುಂದಿನ ದಿನ", hi: "अगला दिन", te: "తదుపరి రోజు" },
  calendarTodayButton: { en: "Today", ta: "இன்று", kn: "ಇಂದು", hi: "आज", te: "నేడు" },
  calendarPastPassed: { en: "Past", ta: "முடிந்தது", kn: "ಕಳೆದ", hi: "व्यतीत", te: "గడచిన" },
  calendarUpcoming: { en: "Upcoming", ta: "வரவிருக்கும்", kn: "ಮುಂಬರುವ", hi: "आगामी", te: "రాబోయే" },
  /** Labels the computed daily sankalpam inside the Sankalpam box on the days a Tarpana Sankalpam is shown beneath it. */
  /** Shown under today's Sankalpam before sunrise, when it names the previous day's vāsara. */
  sankalpamBeforeSunriseNote: {
    en: "Before sunrise, the Sankalpam gives the previous day's weekday (vāsara): the Hindu day begins at sunrise, not at midnight.",
    ta: "சூரிய உதயத்திற்கு முன், சங்கல்பம் முந்தைய நாளின் கிழமையை (வாசரம்) கூறுகிறது: இந்து நாள் நள்ளிரவில் அல்ல, சூரிய உதயத்தில் தொடங்குகிறது.",
    kn: "ಸೂರ್ಯೋದಯಕ್ಕೆ ಮುಂಚೆ, ಸಂಕಲ್ಪವು ಹಿಂದಿನ ದಿನದ ವಾರವನ್ನು (ವಾಸರ) ಹೇಳುತ್ತದೆ: ಹಿಂದೂ ದಿನವು ಮಧ್ಯರಾತ್ರಿಯಲ್ಲಲ್ಲ, ಸೂರ್ಯೋದಯದಲ್ಲಿ ಆರಂಭವಾಗುತ್ತದೆ.",
    hi: "सूर्योदय से पहले संकल्प पिछले दिन का वार (वासर) बताता है: हिन्दू दिन आधी रात से नहीं, सूर्योदय से आरम्भ होता है।",
    te: "సూర్యోదయానికి ముందు, సంకల్పం మునుపటి రోజు వారాన్ని (వాసరం) చెబుతుంది: హిందూ దినం అర్ధరాత్రి నుండి కాదు, సూర్యోదయం నుండి మొదలవుతుంది.",
  },
  /** Grahaṇam (eclipse) block on the Panchangam calendar. */
  grahanamLunarTitle: { en: "Chandra Grahaṇam (lunar eclipse)", ta: "சந்திர கிரகணம்", kn: "ಚಂದ್ರ ಗ್ರಹಣ", hi: "चन्द्र ग्रहण", te: "చంద్ర గ్రహణం" },
  grahanamSolarTitle: { en: "Sūrya Grahaṇam (solar eclipse)", ta: "சூரிய கிரகணம்", kn: "ಸೂರ್ಯ ಗ್ರಹಣ", hi: "सूर्य ग्रहण", te: "సూర్య గ్రహణం" },
  grahanamKindTotal: { en: "Total", ta: "முழு", kn: "ಪೂರ್ಣ", hi: "पूर्ण", te: "సంపూర్ణ" },
  grahanamKindPartial: { en: "Partial", ta: "பகுதி", kn: "ಭಾಗಶಃ", hi: "आंशिक", te: "పాక్షిక" },
  grahanamKindAnnular: { en: "Annular", ta: "வளைய", kn: "ಕಂಕಣ", hi: "वलयाकार", te: "కంకణ" },
  grahanamKindPenumbral: { en: "Penumbral", ta: "புறநிழல்", kn: "ಉಪಚ್ಛಾಯಾ", hi: "उपच्छाया", te: "ఉపచ్ఛాయ" },
  grahanamElsewhereLabel: { en: "Elsewhere", ta: "பிற இடங்களில்", kn: "ಬೇರೆಡೆ", hi: "अन्य स्थानों पर", te: "ఇతర ప్రదేశాల్లో" },
  grahanamSparsamLabel: { en: "Sparśam (begins)", ta: "ஸ்பர்சம் (தொடக்கம்)", kn: "ಸ್ಪರ್ಶ (ಆರಂಭ)", hi: "स्पर्श (आरम्भ)", te: "స్పర్శ (ప్రారంభం)" },
  grahanamMadhyamLabel: { en: "Madhyam (maximum)", ta: "மத்யம் (உச்சம்)", kn: "ಮಧ್ಯ (ಗರಿಷ್ಠ)", hi: "मध्य (अधिकतम)", te: "మధ్యం (గరిష్ఠం)" },
  grahanamMokshamLabel: { en: "Mokṣam (ends)", ta: "மோக்ஷம் (முடிவு)", kn: "ಮೋಕ್ಷ (ಅಂತ್ಯ)", hi: "मोक्ष (समाप्ति)", te: "మోక్షం (ముగింపు)" },
  grahanamTotalPhaseLabel: { en: "Total phase", ta: "முழு கிரகணம்", kn: "ಪೂರ್ಣ ಗ್ರಹಣ", hi: "पूर्ण ग्रहण", te: "సంపూర్ణ గ్రహణం" },
  grahanamVisibleLabel: { en: "Visible here", ta: "இங்கு தெரியும் நேரம்", kn: "ಇಲ್ಲಿ ಕಾಣುವ ಸಮಯ", hi: "यहाँ दिखाई देगा", te: "ఇక్కడ కనిపించే సమయం" },
  grahanamRasiLabel: { en: "Rāśi", ta: "ராசி", kn: "ರಾಶಿ", hi: "राशि", te: "రాశి" },
  grahanamMoonUnderway: {
    en: "Already underway when the Moon rises here.",
    ta: "இங்கு சந்திரன் உதிக்கும்போதே கிரகணம் நடந்துகொண்டிருக்கும்.",
    kn: "ಇಲ್ಲಿ ಚಂದ್ರೋದಯದ ವೇಳೆಗೆ ಗ್ರಹಣ ಈಗಾಗಲೇ ಆರಂಭವಾಗಿರುತ್ತದೆ.",
    hi: "यहाँ चन्द्रोदय के समय ग्रहण पहले से चल रहा होगा।",
    te: "ఇక్కడ చంద్రోదయ సమయానికే గ్రహణం ప్రారంభమై ఉంటుంది.",
  },
  grahanamSunUnderway: {
    en: "Already underway when the Sun rises here.",
    ta: "இங்கு சூரியன் உதிக்கும்போதே கிரகணம் நடந்துகொண்டிருக்கும்.",
    kn: "ಇಲ್ಲಿ ಸೂರ್ಯೋದಯದ ವೇಳೆಗೆ ಗ್ರಹಣ ಈಗಾಗಲೇ ಆರಂಭವಾಗಿರುತ್ತದೆ.",
    hi: "यहाँ सूर्योदय के समय ग्रहण पहले से चल रहा होगा।",
    te: "ఇక్కడ సూర్యోదయ సమయానికే గ్రహణం ప్రారంభమై ఉంటుంది.",
  },
  grahanamMoonSets: {
    en: "The Moon sets here before the eclipse ends.",
    ta: "கிரகணம் முடிவதற்கு முன் இங்கு சந்திரன் அஸ்தமிக்கும்.",
    kn: "ಗ್ರಹಣ ಮುಗಿಯುವ ಮೊದಲೇ ಇಲ್ಲಿ ಚಂದ್ರ ಅಸ್ತಮಿಸುತ್ತಾನೆ.",
    hi: "ग्रहण समाप्त होने से पहले यहाँ चन्द्रमा अस्त हो जाएगा।",
    te: "గ్రహణం ముగియకముందే ఇక్కడ చంద్రుడు అస్తమిస్తాడు.",
  },
  grahanamSunSets: {
    en: "The Sun sets here before the eclipse ends.",
    ta: "கிரகணம் முடிவதற்கு முன் இங்கு சூரியன் அஸ்தமிக்கும்.",
    kn: "ಗ್ರಹಣ ಮುಗಿಯುವ ಮೊದಲೇ ಇಲ್ಲಿ ಸೂರ್ಯ ಅಸ್ತಮಿಸುತ್ತಾನೆ.",
    hi: "ग्रहण समाप्त होने से पहले यहाँ सूर्य अस्त हो जाएगा।",
    te: "గ్రహణం ముగియకముందే ఇక్కడ సూర్యుడు అస్తమిస్తాడు.",
  },
  /** The owner's guidance (23 Nov 2026), shown with every eclipse. */
  grahanamGuidance: {
    en: "Chant Sri Vishnu Sahasranamam during the grahaṇam. Before it begins, place darbha grass in the fridge and on other perishable food.",
    ta: "கிரகண காலத்தில் ஸ்ரீ விஷ்ணு ஸஹஸ்ரநாமம் பாராயணம் செய்யுங்கள். கிரகணம் தொடங்கும் முன், குளிர்சாதனப் பெட்டியினுள்ளும் கெட்டுப்போகும் பிற உணவுப் பொருட்களின் மீதும் தர்ப்பம் வையுங்கள்.",
    kn: "ಗ್ರಹಣದ ಸಮಯದಲ್ಲಿ ಶ್ರೀ ವಿಷ್ಣು ಸಹಸ್ರನಾಮವನ್ನು ಪಠಿಸಿ. ಗ್ರಹಣ ಆರಂಭವಾಗುವ ಮೊದಲು, ಫ್ರಿಜ್‌ನೊಳಗೆ ಮತ್ತು ಹಾಳಾಗುವ ಇತರ ಆಹಾರ ಪದಾರ್ಥಗಳ ಮೇಲೆ ದರ್ಭೆಯನ್ನು ಇಡಿ.",
    hi: "ग्रहण के समय श्री विष्णु सहस्रनाम का पाठ करें। ग्रहण आरम्भ होने से पहले फ्रिज में और जल्दी खराब होने वाले अन्य खाद्य पदार्थों पर दर्भ रखें।",
    te: "గ్రహణ సమయంలో శ్రీ విష్ణు సహస్రనామం పారాయణం చేయండి. గ్రహణం ప్రారంభమయ్యే ముందు, ఫ్రిజ్‌లో మరియు త్వరగా పాడయ్యే ఇతర ఆహార పదార్థాల పైన దర్భను ఉంచండి.",
  },
  sankalpamDailyLabel: { en: "Daily", ta: "தினசரி", kn: "ದೈನಂದಿನ", hi: "दैनिक", te: "రోజువారీ" },
  padukaTarpanamLabel: {
    en: "Tarpana Sankalpam",
    ta: "தர்ப்பண சங்கல்பம்",
    kn: "ತರ್ಪಣ ಸಂಕಲ್ಪ",
    hi: "तर्पण संकल्प",
    te: "తర్పణ సంకల్పం",
  },
  calendarLoading: {
    en: "Loading Panchangam...",
    ta: "பஞ்சாங்கம் ஏற்றப்படுகிறது...",
    kn: "ಪಂಚಾಂಗ ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    hi: "पंचांग लोड हो रहा है...",
    te: "పంచాంగం లోడ్ అవుతోంది...",
  },
  homeLocationUnavailable: {
    en: "Enable location access, or choose a city, for today's Panchangam",
    ta: "இன்றைய பஞ்சாங்கத்திற்கு இருப்பிட அணுகலை இயக்கவும் அல்லது ஒரு நகரத்தைத் தேர்ந்தெடுக்கவும்",
    kn: "ಇಂದಿನ ಪಂಚಾಂಗಕ್ಕಾಗಿ ಸ್ಥಳ ಪ್ರವೇಶವನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ ಅಥವಾ ಒಂದು ನಗರವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    hi: "आज के पंचांग के लिए स्थान एक्सेस चालू करें या कोई शहर चुनें",
    te: "నేటి పంచాంగం కొరకు లొకేషన్ అనుమతిని ప్రారంభించండి లేదా ఒక నగరాన్ని ఎంచుకోండి",
  },
  panchangamChangePlace: { en: "Change", ta: "மாற்று", kn: "ಬದಲಿಸಿ", hi: "बदलें", te: "మార్చు" },
  panchangamChoosePlace: {
    en: "Choose a city",
    ta: "நகரத்தைத் தேர்ந்தெடுக்கவும்",
    kn: "ನಗರವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    hi: "शहर चुनें",
    te: "నగరాన్ని ఎంచుకోండి",
  },
  panchangamPlaceSearchPlaceholder: {
    en: "Search for a city or town",
    ta: "நகரம் அல்லது ஊரைத் தேடுங்கள்",
    kn: "ನಗರ ಅಥವಾ ಊರನ್ನು ಹುಡುಕಿ",
    hi: "शहर या कस्बा खोजें",
    te: "నగరం లేదా ఊరిని వెతకండి",
  },
  panchangamUseMyLocation: {
    en: "Use my location",
    ta: "என் இருப்பிடத்தைப் பயன்படுத்து",
    kn: "ನನ್ನ ಸ್ಥಳವನ್ನು ಬಳಸಿ",
    hi: "मेरा स्थान उपयोग करें",
    te: "నా స్థానాన్ని ఉపయోగించు",
  },
  panchangamPlaceHint: {
    en: "If your town isn't listed, choose the nearest city.",
    ta: "உங்கள் ஊர் பட்டியலில் இல்லையெனில், அருகிலுள்ள நகரத்தைத் தேர்ந்தெடுக்கவும்.",
    kn: "ನಿಮ್ಮ ಊರು ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲದಿದ್ದರೆ, ಹತ್ತಿರದ ನಗರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    hi: "यदि आपका कस्बा सूची में नहीं है, तो निकटतम शहर चुनें।",
    te: "మీ ఊరు జాబితాలో లేకపోతే, సమీప నగరాన్ని ఎంచుకోండి.",
  },
  panchangamNoPlaces: {
    en: "No matching places",
    ta: "பொருந்தும் இடங்கள் இல்லை",
    kn: "ಹೊಂದುವ ಸ್ಥಳಗಳಿಲ್ಲ",
    hi: "कोई मिलता-जुलता स्थान नहीं",
    te: "సరిపోలే స్థలాలు లేవు",
  },
  panchangamChooseDate: {
    en: "Choose a date",
    ta: "தேதியைத் தேர்ந்தெடுக்கவும்",
    kn: "ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    hi: "तारीख चुनें",
    te: "తేదీని ఎంచుకోండి",
  },
  panchangamPreviousMonth: { en: "Previous month", ta: "முந்தைய மாதம்", kn: "ಹಿಂದಿನ ತಿಂಗಳು", hi: "पिछला महीना", te: "మునుపటి నెల" },
  panchangamNextMonth: { en: "Next month", ta: "அடுத்த மாதம்", kn: "ಮುಂದಿನ ತಿಂಗಳು", hi: "अगला महीना", te: "తదుపరి నెల" },
  panchangamPreviousYear: { en: "Previous year", ta: "முந்தைய ஆண்டு", kn: "ಹಿಂದಿನ ವರ್ಷ", hi: "पिछला वर्ष", te: "మునుపటి సంవత్సరం" },
  panchangamNextYear: { en: "Next year", ta: "அடுத்த ஆண்டு", kn: "ಮುಂದಿನ ವರ್ಷ", hi: "अगला वर्ष", te: "తదుపరి సంవత్సరం" },
  settingsHowToUse: {
    en: "How to use the app",
    ta: "செயலியை எப்படிப் பயன்படுத்துவது",
    kn: "ಆ್ಯಪ್ ಬಳಸುವುದು ಹೇಗೆ",
    hi: "ऐप का उपयोग कैसे करें",
    te: "యాప్‌ను ఎలా ఉపయోగించాలి",
  },
  tourNext: { en: "Next", ta: "அடுத்து", kn: "ಮುಂದೆ", hi: "आगे", te: "తదుపరి" },
  tourBack: { en: "Back", ta: "பின்", kn: "ಹಿಂದೆ", hi: "पीछे", te: "వెనుకకు" },
  tourSkip: { en: "Skip", ta: "தவிர்", kn: "ಬಿಟ್ಟುಬಿಡಿ", hi: "छोड़ें", te: "దాటవేయి" },
  tourDone: { en: "Done", ta: "முடிந்தது", kn: "ಮುಗಿಯಿತು", hi: "हो गया", te: "పూర్తయింది" },
  tourHomeBody: {
    en: "Your daily starting point: pick up where you left off, discover a Divya Desam, and see today's Panchangam.",
    ta: "உங்கள் தினசரி தொடக்கம்: நிறுத்திய இடத்திலிருந்து தொடருங்கள், ஒரு திவ்ய தேசத்தை அறியுங்கள், இன்றைய பஞ்சாங்கத்தைப் பாருங்கள்.",
    kn: "ನಿಮ್ಮ ದೈನಂದಿನ ಆರಂಭ: ನಿಲ್ಲಿಸಿದ ಸ್ಥಳದಿಂದ ಮುಂದುವರಿಸಿ, ಒಂದು ದಿವ್ಯ ದೇಶವನ್ನು ತಿಳಿಯಿರಿ ಮತ್ತು ಇಂದಿನ ಪಂಚಾಂಗವನ್ನು ನೋಡಿ.",
    hi: "आपकी दैनिक शुरुआत: जहाँ छोड़ा था वहीं से पढ़ें, किसी दिव्य देशम को जानें और आज का पंचांग देखें।",
    te: "మీ రోజువారీ ప్రారంభం: ఆపిన చోటు నుంచి కొనసాగించండి, ఒక దివ్య దేశాన్ని తెలుసుకోండి, నేటి పంచాంగం చూడండి.",
  },
  tourDateTitle: {
    en: "Any day's Panchangam",
    ta: "எந்த நாளின் பஞ்சாங்கமும்",
    kn: "ಯಾವುದೇ ದಿನದ ಪಂಚಾಂಗ",
    hi: "किसी भी दिन का पंचांग",
    te: "ఏ రోజు పంచాంగమైనా",
  },
  tourDateBody: {
    en: "Tap the date to jump to any day, or use the arrows to go day by day.",
    ta: "எந்த நாளுக்கும் செல்ல தேதியைத் தொடுங்கள், அல்லது நாள் நாளாகச் செல்ல அம்புகளைப் பயன்படுத்துங்கள்.",
    kn: "ಯಾವುದೇ ದಿನಕ್ಕೆ ಹೋಗಲು ದಿನಾಂಕವನ್ನು ಸ್ಪರ್ಶಿಸಿ, ಅಥವಾ ದಿನದಿಂದ ದಿನಕ್ಕೆ ಹೋಗಲು ಬಾಣಗಳನ್ನು ಬಳಸಿ.",
    hi: "किसी भी दिन पर जाने के लिए तारीख पर टैप करें, या दिन-ब-दिन जाने के लिए तीरों का उपयोग करें।",
    te: "ఏ రోజుకైనా వెళ్లడానికి తేదీని తాకండి, లేదా రోజు రోజుకూ వెళ్లడానికి బాణాలను ఉపయోగించండి.",
  },
  tourPlaceTitle: {
    en: "Your city, or any city",
    ta: "உங்கள் நகரம், அல்லது எந்த நகரமும்",
    kn: "ನಿಮ್ಮ ನಗರ ಅಥವಾ ಯಾವುದೇ ನಗರ",
    hi: "आपका शहर, या कोई भी शहर",
    te: "మీ నగరం, లేదా ఏ నగరమైనా",
  },
  tourPlaceBody: {
    en: "The Panchangam is calculated for where you are. Tap Change to see it for any other city.",
    ta: "பஞ்சாங்கம் நீங்கள் இருக்கும் இடத்திற்குக் கணக்கிடப்படுகிறது. வேறு எந்த நகரத்திற்கும் பார்க்க ‘மாற்று’ என்பதைத் தொடுங்கள்.",
    kn: "ಪಂಚಾಂಗವನ್ನು ನೀವು ಇರುವ ಸ್ಥಳಕ್ಕೆ ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತದೆ. ಬೇರೆ ಯಾವುದೇ ನಗರಕ್ಕೆ ನೋಡಲು ‘ಬದಲಿಸಿ’ ಸ್ಪರ್ಶಿಸಿ.",
    hi: "पंचांग आपके स्थान के लिए गणना किया जाता है। किसी अन्य शहर के लिए देखने हेतु ‘बदलें’ पर टैप करें।",
    te: "పంచాంగం మీరు ఉన్న చోటుకు లెక్కించబడుతుంది. వేరే ఏ నగరానికైనా చూడడానికి ‘మార్చు’ తాకండి.",
  },
  tourDivyaDesamsBody: {
    en: "All 108 Divya Desams. Open any temple for its history, the Āzhvārs' Pasurams and photographs.",
    ta: "108 திவ்ய தேசங்களும். எந்தக் கோயிலையும் திறந்து அதன் வரலாறு, ஆழ்வார்களின் பாசுரங்கள், படங்களைப் பாருங்கள்.",
    kn: "ಎಲ್ಲಾ 108 ದಿವ್ಯ ದೇಶಗಳು. ಯಾವುದೇ ದೇವಾಲಯವನ್ನು ತೆರೆದು ಅದರ ಇತಿಹಾಸ, ಆಳ್ವಾರರ ಪಾಶುರಗಳು ಮತ್ತು ಚಿತ್ರಗಳನ್ನು ನೋಡಿ.",
    hi: "सभी 108 दिव्य देशम। किसी भी मंदिर को खोलकर उसका इतिहास, आळ्वारों के पाशुरम और चित्र देखें।",
    te: "మొత్తం 108 దివ్య దేశాలు. ఏ ఆలయాన్నైనా తెరిచి దాని చరిత్ర, ఆళ్వార్ల పాశురాలు, చిత్రాలు చూడండి.",
  },
  tourLibraryBody: {
    en: "The books, chapter by chapter. Your place is saved, so Home can take you back to it.",
    ta: "நூல்கள், அத்தியாயம் அத்தியாயமாக. நீங்கள் படித்த இடம் சேமிக்கப்படும்; முகப்பிலிருந்து அங்கேயே திரும்பலாம்.",
    kn: "ಗ್ರಂಥಗಳು, ಅಧ್ಯಾಯ ಅಧ್ಯಾಯವಾಗಿ. ನೀವು ಓದಿದ ಸ್ಥಳ ಉಳಿಯುತ್ತದೆ; ಮುಖಪುಟದಿಂದ ಅಲ್ಲಿಗೆ ಮರಳಬಹುದು.",
    hi: "पुस्तकें, अध्याय दर अध्याय। आपकी जगह सहेजी जाती है, ताकि होम से आप वहीं लौट सकें।",
    te: "గ్రంథాలు, అధ్యాయం వారీగా. మీరు చదివిన చోటు భద్రపరచబడుతుంది, హోమ్ నుంచి అక్కడికే తిరిగి వెళ్లవచ్చు.",
  },
  tourSearchBody: {
    en: "Search across every book and temple.",
    ta: "ஒவ்வொரு நூலிலும் கோயிலிலும் தேடுங்கள்.",
    kn: "ಪ್ರತಿ ಗ್ರಂಥ ಮತ್ತು ದೇವಾಲಯದಲ್ಲಿ ಹುಡುಕಿ.",
    hi: "हर पुस्तक और मंदिर में खोजें।",
    te: "ప్రతి గ్రంథం, ఆలయంలో వెతకండి.",
  },
  tourLanguageBody: {
    en: "Choose the language for the whole app. Try it now: tap one.",
    ta: "முழு செயலிக்குமான மொழியைத் தேர்ந்தெடுங்கள். இப்போதே முயலுங்கள்: ஒன்றைத் தொடுங்கள்.",
    kn: "ಇಡೀ ಆ್ಯಪ್‌ಗೆ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಈಗಲೇ ಪ್ರಯತ್ನಿಸಿ: ಒಂದನ್ನು ಸ್ಪರ್ಶಿಸಿ.",
    hi: "पूरे ऐप की भाषा चुनें। अभी आज़माएँ: किसी एक पर टैप करें।",
    te: "మొత్తం యాప్ భాషను ఎంచుకోండి. ఇప్పుడే ప్రయత్నించండి: ఒకదాన్ని తాకండి.",
  },
  tourAppearanceBody: {
    en: "Light, dark, or follow your phone's setting. Try it now.",
    ta: "ஒளி, இருள், அல்லது உங்கள் ஃபோனின் அமைப்பைப் பின்பற்றவும். இப்போதே முயலுங்கள்.",
    kn: "ಬೆಳಕು, ಕತ್ತಲು ಅಥವಾ ನಿಮ್ಮ ಫೋನ್‌ನ ಸೆಟ್ಟಿಂಗ್ ಅನುಸರಿಸಿ. ಈಗಲೇ ಪ್ರಯತ್ನಿಸಿ.",
    hi: "लाइट, डार्क, या अपने फ़ोन की सेटिंग के अनुसार। अभी आज़माएँ।",
    te: "లైట్, డార్క్, లేదా మీ ఫోన్ సెట్టింగ్‌ను అనుసరించండి. ఇప్పుడే ప్రయత్నించండి.",
  },
  tourTextSizeBody: {
    en: "Make the reading text larger or smaller. Try it now.",
    ta: "வாசிப்பு எழுத்தைப் பெரிதாக்கவோ சிறிதாக்கவோ செய்யுங்கள். இப்போதே முயலுங்கள்.",
    kn: "ಓದುವ ಅಕ್ಷರಗಳನ್ನು ದೊಡ್ಡದು ಅಥವಾ ಚಿಕ್ಕದು ಮಾಡಿ. ಈಗಲೇ ಪ್ರಯತ್ನಿಸಿ.",
    hi: "पढ़ने का अक्षर बड़ा या छोटा करें। अभी आज़माएँ।",
    te: "చదివే అక్షరాలను పెద్దవిగా లేదా చిన్నవిగా చేయండి. ఇప్పుడే ప్రయత్నించండి.",
  },
  tourReplayBody: {
    en: "You can see this guide again any time from here.",
    ta: "இந்த வழிகாட்டியை எப்போது வேண்டுமானாலும் இங்கிருந்து மீண்டும் பார்க்கலாம்.",
    kn: "ಈ ಮಾರ್ಗದರ್ಶಿಯನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ ಇಲ್ಲಿಂದ ಮತ್ತೆ ನೋಡಬಹುದು.",
    hi: "आप यह मार्गदर्शिका कभी भी यहाँ से फिर देख सकते हैं।",
    te: "ఈ మార్గదర్శిని ఎప్పుడైనా ఇక్కడి నుంచి మళ్లీ చూడవచ్చు.",
  },
  panchangamClosePlaces: { en: "Close", ta: "மூடு", kn: "ಮುಚ್ಚಿ", hi: "बंद करें", te: "మూసివేయి" },
  panchangamPlacesCredit: {
    en: "Place data: GeoNames (CC BY 4.0)",
    ta: "இட விவரங்கள்: GeoNames (CC BY 4.0)",
    kn: "ಸ್ಥಳ ಮಾಹಿತಿ: GeoNames (CC BY 4.0)",
    hi: "स्थान डेटा: GeoNames (CC BY 4.0)",
    te: "స్థల సమాచారం: GeoNames (CC BY 4.0)",
  },
  divyaDesamsCardSubtitle: {
    en: "The 108 sacred abodes of Vishnu venerated by the Alwars.",
    ta: "ஆழ்வார்களால் போற்றப்படும் விஷ்ணுவின் 108 திருத்தலங்கள்.",
    kn: "ಆಳ್ವಾರರಿಂದ ಪೂಜಿಸಲ್ಪಟ್ಟ ವಿಷ್ಣುವಿನ 108 ಪವಿತ್ರ ಕ್ಷೇತ್ರಗಳು.",
    hi: "आळ्वारों द्वारा पूजित विष्णु के 108 पवित्र धाम।",
    te: "ఆళ్వార్లచే మంగళాశాసనం చేయబడిన 108 శ్రీవైష్ణవ దివ్యదేశాలు.",
  },
  libraryCardSubtitle: {
    en: "Sacred texts and teachings, presented chapter by chapter.",
    ta: "புனித நூல்களும் போதனைகளும், அத்தியாயம் அத்தியாயமாக வழங்கப்படுகின்றன.",
    kn: "ಪವಿತ್ರ ಗ್ರಂಥಗಳು ಮತ್ತು ಬೋಧನೆಗಳು, ಅಧ್ಯಾಯ ಅಧ್ಯಾಯವಾಗಿ ನೀಡಲಾಗಿದೆ.",
    hi: "पवित्र ग्रंथ और शिक्षाएँ, अध्याय दर अध्याय प्रस्तुत।",
    te: "అధ్యాయాల వారీగా అందించబడిన పవిత్ర గ్రంథాలు మరియు బోధనలు.",
  },

  noBooksYet: {
    en: "No books are available yet.",
    ta: "இதுவரை புத்தகங்கள் எதுவும் இல்லை.",
    kn: "ಇನ್ನೂ ಯಾವುದೇ ಪುಸ್ತಕಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    hi: "अभी तक कोई पुस्तक उपलब्ध नहीं है।",
    te: "ఇంకా ఏ పుస్తకాలు అందుబాటులో లేవు.",
  },
  noChaptersYet: {
    en: "No chapters are available yet.",
    ta: "இதுவரை அத்தியாயங்கள் எதுவும் இல்லை.",
    kn: "ಇನ್ನೂ ಯಾವುದೇ ಅಧ್ಯಾಯಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    hi: "अभी तक कोई अध्याय उपलब्ध नहीं है।",
    te: "ఇంకా ఏ అధ్యాయాలు అందుబాటులో లేవు.",
  },
  noChapterContentYet: {
    en: "No content is available for this chapter yet.",
    ta: "இந்த அத்தியாயத்திற்கு இதுவரை உள்ளடக்கம் இல்லை.",
    kn: "ಈ ಅಧ್ಯಾಯಕ್ಕೆ ಇನ್ನೂ ವಿಷಯ ಲಭ್ಯವಿಲ್ಲ.",
    hi: "इस अध्याय के लिए अभी तक कोई सामग्री उपलब्ध नहीं है।",
    te: "ఈ అధ్యాయానికి ఇంకా పాఠ్యం అందుబాటులో లేదు.",
  },
  noRecordContentYet: {
    en: "No content is available yet.",
    ta: "இதுவரை உள்ளடக்கம் இல்லை.",
    kn: "ಇನ್ನೂ ವಿಷಯ ಲಭ್ಯವಿಲ್ಲ.",
    hi: "अभी तक कोई सामग्री उपलब्ध नहीं है।",
    te: "ఇంకా సమాచారం అందుబాటులో లేదు.",
  },

  notFoundTitle: { en: "Not found", ta: "கிடைக்கவில்லை", kn: "ಸಿಗಲಿಲ್ಲ", hi: "नहीं मिला", te: "కనిపించలేదు" },
  bookNotFound: {
    en: "This book could not be found.",
    ta: "இந்தப் புத்தகம் கிடைக்கவில்லை.",
    kn: "ಈ ಪುಸ್ತಕ ಸಿಗಲಿಲ್ಲ.",
    hi: "यह पुस्तक नहीं मिली।",
    te: "ఈ పుస్తకం లభించలేదు.",
  },
  chapterNotFound: {
    en: "This chapter could not be found.",
    ta: "இந்த அத்தியாயம் கிடைக்கவில்லை.",
    kn: "ಈ ಅಧ್ಯಾಯ ಸಿಗಲಿಲ್ಲ.",
    hi: "यह अध्याय नहीं मिला।",
    te: "ఈ అధ్యాయం లభించలేదు.",
  },
  divyaDesamNotFound: {
    en: "This Divya Desam could not be found.",
    ta: "இந்தத் திவ்ய தேசம் கிடைக்கவில்லை.",
    kn: "ಈ ದಿವ್ಯ ದೇಶ ಸಿಗಲಿಲ್ಲ.",
    hi: "यह दिव्य देशम नहीं मिला।",
    te: "ఈ దివ్యదేశం లభించలేదు.",
  },
  recordNotFound: {
    en: "This record could not be found.",
    ta: "இந்தப் பதிவு கிடைக்கவில்லை.",
    kn: "ಈ ದಾಖಲೆ ಸಿಗಲಿಲ್ಲ.",
    hi: "यह रिकॉर्ड नहीं मिला।",
    te: "ఈ వివరాలు లభించలేదు.",
  },

  bookmarkAdd: {
    en: "Bookmark this chapter",
    ta: "இந்த அத்தியாயத்தை புக்மார்க் செய்யவும்",
    kn: "ಈ ಅಧ್ಯಾಯವನ್ನು ಬುಕ್‌ಮಾರ್ಕ್ ಮಾಡಿ",
    hi: "इस अध्याय को बुकमार्क करें",
    te: "ఈ అధ్యాయాన్ని బుక్‌మార్క్ చేయండి",
  },
  bookmarkRemove: {
    en: "Remove bookmark",
    ta: "புக்மார்க்கை நீக்கு",
    kn: "ಬುಕ್‌ಮಾರ್ಕ್ ತೆಗೆದುಹಾಕಿ",
    hi: "बुकमार्क हटाएं",
    te: "బుక్‌మార్క్ తీసివేయండి",
  },
  pagerPrevious: { en: "Previous", ta: "முந்தையது", kn: "ಹಿಂದಿನದು", hi: "पिछला", te: "మునుపటిది" },
  pagerNext: { en: "Next", ta: "அடுத்தது", kn: "ಮುಂದಿನದು", hi: "अगला", te: "తరువాతిది" },

  introCardSubtitle: {
    en: "Start here before exploring the temples below.",
    ta: "கீழே உள்ள கோயில்களை ஆராயும் முன் இங்கிருந்து தொடங்குங்கள்.",
    kn: "ಕೆಳಗಿನ ದೇವಾಲಯಗಳನ್ನು ಅನ್ವೇಷಿಸುವ ಮೊದಲು ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭಿಸಿ.",
    hi: "नीचे दिए गए मंदिरों को देखने से पहले यहाँ से शुरू करें।",
    te: "క్రింది ఆలయాలను దర్శించే ముందు ఇక్కడి నుండి ప్రారంభించండి.",
  },
  templeMapTitle: {
    en: "Map of the 108 Divya Desams",
    ta: "108 திவ்ய தேசங்களின் வரைபடம்",
    kn: "108 ದಿವ್ಯ ದೇಶಗಳ ನಕ್ಷೆ",
    hi: "108 दिव्य देशों का मानचित्र",
    te: "108 దివ్య దేశాల పటం",
  },
  templeMapSubtitle: {
    en: "Find temples by state and area, and plan your yatra.",
    ta: "மாநிலம், பகுதி வாரியாகக் கோயில்களைக் கண்டறிந்து, உங்கள் யாத்திரையைத் திட்டமிடுங்கள்.",
    kn: "ರಾಜ್ಯ ಮತ್ತು ಪ್ರದೇಶದ ಪ್ರಕಾರ ದೇವಾಲಯಗಳನ್ನು ಹುಡುಕಿ, ನಿಮ್ಮ ಯಾತ್ರೆಯನ್ನು ಯೋಜಿಸಿ.",
    hi: "राज्य और इलाके के अनुसार मंदिर खोजें और अपनी यात्रा की योजना बनाएँ।",
    te: "రాష్ట్రం, ప్రాంతం వారీగా ఆలయాలను కనుగొని, మీ యాత్రను ప్రణాళిక చేసుకోండి.",
  },
  templeMapShortTitle: { en: "Temple map", ta: "கோயில் வரைபடம்", kn: "ದೇವಾಲಯಗಳ ನಕ್ಷೆ", hi: "मंदिरों का मानचित्र", te: "ఆలయాల పటం" },
  templeMapOffline: {
    en: "The map could not be loaded. Check your internet connection and try again.",
    ta: "வரைபடத்தை ஏற்ற முடியவில்லை. உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    kn: "ನಕ್ಷೆಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ. ನಿಮ್ಮ ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    hi: "मानचित्र लोड नहीं हो सका। अपना इंटरनेट कनेक्शन जाँचें और पुनः प्रयास करें।",
    te: "పటాన్ని లోడ్ చేయలేకపోయాము. మీ ఇంటర్నెట్ కనెక్షన్‌ను సరిచూసి మళ్ళీ ప్రయత్నించండి.",
  },
  geoClassificationEyebrow: {
    en: "Geographical classification",
    ta: "புவியியல் வகைப்பாடு",
    kn: "ಭೌಗೋಳಿಕ ವರ್ಗೀಕರಣ",
    hi: "भौगोलिक वर्गीकरण",
    te: "భౌగోళిక వర్గీకరణ",
  },
  allDivyaDesamsTab: { en: "All 108", ta: "அனைத்து 108", kn: "ಎಲ್ಲಾ 108", hi: "सभी 108", te: "మొత్తం 108" },
  divyaDesamCountNoun: { en: "Divya Desam", ta: "திவ்ய தேசம்", kn: "ದಿವ್ಯ ದೇಶ", hi: "दिव्य देशम", te: "దివ్య దేశం" },
  celestialDivyaDesamCountNoun: {
    en: "Celestial Divya Desam",
    ta: "விண்ணுலக திவ்ய தேசம்",
    kn: "ಈ ಲೋಕದ ಆಚೆಗಿನ ದಿವ್ಯ ದೇಶ",
    hi: "इस लोक से परे स्थित दिव्य देश",
    te: "ఈ లోకానికి ఆవల ఉన్న దివ్య దేశం",
  },
  templeInformationHeading: {
    en: "Temple Information",
    ta: "கோயில் தகவல்",
    kn: "ದೇವಾಲಯದ ಮಾಹಿತಿ",
    hi: "मंदिर की जानकारी",
    te: "ఆలయ సమాచారం",
  },
  fieldMoolavar: { en: "Moolavar", ta: "மூலவர்", kn: "ಮೂಲವರ್", hi: "मूलवर", te: "మూలవర్" },
  fieldThayaar: { en: "Thayaar", ta: "தாயார்", kn: "ತಾಯಾರ್", hi: "थायार", te: "తాయార్" },
  fieldVimanam: { en: "Vimanam", ta: "விமானம்", kn: "ವಿಮಾನ", hi: "विमानम", te: "విమానం" },
  fieldTheertham: { en: "Theertham", ta: "தீர்த்தம்", kn: "ತೀರ್ಥ", hi: "तीर्थ", te: "తీర్థం" },
  fieldTravelNote: { en: "How to reach", ta: "வழி", kn: "ತಲುಪುವುದು ಹೇಗೆ", hi: "कैसे पहुँचें", te: "చేరుకునే మార్గం" },
  shrineLocationSingular: {
    en: "Shrine Location",
    ta: "கோயில் இருப்பிடம்",
    kn: "ದೇವಾಲಯ ಸ್ಥಳ",
    hi: "मंदिर का स्थान",
    te: "సన్నిధి ప్రదేశం",
  },
  shrineLocationPlural: {
    en: "Shrine Locations",
    ta: "கோயில் இருப்பிடங்கள்",
    kn: "ದೇವಾಲಯ ಸ್ಥಳಗಳು",
    hi: "मंदिर के स्थान",
    te: "సన్నిధుల ప్రదేశాలు",
  },
  viewOnGoogleMaps: {
    en: "View on Google Maps",
    ta: "கூகிள் மேப்ஸில் காண்க",
    kn: "ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ವೀಕ್ಷಿಸಿ",
    hi: "गूगल मैप्स पर देखें",
    te: "గూగుల్ మ్యాప్స్‌లో చూడండి",
  },
  sthalaPuranamHeading: { en: "Sthala Puranam", ta: "ஸ்தல புராணம்", kn: "ಸ್ಥಳ ಪುರಾಣ", hi: "स्थल पुराण", te: "స్థల పురాణం" },
  azhwarPasuramHeading: { en: "Azhwar Pasuram", ta: "ஆழ்வார் பாசுரம்", kn: "ಆಳ್ವಾರ್ ಪಾಸುರಂ", hi: "आळ्वार पासुरम", te: "ఆళ్వార్ పాశురం" },
  shrinesHeading: { en: "Shrines", ta: "சன்னதிகள்", kn: "ಗುಡಿಗಳು", hi: "उप-मंदिर", te: "సన్నిధులు" },
  specialNoteLabel: { en: "Special Note", ta: "சிறப்பு குறிப்பு", kn: "ವಿಶೇಷ ಸೂಚನೆ", hi: "विशेष टिप्पणी", te: "విశేష గమనిక" },
  pasuramResourcesHeading: {
    en: "Pasuram Resources",
    ta: "பாசுர வளங்கள்",
    kn: "ಪಾಸುರಂ ಸಂಪನ್ಮೂಲಗಳು",
    hi: "पासुरम संसाधन",
    te: "పాశుర వనరులు",
  },
  pasuramPdfSuffix: { en: "Pasuram (PDF)", ta: "பாசுரம் (PDF)", kn: "ಪಾಸುರಂ (PDF)", hi: "पासुरम (PDF)", te: "పాశురం (PDF)" },
  stotramResourcesHeading: {
    en: "Read the Stotram",
    ta: "ஸ்தோத்திரத்தைப் படிக்க",
    kn: "ಸ್ತೋತ್ರವನ್ನು ಓದಿ",
    hi: "स्तोत्र पढ़ें",
    te: "స్తోత్రాన్ని చదవండి",
  },
  listenHeading: {
    en: "Listen and follow along",
    ta: "கேட்டபடியே பின்தொடருங்கள்",
    kn: "ಕೇಳುತ್ತಾ ಜೊತೆಗೆ ಓದಿ",
    hi: "सुनते हुए साथ-साथ पढ़ें",
    te: "వింటూ వెంట చదవండి",
  },
  listenHint: {
    en: "Play the chanting and open the PDF in your script below to follow each Pasuram.",
    ta: "ஒலிப்பதிவை இயக்கி, ஒவ்வொரு பாசுரத்தையும் பின்தொடர, கீழே உங்கள் எழுத்தில் உள்ள PDF-ஐத் திறவுங்கள்.",
    kn: "ಪಠಣವನ್ನು ಪ್ಲೇ ಮಾಡಿ, ಪ್ರತಿ ಪಾಸುರವನ್ನು ಅನುಸರಿಸಲು ಕೆಳಗೆ ನಿಮ್ಮ ಲಿಪಿಯ PDF ತೆರೆಯಿರಿ.",
    hi: "पाठ चलाएँ और हर पासुर के साथ चलने के लिए नीचे अपनी लिपि की PDF खोलें।",
    te: "పారాయణాన్ని ప్లే చేసి, ప్రతి పాశురాన్ని అనుసరించడానికి కింద మీ లిపిలోని PDF తెరవండి.",
  },
  audioPlay: { en: "Play", ta: "இயக்கு", kn: "ಪ್ಲೇ", hi: "चलाएँ", te: "ప్లే" },
  audioPause: { en: "Pause", ta: "இடைநிறுத்து", kn: "ವಿರಾಮ", hi: "रोकें", te: "పాజ్" },
  audioBack: { en: "Back 15 seconds", ta: "15 விநாடிகள் பின்னால்", kn: "15 ಸೆಕೆಂಡ್ ಹಿಂದೆ", hi: "15 सेकंड पीछे", te: "15 సెకన్లు వెనుకకు" },
  audioForward: { en: "Forward 15 seconds", ta: "15 விநாடிகள் முன்னால்", kn: "15 ಸೆಕೆಂಡ್ ಮುಂದೆ", hi: "15 सेकंड आगे", te: "15 సెకన్లు ముందుకు" },
  audioLoading: { en: "Loading…", ta: "ஏற்றுகிறது…", kn: "ಲೋಡ್ ಆಗುತ್ತಿದೆ…", hi: "लोड हो रहा है…", te: "లోడ్ అవుతోంది…" },
  audioScreenOff: {
    en: "Listen with the screen off",
    ta: "திரை அணைந்திருக்கும்போதும் கேளுங்கள்",
    kn: "ಪರದೆ ಆಫ್ ಇದ್ದಾಗಲೂ ಕೇಳಿ",
    hi: "स्क्रीन बंद रहने पर भी सुनें",
    te: "స్క్రీన్ ఆఫ్‌లో ఉన్నా వినండి",
  },
  audioScreenOffHint: {
    en: "Opens the recording in your browser. Press play there, then lock your phone.",
    ta: "ஒலிப்பதிவு உங்கள் உலாவியில் திறக்கும். அங்கே அதை இயக்கி, பிறகு தொலைபேசியைப் பூட்டுங்கள்.",
    kn: "ಧ್ವನಿಮುದ್ರಣವು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯುತ್ತದೆ. ಅಲ್ಲಿ ಪ್ಲೇ ಮಾಡಿ, ನಂತರ ಫೋನ್ ಲಾಕ್ ಮಾಡಿ.",
    hi: "रिकॉर्डिंग आपके ब्राउज़र में खुलेगी। वहाँ उसे चलाएँ, फिर फ़ोन लॉक करें।",
    te: "రికార్డింగ్ మీ బ్రౌజర్‌లో తెరుచుకుంటుంది. అక్కడ ప్లే చేసి, తర్వాత ఫోన్ లాక్ చేయండి.",
  },
  stotramPdfSuffix: { en: "Stotram (PDF)", ta: "ஸ்தோத்திரம் (PDF)", kn: "ಸ್ತೋತ್ರ (PDF)", hi: "स्तोत्र (PDF)", te: "స్తోత్రం (PDF)" },

  searchPlaceholder: {
    en: "Search Divya Desams, Library, Knowledge",
    ta: "திவ்ய தேசங்கள், நூலகம், அறிவுத் தகவல்களைத் தேடுங்கள்",
    kn: "ದಿವ್ಯ ದೇಶಗಳು, ಗ್ರಂಥಾಲಯ, ಜ್ಞಾನವನ್ನು ಹುಡುಕಿ",
    hi: "दिव्य देशम, पुस्तकालय, ज्ञान खोजें",
    te: "దివ్య దేశాలు, గ్రంథాలయం, జ్ఞానాన్ని శోధించండి",
  },
  searchHint: {
    en: "Searches Divya Desams, the Library, and Knowledge records",
    ta: "திவ்ய தேசங்கள், நூலகம் மற்றும் அறிவுப் பதிவுகளைத் தேடுகிறது",
    kn: "ದಿವ್ಯ ದೇಶಗಳು, ಗ್ರಂಥಾಲಯ ಮತ್ತು ಜ್ಞಾನ ದಾಖಲೆಗಳನ್ನು ಹುಡುಕುತ್ತದೆ",
    hi: "दिव्य देशम, पुस्तकालय, और ज्ञान अभिलेखों को खोजता है",
    te: "దివ్య దేశాలు, గ్రంథాలయం మరియు జ్ఞాన సంబంధిత సమాచారాన్ని శోధిస్తుంది",
  },
  filterDivyaDesam: { en: "Divya Desam", ta: "திவ்ய தேசம்", kn: "ದಿವ್ಯ ದೇಶ", hi: "दिव्य देशम", te: "దివ్య దేశం" },
  filterBook: { en: "Book", ta: "புத்தகம்", kn: "ಪುಸ್ತಕ", hi: "पुस्तक", te: "పుస్తకం" },
  filterChapter: { en: "Chapter", ta: "அத்தியாயம்", kn: "ಅಧ್ಯಾಯ", hi: "अध्याय", te: "అధ్యాయం" },
  filterKnowledge: { en: "Knowledge", ta: "அறிவு", kn: "ಜ್ಞಾನ", hi: "ज्ञान", te: "జ్ఞానం" },

  settingsConnectLabel: { en: "Connect", ta: "இணைப்பு", kn: "ಸಂಪರ್ಕಿಸಿ", hi: "जुड़ें", te: "కలవండి" },
  settingsPrivacyPolicy: { en: "Privacy Policy", ta: "தனியுரிமைக் கொள்கை", kn: "ಗೌಪ್ಯತಾ ನೀತಿ", hi: "गोपनीयता नीति", te: "గోప్యతా విధానం" },
  settingsLanguageLabel: { en: "Language", ta: "மொழி", kn: "ಭಾಷೆ", hi: "भाषा", te: "భాష" },
  settingsAppearanceLabel: { en: "Appearance", ta: "தோற்றம்", kn: "ನೋಟ", hi: "रूप", te: "స్వరూపం" },
  settingsTextSizeLabel: { en: "Text size", ta: "எழுத்து அளவு", kn: "ಅಕ್ಷರ ಗಾತ್ರ", hi: "अक्षर आकार", te: "అక్షర పరిమాణం" },
  /** Dasami-eve Ekadasi reminders: the Settings note (EkadasiReminderSettings); on by default, turned off in phone settings. */
  ekadasiReminderTitle: { en: "Ekadasi reminders", ta: "ஏகாதசி நினைவூட்டல்கள்", kn: "ಏಕಾದಶಿ ಜ್ಞಾಪನೆಗಳು", hi: "एकादशी अनुस्मारक", te: "ఏకాదశి రిమైండర్లు" },
  ekadasiReminderDescription: { en: "A notification at 10 am on the day before each Ekadasi, for the place your Panchangam uses. It works without internet. To turn it off, use your phone's notification settings.", ta: "ஒவ்வொரு ஏகாதசிக்கும் முந்தைய நாள் காலை 10 மணிக்கு, உங்கள் பஞ்சாங்கம் பயன்படுத்தும் இடத்திற்கேற்ப ஒரு அறிவிப்பு. இதற்கு இணைய இணைப்பு தேவையில்லை. இதை நிறுத்த, உங்கள் கைப்பேசியின் அறிவிப்பு அமைப்புகளைப் பயன்படுத்தவும்.", kn: "ಪ್ರತಿ ಏಕಾದಶಿಯ ಹಿಂದಿನ ದಿನ ಬೆಳಿಗ್ಗೆ 10 ಗಂಟೆಗೆ, ನಿಮ್ಮ ಪಂಚಾಂಗ ಬಳಸುವ ಸ್ಥಳಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಒಂದು ಸೂಚನೆ. ಇದಕ್ಕೆ ಇಂಟರ್ನೆಟ್ ಬೇಕಿಲ್ಲ. ಇದನ್ನು ನಿಲ್ಲಿಸಲು, ನಿಮ್ಮ ಫೋನ್‌ನ ಸೂಚನೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಬಳಸಿ.", hi: "हर एकादशी से एक दिन पहले सुबह 10 बजे, आपके पंचांग के स्थान के अनुसार एक सूचना। इसके लिए इंटरनेट की ज़रूरत नहीं है। इसे बंद करने के लिए अपने फ़ोन की सूचना सेटिंग्स का उपयोग करें।", te: "ప్రతి ఏకాదశికి ముందు రోజు ఉదయం 10 గంటలకు, మీ పంచాంగం ఉపయోగించే ప్రదేశానికి అనుగుణంగా ఒక నోటిఫికేషన్. దీనికి ఇంటర్నెట్ అవసరం లేదు. దీన్ని ఆపడానికి, మీ ఫోన్ నోటిఫికేషన్ సెట్టింగ్‌లను ఉపయోగించండి." },
  ekadasiReminderDenied: { en: "Allow notifications in your phone settings to receive Ekadasi reminders.", ta: "ஏகாதசி நினைவூட்டல்களைப் பெற உங்கள் கைப்பேசி அமைப்புகளில் அனுமதி அளிக்கவும்.", kn: "ಏಕಾದಶಿ ಜ್ಞಾಪನೆಗಳನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಸೂಚನೆಗಳಿಗೆ ಅನುಮತಿ ನೀಡಿ.", hi: "एकादशी अनुस्मारक पाने के लिए अपने फ़ोन की सेटिंग्स में सूचनाओं की अनुमति दें।", te: "ఏకాదశి రిమైండర్లను పొందడానికి మీ ఫోన్ సెట్టింగ్‌లలో నోటిఫికేషన్లకు అనుమతి ఇవ్వండి." },
  themeSystem: { en: "System", ta: "சிஸ்டம்", kn: "ಸಿಸ್ಟಂ", hi: "सिस्टम", te: "సిస్టమ్" },
  themeLight: { en: "Light", ta: "லைட்", kn: "ಲೈಟ್", hi: "लाइट", te: "లైట్" },
  themeDark: { en: "Dark", ta: "டார்க்", kn: "ಡಾರ್ಕ್", hi: "डार्क", te: "డార్క్" },
  fontScaleSmall: { en: "Small", ta: "சிறியது", kn: "ಚಿಕ್ಕದು", hi: "छोटा", te: "చిన్నది" },
  fontScaleMedium: { en: "Medium", ta: "நடுத்தரம்", kn: "ಮಧ್ಯಮ", hi: "मध्यम", te: "మధ్యస్థం" },
  fontScaleLarge: { en: "Large", ta: "பெரியது", kn: "ದೊಡ್ಡದು", hi: "बड़ा", te: "పెద్దది" },
  fontScaleExtraLarge: {
    en: "Extra Large",
    ta: "மிகப் பெரியது",
    kn: "ಹೆಚ್ಚು ದೊಡ್ಡದು",
    hi: "अतिरिक्त बड़ा",
    te: "మరింత పెద్దది",
  },

  onboardingTitle: {
    en: "Make it yours",
    ta: "உங்களுக்கேற்றவாறு அமைக்கவும்",
    kn: "ನಿಮಗೆ ತಕ್ಕಂತೆ ಹೊಂದಿಸಿ",
    hi: "इसे अपने अनुसार बनाएं",
    te: "మీ అభిరుచికి అనుగుణంగా మార్చుకోండి",
  },
  onboardingSubtitle: {
    en: "Choose how Vedanta Yojana looks and reads. You can always change these later from Settings.",
    ta: "வேதாந்த யோஜனா எப்படித் தோன்றும், படிக்கப்படும் என்பதைத் தேர்ந்தெடுக்கவும். இவற்றை பின்னர் அமைப்புகளில் இருந்து எப்போது வேண்டுமானாலும் மாற்றலாம்.",
    kn: "ವೇದಾಂತ ಯೋಜನಾ ಹೇಗೆ ಕಾಣಬೇಕು ಮತ್ತು ಓದಬೇಕು ಎಂಬುದನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಇವುಗಳನ್ನು ನೀವು ನಂತರ ಸೆಟ್ಟಿಂಗ್‌ಗಳಿಂದ ಯಾವಾಗಲಾದರೂ ಬದಲಾಯಿಸಬಹುದು.",
    hi: "वेदांत योजना कैसी दिखे और पढ़ी जाए, यह चुनें। इन्हें आप बाद में सेटिंग्स से कभी भी बदल सकते हैं।",
    te: "వేదాంత యోజన రూపం మరియు పఠన శైలిని ఎంచుకోండి. వీటిని మీరు ఎప్పుడైనా సెట్టింగ్స్ నుండి మార్చుకోవచ్చు.",
  },
  onboardingContinue: { en: "Continue", ta: "தொடரவும்", kn: "ಮುಂದುವರಿಸಿ", hi: "जारी रखें", te: "కొనసాగించండి" },

  draftBadge: {
    en: "Draft — under review",
    ta: "வரைவு — மறுஆய்வில் உள்ளது",
    kn: "ಕರಡು — ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ",
    hi: "प्रारूप — समीक्षाधीन",
    te: "చిత్తుప్రతి — సమీక్షలో ఉంది",
  },
  draftBadgeFlaggedSuffix: {
    en: " · flagged for additional review",
    ta: " · கூடுதல் மறுஆய்விற்காகக் குறிக்கப்பட்டது",
    kn: " · ಹೆಚ್ಚುವರಿ ಪರಿಶೀಲನೆಗಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ",
    hi: " · अतिरिक्त समीक्षा हेतु चिह्नित",
    te: " · అదనపు సమీక్ష కోసం గుర్తించబడింది",
  },
  draftBadgeA11y: {
    en: "Draft, under review",
    ta: "வரைவு, மறுஆய்வில் உள்ளது",
    kn: "ಕರಡು, ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ",
    hi: "प्रारूप, समीक्षाधीन",
    te: "చిత్తుప్రతి, సమీక్షలో ఉంది",
  },
  draftBadgeFlaggedA11ySuffix: {
    en: ", flagged for additional review",
    ta: ", கூடுதல் மறுஆய்விற்காகக் குறிக்கப்பட்டது",
    kn: ", ಹೆಚ್ಚುವರಿ ಪರಿಶೀಲನೆಗಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ",
    hi: ", अतिरिक्त समीक्षा हेतु चिह्नित",
    te: ", అదనపు సమీక్ష కోసం గుర్తించబడింది",
  },

  tapAnywhereToClose: {
    en: "Tap anywhere to close",
    ta: "மூட எங்கு வேண்டுமானாலும் தட்டவும்",
    kn: "ಮುಚ್ಚಲು ಎಲ್ಲಿ ಬೇಕಾದರೂ ಟ್ಯಾಪ್ ಮಾಡಿ",
    hi: "बंद करने के लिए कहीं भी टैप करें",
    te: "మూసివేయడానికి ఎక్కడైనా తాకండి",
  },
  closeImage: { en: "Close image", ta: "படத்தை மூடு", kn: "ಚಿತ್ರ ಮುಚ್ಚಿ", hi: "छवि बंद करें", te: "చిత్రాన్ని మూసివేయి" },

  pasuramSourceAttribution: {
    en: "Source: Prapatti.com",
    ta: "மூலம்: Prapatti.com",
    kn: "ಮೂಲ: Prapatti.com",
    hi: "स्रोत: Prapatti.com",
    te: "మూలం: Prapatti.com",
  },

  bookAvailableForDownload: {
    en: "Available for download",
    ta: "பதிவிறக்கத்திற்குக் கிடைக்கிறது",
    kn: "ಡೌನ್‌ಲೋಡ್‌ಗೆ ಲಭ್ಯವಿದೆ",
    hi: "डाउनलोड के लिए उपलब्ध",
    te: "డౌన్‌లోడ్‌కు అందుబాటులో ఉంది",
  },
  bookDownloadButton: { en: "Download", ta: "பதிவிறக்கு", kn: "ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ", hi: "डाउनलोड करें", te: "డౌన్‌లోడ్ చేయండి" },
  bookDownloading: { en: "Downloading…", ta: "பதிவிறக்குகிறது…", kn: "ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ…", hi: "डाउनलोड हो रहा है…", te: "డౌన్‌లోడ్ అవుతోంది…" },
  bookAvailableOffline: {
    en: "Available Offline",
    ta: "ஆஃப்லைனில் கிடைக்கும்",
    kn: "ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಲಭ್ಯವಿದೆ",
    hi: "ऑफ़लाइन उपलब्ध",
    te: "ఆఫ్‌లైన్‌లో అందుబాటులో ఉంది",
  },
  bookOpenButton: { en: "Open", ta: "திற", kn: "ತೆರೆಯಿರಿ", hi: "खोलें", te: "తెరవండి" },
  bookDownloadFailed: { en: "Download Failed", ta: "பதிவிறக்கம் தோல்வியடைந்தது", kn: "ಡೌನ್‌ಲೋಡ್ ವಿಫಲವಾಗಿದೆ", hi: "डाउनलोड विफल", te: "డౌన్‌లోడ్ విఫలమైంది" },
  bookTryAgain: { en: "Retry", ta: "மீண்டும் முயற்சிக்கவும்", kn: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", hi: "पुनः प्रयास करें", te: "మళ్ళీ ప్రయత్నించండి" },
  bookRemoveOffline: {
    en: "Remove Offline Copy",
    ta: "ஆஃப்லைன் நகலை அகற்று",
    kn: "ಆಫ್‌ಲೈನ್ ಪ್ರತಿಯನ್ನು ತೆಗೆದುಹಾಕಿ",
    hi: "ऑफ़लाइन प्रति हटाएं",
    te: "ఆఫ్‌లైన్ ప్రతిని తొలగించండి",
  },
  bookDownloadToRead: {
    en: "Download this book to read it offline.",
    ta: "ஆஃப்லைனில் படிக்க இந்த புத்தகத்தைப் பதிவிறக்கவும்.",
    kn: "ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಓದಲು ಈ ಪುಸ್ತಕವನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
    hi: "इसे ऑफ़लाइन पढ़ने के लिए यह पुस्तक डाउनलोड करें।",
    te: "ఆఫ్‌లైన్‌లో చదవడానికి ఈ పుస్తకాన్ని డౌన్‌లోడ్ చేసుకోండి.",
  },
  viewImageFullScreen: {
    en: "View image full screen",
    ta: "படத்தை முழுத்திரையில் காண்க",
    kn: "ಚಿತ್ರವನ್ನು ಪೂರ್ಣ ಪರದೆಯಲ್ಲಿ ವೀಕ್ಷಿಸಿ",
    hi: "छवि को पूर्ण स्क्रीन में देखें",
    te: "చిత్రాన్ని పూర్తి తెరపై చూడండి",
  },
  opensInBrowserSuffix: {
    en: ", opens in browser",
    ta: ", உலாவியில் திறக்கும்",
    kn: ", ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯುತ್ತದೆ",
    hi: ", ब्राउज़र में खुलता है",
    te: ", బ్రౌజర్‌లో తెరవబడుతుంది",
  },
  opensPdfViewerSuffix: {
    en: ", opens PDF viewer",
    ta: ", PDF காட்சியகத்தில் திறக்கும்",
    kn: ", PDF ವೀಕ್ಷಕದಲ್ಲಿ ತೆರೆಯುತ್ತದೆ",
    hi: ", PDF व्यूअर में खुलता है",
    te: ", PDF వీక్షకంలో తెరవబడుతుంది",
  },
} satisfies Record<string, UiStringEntry>;

export type UiStringKey = keyof typeof UI_STRINGS;

export function translateUi(key: UiStringKey, language: LanguageCode | null): string {
  const entry = UI_STRINGS[key];
  return language ? entry[language] : entry.en;
}

function pick(language: LanguageCode | null, en: string, ta: string, kn: string, hi: string, te: string): string {
  if (language === "ta") return ta;
  if (language === "kn") return kn;
  if (language === "hi") return hi;
  if (language === "te") return te;
  return en;
}

/** "8 posts" -- a blog series' entry count, the blog counterpart of chapterCountLabel. */
export function postCountLabel(language: LanguageCode | null, count: number): string {
  return pick(
    language,
    `${count} post${count === 1 ? "" : "s"}`,
    `${count} ${count === 1 ? "பதிவு" : "பதிவுகள்"}`,
    `${count} ${count === 1 ? "ಬರಹ" : "ಬರಹಗಳು"}`,
    `${count} लेख`,
    `${count} ${count === 1 ? "రచన" : "రచనలు"}`
  );
}

/** When a timed chapter (content-lib/release.ts) opens, in the reader's own time zone. */
export function chapterOpensLabel(language: LanguageCode | null, publishAt: string, kind: "book" | "blog" = "book"): string {
  const locale = language ? `${language}-IN` : "en-IN";
  let when: string;
  try {
    when = new Date(publishAt).toLocaleString(locale, { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });
  } catch {
    when = publishAt;
  }
  return kind === "blog"
    ? pick(language, `This post opens on ${when}.`, `இந்தப் பதிவு ${when} அன்று வெளியாகும்.`, `ಈ ಬರಹ ${when} ರಂದು ಪ್ರಕಟವಾಗುತ್ತದೆ.`, `यह लेख ${when} को प्रकाशित होगा।`, `ఈ రచన ${when}న ప్రచురితమవుతుంది.`)
    : pick(language, `This chapter opens on ${when}.`, `இந்த அத்தியாயம் ${when} அன்று வெளியாகும்.`, `ಈ ಅಧ್ಯಾಯ ${when} ರಂದು ಪ್ರಕಟವಾಗುತ್ತದೆ.`, `यह अध्याय ${when} को प्रकाशित होगा।`, `ఈ అధ్యాయం ${when}న ప్రచురితమవుతుంది.`);
}

/** A Library entry's count line: chapters for a book, posts for a blog. */
export function libraryEntryCountLabel(language: LanguageCode | null, kind: "book" | "blog", count: number): string {
  return kind === "blog" ? postCountLabel(language, count) : chapterCountLabel(language, count);
}

export function chapterCountLabel(language: LanguageCode | null, count: number): string {
  return pick(
    language,
    `${count} chapter${count === 1 ? "" : "s"}`,
    `${count} ${count === 1 ? "அத்தியாயம்" : "அத்தியாயங்கள்"}`,
    `${count} ${count === 1 ? "ಅಧ್ಯಾಯ" : "ಅಧ್ಯಾಯಗಳು"}`,
    `${count} अध्याय`,
    `${count} ${count === 1 ? "అధ్యాయం" : "అధ్యాయాలు"}`
  );
}

/** "Times are in IST" -- shown when a chosen city keeps a different clock from the phone's. */
export function timesInZoneLabel(language: LanguageCode | null, zone: string): string {
  return pick(
    language,
    `Times are in ${zone}`,
    `நேரங்கள் ${zone} நேரப்படி`,
    `ಸಮಯಗಳು ${zone} ಪ್ರಕಾರ`,
    `समय ${zone} के अनुसार`,
    `సమయాలు ${zone} ప్రకారం`
  );
}

/** "Step 3 of 10" on the tour card. */
export function tourStepCountLabel(language: LanguageCode | null, step: number, total: number): string {
  return pick(language, `Step ${step} of ${total}`, `படி ${step} / ${total}`, `ಹಂತ ${step} / ${total}`, `चरण ${step} / ${total}`, `దశ ${step} / ${total}`);
}

/** "Chapter" for a book, "Post" for a blog series (Book.kind), in each language -- the unit the labels below count in. */
function entryWord(language: LanguageCode | null, kind: "book" | "blog"): string {
  return kind === "blog"
    ? pick(language, "Post", "பதிவு", "ಬರಹ", "लेख", "రచన")
    : pick(language, "Chapter", "அத்தியாயம்", "ಅಧ್ಯಾಯ", "अध्याय", "అధ్యాయం");
}

export function chapterOrdinalLabel(language: LanguageCode | null, position: number, kind: "book" | "blog" = "book"): string {
  return `${entryWord(language, kind)} ${position}`;
}

export function recordCountLabel(language: LanguageCode | null, count: number): string {
  return pick(language, `${count} records`, `${count} பதிவுகள்`, `${count} ದಾಖಲೆಗಳು`, `${count} अभिलेख`, `${count} వివరాలు`);
}

export function chapterPositionLabel(language: LanguageCode | null, position: number, total: number, kind: "book" | "blog" = "book"): string {
  const word = entryWord(language, kind);
  return pick(
    language,
    `${word} ${position} of ${total}`,
    `${word} ${position} / ${total}`,
    `${word} ${position} / ${total}`,
    `${word} ${position} / ${total}`,
    `${word} ${position} / ${total}`
  );
}

export function continueReadingProgressLabel(
  language: LanguageCode | null,
  position: number,
  total: number,
  percentComplete: number,
  minutesLeft: number,
  kind: "book" | "blog" = "book"
): string {
  const word = entryWord(language, kind);
  return pick(
    language,
    `${word} ${position} of ${total} • ${percentComplete}% completed • ${minutesLeft}m left`,
    `${word} ${position} / ${total} • ${percentComplete}% முடிந்தது • ${minutesLeft} நிமிடம் மீதம்`,
    `${word} ${position} / ${total} • ${percentComplete}% ಪೂರ್ಣಗೊಂಡಿದೆ • ${minutesLeft} ನಿಮಿಷ ಬಾಕಿ`,
    `${word} ${position} / ${total} • ${percentComplete}% पूर्ण • ${minutesLeft} मिनट शेष`,
    `${word} ${position} / ${total} • ${percentComplete}% పూర్తయింది • ${minutesLeft} నిమిషాలు మిగిలి ఉన్నాయి`
  );
}

export function minReadLabel(language: LanguageCode | null, minutes: number): string {
  return pick(
    language,
    `${minutes} min read`,
    `${minutes} நிமிட வாசிப்பு`,
    `${minutes} ನಿಮಿಷ ಓದು`,
    `${minutes} मिनट का पठन`,
    `${minutes} నిమిషాల పఠనం`
  );
}

export function nowReadingAnnouncement(language: LanguageCode | null, title: string): string {
  return pick(
    language,
    `Now reading: ${title}`,
    `இப்போது படிக்கிறது: ${title}`,
    `ಈಗ ಓದುತ್ತಿದೆ: ${title}`,
    `अभी पढ़ रहे हैं: ${title}`,
    `ఇప్పుడు చదువుతున్నారు: ${title}`
  );
}

export function shrineOrdinalLabel(language: LanguageCode | null, index: number): string {
  return pick(language, `Shrine ${index}`, `சன்னதி ${index}`, `ಗುಡಿ ${index}`, `उप-मंदिर ${index}`, `సన్నిధి ${index}`);
}

/** A resource's link label: its language, then "Pasuram (PDF)" or "Stotram (PDF)" by kind. */
export function resourceLabel(language: LanguageCode | null, resource: { language: string; type: string }): string {
  return `${resource.language} ${translateUi(resource.type === "stotram-pdf" ? "stotramPdfSuffix" : "pasuramPdfSuffix", language)}`;
}

export function filterAccessibilityLabel(language: LanguageCode | null, filterLabel: string): string {
  return pick(language, `Filter: ${filterLabel}`, `வடிகட்டி: ${filterLabel}`, `ಫಿಲ್ಟರ್: ${filterLabel}`, `फ़िल्टर: ${filterLabel}`, `ఫిల్టర్: ${filterLabel}`);
}

export function noResultsLabel(language: LanguageCode | null, query: string): string {
  return pick(
    language,
    `No results for "${query}".`,
    `"${query}" க்கு முடிவுகள் இல்லை.`,
    `"${query}" ಗಾಗಿ ಫಲಿತಾಂಶಗಳಿಲ್ಲ.`,
    `"${query}" के लिए कोई परिणाम नहीं मिला।`,
    `"${query}" కొరకు ఫలితాలు లేవు.`
  );
}

export function settingChangedAnnouncement(language: LanguageCode | null, label: string, option: string): string {
  return pick(
    language,
    `${label} set to ${option}`,
    `${label} ${option} ஆக அமைக்கப்பட்டது`,
    `${label} ${option} ಗೆ ಹೊಂದಿಸಲಾಗಿದೆ`,
    `${label} को ${option} पर सेट किया गया`,
    `${label} ను ${option} కి మార్చబడింది`
  );
}

export function shrineLocationsHeading(language: LanguageCode | null, count: number): string {
  return translateUi(count > 1 ? "shrineLocationPlural" : "shrineLocationSingular", language);
}

/** Bound to the current reader-language preference -- `t(key)` reads from the same LanguageContext content translation already uses. */
export function useT(): (key: UiStringKey) => string {
  const { language } = useLanguage();
  return (key: UiStringKey) => translateUi(key, language);
}
