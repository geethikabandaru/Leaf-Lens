'use client'

import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import Image from 'next/image'
import { v4 as uuidv4 } from 'uuid'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Leaf, Upload, Trash2, Volume2, Languages, Sparkles, ImageIcon, Info, X, Download, Globe, Search, ChevronRight } from 'lucide-react'
import { LoadingSpinner } from '@/components/loading-spinner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AudioPlayer, AudioPlayerRef } from '@/components/audio-player'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

interface PlantInfo {
  [key: string]: any
}

interface PlantData {
  id?: string
  plantName: string
  confidence: number
  info: PlantInfo
  english_info?: PlantInfo
  tts?: string
  imageUrl?: string
  timestamp?: string
  top_matches?: Array<{ plantName: string, confidence: number }>
  low_confidence?: boolean
}


const languages: Record<string, string> = {
  en: 'EN English',
  hi: 'HI Hindi',
  te: 'TE Telugu',
  ta: 'TA Tamil',
  kn: 'KN Kannada',
  ml: 'ML Malayalam',
  bn: 'BN Bengali',
  gu: 'GU Gujarati',
  mr: 'MR Marathi',
  ur: 'PK Urdu',
  fr: 'FR French',
  es: 'ES Spanish',
  de: 'DE German',
  'zh-cn': 'CN Chinese',
  ja: 'JP Japanese',
}

