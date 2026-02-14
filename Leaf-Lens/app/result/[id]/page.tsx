"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { translateText } from "@/lib/translation"
import { Header } from "@/components/header"
import { LoadingSpinner } from "@/components/loading-spinner"
import { AudioPlayer, AudioPlayerRef } from "@/components/audio-player"

const supportedLanguages = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "ta", label: "Tamil" },
  { code: "te", label: "Telugu" },
  { code: "kn", label: "Kannada" },
  { code: "ml", label: "Malayalam" },
  { code: "bn", label: "Bengali" },
  { code: "gu", label: "Gujarati" },
  { code: "pa", label: "Punjabi" },
  { code: "mr", label: "Marathi" },
  { code: "ur", label: "Urdu" },
  { code: "fr", label: "French" },
  { code: "es", label: "Spanish" },
  { code: "de", label: "German" },
  { code: "zh-cn", label: "Chinese" },
  { code: "ja", label: "Japanese" },
]

const uiTranslations: { [key: string]: { [key: string]: string } } = {
  en: {
    selectLanguage: "🌍 Select Language",
    playInfo: "🔊 Play Info",
    stopAudio: "⏹️ Stop Audio",
    saveToHistory: "💾 Save to History",
    confidence: "Confidence",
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
    loadingPlantInfo: "Loading plant information...",
    lowConfidenceWarning: "Note: The model confidence is low. Please verify the plant details or try with a clearer image."
  },
  te: {
    selectLanguage: "🌍 భాష ఎంచుకోండి",
    playInfo: "🔊 సమాచారం ప్లే చేయండి",
    stopAudio: "⏹️ ఆడియో ఆపండి",
    saveToHistory: "💾 చరిత్రలో సేవ్ చేయండి",
    confidence: "విశ్వాసం",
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
    loadingPlantInfo: "మొక్క సమాచారం లోడ్ అవుతోంది...",
    lowConfidenceWarning: "గమనిక: మోడల్ విశ్వాసం తక్కువగా ఉంది. దయచేసి మొక్క వివరాలను సరిచూసుకోండి లేదా స్పష్టమైన చిత్రంతో ప్రయత్నించండి."
  },
  hi: {
    selectLanguage: "🌍 भाषा चुनें",
    playInfo: "🔊 जानकारी चलाएं",
    stopAudio: "⏹️ ऑडियो रोकें",
    saveToHistory: "💾 इतिहास में सहेजें",
    confidence: "आत्मविश्वास",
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
    loadingPlantInfo: "प्लांट जानकारी लोड हो रही है...",
    lowConfidenceWarning: "नोट: मॉडल का आत्मविश्वास कम है। कृपया पौधे के विवरण को सत्यापित करें या स्पष्ट छवि के साथ प्रयास करें।"
  },
  ta: {
    selectLanguage: "🌍 மொழியைத் தேர்ந்தெடுக்கவும்",
    playInfo: "🔊 தகவலை இயக்கு",
    stopAudio: "⏹️ ஆடியோவை நிறுத்து",
    saveToHistory: "💾 வரலாற்றில் சேமிக்கவும்",
    confidence: "நம்பிக்கை",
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
    loadingPlantInfo: "தாவரத் தகவலை ஏற்றுகிறது...",
  },
  kn: {
    selectLanguage: "🌍 ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ",
    playInfo: "🔊 ಮಾಹಿತಿಯನ್ನು ಪ್ಲೇ ಮಾಡಿ",
    stopAudio: "⏹️ ಆಡಿಯೋ ನಿಲ್ಲಿಸಿ",
    saveToHistory: "💾 ಇತಿಹಾಸದಲ್ಲಿ ಉಳಿಸಿ",
    confidence: "ವಿಶ್ವಾಸ",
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
    loadingPlantInfo: "ಸಸ್ಯ ಮಾಹಿತಿಯನ್ನು ಲೋಡ್ ಮಾಡುತ್ತಿದೆ...",
  },
  ml: {
    selectLanguage: "🌍 ഭാഷ തിരഞ്ഞെടുക്കുക",
    playInfo: "🔊 വിവരം പ്ലേ ചെയ്യുക",
    stopAudio: "⏹️ ഓഡിയോ നിർത്തുക",
    saveToHistory: "💾 ചരിത്രത്തിൽ സംരക്ഷിക്കുക",
    confidence: "വിശ്വാസം",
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
    loadingPlantInfo: "സസ്യ വിവരം ലോഡ് ചെയ്യുന്നു...",
  },
  bn: {
    selectLanguage: "🌍 ভাষা নির্বাচন করুন",
    playInfo: "🔊 তথ্য চালান",
    stopAudio: "⏹️ অডিও বন্ধ করুন",
    saveToHistory: "💾 ইতিহাসে সংরক্ষণ করুন",
    confidence: "আত্মবিশ্বাস",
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
    loadingPlantInfo: "উদ্ভিদ তথ্য লোড হচ্ছে...",
  },
  gu: {
    selectLanguage: "🌍 ભાષા પસંદ કરો",
    playInfo: "🔊 માહિતી ચલાવો",
    stopAudio: "⏹️ ઓડિયો બંધ કરો",
    saveToHistory: "💾 ઇતિહાસમાં સાચવો",
    confidence: "વિશ્વાસ",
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
    loadingPlantInfo: "ઉદ્ભિદ માહિતી લોડ થઈ રહી છે...",
  },
  pa: {
    selectLanguage: "🌍 ਭਾਸ਼ਾ ਚੁਣੋ",
    playInfo: "🔊 ਜਾਣਕਾਰੀ ਚਲਾਓ",
    stopAudio: "⏹️ ਆਡੀਓ ਰੋਕੋ",
    saveToHistory: "💾 ਇਤਿਹਾਸ ਵਿੱਚ ਸੇਵ ਕਰੋ",
    confidence: "ਵਿਸ਼ਵਾਸ",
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
    loadingPlantInfo: "ਬੂਟਾ ਜਾਣਕਾਰੀ ਲੋਡ ਹੋ ਰਹੀ ਹੈ...",
  },
  mr: {
    selectLanguage: "🌍 भाषा निवडा",
    playInfo: "🔊 माहिती ऐका",
    stopAudio: "⏹️ ऑडिओ थांबवा",
    saveToHistory: "💾 इतिहासामध्ये जतन करा",
    confidence: "आत्मविश्वास",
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
    loadingPlantInfo: "वनस्पतीची माहिती लोड होत आहे...",
  },
  ur: {
    selectLanguage: "🌍 زبان منتخب کریں",
    playInfo: "🔊 معلومات سنیں",
    stopAudio: "⏹️ آڈیو بند کریں",
    saveToHistory: "💾 ہسٹری میں محفوظ کریں",
    confidence: "اعتماد",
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
    loadingPlantInfo: "پودے کی معلومات اپ لوڈ ہو رہی ہے...",
  },
  fr: {
    selectLanguage: "🌍 Choisir la langue",
    playInfo: "🔊 Play Info",
    stopAudio: "⏹️ Arrêter l'audio",
    saveToHistory: "💾 Enregistrer dans l'historique",
    confidence: "Confiance",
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
    loadingPlantInfo: "Chargement des informations sur la plante...",
  },
  es: {
    selectLanguage: "🌍 Seleccionar idioma",
    playInfo: "🔊 Reproducir info",
    stopAudio: "⏹️ Detener audio",
    saveToHistory: "💾 Guardar en el historial",
    confidence: "Confianza",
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
    loadingPlantInfo: "Cargando información de la planta...",
  },
  de: {
    selectLanguage: "🌍 Sprache wählen",
    playInfo: "🔊 Info abspielen",
    stopAudio: "⏹️ Audio stoppen",
    saveToHistory: "💾 Im Verlauf speichern",
    confidence: "Vertrauen",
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
    loadingPlantInfo: "Pflanzeninformationen werden geladen...",
  },
  "zh-cn": {
    selectLanguage: "🌍 选择语言",
    playInfo: "🔊 播放信息",
    stopAudio: "⏹️ 停止音频",
    saveToHistory: "💾 保存到历史记录",
    confidence: "置信度",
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
    loadingPlantInfo: "正在加载植物信息...",
  },
  ja: {
    selectLanguage: "🌍 言語を選択",
    playInfo: "🔊 情報を再生",
    stopAudio: "⏹️ オーディオを停止",
    saveToHistory: "💾 履歴に保存",
    confidence: "信頼度",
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
    loadingPlantInfo: "植物情報を読み込んでいます...",
  },
}

