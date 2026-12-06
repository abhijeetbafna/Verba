import { getLanguageByCode, isRtlLanguage } from "./languages";
import { callExternalProvider, UserByokConfig } from "./providers";
import {
  IdiomNote,
  TranscriptSegmentInput,
  TranslatedSegment,
  TranslationProviderId,
  TranslationResponse,
  TranslationTone,
} from "./types";

interface IdiomRule {
  pattern: RegExp;
  phrase: string;
  semanticEnglish: string;
  literalWarning: string;
  actualMeaning: string;
  translations: Record<string, string>;
}

const IDIOM_RULES: IdiomRule[] = [
  {
    pattern: /\bkicked the bucket\b/gi,
    phrase: "kicked the bucket",
    semanticEnglish: "passed away",
    literalWarning: "उसने बाल्टी को लात मारी",
    actualMeaning: "Someone passed away / died.",
    translations: {
      hi: "उनका निधन हो गया",
      es: "falleció",
      fr: "est décédé",
      de: "ist verstorben",
      ar: "توفي",
      ur: "ان کا انتقال ہو گیا",
      ta: "காலமானார்",
      bn: "তিনি মারা গেছেন",
      ja: "亡くなりました",
    },
  },
  {
    pattern: /\bpiece of cake\b/gi,
    phrase: "piece of cake",
    semanticEnglish: "very easy",
    literalWarning: "केक का एक टुकड़ा",
    actualMeaning: "Very easy to do.",
    translations: {
      hi: "बहुत आसान",
      es: "pan comido",
      fr: "un jeu d'enfant",
      de: "ein Kinderspiel",
      ar: "أمر في غاية السهولة",
      ur: "بہت آسان",
      ta: "மிகவும் எளிதானது",
      bn: "খুবই সহজ",
      ja: "朝飯前",
    },
  },
  {
    pattern: /\bhit the nail on the head\b/gi,
    phrase: "hit the nail on the head",
    semanticEnglish: "got it exactly right",
    literalWarning: "कील के सिर पर मारना",
    actualMeaning: "Describe something accurately and get it right.",
    translations: {
      hi: "बिल्कुल सही बात कही",
      es: "dar en el clavo",
      fr: "mettre dans le mille",
      de: "den Nagel auf den Kopf treffen",
      ar: "أصاب كبد الحقيقة",
      ur: "بالکل درست بات کہی",
      ta: "சரியாகச் சொன்னீர்கள்",
      bn: "একদম ঠিক কথা বলেছেন",
      ja: "的を射ている",
    },
  },
];

const CURATED_DEMO_SENTENCES: Record<string, Record<string, string>> = {
  "Good morning. When a speaker uses an everyday idiom, word-for-word translation often fails completely.":
    {
      hi: "सुप्रभात। जब कोई वक्ता आम मुहावरे का इस्तेमाल करता है, तो शब्द-दर-शब्द अनुवाद अक्सर पूरा अर्थ बिगाड़ देता है।",
      es: "Buenos días. Cuando alguien usa una expresión cotidiana, la traducción literal suele fallar por completo.",
      fr: "Bonjour. Lorsqu'on utilise une expression idiomatique, la traduction mot à mot échoue souvent.",
      ar: "صباح الخير. عندما يستخدم المتحدث تعبيراً مجازياً يومياً، غالباً ما تفشل الترجمة الحرفية تماماً.",
      de: "Guten Morgen. Wenn jemand eine Redewendung benutzt, scheitert eine wortwörtliche Übersetzung oft völlig.",
      ta: "காலை வணக்கம். ஒருவர் அன்றாட மரபுத்தொடரைப் பயன்படுத்தும்போது, வார்த்தைக்கு வார்த்தை மொழிபெயர்ப்பு பெரும்பாலும் தோல்வியடைகிறது.",
      ja: "おはようございます。日常の慣用句を使うとき、直訳では本来の意味が伝わらないことがよくあります。",
    },
  "For example, if someone says he kicked the bucket, they do not mean anyone struck a literal bucket.":
    {
      hi: "उदाहरण के लिए, अगर कोई कहता है कि 'उनका निधन हो गया' (kicked the bucket), तो इसका मतलब सचमुच किसी बाल्टी को लात मारना नहीं होता।",
      es: "Por ejemplo, si alguien dice que falleció («kicked the bucket»), no significa que haya pateado un cubo.",
      fr: "Par exemple, si quelqu'un dit qu'il est décédé (« kicked the bucket »), cela ne veut pas dire qu'il a frappé un seau.",
      ar: "على سبيل المثال، عندما يُقال إن شخصاً ما قد توفي، فالمعنى لا يتعلق بركل دلو على الإطلاق.",
      de: "Wenn zum Beispiel jemand sagt, er sei verstorben („kicked the bucket“), hat niemand gegen einen Eimer getreten.",
      ta: "உதாரணமாக, ஒருவர் காலமானார் என்று கூறும்போது, அது உண்மையில் ஒரு வாளியை உதைப்பதைக் குறிக்காது.",
      ja: "例えば「kicked the bucket」と言うとき、文字通りバケツを蹴ったという意味ではなく「亡くなった」という意味になります。",
    },
  "Building a clean reading experience is a piece of cake once you hit the nail on the head with real context.":
    {
      hi: "एक बार जब आप सही संदर्भ को पकड़ लेते हैं, तो साफ़ और सहज पढ़ने का अनुभव बनाना बेहद आसान हो जाता है।",
      es: "Crear una experiencia de lectura clara es pan comido una vez que das en el clavo con el contexto real.",
      fr: "Créer une expérience de lecture fluide devient un jeu d'enfant dès que l'on saisit le vrai contexte.",
      ar: "يصبح بناء تجربة قراءة مريحة أمراً في غاية السهولة بمجرد أن تصيب كبد الحقيقة وتفهم السياق.",
      de: "Ein klares Leseerlebnis zu schaffen ist ein Kinderspiel, sobald man den richtigen Kontext trifft.",
      ta: "சரியான சூழலைப் புரிந்துகொண்டால், தெளிவான வாசிப்பு அனுபவத்தை உருவாக்குவது மிகவும் எளிதானது.",
      ja: "文脈の本質を的確に捉えることができれば、読みやすい体験を作るのは朝飯前です。",
    },
};