const uiTranslations: { [key: string]: { [key: string]: string } } = {
  en: {
    translate: "Translate",
    speak: "Speak",
    export: "Export",
    audio: "Audio",
    playbackSpeed: "Playback Speed",
    downloadOptions: "Download Options",
    textReport: "Text Report (.txt)",
    jsonData: "JSON Data (.json)",
    htmlReport: "HTML Report (.html)",
    generating: "Generating...",
    processing: "Processing...",
    title: "Identify Medicinal Plants",
    subtitle: "Upload an image of a plant and our ML model will identify it and provide detailed information.",
    uploadHeader: "Upload Plant Image",
    dropzoneText: "Drag and drop an image here or click to browse",
    supportText: "Supports JPG, PNG, WEBP (Max size: 5MB)",
    identifyButton: "Identify Plant",
    languageHeader: "Language for Results",
    placeholderTitle: "Plant Information",
    placeholderDesc: "Upload an image and identify a plant to see detailed information about its medicinal properties.",
    confidence: "Confidence",
    description: "Description",
    scientific_name: "Scientific Name",
    family: "Family",
    medicinal_uses: "Medicinal Uses",
    properties: "Properties",
    regions: "Regions",
    anti_inflammatory: "Anti-inflammatory",
    antioxidant: "Antioxidant",
    medicinal_value: "Medicinal value",
    traditional_use: "Traditional use",
    high: "High",
    medium: "Medium",
    low: "Low",
    moderate: "Moderate",
    widespread: "Widespread",
    ayurvedic: "Ayurvedic",
    regional: "Regional",
    common: "Common",
    folk: "Folk",
    extensive: "Extensive",
    cautionary: "Cautionary",
    unknown: "Unknown",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  te: {
    translate: "అనువదించు",
    speak: "మాట్లాడు",
    export: "ఎగుమతి చేయండి",
    audio: "ధ్వని",
    playbackSpeed: "ప్లేబ్యాక్ వేగం",
    downloadOptions: "డౌన్‌లోడ్ ఎంపికలు",
    textReport: "టెక్స్ట్ రిపోర్ట్ (.txt)",
    jsonData: "JSON డేటా (.json)",
    htmlReport: "HTML రిపోర్ట్ (.html)",
    generating: "సృష్టిస్తోంది...",
    processing: "ప్రాసెస్ చేస్తోంది...",
    title: "ఔషధ మొక్కలను గుర్తించండి",
    subtitle: "మొక్క యొక్క చిత్రాన్ని అప్‌లోడ్ చేయండి మరియు మా ML మోడల్ దానిని గుర్తించి పూర్తి సమాచారాన్ని అందిస్తుంది.",
    uploadHeader: "మొక్క చిత్రాన్ని అప్‌లోడ్ చేయండి",
    dropzoneText: "చిత్రాన్ని ఇక్కడ లాగండి లేదా బ్రౌజ్ చేయడానికి క్లిక్ చేయండి",
    supportText: "JPG, PNG, WEBP సపోర్ట్ చేస్తుంది (గరిష్టంగా: 5MB)",
    identifyButton: "మొక్కను గుర్తించండి",
    languageHeader: "ఫలితాల కోసం భాష",
    placeholderTitle: "మొక్క సమాచారం",
    placeholderDesc: "మొక్క యొక్క ఔషధ గుణాల గురించి వివరణాత్మక సమాచారాన్ని చూడటానికి చిత్రాన్ని అప్‌లోడ్ చేయండి మరియు గుర్తించండి.",
    confidence: "విశ్వాసం",
    description: "వివరణ",
    scientific_name: "శాస్త్రియ నామం",
    family: "కుటుంబం",
    medicinal_uses: "ఔషధ ఉపయోగాలు",
    properties: "లక్షణాలు",
    regions: "ప్రాంతాలు",
    anti_inflammatory: "శోథ నిరోధక",
    antioxidant: "యాంటీ ఆక్సిడెంట్",
    medicinal_value: "ఔషధ విలువ",
    traditional_use: "సాంప్రదాయ వినియోగం",
    high: "అధిక",
    medium: "మధ్యస్థ",
    low: "తక్కువ",
    moderate: "మితమైన",
    widespread: "విస్తృతంగా",
    ayurvedic: "ఆయుర్వేద",
    regional: "ప్రాంతీయ",
    common: "సాధారణ",
    folk: "జానపద",
    extensive: "విస్తృతమైన",
    cautionary: "జాగ్రత్త అవసరం",
    unknown: "తెలియదు",
    lowConfidenceWarning: "గమనిక: మోడల్ విశ్వాసం తక్కువగా ఉంది. దయచేసి మొక్క వివరాలను సరిచూసుకోండి లేదా స్పష్టమైన చిత్రంతో ప్రయత్నించండి.",
    alternativeMatches: "ప్రత్యామ్నాయ సరిపోలికలు",
    notYourPlant: "సరైన మొక్క కాదా? కింద ఉన్న ప్రత్యామ్నాయాలను చూడండి:",
    viewDetails: "వివరాలను చూడండి",
    searchPlaceholder: "మొక్క పేరు కోసం వెతకండి...",
    manualSearch: "మాన్యువల్ శోధన"
  },
  hi: {
    translate: "अनुवाद करें",
    speak: "बोलें",
    export: "निर्यात करें",
    audio: "ध्वनि",
    playbackSpeed: "प्लेबैक गति",
    downloadOptions: "डाउनलोड विकल्प",
    textReport: "टेक्स्ट रिपोर्ट (.txt)",
    jsonData: "JSON डेटा (.json)",
    htmlReport: "HTML रिपोर्ट (.html)",
    generating: "बना रहा है...",
    processing: "प्रसंस्करण...",
    title: "औषधीय पौधों की पहचान करें",
    subtitle: "पौधे की एक छवि अपलोड करें और हमारा ML मॉडल इसकी पहचान करेगा और विस्तृत जानकारी प्रदान करेगा।",
    uploadHeader: "पौधे की छवि अपलोड करें",
    dropzoneText: "छवि को यहां खींचें या ब्राउज़ करने के लिए क्लिक करें",
    supportText: "JPG, PNG, WEBP का समर्थन करता है (अधिकतम आकार: 5MB)",
    identifyButton: "पौधे की पहचान करें",
    languageHeader: "परिणामों के लिए भाषा",
    placeholderTitle: "पौधे की जानकारी",
    placeholderDesc: "पौधे के औषधीय गुणों के बारे में विस्तृत जानकारी देखने के लिए एक छवि अपलोड करें और पहचानें।",
    confidence: "आत्मविश्वास",
    description: "विवरण",
    scientific_name: "वैज्ञानिक नाम",
    family: "परिवार",
    medicinal_uses: "औषधीय उपयोग",
    properties: "गुण",
    regions: "क्षेत्र",
    anti_inflammatory: "सूजन रोधी",
    antioxidant: "एंटीऑक्सीडेंट",
    medicinal_value: "औषधीय महत्व",
    traditional_use: "पारंपरिक उपयोग",
    high: "उच्च",
    medium: "मध्यम",
    low: "कम",
    moderate: "संतुलित",
    widespread: "व्यापक",
    ayurvedic: "आयुर्वैदिक",
    regional: "क्षेत्रीय",
    common: "सामान्य",
    folk: "लोक",
    extensive: "विस्तृत",
    cautionary: "सावधानी आवश्यक",
    unknown: "अज्ञात",
    lowConfidenceWarning: "नोट: मॉडल का आत्मविश्वास कम है। कृपया पौधे के विवरण को सत्यापित करें या स्पष्ट छवि के साथ प्रयास करें।",
    alternativeMatches: "वैकल्पिक मिलान",
    notYourPlant: "सही पौधा नहीं मिला? नीचे विकल्प देखें:",
    viewDetails: "विवरण देखें",
    searchPlaceholder: "पौधे का नाम खोजें...",
    manualSearch: "मैनुअल खोज"
  },
  ta: {
    translate: "மொழிபெயர்க்கவும்",
    speak: "பேசு",
    export: "ஏற்றுமதி செய்யவும்",
    audio: "ஒலி",
    playbackSpeed: "வேகம்",
    downloadOptions: "பதிவிறக்க விருப்பங்கள்",
    textReport: "உரை அறிக்கை (.txt)",
    jsonData: "JSON தரவு (.json)",
    htmlReport: "HTML அறிக்கை (.html)",
    generating: "உருவாக்குகிறது...",
    processing: "செயலாக்குகிறது...",
    title: "மருத்துவ தாவரங்களை அடையாளம் காணவும்",
    subtitle: "தாவரத்தின் படத்தைப் பதிவேற்றவும், எங்கள் ML மாதிரி அதை அடையாளம் கண்டு விரிவான தகவல்களை வழங்கும்.",
    uploadHeader: "தாவர படத்தைப் பதிவேற்றவும்",
    dropzoneText: "படத்தை இங்கே இழுக்கவும் அல்லது உலாவ கிளிக் செய்யவும்",
    supportText: "JPG, PNG, WEBP ஆகியவற்றை ஆதரிக்கிறது (அதிகபட்ச அளவு: 5MB)",
    identifyButton: "தாவரத்தை அடையாளம் காணவும்",
    languageHeader: "முடிவுகளுக்கான மொழி",
    placeholderTitle: "தாவர தகவல்",
    placeholderDesc: "தாவரத்தின் மருத்துவ குணங்கள் பற்றிய விரிவான தகவல்களைக் காண ஒரு படத்தைப் பதிவேற்றி அடையாளம் காணவும்.",
    confidence: "நம்பிக்கை",
    description: "விளக்கம்",
    scientific_name: "அறிவியல் பெயர்",
    family: "குடும்பம்",
    medicinal_uses: "மருத்துவ பயன்கள்",
    properties: "பண்புகள்",
    regions: "பகுதிகள்",
    anti_inflammatory: "அழற்சி எதிர்ப்பு",
    antioxidant: "ஆக்ஸிஜனேற்ற தடுப்பான்",
    medicinal_value: "மருத்துவ மதிப்பு",
    traditional_use: "பாரம்பரிய பயன்பாடு",
    high: "அதிக",
    medium: "நடுத்தர",
    low: "குறைந்த",
    moderate: "மிதமான",
    widespread: "பரவலான",
    ayurvedic: "ஆயுர்வேத",
    regional: "பிராந்திய",
    common: "பொதுவான",
    folk: "நாட்டுப்புற",
    extensive: "விரிவான",
    cautionary: "எச்சரிக்கை தேவை",
    unknown: "தெரியவில்லை",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  kn: {
    translate: "ಅನುವಾದಿಸಿ",
    speak: "ಮಾತನಾಡಿ",
    export: "ರಫ್ತು ಮಾಡಿ",
    audio: "ಧ್ವನಿ",
    playbackSpeed: "ವೇಗ",
    downloadOptions: "ಡೌನ್‌ಲೋಡ್ ಆಯ್ಕೆಗಳು",
    textReport: "ಟೆಕ್ಸ್ಟ್ ವರದಿ (.txt)",
    jsonData: "JSON ಡೇಟಾ (.json)",
    htmlReport: "HTML ವರದಿ (.html)",
    generating: "ಸೃಷ್ಟಿಸುತ್ತಿದೆ...",
    processing: "ಸಂಸ್ಕರಿಸಲಾಗುತ್ತಿದೆ...",
    title: "ಔಷಧೀಯ ಸಸ್ಯಗಳನ್ನು ಗುರುತಿಸಿ",
    subtitle: "ಸಸ್ಯದ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ನಮ್ಮ ML ಮಾದರಿಯು ಅದನ್ನು ಗುರುತಿಸುತ್ತದೆ ಮತ್ತು ವಿವರವಾದ ಮಾಹಿತಿಯನ್ನು ಒದಗಿಸುತ್ತದೆ.",
    uploadHeader: "ಸಸ್ಯದ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    dropzoneText: "ಚಿತ್ರವನ್ನು ಇಲ್ಲಿಗೆ ಎಳೆಯಿರಿ ಅಥವಾ ಬ್ರೌಸ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ",
    supportText: "JPG, PNG, WEBP ಅನ್ನು ಬೆಂಬಲಿಸುತ್ತದೆ (ಗರಿಷ್ಠ ಗಾತ್ರ: 5MB)",
    identifyButton: "ಸಸ್ಯವನ್ನು ಗುರುತಿಸಿ",
    languageHeader: "ಫಲಿತಾಂಶಗಳಿಗಾಗಿ ಭಾಷೆ",
    placeholderTitle: "ಸಸ್ಯದ ಮಾಹಿತಿ",
    placeholderDesc: "ಸಸ್ಯದ ಔಷಧೀಯ ಗುಣಗಳ ಬಗ್ಗೆ ವಿವರವಾದ ಮಾಹಿತಿಯನ್ನು ನೋಡಲು ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಗುರುತಿಸಿ.",
    confidence: "ವಿಶ್ವಾಸ",
    description: "ವಿವರಣೆ",
    scientific_name: "ವೈಜ್ಞಾನಿಕ ಹೆಸರು",
    family: "ಕುಟುಂಬ",
    medicinal_uses: "ಔಷಧೀಯ ಉಪಯೋಗಗಳು",
    properties: "ಗುಣಲಕ್ಷಣಗಳು",
    regions: "ಪ್ರದೇಶಗಳು",
    anti_inflammatory: "ಉರಿಯೂತ ನಿವಾರಕ",
    antioxidant: "ಆಂಟಿಆಕ್ಸಿಡೆಂಟ್",
    medicinal_value: "ಔಷಧೀಯ ಮೌಲ್ಯ",
    traditional_use: "ಸಾಂಪ್ರದಾಯಿಕ ಬಳಕೆ",
    high: "ಹೆಚ್ಚು",
    medium: "ಮಧ್ಯಮ",
    low: "ಕಡಿಮೆ",
    moderate: "ಮಿತವಾದ",
    widespread: "ವ್ಯಾಪಕ",
    ayurvedic: "ಆಯುರ್ವೇದ",
    regional: "ಪ್ರಾದೇಶಿಕ",
    common: "ಸಾಮಾನ್ಯ",
    folk: "ಜಾನಪದ",
    extensive: "ವಿಸ್ತಾರವಾದ",
    cautionary: "ಎಚ್ಚರಿಕೆ ಅಗತ್ಯ",
    unknown: "ಗೊತ್ತಿಲ್ಲ",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  ml: {
    translate: "പരിഭാഷപ്പെടുത്തുക",
    speak: "സംസാരിക്കുക",
    export: "കയറ്റുമതി ചെയ്യുക",
    audio: "ശബ്ദം",
    playbackSpeed: "വേഗത",
    downloadOptions: "ഡൗൺലോഡ് ഓപ്ഷനുകൾ",
    textReport: "ടെക്സ്റ്റ് റിപ്പോർട്ട് (.txt)",
    jsonData: "JSON ഡാറ്റ (.json)",
    htmlReport: "HTML റിപ്പോർട്ട് (.html)",
    generating: "സൃഷ്ടിക്കുന്നു...",
    processing: "പ്രോസസ്സ് ചെയ്യുന്നു...",
    title: "ഔഷധ സസ്യങ്ങളെ തിരിച്ചറിയുക",
    subtitle: "സസ്യത്തിന്റെ ഒരു ചിത്രം അപ്‌ലോഡ് ചെയ്യുക, ഞങ്ങളുടെ ML മോഡൽ അത് തിരിച്ചറിയുകയും വിശദമായ വിവരങ്ങൾ നൽകുകയും ചെയ്യും.",
    uploadHeader: "സസ്യത്തിന്റെ ചിത്രം അപ്‌ലോഡ് ചെയ്യുക",
    dropzoneText: "ചിത്രം ഇവിടെ വലിച്ചിടുക അല്ലെങ്കിൽ ബ്രൗസ് ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക",
    supportText: "JPG, PNG, WEBP പിന്തുണയ്ക്കുന്നു (പരമാവധി വലുപ്പം: 5MB)",
    identifyButton: "സസ്യത്തെ തിരിച്ചറിയുക",
    languageHeader: "ഫലങ്ങൾക്കായുള്ള ഭാഷ",
    placeholderTitle: "സസ്യ വിവരം",
    placeholderDesc: "സസ്യത്തിന്റെ ഔഷധ ഗുണങ്ങളെക്കുറിച്ചുള്ള വിശദമായ വിവരങ്ങൾ കാണുന്നതിന് ഒരു ചിത്രം അപ്‌ലോഡ് ചെയ്ത് തിരിച്ചറിയുക.",
    confidence: "വിശ്വാസം",
    description: "വിവരണം",
    scientific_name: "ശാസ്ത്രീയ നാമം",
    family: "കുടുംബം",
    medicinal_uses: "ഔഷധ ഉപയോഗങ്ങൾ",
    properties: "ഗുണങ്ങൾ",
    regions: "പ്രദേശങ്ങൾ",
    anti_inflammatory: "നീർവീക്കം തടയുന്ന",
    antioxidant: "ആന്റിഓക്സിഡന്റ്",
    medicinal_value: "ഔഷധ മൂല്യം",
    traditional_use: "പരമ്പരാഗത ഉപയോഗം",
    high: "ഉയർന്ന",
    medium: "ഇടത്തരം",
    low: "കുറഞ്ഞ",
    moderate: "മിതമായ",
    widespread: "വ്യാപകമായ",
    ayurvedic: "ആയുർവേദ",
    regional: "പ്രാദേശിക",
    common: "സാധാരണ",
    folk: "നാടൻ",
    extensive: "വിശദമായ",
    cautionary: "ശ്രദ്ധിക്കുക",
    unknown: "അജ്ഞാതം",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  bn: {
    translate: "অনুবাদ করুন",
    speak: "কথা বলুন",
    export: "রপ্তানি করুন",
    audio: "শব্দ",
    playbackSpeed: "গতি",
    downloadOptions: "ডাউনলোড অপশন",
    textReport: "টেক্সট রিপোর্ট (.txt)",
    jsonData: "JSON ডেটা (.json)",
    htmlReport: "HTML রিপোর্ট (.html)",
    generating: "তৈরি করছে...",
    processing: "প্রক্রিয়াকরণ...",
    title: "ভেষজ উদ্ভিদ শনাক্ত করুন",
    subtitle: "একটি উদ্ভিদের ছবি আপলোড করুন এবং আমাদের ML মডেল এটি শনাক্ত করবে এবং বিস্তারিত তথ্য প্রদান করবে।",
    uploadHeader: "উদ্ভিদের ছবি আপলোড করুন",
    dropzoneText: "এখানে একটি ছবি টেনে আনুন অথবা ব্রাউজ করতে ক্লিক করুন",
    supportText: "JPG, PNG, WEBP সমর্থন করে (সর্বোচ্চ সাইজ: 5MB)",
    identifyButton: "উদ্ভিদ শনাক্ত করুন",
    languageHeader: "ফলাফলের জন্য ভাষা",
    placeholderTitle: "উদ্ভিদ তথ্য",
    placeholderDesc: "উদ্ভিদের ঔষধি গুণাবলী সম্পর্কে বিস্তারিত তথ্য দেখতে একটি ছবি আপলোড করুন এবং শনাক্ত করুন।",
    confidence: "আত্মবিশ্বাস",
    description: "বিবরণ",
    scientific_name: "বৈজ্ঞানিক নাম",
    family: "পরিবার",
    medicinal_uses: "ঔষধি ব্যবহার",
    properties: "বৈশিষ্ট্য",
    regions: "অঞ্চল",
    anti_inflammatory: "প্রদাহ বিরোধী",
    antioxidant: "অ্যান্টিঅক্সিডেন্ট",
    medicinal_value: "ঔষধি গুণ",
    traditional_use: "ঐতিহ্যগত ব্যবহার",
    high: "উচ্চ",
    medium: "মাঝারি",
    low: "নিম্ন",
    moderate: "পরিমিত",
    widespread: "ব্যাপক",
    ayurvedic: "আয়ুর্বেদিক",
    regional: "আঞ্চলিক",
    common: "সাধারণ",
    folk: "লোকজ",
    extensive: "বিস্তৃত",
    cautionary: "সতর্কতামূলক",
    unknown: "অজানা",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  gu: {
    translate: "અનુવાદ કરો",
    speak: "બોલો",
    export: "નિકાસ કરો",
    audio: "ધ્વનિ",
    playbackSpeed: "ગતિ",
    downloadOptions: "ડાઉનલોડ વિકલ્પો",
    textReport: "ટેક્સ્ટ રિપોર્ટ (.txt)",
    jsonData: "JSON ડેટા (.json)",
    htmlReport: "HTML રિપોર્ટ (.html)",
    generating: "બનાવી રહ્યું છે...",
    processing: "પ્રક્રિયા થઈ રહી છે...",
    title: "ઔષધીય છોડ ઓળખો",
    subtitle: "છોડની છબી અપલોડ કરો અને અમારું ML મોડેલ તેને ઓળખશે અને વિગતવાર માહિતી પ્રદાન કરશે.",
    uploadHeader: "છોડની છબી અપલોડ કરો",
    dropzoneText: "છબીને અહીં ખેંચો અથવા બ્રાઉઝ કરવા માટે ક્લિક કરો",
    supportText: "JPG, PNG, WEBP ને સપોર્ટ કરે છે (મહત્તમ કદ: 5MB)",
    identifyButton: "છોડ ઓળખો",
    languageHeader: "પરિણામો માટે ભાષા",
    placeholderTitle: "છોડની માહિતી",
    placeholderDesc: "છોડના ઔષધીય ગુણો વિશે વિગતવાર માહિતી જોવા માટે છબી અપલોડ કરો અને ઓળખો.",
    confidence: "વિશ્વાસ",
    description: "વર્ણન",
    scientific_name: "વૈજ્ઞાનિક નામ",
    family: "કુટુંબ",
    medicinal_uses: "ઔષધીય ઉપયોગો",
    properties: "ગુણધર્મો",
    regions: "પ્રદેશો",
    anti_inflammatory: "બળતરા વિરોધી",
    antioxidant: "એન્ટીઓક્સીડેન્ટ",
    medicinal_value: "ઔષધીય મૂલ્ય",
    traditional_use: "પરંપરાગત ઉપયોગ",
    high: "ઉચ્ચ",
    medium: "મધ્યમ",
    low: "નિમ્ન",
    moderate: "સાધારણ",
    widespread: "વ્યાપક",
    ayurvedic: "આયુર્વેદિક",
    regional: "પ્રાદેશિક",
    common: "સામાન્ય",
    folk: "લોક",
    extensive: "વિસ્તૃત",
    cautionary: "સાવચેતી",
    unknown: "અજ્ઞાત",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  pa: {
    translate: "ਅਨੁਵਾਦ ਕਰੋ",
    speak: "ਬੋਲੋ",
    export: "ਨਿਰਯਾਤ ਕਰੋ",
    audio: "ਅਵਾਜ਼",
    playbackSpeed: "ਗਤੀ",
    downloadOptions: "ਡਾਊਨਲੋਡ ਵਿਕਲਪ",
    textReport: "ਟੈਕਸਟ ਰਿਪੋਰਟ (.txt)",
    jsonData: "JSON ਡੇਟਾ (.json)",
    htmlReport: "HTML ਰਿਪੋਰਟ (.html)",
    generating: "ਬਣਾ ਰਿਹਾ ਹੈ...",
    processing: "ਪ੍ਰਕਿਰਿਆ ਹੋ ਰਹੀ ਹੈ...",
    title: "ਦਵਾਈਆਂ ਵਾਲੇ ਪੌਦਿਆਂ ਦੀ ਪਛਾਣ ਕਰੋ",
    subtitle: "ਪੌਦੇ ਦੀ ਇੱਕ ਤਸਵੀਰ ਅਪਲੋਡ ਕਰੋ ਅਤੇ ਸਾਡਾ ML ਮਾਡਲ ਇਸਦੀ ਪਛਾਣ ਕਰੇਗਾ ਅਤੇ ਵਿਸਤ੍ਰਿਤ ਜਾਣਕਾਰੀ ਪ੍ਰਦਾਨ ਕਰੇਗਾ।",
    uploadHeader: "ਪੌਦੇ ਦੀ ਤਸਵੀਰ ਅਪਲੋਡ ਕਰੋ",
    dropzoneText: "ਤਸਵੀਰ ਨੂੰ ਇੱਥੇ ਖਿੱਚੋ ਜਾਂ ਬ੍ਰਾਊਜ਼ ਕਰਨ ਲਈ ਕਲਿੱਕ ਕਰੋ",
    supportText: "JPG, PNG, WEBP ਦਾ ਸਮਰਥਨ ਕਰਦਾ ਹੈ (ਅਧਿਕਤਮ ਆਕਾਰ: 5MB)",
    identifyButton: "ਪੌਦੇ ਦੀ ਪਛਾਣ ਕਰੋ",
    languageHeader: "ਨਤੀਜਿਆਂ ਲਈ ਭਾਸ਼ਾ",
    placeholderTitle: "ਪੌਦੇ ਦੀ ਜਾਣਕਾਰੀ",
    placeholderDesc: "ਪੌਦੇ ਦੇ ਦਵਾਈਆਂ ਵਾਲੇ ਗੁਣਾਂ ਬਾਰੇ ਵਿਸਤ੍ਰਿਤ ਜਾਣਕਾਰੀ ਦੇਖਣ ਲਈ ਇੱਕ ਤਸਵੀਰ ਅਪਲੋਡ ਕਰੋ ਅਤੇ ਪਛਾਣ ਕਰੋ।",
    confidence: "ਵਿਸ਼ਵਾਸ",
    description: "ਵੇਰਵਾ",
    scientific_name: "ਵਿਗਿਆਨਕ ਨਾਮ",
    family: "ਪਰਿਵਾਰ",
    medicinal_uses: "ਦਵਾਈਆਂ ਦੇ ਵਰਤੋਂ",
    properties: "ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ",
    regions: "ਖੇਤਰ",
    anti_inflammatory: "ਸੋਜ ਵਿਰੋਧੀ",
    antioxidant: "ਐਂਟੀਆਕਸੀਡੈਂਟ",
    medicinal_value: "ਦਵਾਈ ਮੁੱਲ",
    traditional_use: "ਰਵਾਇਤੀ ਵਰਤੋਂ",
    high: "ਉੱਚ",
    medium: "ਦਰਮਿਆਨਾ",
    low: "ਘੱਟ",
    moderate: "ਸੰਤੁਲਿਤ",
    widespread: "ਵਿਆਪਕ",
    ayurvedic: "ਆਯੁਰਵੈਦਿਕ",
    regional: "ਖੇਤਰੀ",
    common: "ਆਮ",
    folk: "ਲੋਕ",
    extensive: "ਵਿਸਤ੍ਰਿਤ",
    cautionary: "ਸਾਵਧਾਨੀ",
    unknown: "ਅਣਜਾਣ",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  mr: {
    translate: "भाषांतर करा",
    speak: "बोला",
    export: "निर्यात",
    audio: "ध्वनी",
    playbackSpeed: "गती",
    downloadOptions: "डाउनलोड पर्याय",
    textReport: "मजकूर अहवाल (.txt)",
    jsonData: "JSON डेटा (.json)",
    htmlReport: "HTML अहवाल (.html)",
    generating: "तयार करत आहे...",
    processing: "प्रक्रिया होत आहे...",
    title: "औषधी वनस्पती ओळखा",
    subtitle: "वनस्पतीची प्रतिमा अपलोड करा आणि आमचे ML मॉडेल ती ओळखून तपशीलवार माहिती देईल.",
    uploadHeader: "वनस्पतीची प्रतिमा अपलोड करा",
    dropzoneText: "प्रतिमा येथे ओढून टाका किंवा ब्राउझ करण्यासाठी क्लिक करा",
    supportText: "JPG, PNG, WEBP चे समर्थन करते (कमाल आकार: 5MB)",
    identifyButton: "वनस्पती ओळखा",
    languageHeader: "निकाल पाहण्यासाठी भाषा",
    placeholderTitle: "वनस्पतीची माहिती",
    placeholderDesc: "वनस्पतीच्या औषधी गुणधर्मांबद्दल तपशीलवार माहिती पाहण्यासाठी प्रतिमा अपलोड करा आणि ओळखा.",
    confidence: "आत्मविश्वास",
    description: "वर्णन",
    scientific_name: "शास्त्रीय नाव",
    family: "कुटुंब",
    medicinal_uses: "औषधी उपयोग",
    properties: "गुणधर्म",
    regions: "प्रदेश",
    anti_inflammatory: "दाह कमी करणारे",
    antioxidant: "अँटिऑक्सिडंट",
    medicinal_value: "औषधी मूल्य",
    traditional_use: "पारंपारिक वापर",
    high: "उच्च",
    medium: "मध्यम",
    low: "कमी",
    moderate: "मर्यादित",
    widespread: "व्यापक",
    ayurvedic: "आयुर्वेदिक",
    regional: "प्रादेशिक",
    common: "सामान्य",
    folk: "लोक",
    extensive: "विस्तृत",
    cautionary: "सावधानता",
    unknown: "अज्ञात",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  ur: {
    translate: "ترجمہ کریں",
    speak: "بولیں",
    export: "برآمد کریں",
    audio: "آواز",
    playbackSpeed: "رفتار",
    downloadOptions: "ڈاؤن لوڈ اختیارات",
    textReport: "ٹیکسٹ رپورٹ (.txt)",
    jsonData: "JSON ڈیٹا (.json)",
    htmlReport: "HTML رپورٹ (.html)",
    generating: "تیار کر رہا ہے...",
    processing: "پروسیسنگ...",
    title: "ادویاتی پودوں کی شناخت کریں",
    subtitle: "پودے کی تصویر اپ لوڈ کریں اور ہمارا ML ماڈل اسے پہچانے گا اور تفصیلی معلومات فراہم کرے گا۔",
    uploadHeader: "پودے کی تصویر اپ لوڈ کریں",
    dropzoneText: "تصویر یہاں لائیں یا براؤز کرنے کے لیے کلک کریں",
    supportText: "JPG، PNG، WEBP کو سپورٹ کرتا ہے (زیادہ سے زیادہ سائز: 5MB)",
    identifyButton: "پودے کی شناخت کریں",
    languageHeader: "نتائج کے لیے زبان",
    placeholderTitle: "پودے کی معلومات",
    placeholderDesc: "پودے کی ادویاتی خصوصیات کے بارے میں تفصیلی معلومات دیکھنے کے لیے تصویر اپ لوڈ کریں اور شناخت کریں۔",
    confidence: "اعتماد",
    description: "تفصیل",
    scientific_name: "سائنسی نام",
    family: "خاندان",
    medicinal_uses: "ادویاتی استعمال",
    properties: "خصوصیات",
    regions: "علاقے",
    anti_inflammatory: "سوجن کش",
    antioxidant: "اینٹی آکسیڈینٹ",
    medicinal_value: "ادویاتی قدر",
    traditional_use: "روایتی استعمال",
    high: "اعلی",
    medium: "متوسط",
    low: "کم",
    moderate: "معتدل",
    widespread: "وسیع",
    ayurvedic: "آیورویدک",
    regional: "علاقائی",
    common: "عام",
    folk: "لوک",
    extensive: "بڑے پیمانے پر",
    cautionary: "احتیاطی",
    unknown: "نامعلوم",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  fr: {
    translate: "Traduire",
    speak: "Parler",
    export: "Exporter",
    audio: "Audio",
    playbackSpeed: "Vitesse de lecture",
    downloadOptions: "Options de téléchargement",
    textReport: "Rapport Texte (.txt)",
    jsonData: "Données JSON (.json)",
    htmlReport: "Rapport HTML (.html)",
    generating: "Générer...",
    processing: "Traitement...",
    title: "Identifier des plantes médicinales",
    subtitle: "Téléchargez l'image d'une plante et notre modèle ML l'identifiera et fournira des informations détaillées.",
    uploadHeader: "Télécharger l'image de la plante",
    dropzoneText: "Faites glisser et déposez une image ici ou cliquez pour parcourir",
    supportText: "Prend en charge JPG, PNG, WEBP (Taille max: 5Mo)",
    identifyButton: "Identifier la plante",
    languageHeader: "Langue des résultats",
    placeholderTitle: "Informations sur la plante",
    placeholderDesc: "Téléchargez une image et identifiez une plante pour voir des informations détaillées sur ses propriétés médicinales.",
    confidence: "Confiance",
    description: "Description",
    scientific_name: "Nom Scientifique",
    family: "Famille",
    medicinal_uses: "Usages Médicinaux",
    properties: "Propriétés",
    regions: "Régions",
    anti_inflammatory: "Anti-inflammatoire",
    antioxidant: "Antioxydant",
    medicinal_value: "Valeur médicinale",
    traditional_use: "Usage traditionnel",
    high: "Élevé",
    medium: "Moyen",
    low: "Faible",
    moderate: "Modéré",
    widespread: "Généralisé",
    ayurvedic: "Ayurvédique",
    regional: "Régional",
    common: "Commun",
    folk: "Traditionnel",
    extensive: "Vaste",
    cautionary: "Précautions",
    unknown: "Inconnu",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  es: {
    translate: "Traducir",
    speak: "Hablar",
    export: "Exportar",
    audio: "Audio",
    playbackSpeed: "Velocidad de reproducción",
    downloadOptions: "Opciones de descarga",
    textReport: "Informe de Texto (.txt)",
    jsonData: "Datos JSON (.json)",
    htmlReport: "Informe HTML (.html)",
    generating: "Generando...",
    processing: "Procesando...",
    title: "Identificar plantas medicinales",
    subtitle: "Sube una imagen de una planta y nuestro modelo ML la identificará y proporcionará información detallada.",
    uploadHeader: "Subir imagen de planta",
    dropzoneText: "Arrastre y suelte una imagen aquí o haga clic para buscar",
    supportText: "Soporta JPG, PNG, WEBP (Tamaño máx: 5MB)",
    identifyButton: "Identificar planta",
    languageHeader: "Idioma para los resultados",
    placeholderTitle: "Información de la planta",
    placeholderDesc: "Sube una imagen e identifica una planta para ver información detallada sobre sus propiedades medicinales.",
    confidence: "Confianza",
    description: "Descripción",
    scientific_name: "Nombre Científico",
    family: "Familia",
    medicinal_uses: "Usos Medicinales",
    properties: "Propiedades",
    regions: "Regiones",
    anti_inflammatory: "Antiinflamatorio",
    antioxidant: "Antioxidante",
    medicinal_value: "Valor medicinal",
    traditional_use: "Uso tradicional",
    high: "Alto",
    medium: "Medio",
    low: "Bajo",
    moderate: "Moderado",
    widespread: "Extendido",
    ayurvedic: "Ayurvédico",
    regional: "Regional",
    common: "Común",
    folk: "Folclórico",
    extensive: "Extenso",
    cautionary: "Advertencia",
    unknown: "Desconocido",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  de: {
    translate: "Übersetzen",
    speak: "Sprechen",
    export: "Exportieren",
    audio: "Audio",
    playbackSpeed: "Wiedergabegeschwindigkeit",
    downloadOptions: "Download-Optionen",
    textReport: "Textbericht (.txt)",
    jsonData: "JSON-Daten (.json)",
    htmlReport: "HTML-Bericht (.html)",
    generating: "Generieren...",
    processing: "Verarbeitung...",
    title: "Heilpflanzen identifizieren",
    subtitle: "Laden Sie ein Bild einer Pflanze hoch und unser ML-Modell wird sie identifizieren und detaillierte Informationen bereitstellen.",
    uploadHeader: "Pflanzenbild hochladen",
    dropzoneText: "Ziehen Sie ein Bild hierher oder klicken Sie zum Durchsuchen",
    supportText: "Unterstützt JPG, PNG, WEBP (Max. Größe: 5MB)",
    identifyButton: "Pflanze identifizieren",
    languageHeader: "Sprache für Ergebnisse",
    placeholderTitle: "Pflanzeninformationen",
    placeholderDesc: "Laden Sie ein Bild hoch und identifizieren Sie eine Pflanze, um detaillierte Informationen über ihre medizinischen Eigenschaften zu sehen.",
    confidence: "Vertrauen",
    description: "Beschreibung",
    scientific_name: "Wissenschaftlicher Name",
    family: "Familie",
    medicinal_uses: "Medizinische Verwendung",
    properties: "Eigenschaften",
    regions: "Regionen",
    anti_inflammatory: "Entzündungshemmend",
    antioxidant: "Antioxidans",
    medicinal_value: "Medizinischer Wert",
    traditional_use: "Traditionelle Verwendung",
    high: "Hoch",
    medium: "Mittel",
    low: "Niedrig",
    moderate: "Mäßig",
    widespread: "Weit verbreitet",
    ayurvedic: "Ayurvedisch",
    regional: "Regional",
    common: "Allgemein",
    folk: "Volksmedizin",
    extensive: "Umfangreich",
    cautionary: "Warnhinweise",
    unknown: "Unbekannt",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  "zh-cn": {
    translate: "翻译",
    speak: "朗读",
    export: "导出",
    audio: "音频",
    playbackSpeed: "播放速度",
    downloadOptions: "下载选项",
    textReport: "文本报告 (.txt)",
    jsonData: "JSON 数据 (.json)",
    htmlReport: "HTML 报告 (.html)",
    generating: "生成中...",
    processing: "处理中...",
    title: "鉴定药用植物",
    subtitle: "上传植物图片，我们的 ML 模型将识别它并提供详细信息。",
    uploadHeader: "上传植物图片",
    dropzoneText: "将图片拖放到此处或点击浏览",
    supportText: "支持 JPG, PNG, WEBP (最大尺寸: 5MB)",
    identifyButton: "鉴定植物",
    languageHeader: "结果语言",
    placeholderTitle: "植物信息",
    placeholderDesc: "上传图片并识别植物，以查看有关其药用特性的详细信息。",
    confidence: "置信度",
    description: "描述",
    scientific_name: "学名",
    family: "科",
    medicinal_uses: "药用价值",
    properties: "属性",
    regions: "地区",
    anti_inflammatory: "抗炎",
    antioxidant: "抗氧化",
    medicinal_value: "药用价值",
    traditional_use: "传统用途",
    high: "高",
    medium: "中",
    low: "低",
    moderate: "中等",
    widespread: "广泛",
    ayurvedic: "阿育吠陀",
    regional: "区域性",
    common: "常见",
    folk: "民间",
    extensive: "广泛使用",
    cautionary: "注意事项",
    unknown: "未知",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
  ja: {
    translate: "翻訳",
    speak: "話す",
    export: "エクスポート",
    audio: "音声",
    playbackSpeed: "再生速度",
    downloadOptions: "ダウンロードオプション",
    textReport: "テキストレポート (.txt)",
    jsonData: "JSONデータ (.json)",
    htmlReport: "HTMLレポート (.html)",
    generating: "生成中...",
    processing: "処理中...",
    title: "薬用植物の特定",
    subtitle: "植物の画像をアップロードすると、MLモデルがそれを特定し、詳細な情報を提供します。",
    uploadHeader: "植物の画像をアップロード",
    dropzoneText: "画像をここにドラッグ＆ドロップするか、クリックして参照してください",
    supportText: "JPG、PNG、WEBPに対応（最大サイズ：5MB）",
    identifyButton: "植物を特定する",
    languageHeader: "結果の表示言語",
    placeholderTitle: "植物情報",
    placeholderDesc: "画像をアップロードして植物を特定し、その薬効に関する詳細情報を表示します。",
    confidence: "信頼度",
    description: "説明",
    scientific_name: "学名",
    family: "科",
    medicinal_uses: "薬効",
    properties: "特性",
    regions: "地域",
    anti_inflammatory: "抗炎症",
    antioxidant: "抗酸化",
    medicinal_value: "薬効値",
    traditional_use: "伝統的な使用",
    high: "高",
    medium: "中",
    low: "低",
    moderate: "適度",
    widespread: "広範囲",
    ayurvedic: "アーユルヴェーダ",
    regional: "地域的",
    common: "一般的",
    folk: "伝承",
    extensive: "広範な",
    cautionary: "注意事項",
    unknown: "不明",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image.",
    alternativeMatches: "Alternative Matches",
    notYourPlant: "Not the right plant? See alternatives below:",
    viewDetails: "View Details",
    searchPlaceholder: "Search for a plant name...",
    manualSearch: "Manual Search"
  },
};

// Font class mapping for different languages
const getFontClass = (lang: string): string => {
  const fontMap: Record<string, string> = {
    hi: 'font-devanagari',
    te: 'font-telugu',
    ta: 'font-tamil',
    kn: 'font-kannada',
    ml: 'font-malayalam',
    bn: 'font-bengali',
    gu: 'font-gujarati',
    mr: 'font-devanagari', // Marathi uses Devanagari
    ur: 'font-arabic',
    en: '',
    fr: '',
    es: '',
    de: '',
    'zh-cn': '',
    ja: '',
  }
  return fontMap[lang] || ''
}

// Helper to get translation with fallback
const getTranslation = (lang: string, key: string): string => {
  if (!key) return '';

  // Normalize key: replace underscores/dashes with spaces, lowercase
  // "Medicinal Uses" -> "medicinal_uses"
  // "Anti-inflammatory" -> "anti_inflammatory"

  // First attempt: direct lookup or standardized key lookup
  const normalizedKey = key.toLowerCase().replace(/[\s-]/g, '_');

  const langUpper = lang; // e.g. 'en', 'te'

  if (uiTranslations[langUpper] && uiTranslations[langUpper][normalizedKey]) {
    return uiTranslations[langUpper][normalizedKey];
  }

  // Fallback to English if not found in target language
  if (lang !== 'en' && uiTranslations['en'] && uiTranslations['en'][normalizedKey]) {
    return uiTranslations['en'][normalizedKey];
  }

  // Check if the key itself matches after simple cleaning (spaces to underscores)
  const simpleKey = key.toLowerCase().replace(/\s/g, '_');
  if (uiTranslations[langUpper] && uiTranslations[langUpper][simpleKey]) {
    return uiTranslations[langUpper][simpleKey];
  }

  return key; // Return original if no translation found
};

// Start of component...
export default function IdentifyPage() {

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [plantData, setPlantData] = useState<PlantData | null>(null)
  const [originalInfo, setOriginalInfo] = useState<PlantInfo | null>(null)
  const [language, setLanguage] = useState('en')
  const [activeLanguage, setActiveLanguage] = useState(language)
  const [loading, setLoading] = useState(false)
  const [audioBase64, setAudioBase64] = useState<string>('')
  const [showAudioPlayer, setShowAudioPlayer] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [generatingTTS, setGeneratingTTS] = useState(false)
  const resultRef = useRef<HTMLDivElement | null>(null)
  const audioPlayerRef = useRef<AudioPlayerRef | null>(null)
  const router = useRouter()
  const [downloading, setDownloading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [allPlants, setAllPlants] = useState<string[]>([])

  useEffect(() => {
    const fetchPlants = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:5000/get_all_plants')
        setAllPlants(res.data)
      } catch (err) {
        console.error('Failed to fetch plant list:', err)
      }
    }
    fetchPlants()
  }, [])

  const filteredPlants = searchQuery.length > 1
    ? allPlants.filter(p => p.toLowerCase().includes(searchQuery.toLowerCase()))
    : []

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      setTranslating(false)
      setPlantData(null)
      setAudioBase64('')
      setShowAudioPlayer(false)
      setOriginalInfo(null)
    }
  }

  const handleUpload = async () => {
    if (!imageFile) return
    setLoading(true)
    setShowAudioPlayer(false) // Reset audio player visibility on new upload

    // First check if server is accessible
    try {
      await axios.get('http://127.0.0.1:5000/health', { timeout: 5000 })
    } catch (healthError) {
      setLoading(false)
      alert('Cannot connect to backend server. Please ensure the Flask server is running on port 5000.\n\nTo start: cd backend && python app.py')
      return
    }

    const formData = new FormData()
    formData.append('image', imageFile)
    formData.append('language', language)

    try {
      const res = await axios.post('http://127.0.0.1:5000/identify', formData, {
        timeout: 180000, // 180 seconds (3 minutes) timeout - model loading can take time on first request
        // Don't set Content-Type header - axios will set it automatically with boundary for FormData
      })
      const data: PlantData = {
        ...res.data,
        imageUrl: res.data.imageUrl || '',
        timestamp: new Date().toISOString()
      }

      // Use english_info from backend if provided (to avoid double calls)
      if (res.data.english_info) {
        setOriginalInfo(res.data.english_info)
      } else if (language === 'en') {
        setOriginalInfo(data.info)
      } else {
        // Fallback (should not be needed with updated backend)
        setOriginalInfo(data.info)
      }

      setPlantData(data)
      setActiveLanguage(language)

      // Set audio base64 if provided by backend (immediate playback support)
      if (res.data.tts && res.data.tts.trim()) {
        let base64Data = res.data.tts.trim()
        let audioSrc = base64Data.startsWith('data:audio/') ? base64Data : `data:audio/mpeg;base64,${base64Data}`
        setAudioBase64(audioSrc)
        setShowAudioPlayer(false) // Keep hidden until Speak is clicked
      } else {
        setAudioBase64('')
        setShowAudioPlayer(false)
      }

      await saveToHistory(data)
    } catch (error: any) {
      console.error('Identification failed:', error)
      let errorMessage = 'Failed to identify plant. '

      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        errorMessage += 'Request timed out after 2 minutes. This usually happens on the first request when the ML model is loading. Please try again - subsequent requests will be faster. If the issue persists, check the backend server console for errors.'
      } else if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
        errorMessage += 'Network error. Please ensure the backend server is running on port 5000. If it is running, try restarting it to load the updated translation module.'
      } else if (error.response) {
        errorMessage += error.response.data?.error || `Server returned error: ${error.response.status}`
      } else {
        errorMessage += error.message || 'Unknown error occurred.'
      }

      alert(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleTranslate = async () => {
    if (!plantData || !originalInfo) return
    setTranslating(true)
    setAudioBase64('') // Clear audio on translation
    setShowAudioPlayer(false) // Hide audio player until new audio is generated

    try {
      const res = await axios.post('http://127.0.0.1:5000/translate', {
        content: originalInfo,
        language,
      })

      const translatedInfo = res.data

      // Also translate the plant name
      let translatedName = plantData.plantName
      try {
        const nameRes = await axios.post('http://127.0.0.1:5000/translate', {
          content: { name: originalInfo.plantName || plantData.plantName },
          language: language
        })
        translatedName = nameRes.data.name
      } catch (err) {
        console.error('Failed to translate plant name:', err)
      }

      const updated = {
        ...plantData,
        plantName: translatedName,
        info: translatedInfo,
        timestamp: new Date().toISOString()
      }
      setPlantData(updated)
      setActiveLanguage(language)
      setAudioBase64('')
      setShowAudioPlayer(false) // Ensure audio player is hidden after translation, before TTS
      await saveToHistory(updated)
    } catch (error) {
      console.error('Translation failed:', error)
    } finally {
      setTranslating(false)
    }
  }

  const handleAlternativeSelect = async (name: string) => {
    setLoading(true)
    setShowAudioPlayer(false) // Reset audio player visibility on new selection
    try {
      const formData = new FormData()
      formData.append('plant_name', name)
      formData.append('language', language)

      // We'll add this endpoint to app.py
      const res = await axios.post('http://127.0.0.1:5000/get_plant_details', formData)

      const data: PlantData = {
        plantName: res.data.plantName || name,
        confidence: 1.0,
        info: res.data.info,
        english_info: res.data.english_info,
        imageUrl: plantData?.imageUrl,
        timestamp: new Date().toISOString(),
        top_matches: plantData?.top_matches // keep the matches
      }
      setPlantData(data)
      setOriginalInfo(res.data.english_info || res.data.info)
      setActiveLanguage(language)
      setAudioBase64('')
      setShowAudioPlayer(false)
    } catch (error) {
      console.error('Failed to get alternative details:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleManualSearch = async () => {
    if (!searchQuery.trim()) return
    setSearching(true)
    setShowAudioPlayer(false) // Reset audio player visibility on new search
    try {
      const formData = new FormData()
      formData.append('plant_name', searchQuery)
      formData.append('language', language)

      const res = await axios.post('http://127.0.0.1:5000/get_plant_details', formData)
      const data: PlantData = {
        plantName: res.data.plantName || searchQuery,
        confidence: 1.0,
        info: res.data.info,
        english_info: res.data.english_info,
        timestamp: new Date().toISOString()
      }
      setPlantData(data)
      setOriginalInfo(res.data.english_info || res.data.info)
      setActiveLanguage(language)
      setAudioBase64('')
      setShowAudioPlayer(false)
    } catch (error) {
      console.error('Search failed:', error)
      alert('Plant not found. Please try a different name.')
    } finally {
      setSearching(false)
    }
  }

  // Helper function to generate TTS
  const generateTTSAsync = async (info: PlantInfo, lang: string) => {
    try {
      setGeneratingTTS(true)
      const res = await axios.post('http://127.0.0.1:5000/tts', {
        info: info,
        language: lang,
      }, {
        timeout: 180000, // 180 seconds for TTS generation (can take time for long text)
      })

      if (res.data.audioBase64 && res.data.audioBase64.trim()) {
        let base64Data = res.data.audioBase64.trim()
        let audioSrc: string
        if (base64Data.startsWith('data:audio/')) {
          audioSrc = base64Data
        } else {
          // Use audio/mpeg for better compatibility
          audioSrc = `data:audio/mpeg;base64,${base64Data}`
        }
        setAudioBase64(audioSrc)
        setShowAudioPlayer(true) // Show audio player if audio is available
        if (plantData) {
          const updated = { ...plantData, tts: res.data.audioBase64 }
          await saveToHistory(updated)
        }
        return audioSrc
      }
      return null
    } catch (error: any) {
      console.error('TTS generation failed:', error)
      throw error
    } finally {
      setGeneratingTTS(false)
    }
  }

  const speakWithBrowser = (info: PlantInfo, lang: string) => {
    console.log(`[Browser TTS] Attempting to speak in language: ${lang}`);
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      console.error("[Browser TTS] window.speechSynthesis is not available");
      return false;
    }

    // Construct text from info
    // Construct text from info
    let text = '';
    const preferredOrder = ['Plant Name', 'description', 'scientific_name', 'family', 'medicinal_uses', 'properties', 'regions'];

    const processItem = (key: string, value: any) => {
      if (!value) return '';

      // key formatting: replace underscores and title case
      const cleanKey = key.replace(/_/g, ' ').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

      if (key === 'description') {
        return `${value} `; // Read description directly
      }

      if (typeof value === 'string' && value.trim()) {
        return `${cleanKey}: ${value}. `;
      } else if (Array.isArray(value)) {
        const items = value.filter((v: any) => v).join(', ');
        if (items) return `${cleanKey}: ${items}. `;
      } else if (typeof value === 'object' && value !== null) {
        // Handle properties dict
        const items = Object.entries(value)
          .filter(([k, v]) => k && v)
          .map(([k, v]) => `${k.replace(/_/g, ' ')} is ${v}`) // "Anti-inflammatory is High"
          .join(', ');
        if (items) return `${cleanKey}: ${items}. `;
      } else {
        return `${cleanKey}: ${value}. `;
      }
      return '';
    };

    // 1. Process preferred keys
    preferredOrder.forEach(key => {
      if (info[key]) {
        text += processItem(key, info[key]);
      }
    });

    // 2. Process remaining keys
    Object.keys(info).forEach(key => {
      if (!preferredOrder.includes(key) && key !== 'local_names') {
        text += processItem(key, info[key]);
      }
    });

    if (!text.trim()) {
      console.warn("[Browser TTS] No text to speak");
      return false;
    }

    console.log(`[Browser TTS] Text length: ${text.length}`);

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    // Simple language mapping
    utterance.lang = lang;

    // Attempt to find a matching voice
    const voices = window.speechSynthesis.getVoices();
    console.log(`[Browser TTS] Available voices: ${voices.length}`);
    const voice = voices.find(v => v.lang.startsWith(lang));

    // For languages that are well-supported by gTTS, prefer server TTS
    const serverPreferredLanguages = ['hi', 'te', 'ta', 'kn', 'ml', 'bn', 'gu', 'mr', 'ur', 'zh-cn', 'ja'];

    if (voice) {
      console.log(`[Browser TTS] Selected voice: ${voice.name} (${voice.lang})`);
      utterance.voice = voice;
    } else {
      console.warn(`[Browser TTS] No specific voice found for ${lang}`);
      // For languages without voice support or server-preferred languages, return false to use server TTS
      if (serverPreferredLanguages.includes(lang) || lang !== 'en') {
        console.log(`[Browser TTS] Falling back to server TTS for ${lang}`);
        return false;
      }
      console.log(`[Browser TTS] Using default voice for ${lang}`);
    }

    utterance.onstart = () => {
      console.log("[Browser TTS] Started speaking");
      setSpeaking(true);
    };
    utterance.onend = () => {
      console.log("[Browser TTS] Finished speaking");
      setSpeaking(false);
    };
    utterance.onerror = (e) => {
      console.error("[Browser TTS] Error:", e);
      setSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
    return true;
  };

  const handleTTS = async () => {
    if (!plantData?.info) return

    setShowAudioPlayer(true)

    // IF WE ALREADY HAVE AUDIO, JUST RETURN - autoPlay={true} will handle it
    if (audioBase64) {
      return;
    }

    setSpeaking(true)

    // Use server TTS for languages that gTTS supports well
    const serverTTSLanguages = ['hi', 'te', 'ta', 'kn', 'ml', 'bn', 'gu', 'mr', 'ur', 'zh-cn', 'ja'];
    if (serverTTSLanguages.includes(language)) {
      console.log(`Using server TTS for language: ${language}`)
      try {
        const localPlantName = (activeLanguage !== 'en' && plantData.info?.local_names?.[activeLanguage])
          ? plantData.info.local_names[activeLanguage]
          : plantData.plantName;
        const infoWithTitle = { "Plant Name": localPlantName, ...plantData.info }
        await generateTTSAsync(infoWithTitle, language)
      } catch (error: any) {
        console.error('Server TTS failed:', error)
        // Fallback to browser TTS if server TTS fails
        console.log("Server TTS failed, trying browser TTS...")
        const browserWorked = speakWithBrowser(plantData.info, language)
        if (!browserWorked) {
          let errorMessage = 'Failed to generate audio. '
          if (error.response?.status === 501) {
            errorMessage += 'TTS service is not available.'
          }
          alert(errorMessage)
        }
      } finally {
        setSpeaking(false)
      }
      return
    }

    // Try Browser TTS first for English and other well-supported languages
    console.log(`Trying browser TTS for language: ${language}`)
    const infoWithTitle = { "Plant Name": plantData.plantName, ...plantData.info }
    const browserWorked = speakWithBrowser(infoWithTitle, language);

    if (browserWorked) {
      // If successful, just stop loading state (it plays asynchronously)
      const checkSpeaking = setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          setSpeaking(false);
          clearInterval(checkSpeaking);
        }
      }, 500);
      return;
    }

    // Fallback to Server TTS if browser TTS fails or is unavailable
    console.log("Browser TTS unavailable, falling back to Server TTS...");
    try {
      await generateTTSAsync(plantData.info, language)
    } catch (error: any) {
      console.error('TTS failed:', error)
      let errorMessage = 'Failed to generate audio. '
      if (error.response?.status === 501) {
        errorMessage += 'TTS service is not available.'
      }
      alert(errorMessage)
    } finally {
      setSpeaking(false)
    }
  }

  const handleDownloadReport = async (format: 'pdf' | 'txt' | 'json' | 'html') => {
    if (!plantData) return

    setDownloading(true)

    try {
      const reportData = {
        plantName: plantData.plantName,
        confidence: plantData.confidence,
        language: languages[language],
        timestamp: new Date().toLocaleString(),
        information: plantData.info
      }

      if (format === 'json') {
        const jsonString = JSON.stringify(reportData, null, 2)
        const blob = new Blob([jsonString], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${plantData.plantName.toLowerCase().replace(/\s+/g, '-')}_report.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      } else if (format === 'txt') {
        let textContent = `Plant: ${plantData.plantName}\n`
        textContent += `Confidence: ${(plantData.confidence * 100).toFixed(2)}%\n`
        textContent += `Language: ${languages[language]}\n`
        textContent += `Date: ${new Date().toLocaleString()}\n\n`
        textContent += `PLANT INFORMATION:\n`
        textContent += `==================\n\n`

        Object.entries(plantData.info).forEach(([key, value]) => {
          textContent += `${key.replace(/_/g, ' ').toUpperCase()}:\n`
          if (typeof value === 'object' && value !== null) {
            if (Array.isArray(value)) {
              textContent += value.join(', ')
            } else {
              textContent += Object.entries(value).map(([k, v]) => `${k}: ${v}`).join(', ')
            }
          } else {
            textContent += value
          }
          textContent += '\n\n'
        })

        textContent += `Generated by Leaf-Lens\n`
        textContent += `https://leaf-lens.com\n`

        const blob = new Blob([textContent], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${plantData.plantName.toLowerCase().replace(/\s+/g, '-')}_report.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      } else if (format === 'html') {
        let htmlContent = `
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${plantData.plantName} Report | Leaf-Lens</title>
            <style>
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 800px;
                margin: 0 auto;
                padding: 20px;
              }
              .report-header {
                text-align: center;
                margin-bottom: 30px;
                padding-bottom: 20px;
                border-bottom: 1px solid #eaeaea;
              }
              .logo {
                font-size: 24px;
                font-weight: bold;
                color: #16a34a;
                margin-bottom: 10px;
              }
              .plant-name {
                font-size: 32px;
                margin: 10px 0;
                color: #16a34a;
              }
              .meta-info {
                font-size: 14px;
                color: #666;
                margin-bottom: 20px;
              }
              .confidence {
                display: inline-block;
                background: #e6f7ef;
                color: #16a34a;
                padding: 4px 12px;
                border-radius: 20px;
                font-weight: 500;
                margin-bottom: 20px;
              }
              .plant-image {
                width: 100%;
                max-width: 400px;
                margin: 0 auto 30px;
                display: block;
                border-radius: 10px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
              }
              .info-section {
                margin-bottom: 40px;
              }
              h2 {
                color: #16a34a;
                font-size: 24px;
                margin-bottom: 16px;
                padding-bottom: 8px;
                border-bottom: 2px solid #e6f7ef;
              }
              .info-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                gap: 20px;
              }
              .info-card {
                background: #f9f9f9;
                border-radius: 8px;
                padding: 16px;
                box-shadow: 0 2px 6px rgba(0,0,0,0.05);
              }
              .info-card h3 {
                margin-top: 0;
                margin-bottom: 10px;
                color: #16a34a;
                font-size: 18px;
                text-transform: capitalize;
              }
              .info-card p {
                margin: 0;
                color: #555;
              }
              footer {
                text-align: center;
                margin-top: 40px;
                font-size: 12px;
                color: #888;
              }
            </style>
          </head>
          <body>
            <div class="report-header">
              <div class="logo">Leaf-Lens</div>
              <h1 class="plant-name">${plantData.plantName}</h1>
              <div class="meta-info">
                Generated on ${new Date().toLocaleString()} | Language: ${languages[language]}
              </div>
              <div class="confidence">Confidence: ${(plantData.confidence * 100).toFixed(2)}%</div>
            </div>

            ${plantData.imageUrl ? `<img src="${plantData.imageUrl}" alt="${plantData.plantName}" class="plant-image">` : ''}

            <div class="info-section">
              <h2>Plant Information</h2>
              <div class="info-grid">
        `

        Object.entries(plantData.info).forEach(([key, value]) => {
          htmlContent += `<div class="info-card">
            <h3>${key.replace(/_/g, ' ')}</h3>
            <p>`

          if (typeof value === 'object' && value !== null) {
            if (Array.isArray(value)) {
              htmlContent += value.join(', ')
            } else {
              htmlContent += Object.entries(value).map(([k, v]) => `${k}: ${v}`).join(', ')
            }
          } else {
            htmlContent += value
          }

          htmlContent += `</p>
          </div>`
        })

        htmlContent += `
              </div>
            </div>

            <footer>
              Generated by Leaf-Lens | Medicinal Plant Identification System<br>
              &copy; ${new Date().getFullYear()} Leaf-Lens. All rights reserved.
            </footer>
          </body>
          </html>
        `

        const blob = new Blob([htmlContent], { type: 'text/html' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${plantData.plantName.toLowerCase().replace(/\s+/g, '-')}_report.html`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      } else if (format === 'pdf') {
        alert("PDF generation would require a PDF library. For this demo, try the HTML report for a formatted version.")
      }
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setDownloading(false)
    }
  }

  const saveToHistory = async (data: PlantData) => {
    const id = data?.id || uuidv4()

    const entry = {
      id,
      plantName: data.plantName,
      confidence: data.confidence,
      imageUrl: data.imageUrl,
      timestamp: data.timestamp || new Date().toISOString(),
      info: data.info,
      tts: data.tts || '',
      userId: localStorage.getItem('userId') || 'guest',
    }

    try {
      const email = localStorage.getItem('email') || ''
      const password = localStorage.getItem('password') || ''

      const response = await axios.post('http://127.0.0.1:5000/save_history', {
        email,
        password,
        plant_data: entry,
      })

      if (response.data.status === 'saved' || response.status === 200) {
        console.log('History saved successfully')
      } else {
        console.error('Error saving history:', response.data.error || response.data.message || 'Unknown error')
      }
    } catch (err) {
      console.error('Error syncing history:', err)
    }
  }

  const handleClearHistory = async () => {
    try {
      const email = localStorage.getItem('email') || ''
      const password = localStorage.getItem('password') || ''
      await axios.post('http://127.0.0.1:5000/clear_history', {
        email,
        password,
      })
      alert('History cleared successfully!')
    } catch (error) {
      console.error('Failed to clear history:', error)
      alert('Failed to clear history')
    }
  }

  useEffect(() => {
    if (plantData && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth' })
    }
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [plantData])

  useEffect(() => {
    const loadHistoryItem = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const entryId = urlParams.get('id');

      if (!entryId) return;

      try {
        const email = localStorage.getItem('email');
        const password = localStorage.getItem('password');

        if (!email || !password) {
          router.push('/login');
          return;
        }

        const historyRes = await axios.post('http://127.0.0.1:5000/get_history', {
          email,
          password,
        });

        const entry = historyRes.data.find((item: any) => item.id === entryId);

        if (!entry) {
          console.error('Entry not found');
          return;
        }

        if (entry.imageUrl) {
          setPreviewUrl(entry.imageUrl);

          const imgResponse = await fetch(entry.imageUrl);
          const blob = await imgResponse.blob();
          const fileName = entry.imageUrl.split('/').pop() || 'image.jpg';
          const file = new File([blob], fileName, { type: blob.type });

          setImageFile(file);

          const formData = new FormData();
          formData.append('image', file);
          formData.append('language', language);

          setLoading(true);

          const res = await axios.post('http://127.0.0.1:5000/identify', formData);
          const data: PlantData = {
            ...res.data,
            imageUrl: res.data.imageUrl || '',
            timestamp: new Date().toISOString()
          };

          if (language === 'en') {
            setOriginalInfo(data.info);
          } else {
            setOriginalInfo(data.info);
          }

          setPlantData(data);
          setAudioBase64(`data:audio/mpeg;base64,${data.tts || ''}`);
          setShowAudioPlayer(!!data.tts); // Show audio player if TTS data exists
          setLoading(false);
        }
      } catch (error) {
        console.error('Error loading history item:', error);
        setLoading(false);
      }
    };

    loadHistoryItem();
  }, [router]);

  return (
    <div className={`container mx-auto py-8 max-w-7xl ${getFontClass(language)}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="overflow-hidden border-2 shadow-lg h-full glass">
            <CardContent className="p-0">
              <div className="p-6 bg-gradient-to-br from-primary/10 to-transparent">




                <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-gray-800">
                  <Upload className="h-5 w-5 text-green-600" />
                  {uiTranslations[language]?.uploadHeader || uiTranslations.en.uploadHeader}
                </h2>

                <div
                  className={`relative aspect-square w-full max-w-sm mx-auto rounded-2xl overflow-hidden flex items-center justify-center cursor-pointer transition-all duration-300 ${previewUrl ? 'bg-transparent' : 'bg-[#eef8f1] border-2 border-dashed border-green-200'}`}
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                  {previewUrl ? (
                    <>
                      <Image
                        src={previewUrl}
                        alt="Preview"
                        fill
                        className="object-contain p-4"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-4 right-4 rounded-full h-8 w-8 shadow-md z-10"
                        onClick={(e) => {
                          e.stopPropagation()
                          setPreviewUrl(null)
                          setImageFile(null)
                          setPlantData(null)
                          setAudioBase64('')
                          setShowAudioPlayer(false)
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <div className="text-center p-8">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <Upload className="h-8 w-8 text-green-600" />
                      </div>
                      <p className={`text-sm font-medium text-green-700 ${getFontClass(language)}`}>
                        {uiTranslations[language]?.dropzoneText || uiTranslations.en.dropzoneText || "Click to upload image"}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-8">
                  <Button
                    onClick={handleUpload}
                    disabled={!imageFile || loading}
                    className="w-full h-12 bg-[#16a34a] hover:bg-[#15803d] text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md"
                  >
                    {loading ? (
                      <LoadingSpinner />
                    ) : (
                      <>
                        <Leaf className="h-5 w-5" />
                        {uiTranslations[language]?.identifyButton || uiTranslations.en.identifyButton}
                      </>
                    )}
                  </Button>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-100">
                  <h3 className="text-sm font-bold text-gray-500 mb-4 flex items-center gap-2">
                    <span className="text-lg">文</span> {uiTranslations[language]?.languageHeader || uiTranslations.en.languageHeader}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(languages).map(([code, name]) => (
                      <button
                        key={code}
                        onClick={() => setLanguage(code)}
                        className={`text-[10px] sm:text-xs py-2 px-1 rounded-lg transition-all border text-center font-bold ${language === code
                          ? 'bg-[#eef8f1] border-[#16a34a] text-[#16a34a]'
                          : 'bg-white border-gray-100 text-gray-400 hover:border-green-200 hover:text-green-600'
                          }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-100">
                  <h3 className="text-sm font-bold text-gray-500 mb-4 flex items-center gap-2">
                    <Search className="h-4 w-4 text-green-600" />
                    {uiTranslations[language]?.manualSearch || uiTranslations.en.manualSearch}
                  </h3>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder={uiTranslations[language]?.searchPlaceholder || uiTranslations.en.searchPlaceholder}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-11 px-4 py-2 rounded-xl border border-gray-100 bg-white focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all text-sm font-medium"
                    />
                    {searchQuery.length > 1 && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl z-50 max-h-60 overflow-y-auto">
                        {filteredPlants.length > 0 ? (
                          filteredPlants.slice(0, 10).map((plant, i) => (
                            <button
                              key={i}
                              onClick={() => {
                                handleAlternativeSelect(plant)
                                setSearchQuery('')
                              }}
                              className="w-full px-4 py-3 text-left hover:bg-green-50 transition-colors flex items-center justify-between group border-b border-gray-50 last:border-0"
                            >
                              <span className="text-sm font-bold text-gray-700 group-hover:text-green-700">{plant}</span>
                              <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-green-500" />
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-gray-400 italic text-center">No plants found</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          ref={resultRef}
          className="relative"
        >
          <AnimatePresence mode="wait">
            {plantData ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="overflow-hidden border-none shadow-sm h-full bg-[#f8fcf9] relative">
                  { }
                  <div className="absolute top-0 right-0 bottom-0 w-1.5 bg-[#4caf50]"></div>

                  <CardContent className="p-8">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-6 w-6 text-[#16a34a]" />
                        <h2 className={`text-4xl font-black text-gray-800 tracking-tight ${getFontClass(activeLanguage)}`}>
                          {plantData.plantName}
                        </h2>
                      </div>
                      <div className="flex items-center gap-2 bg-white rounded-xl p-1.5 shadow-sm border border-gray-50">
                        {activeLanguage !== language && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleTranslate}
                            disabled={translating}
                            className="h-9 px-4 flex items-center gap-2 hover:bg-green-50 text-[#16a34a] font-bold rounded-lg border border-green-100"
                          >
                            <Languages className="h-4 w-4" />
                            {translating ? (uiTranslations[activeLanguage]?.generating || uiTranslations.en.generating) : (uiTranslations[activeLanguage]?.translate || uiTranslations.en.translate)}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleTTS}
                          disabled={speaking || generatingTTS}
                          className="h-9 px-4 flex items-center gap-2 hover:bg-green-50 text-gray-700 font-bold rounded-lg"
                        >
                          <Volume2 className="h-4 w-4" />
                          {uiTranslations[activeLanguage]?.speak || uiTranslations.en.speak}
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-9 px-4 flex items-center gap-2 hover:bg-green-50 text-gray-700 font-bold rounded-lg">
                              <Download className="h-4 w-4" />
                              {uiTranslations[activeLanguage]?.export || uiTranslations.en.export}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuItem onClick={() => handleDownloadReport('txt')}>
                              <Info className="mr-2 h-4 w-4" />
                              <span>{uiTranslations[activeLanguage]?.textReport || uiTranslations.en.textReport}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDownloadReport('html')}>
                              <Globe className="mr-2 h-4 w-4" />
                              <span>{uiTranslations[activeLanguage]?.htmlReport || uiTranslations.en.htmlReport}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDownloadReport('json')}>
                              <Sparkles className="mr-2 h-4 w-4" />
                              <span>{uiTranslations[activeLanguage]?.jsonData || uiTranslations.en.jsonData}</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <div className="mb-8">
                      <p className="text-gray-500 font-bold text-lg mb-6">
                        {getTranslation(activeLanguage, 'confidence')}: <span className="text-[#16a34a]">{(plantData.confidence * 100).toFixed(2)}%</span>
                      </p>
                      {plantData.low_confidence && (
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-800">
                          <Info className="h-5 w-5 mt-0.5 shrink-0" />
                          <p className="text-sm font-medium">
                            {uiTranslations[activeLanguage]?.lowConfidenceWarning || uiTranslations.en.lowConfidenceWarning}
                          </p>
                        </div>
                      )}
                    </div>

                    {showAudioPlayer && (
                      <div className="mb-10">
                        <div className="bg-transparent mt-2">
                          <AudioPlayer
                            ref={audioPlayerRef}
                            audioSrc={audioBase64 || ''}
                            plantName={plantData.plantName}
                            autoPlay={true}
                            labels={{
                              audio: getTranslation(activeLanguage, 'audio'),
                              playbackSpeed: getTranslation(activeLanguage, 'playbackSpeed'),
                              downloadOptions: getTranslation(activeLanguage, 'downloadOptions')
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                      { }
                      <div className="md:col-span-1">
                        <h3 className="text-green-600 font-bold text-sm mb-3 flex items-center gap-2 uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                          {getTranslation(activeLanguage, 'description')}
                        </h3>
                        <p className={`text-gray-600 text-sm leading-relaxed font-medium ${getFontClass(language)}`}>
                          {plantData.info.description || plantData.info.Description}
                        </p>
                      </div>

                      { }
                      <div className="md:col-span-1">
                        <h3 className="text-green-600 font-bold text-sm mb-3 flex items-center gap-2 uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                          {getTranslation(activeLanguage, 'family')}
                        </h3>
                        <p className={`text-gray-600 text-sm font-medium ${getFontClass(activeLanguage)}`}>
                          {plantData.info.family || plantData.info.Family}
                        </p>
                      </div>

                      { }
                      <div className="md:col-span-1">
                        <h3 className="text-green-600 font-bold text-sm mb-3 flex items-center gap-2 uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                          {getTranslation(activeLanguage, 'medicinal_uses')}
                        </h3>
                        <div className={`text-gray-600 text-sm font-medium ${getFontClass(language)}`}>
                          {Array.isArray(plantData.info.medicinal_uses || plantData.info['Medicinal Uses']) ? (
                            <ul className="space-y-2">
                              {(plantData.info.medicinal_uses || plantData.info['Medicinal Uses']).map((use: string, i: number) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="mt-1.5 w-1 h-1 rounded-full bg-gray-400 shrink-0"></span>
                                  {use}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p>{plantData.info.medicinal_uses || plantData.info['Medicinal Uses']}</p>
                          )}
                        </div>
                      </div>

                      { }
                      <div className="md:col-span-1">
                        <h3 className="text-green-600 font-bold text-sm mb-3 flex items-center gap-2 uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                          {getTranslation(activeLanguage, 'properties')}
                        </h3>
                        <div className={`text-gray-600 text-sm font-medium ${getFontClass(language)}`}>
                          {typeof (plantData.info.properties || plantData.info.Properties) === 'object' ? (
                            <ul className="space-y-2">
                              {Object.entries(plantData.info.properties || plantData.info.Properties).map(([k, v], i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="mt-1.5 w-1 h-1 rounded-full bg-gray-400 shrink-0"></span>
                                  <span>{k}: {String(v)}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p>{plantData.info.properties || plantData.info.Properties}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {plantData.top_matches && plantData.top_matches.length > 1 && (
                      <div className="mt-12 pt-8 border-t border-gray-100">
                        <h3 className="text-gray-800 font-bold text-lg mb-6 flex items-center gap-2">
                          <Search className="h-5 w-5 text-green-600" />
                          {uiTranslations[activeLanguage]?.alternativeMatches || uiTranslations.en.alternativeMatches}
                        </h3>
                        <div className="space-y-3">
                          <p className="text-sm text-gray-500 mb-4 px-1">
                            {uiTranslations[activeLanguage]?.notYourPlant || uiTranslations.en.notYourPlant}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {plantData.top_matches
                              .filter(m => m.plantName !== plantData.plantName)
                              .slice(0, 4)
                              .map((match, i) => (
                                <button
                                  key={i}
                                  onClick={() => handleAlternativeSelect(match.plantName)}
                                  className="flex items-center justify-between p-4 rounded-xl bg-white border border-gray-100 hover:border-green-300 hover:bg-green-50 transition-all text-left group"
                                >
                                  <div>
                                    <p className="font-bold text-gray-800 group-hover:text-green-700 transition-colors">
                                      {match.plantName}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                      {getTranslation(activeLanguage, 'confidence')}: {(match.confidence * 100).toFixed(1)}%
                                    </p>
                                  </div>
                                  <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-green-500" />
                                </button>
                              ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full"
              >
                <Card className="h-full border-2 border-dashed bg-primary/5 glass flex flex-col items-center justify-center text-center p-8">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4 floating">
                    <Leaf className="h-10 w-10 text-primary/40" />
                  </div>
                  <h3 className={`text-xl font-semibold mb-2 ${getFontClass(language)}`}>
                    {uiTranslations[language]?.placeholderTitle || uiTranslations.en.placeholderTitle}
                  </h3>
                  <p className={`text-muted-foreground max-w-sm ${getFontClass(language)}`}>
                    {uiTranslations[language]?.placeholderDesc || uiTranslations.en.placeholderDesc}
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-4">
                    <div className="flex flex-col items-center w-24 p-3 rounded-lg bg-background/40 backdrop-blur-sm">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                        <span className="text-primary font-semibold text-sm">1</span>
                      </div>
                      <span className={`text-xs text-center text-muted-foreground ${getFontClass(language)}`}>
                        {uiTranslations[language]?.uploadHeader || uiTranslations.en.uploadHeader}
                      </span>
                    </div>

                    <div className="flex flex-col items-center w-24 p-3 rounded-lg bg-background/40 backdrop-blur-sm">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                        <span className="text-primary font-semibold text-sm">2</span>
                      </div>
                      <span className={`text-xs text-center text-muted-foreground ${getFontClass(language)}`}>
                        {uiTranslations[language]?.identifyButton || uiTranslations.en.identifyButton}
                      </span>
                    </div>

                    <div className="flex flex-col items-center w-24 p-3 rounded-lg bg-background/40 backdrop-blur-sm">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                        <span className="text-primary font-semibold text-sm">3</span>
                      </div>
                      <span className={`text-xs text-center text-muted-foreground ${getFontClass(language)}`}>
                        {uiTranslations[language]?.placeholderTitle || uiTranslations.en.placeholderTitle || "Get Results"}
                      </span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