type PlantHistory = {
  id: string
  userId: string
  plantName: string
  confidence: number
  imageUrl: string
  timestamp: string
  info?: PlantInfo
  tts?: string
  low_confidence?: boolean
}

type PlantInfo = {
  [key: string]: any
}

const getFontClass = (lang: string): string => {
  const fontMap: Record<string, string> = {
    hi: 'font-devanagari',
    te: 'font-telugu',
    ta: 'font-tamil',
    kn: 'font-kannada',
    ml: 'font-malayalam',
    bn: 'font-bengali',
    gu: 'font-gujarati',
    mr: 'font-devanagari',
    pa: 'font-devanagari',
    ur: 'font-arabic',
  }
  return fontMap[lang] || ''
}

export default function ResultPage() {
  const { id } = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const { toast } = useToast()

  const [plantHistory, setPlantHistory] = useState<PlantHistory | null>(null)
  const [plantInfo, setPlantInfo] = useState<PlantInfo | null>(null)
  const [translatedInfo, setTranslatedInfo] = useState<PlantInfo | null>(null)
  const [translatedPlantName, setTranslatedPlantName] = useState<string | null>(null)
  const [currentLanguage, setCurrentLanguage] = useState("en")
  const [activeLanguage, setActiveLanguage] = useState("en")
  const [loading, setLoading] = useState(true)
  const [audioLoading, setAudioLoading] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [audioBase64, setAudioBase64] = useState<string>('')
  const [showAudioPlayer, setShowAudioPlayer] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const resultRef = useRef<HTMLDivElement | null>(null)
  const audioPlayerRef = useRef<AudioPlayerRef | null>(null)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    const loadPlantInfo = async () => {
      try {
        const local = JSON.parse(localStorage.getItem("plantHistory") || "[]")
        const plantItem = local.find((item: PlantHistory) => item.id === id)

        if (!plantItem) {
          toast({
            title: "Plant not found",
            description: "This plant doesn't exist in your history.",
            variant: "destructive",
          })
          router.push("/dashboard")
          return
        }

        setPlantHistory(plantItem)

        if (plantItem.info) {
          setPlantInfo(plantItem.info)
        }

        if (plantItem.tts) {
          setAudioBase64(plantItem.tts)
        }

        const savedLang = localStorage.getItem("preferredLanguage") || "en"
        setCurrentLanguage(savedLang)
        setActiveLanguage(savedLang)

        if (savedLang !== "en") {
          handleTranslate(savedLang)
        }

        setLoading(false)
      } catch (error) {
        console.error("Failed to load plant info:", error)
        toast({
          title: "Error loading plant",
          description: "Could not load plant information.",
          variant: "destructive",
        })
        router.push("/dashboard")
      }
    }

    loadPlantInfo()
  }, [id, router, user, toast])

  const displayPlantName = plantHistory?.plantName

  const handleTranslate = async (lang: string) => {
    if (!plantInfo) return

    try {
      const translated = await translateText(plantInfo, lang)
      let translatedName: string | null = null
      if (lang !== 'en') {
        const nameTranslation = await translateText({ "Plant Name": plantHistory?.plantName }, lang)
        translatedName = Object.values(nameTranslation)[0] as string
      }
      setTranslatedInfo(translated)
      setTranslatedPlantName(translatedName)
      setCurrentLanguage(lang)
      setActiveLanguage(lang)
      localStorage.setItem("preferredLanguage", lang)
      setAudioUrl(null)

      updateHistoryField("info", translated)
      await handleSaveToHistory(translated)
    } catch (error) {
      toast({
        title: "Translation failed",
        description: "Could not translate plant info.",
        variant: "destructive",
      })
    }
  }

  const handleTextToSpeech = async () => {
    const data = activeLanguage === "en" ? plantInfo : translatedInfo
    if (!data) return

    setShowAudioPlayer(true)

    // IF WE ALREADY HAVE AUDIO, JUST RETURN - autoPlay={true} will handle it
    if (audioBase64) {
      return;
    }

    const localPlantName = (activeLanguage !== "en" && data?.local_names?.[activeLanguage])
      ? data.local_names[activeLanguage]
      : (translatedPlantName || plantHistory?.plantName);

    const infoWithName = { "Plant Name": localPlantName, ...data }

    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
      return
    }

    try {
      setAudioLoading(true)
      const res = await fetch("http://localhost:5000/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: currentLanguage, info: infoWithName }),
      })

      const { audioBase64: base64 } = await res.json()
      setAudioBase64(base64)
      setAudioUrl(`data:audio/mpeg;base64,${base64}`)
      setIsPlaying(true)

      updateHistoryField("tts", base64)
      await handleSaveToHistory(undefined, base64)
    } catch (error) {
      toast({
        title: "TTS Error",
        description: "Failed to generate audio.",
        variant: "destructive",
      })
    } finally {
      setAudioLoading(false)
    }
  }

  const handleSaveToHistory = async (infoOverride?: PlantInfo, audioBase64Override?: string) => {
    if (!plantHistory || !user) return

    const email = localStorage.getItem("email") || ""
    const password = localStorage.getItem("password") || ""
    const infoData = infoOverride || (activeLanguage === "en" ? plantInfo : translatedInfo)
    const ttsData = audioBase64Override || audioUrl?.split(",")[1] || ""

    if (!infoData) return

    const entry = {
      id: plantHistory.id,
      plantName: plantHistory.plantName,
      confidence: plantHistory.confidence,
      imageUrl: plantHistory.imageUrl,
      timestamp: new Date().toISOString(),
      info: infoData,
      tts: ttsData,
      userId: user.id,
    }

    try {
      const local = JSON.parse(localStorage.getItem("plantHistory") || "[]")

      const filtered = local.filter((item: PlantHistory) =>
        item.id !== entry.id && item.plantName !== entry.plantName
      )

      filtered.unshift(entry)
      localStorage.setItem("plantHistory", JSON.stringify(filtered))

      const response = await fetch("http://localhost:5000/save_history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, plant_data: entry }),
      })

      if (response.ok) {
        toast({ title: "✅ Saved to history!" })
      } else {
        toast({
          title: "Error saving to history",
          description: "Could not save to server",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("Failed to save history:", error)
      toast({
        title: "Error saving to history",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
    }
  }

  const updateHistoryField = (key: "info" | "tts", value: any) => {
    const history = JSON.parse(localStorage.getItem("plantHistory") || "[]")
    const updated = history.map((entry: PlantHistory) =>
      entry.id === id ? { ...entry, [key]: value } : entry
    )
    localStorage.setItem("plantHistory", JSON.stringify(updated))
  }

  const displayInfo = activeLanguage === "en" ? plantInfo : translatedInfo

  useEffect(() => {
    if (resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [displayInfo])

  if (loading) {
    return (
      <div className="min-h-screen pt-20 pb-12 px-4 flex items-center justify-center">
        <Header />
        <LoadingSpinner size="lg" text={uiTranslations[activeLanguage]?.loadingPlantInfo || uiTranslations.en.loadingPlantInfo} />
      </div>
    )
  }

  return (
    <div className={`min-h-screen pt-20 pb-12 px-4 ${getFontClass(currentLanguage)}`}>
      <Header />
      <div className="container max-w-4xl space-y-6" ref={resultRef}>
        <div>
          <label className="block mb-2 font-medium">{uiTranslations[currentLanguage]?.selectLanguage || uiTranslations.en.selectLanguage}</label>
          <select
            value={currentLanguage}
            onChange={(e) => setCurrentLanguage(e.target.value)}
            className="border p-2 rounded"
          >
            {supportedLanguages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {displayInfo && (
          <div className="space-y-4">
            <div>
              <h2 className={`text-2xl font-bold ${getFontClass(activeLanguage)}`}>🌿 {translatedPlantName || displayPlantName}</h2>
              <p className="text-muted-foreground mt-1">
                {uiTranslations[currentLanguage]?.confidence || uiTranslations.en.confidence}: <span className="font-medium text-foreground">{plantHistory?.confidence !== undefined ? (plantHistory.confidence * 100).toFixed(2) : 'N/A'}%</span>
              </p>
              {plantHistory?.low_confidence && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-800">
                  <span className="mt-0.5 shrink-0">⚠️</span>
                  <p className="text-sm font-medium">
                    {uiTranslations[currentLanguage]?.lowConfidenceWarning || uiTranslations.en.lowConfidenceWarning}
                  </p>
                </div>
              )}
            </div>
            {Object.entries(displayInfo).filter(([key]) => key !== 'local_names').map(([key, value]) => (
              <div key={key} className={getFontClass(activeLanguage)}>
                <strong className={getFontClass(currentLanguage)}>{key}:</strong>{" "}
                {Array.isArray(value) ? (
                  value.join(", ")
                ) : typeof value === "object" && value !== null ? (
                  <ul className="list-disc ml-6">
                    {Object.entries(value as Record<string, any>).map(([k, v]) => (
                      <li key={k}>
                        <strong className={getFontClass(currentLanguage)}>{k}:</strong> {String(v)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  String(value)
                )}
              </div>
            ))}
            <div className="flex gap-4 mt-4 flex-wrap">
              {currentLanguage !== activeLanguage && (
                <Button onClick={() => handleTranslate(currentLanguage)}>
                  {uiTranslations[currentLanguage]?.translate || uiTranslations.en.translate}
                </Button>
              )}
              <Button onClick={handleTextToSpeech} disabled={audioLoading}>
                {isPlaying ? (uiTranslations[currentLanguage]?.stopAudio || uiTranslations.en.stopAudio) : (uiTranslations[currentLanguage]?.playInfo || uiTranslations.en.playInfo)}
              </Button>
              <Button onClick={() => handleSaveToHistory()} variant="outline">
                {uiTranslations[currentLanguage]?.saveToHistory || uiTranslations.en.saveToHistory}
              </Button>
            </div>
            {showAudioPlayer && (
              <div className="mt-4">
                <AudioPlayer
                  ref={audioPlayerRef}
                  audioSrc={audioBase64 ? `data:audio/mpeg;base64,${audioBase64}` : ''}
                  autoPlay={true}
                  plantName={(() => {
                    const lang = currentLanguage;
                    if (lang !== 'en' && displayInfo?.local_names?.[lang]) {
                      return displayInfo.local_names[lang];
                    }
                    return translatedPlantName || displayPlantName;
                  })()}
                  plantInfo={displayInfo}
                  labels={{
                    audio: uiTranslations[currentLanguage]?.audio || uiTranslations.en.audio,
                    playbackSpeed: uiTranslations[currentLanguage]?.playbackSpeed || uiTranslations.en.playbackSpeed,
                    downloadOptions: uiTranslations[currentLanguage]?.downloadOptions || uiTranslations.en.downloadOptions
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