function preprocessForMeaning(text: string, targetBase: string): {
  semanticEnglishText: string;
  notes: IdiomNote[];
} {
  let semanticEnglishText = text;
  const notes: IdiomNote[] = [];

  for (const rule of IDIOM_RULES) {
    if (rule.pattern.test(text)) {
      const preserved = rule.translations[targetBase] ?? rule.actualMeaning;
      notes.push({
        phrase: rule.phrase,
        literalWarning: rule.literalWarning,
        actualMeaning: rule.actualMeaning,
        preservedTranslation: preserved,
      });
      semanticEnglishText = semanticEnglishText.replace(rule.pattern, rule.semanticEnglish);
    }
  }

  return { semanticEnglishText, notes };
}

export async function translateSegments(params: {
  segments: TranscriptSegmentInput[];
  sourceLang: string;
  targetLang: string;
  tone?: TranslationTone;
  provider?: TranslationProviderId;
  byok?: UserByokConfig;
}): Promise<TranslationResponse> {
  const { segments, sourceLang, targetLang, tone = "neutral", provider = "auto", byok } = params;
  const langInfo = getLanguageByCode(targetLang);
  const targetBase = langInfo.code.split("-")[0].toLowerCase();
  const sourceBase = sourceLang.split("-")[0].toLowerCase();

  if (targetBase === sourceBase) {
    return {
      sourceLang,
      targetLang: langInfo.code,
      isRtl: isRtlLanguage(langInfo.code),
      providerUsed: "semantic-fallback",
      tone,
      segments: segments.map((s) => ({ ...s, translatedText: s.text })),
      culturalNotes: [],
    };
  }

  const allNotes: IdiomNote[] = [];
  const preprocessed = segments.map((seg) => {
    const { semanticEnglishText, notes } = preprocessForMeaning(seg.text, targetBase);
    allNotes.push(...notes);
    const curated = !byok?.apiKey ? CURATED_DEMO_SENTENCES[seg.text]?.[targetBase] : undefined;
    return { seg, semanticEnglishText, notes, curated };
  });

  const uncuratedIndices = preprocessed
    .map((item, idx) => (item.curated ? -1 : idx))
    .filter((idx) => idx !== -1);

  let externalTranslations: string[] | null = null;
  let providerUsed: TranslationProviderId = "semantic-fallback";

  if (uncuratedIndices.length > 0) {
    const external = await callExternalProvider(
      uncuratedIndices.map((i) => preprocessed[i].semanticEnglishText),
      sourceLang,
      langInfo.code,
      langInfo.name,
      tone,
      provider,
      byok
    );
    if (external) {
      externalTranslations = external.translations;
      providerUsed = external.providerUsed;
    } else {
      throw new Error(
        "All translation providers are currently unreachable. Please try again or add a free API key."
      );
    }
  }

  let extCursor = 0;
  const translatedSegments: TranslatedSegment[] = preprocessed.map((item) => {
    let translatedText: string;
    if (item.curated) {
      translatedText = item.curated;
    } else if (externalTranslations) {
      translatedText = externalTranslations[extCursor++];
    } else {
      translatedText = item.semanticEnglishText;
    }

    return {
      ...item.seg,
      translatedText,
      idiomMatches: item.notes.length > 0 ? item.notes : undefined,
    };
  });

  const uniqueNotes = Array.from(
    new Map(allNotes.map((n) => [n.phrase.toLowerCase(), n])).values()
  );

  return {
    sourceLang,
    targetLang: langInfo.code,
    isRtl: isRtlLanguage(langInfo.code),
    providerUsed,
    tone,
    segments: translatedSegments,
    culturalNotes: uniqueNotes,
  };
}
