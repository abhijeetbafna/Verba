export type LanguageCategory = "global" | "indian" | "rtl" | "regional";

export interface LanguageInfo {
  code: string;
  name: string;
  nativeName: string;
  category: LanguageCategory;
  isRtl?: boolean;
}

export type ByokProvider =
  | "groq"
  | "gemini"
  | "openrouter"
  | "openai"
  | "together"
  | "mistral"
  | "deepl";

export type TranslationProviderId =
  | "auto"
  | "groq"
  | "gemini"
  | "openrouter"
  | "openai"
  | "together"
  | "mistral"
  | "deepl"
  | "cloudflare"
  | "ollama"
  | `byok-${ByokProvider}`
  | "libretranslate"
  | "argos"
  | "nllb"
  | "marian"
  | "semantic-fallback";

export type TranslationTone = "neutral" | "conversational" | "formal";

export interface IdiomNote {
  phrase: string;
  literalWarning: string;
  actualMeaning: string;
  preservedTranslation: string;
}

export interface TranscriptSegmentInput {
  id: string;
  start: number;
  end: number;
  text: string;
  speaker?: string;
}

export interface TranslatedSegment extends TranscriptSegmentInput {
  translatedText: string;
  idiomMatches?: IdiomNote[];
}

export interface TranslationResponse {
  sourceLang: string;
  targetLang: string;
  isRtl: boolean;
  providerUsed: TranslationProviderId;
  tone: TranslationTone;
  segments: TranslatedSegment[];
  culturalNotes: IdiomNote[];
  cached?: boolean;
}
