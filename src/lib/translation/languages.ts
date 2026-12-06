import { LanguageInfo } from "./types";

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  // Major Global
  { code: "en-GB", name: "English (UK)", nativeName: "English (UK)", category: "global" },
  { code: "es", name: "Spanish", nativeName: "Español", category: "global" },
  { code: "fr", name: "French", nativeName: "Français", category: "global" },
  { code: "de", name: "German", nativeName: "Deutsch", category: "global" },
  { code: "pt", name: "Portuguese", nativeName: "Português", category: "global" },
  { code: "ja", name: "Japanese", nativeName: "日本語", category: "global" },
  { code: "ko", name: "Korean", nativeName: "한국어", category: "global" },
  { code: "zh", name: "Chinese (Simplified)", nativeName: "简体中文", category: "global" },
  { code: "it", name: "Italian", nativeName: "Italiano", category: "global" },

  // Indian Languages
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", category: "indian" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", category: "indian" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", category: "indian" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", category: "indian" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", category: "indian" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", category: "indian" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", category: "indian" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", category: "indian" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", category: "indian" },

  // Right-to-Left (RTL)
  { code: "ar", name: "Arabic", nativeName: "العربية", category: "rtl", isRtl: true },
  { code: "ur", name: "Urdu", nativeName: "اردو", category: "rtl", isRtl: true },
  { code: "he", name: "Hebrew", nativeName: "עברית", category: "rtl", isRtl: true },
  { code: "fa", name: "Persian", nativeName: "فارسی", category: "rtl", isRtl: true },

  // Regional & Minority Languages
  { code: "cy", name: "Welsh", nativeName: "Cymraeg", category: "regional" },
  { code: "ca", name: "Catalan", nativeName: "Català", category: "regional" },
  { code: "eu", name: "Basque", nativeName: "Euskara", category: "regional" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", category: "regional" },
];

export function getLanguageByCode(code: string): LanguageInfo {
  const normalized = code.toLowerCase();
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code.toLowerCase() === normalized) ||
    SUPPORTED_LANGUAGES.find((l) => l.code.split("-")[0] === normalized.split("-")[0]) ||
    SUPPORTED_LANGUAGES[0]
  );
}

export function isRtlLanguage(code: string): boolean {
  return Boolean(getLanguageByCode(code).isRtl);
}
