export const BASE_STRINGS = {
  "nav.product": "Product",
  "nav.platforms": "Supported Sources",
  "nav.portfolio": "Product Thinking",
  "nav.faq": "FAQ",
  "nav.openWorkspace": "Open Workspace",

  "hero.badge": "Open-Source · Meaning-First Translation",
  "hero.title": "Read, understand, and translate any public content in seconds.",
  "hero.subtitle":
    "Paste a link from YouTube, a podcast, or an article. Get a clean transcript, translate the real meaning into your language, and save clear notes — all for free.",
  "hero.placeholder": "Paste a YouTube, podcast, Vimeo, or article link...",
  "hero.cta": "Get Transcript",
  "hero.tryDemo": "Try an example",

  "problem.eyebrow": "Why we built this",
  "problem.title": "Great ideas are locked behind video timelines and language barriers.",
  "problem.subtitle":
    "Most transcript tools only work on YouTube, look cluttered, or translate word-for-word so idioms lose their meaning.",

  "demo.eyebrow": "Meaning over literal words",
  "demo.title": "Translation that understands what people actually mean.",
  "demo.subtitle":
    "Word-for-word tools turn idioms into nonsense. Verba keeps the tone, feeling, and cultural context intact.",

  "platforms.eyebrow": "Honest platform support",
  "platforms.title": "Built to respect platform rules and never break silently.",
  "platforms.subtitle":
    "We evaluated copyright and technical limits for every source. Where a platform blocks automated access, we give you a clean one-click fallback.",

  "portfolio.eyebrow": "Product Management Case Study",
  "portfolio.title": "How Verba was discovered, designed, and scoped.",
  "portfolio.subtitle":
    "A transparent look at the user research, trade-offs, architecture choices, and metrics behind this product.",

  "faq.eyebrow": "Questions",
  "faq.title": "Clear answers, no jargon.",

  "workspace.title": "Transcript Workspace",
  "workspace.pasteHint": "Paste a public URL or upload a .vtt / .srt / .txt file",
  "workspace.searchPlaceholder": "Search inside transcript...",
  "workspace.copy": "Copy",
  "workspace.copied": "Copied",
  "workspace.downloadTxt": "Download .txt",
  "workspace.downloadMd": "Export Notes .md",
  "workspace.translateTo": "Translate to",
  "workspace.tone": "Tone",
  "workspace.summarize": "Generate Summary",
} as const;

export type StringKey = keyof typeof BASE_STRINGS;

/**
 * Built-in instant UI packs for key global, Indian & RTL languages.
 * Additional languages are resolved dynamically via /api/translate and cached locally.
 */
export const PRELOADED_LOCALES: Record<string, Partial<Record<StringKey, string>>> = {
  hi: {
    "nav.product": "प्रोडक्ट",
    "nav.platforms": "समर्थित स्रोत",
    "nav.portfolio": "प्रोडक्ट सोच",
    "nav.faq": "सवाल-जवाब",
    "nav.openWorkspace": "वर्कस्पेस खोलें",
    "hero.badge": "ओपन-सोर्स · अर्थ-आधारित अनुवाद",
    "hero.title": "किसी भी सार्वजनिक सामग्री को सेकंडों में पढ़ें, समझें और अनुवाद करें।",
    "hero.subtitle":
      "YouTube, पॉडकास्ट या लेख का लिंक पेस्ट करें। साफ़ ट्रांसक्रिप्ट पाएं, अपनी भाषा में सही अर्थ समझें और नोट्स सेव करें — बिल्कुल मुफ्त।",
    "hero.cta": "ट्रांसक्रिप्ट निकालें",
    "hero.tryDemo": "उदाहरण देखें",
    "workspace.title": "ट्रांसक्रिप्ट वर्कस्पेस",
    "workspace.copy": "कॉपी करें",
    "workspace.copied": "कॉपी हो गया",
  },
  es: {
    "nav.product": "Producto",
    "nav.platforms": "Fuentes",
    "nav.portfolio": "Visión de Producto",
    "nav.faq": "Preguntas",
    "nav.openWorkspace": "Abrir Espacio",
    "hero.title": "Lee, comprende y traduce cualquier contenido público en segundos.",
    "hero.cta": "Obtener Transcripción",
    "hero.tryDemo": "Probar ejemplo",
  },
  ar: {
    "nav.product": "المنتج",
    "nav.platforms": "المصادر المدعومة",
    "nav.portfolio": "تفكير المنتج",
    "nav.faq": "الأسئلة الشائعة",
    "nav.openWorkspace": "افتح مساحة العمل",
    "hero.badge": "مفتوح المصدر · ترجمة تحفظ المعنى",
    "hero.title": "اقرأ وافهم وترجم أي محتوى عام في ثوانٍ.",
    "hero.cta": "استخراج النص",
    "hero.tryDemo": "جرّب مثالاً",
  },
  fr: {
    "nav.product": "Produit",
    "nav.platforms": "Sources",
    "nav.portfolio": "Vision Produit",
    "nav.faq": "FAQ",
    "nav.openWorkspace": "Ouvrir l'espace",
    "hero.title": "Lisez, comprenez et traduisez tout contenu public en quelques secondes.",
    "hero.cta": "Extraire la transcription",
  },
};
