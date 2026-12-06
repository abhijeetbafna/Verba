import { ByokProvider, TranslationProviderId, TranslationTone } from "./types";

export interface UserByokConfig {
  provider: ByokProvider;
  apiKey: string;
}

function normaliseCode(code: string): string {
  return code.split("-")[0].toLowerCase();
}

function buildSemanticPrompt(
  texts: string[],
  sourceLang: string,
  targetLangName: string,
  tone: TranslationTone
): string {
  return `You are an expert translator. Translate each numbered line from ${sourceLang} into natural, idiomatic ${targetLangName} using a ${tone} tone.
Rules:
1. Preserve meaning, cultural intent, emotion, and register — NEVER translate idioms word-for-word.
2. Return ONLY a valid JSON array of strings with exact length ${texts.length}, in the same order.

Lines:
${texts.map((t, i) => `${i + 1}. ${t}`).join("\n")}`;
}

function parseJsonArrayResponse(raw: string, expectedLen: number): string[] | null {
  try {
    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/, "")
      .trim();
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed) && parsed.length === expectedLen) {
      return parsed.map(String);
    }
  } catch {
    // ignore parse failure
  }
  return null;
}

/**
 * Shared OpenAI-compatible chat completions caller used by Groq, OpenRouter,
 * OpenAI, Together AI, and Mistral AI.
 */
async function callOpenAiCompatible(params: {
  baseUrl: string;
  apiKey: string;
  model: string;
  prompt: string;
  expectedLen: number;
  extraHeaders?: Record<string, string>;
}): Promise<string[] | null> {
  try {
    const res = await fetch(`${params.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
        ...(params.extraHeaders || {}),
      },
      body: JSON.stringify({
        model: params.model,
        temperature: 0.2,
        messages: [{ role: "user", content: params.prompt }],
      }),
      signal: AbortSignal.timeout(14000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    return content ? parseJsonArrayResponse(content, params.expectedLen) : null;
  } catch {
    return null;
  }
}

async function callGemini(
  apiKey: string,
  prompt: string,
  expectedLen: number
): Promise<string[] | null> {
  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
        }),
        signal: AbortSignal.timeout(14000),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return content ? parseJsonArrayResponse(content, expectedLen) : null;
  } catch {
    return null;
  }
}

async function callDeepL(
  apiKey: string,
  texts: string[],
  targetLang: string
): Promise<string[] | null> {
  try {
    const isFree = apiKey.endsWith(":fx");
    const host = isFree ? "https://api-free.deepl.com" : "https://api.deepl.com";
    const res = await fetch(`${host}/v2/translate`, {
      method: "POST",
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: texts,
        target_lang: normaliseCode(targetLang).toUpperCase(),
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { translations?: Array<{ text: string }> };
    if (Array.isArray(data.translations) && data.translations.length === texts.length) {
      return data.translations.map((t) => t.text);
    }
  } catch {
    // ignore
  }
  return null;
}

async function callCloudflareWorkersAi(
  prompt: string,
  expectedLen: number
): Promise<string[] | null> {
  const accountId = process.env.CF_ACCOUNT_ID;
  const token = process.env.CF_API_TOKEN;
  if (!accountId || !token) return null;

  try {
    const model = process.env.CF_MODEL || "@cf/meta/llama-3.1-8b-instruct";
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
        }),
        signal: AbortSignal.timeout(14000),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: { response?: string } };
    return data.result?.response ? parseJsonArrayResponse(data.result.response, expectedLen) : null;
  } catch {
    return null;
  }
}

async function callByokProvider(
  byok: UserByokConfig,
  texts: string[],
  targetLang: string,
  prompt: string
): Promise<{ translations: string[]; providerUsed: TranslationProviderId } | null> {
  const { provider, apiKey } = byok;
  let translations: string[] | null = null;

  if (provider === "groq") {
    translations = await callOpenAiCompatible({
      baseUrl: "https://api.groq.com/openai/v1",
      apiKey,
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      prompt,
      expectedLen: texts.length,
    });
  } else if (provider === "gemini") {
    translations = await callGemini(apiKey, prompt, texts.length);
  } else if (provider === "openrouter") {
    translations = await callOpenAiCompatible({
      baseUrl: "https://openrouter.ai/api/v1",
      apiKey,
      model: process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free",
      prompt,
      expectedLen: texts.length,
    });
  } else if (provider === "openai") {
    translations = await callOpenAiCompatible({
      baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
      apiKey,
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      prompt,
      expectedLen: texts.length,
    });
  } else if (provider === "together") {
    translations = await callOpenAiCompatible({
      baseUrl: "https://api.together.xyz/v1",
      apiKey,
      model: process.env.TOGETHER_MODEL || "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      prompt,
      expectedLen: texts.length,
    });
  } else if (provider === "mistral") {
    translations = await callOpenAiCompatible({
      baseUrl: "https://api.mistral.ai/v1",
      apiKey,
      model: process.env.MISTRAL_MODEL || "mistral-small-latest",
      prompt,
      expectedLen: texts.length,
    });
  } else if (provider === "deepl") {
    translations = await callDeepL(apiKey, texts, targetLang);
  }

  return translations
    ? { translations, providerUsed: `byok-${provider}` as TranslationProviderId }
    : null;
}

/**
 * Fast zero-key public translation fallback using GTX endpoint.
 * Handles up to ~1,400 chars per request so a 25-line article finishes in 1-2 calls (< 1s).
 */
async function callGtxFallback(
  texts: string[],
  src: string,
  tgt: string
): Promise<string[] | null> {
  const results = [...texts];
  const batches: Array<{ indices: number[]; joined: string }> = [];

  let currentIndices: number[] = [];
  let currentParts: string[] = [];
  let currentLen = 0;

  for (let i = 0; i < texts.length; i++) {
    const clean = texts[i].replace(/\n+/g, " ").trim();
    if (currentLen + clean.length + 1 > 1400 && currentIndices.length > 0) {
      batches.push({ indices: currentIndices, joined: currentParts.join("\n") });
      currentIndices = [];
      currentParts = [];
      currentLen = 0;
    }
    currentIndices.push(i);
    currentParts.push(clean);
    currentLen += clean.length + 1;
  }
  if (currentIndices.length > 0) {
    batches.push({ indices: currentIndices, joined: currentParts.join("\n") });
  }

  let successCount = 0;
  for (const batch of batches) {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
        src
      )}&tl=${encodeURIComponent(tgt)}&dt=t&q=${encodeURIComponent(batch.joined)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const data = (await res.json()) as Array<Array<[string, string]>>;
      if (!Array.isArray(data?.[0])) continue;

      const fullTranslated = data[0].map((chunk) => chunk[0] || "").join("");
      const lines = fullTranslated.split("\n");

      if (lines.length === batch.indices.length) {
        batch.indices.forEach((origIdx, lIdx) => {
          results[origIdx] = lines[lIdx].trim();
          successCount++;
        });
      } else {
        // If line count differs, translate each item in this batch individually
        for (const origIdx of batch.indices) {
          const singleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
            src
          )}&tl=${encodeURIComponent(tgt)}&dt=t&q=${encodeURIComponent(texts[origIdx])}`;
          const sRes = await fetch(singleUrl, { signal: AbortSignal.timeout(6000) });
          if (sRes.ok) {
            const sData = (await sRes.json()) as Array<Array<[string, string]>>;
            if (Array.isArray(sData?.[0])) {
              results[origIdx] = sData[0].map((c) => c[0] || "").join("").trim();
              successCount++;
            }
          }
        }
      }
    } catch {
      // Try next batch
    }
  }

  return successCount > 0 ? results : null;
}

/**
 * Resilient zero-key community fallback (MyMemory):
 * Packs segments into ~420-char batches separated by "\n|||\n" so a 25-line article
 * only makes ~4-5 requests instead of 25 rapid requests, avoiding burst rate limits.
 */
async function callCommunityFallback(
  texts: string[],
  src: string,
  tgt: string
): Promise<string[] | null> {
  const results = [...texts];
  const SEPARATOR = " ||| ";
  const batches: Array<{ indices: number[]; joined: string }> = [];

  let currentIndices: number[] = [];
  let currentParts: string[] = [];
  let currentLen = 0;

  for (let i = 0; i < texts.length; i++) {
    const clean = texts[i].slice(0, 420);
    if (currentLen + clean.length + SEPARATOR.length > 420 && currentIndices.length > 0) {
      batches.push({ indices: currentIndices, joined: currentParts.join(SEPARATOR) });
      currentIndices = [];
      currentParts = [];
      currentLen = 0;
    }
    currentIndices.push(i);
    currentParts.push(clean);
    currentLen += clean.length + SEPARATOR.length;
  }
  if (currentIndices.length > 0) {
    batches.push({ indices: currentIndices, joined: currentParts.join(SEPARATOR) });
  }

  let successCount = 0;
  for (let b = 0; b < batches.length; b++) {
    const batch = batches[b];
    if (b > 0) await new Promise((r) => setTimeout(r, 250));

    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        batch.joined
      )}&langpair=${src}|${tgt}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        responseStatus?: number;
        responseData?: { translatedText?: string };
      };
      if (data.responseStatus === 200 && data.responseData?.translatedText) {
        const parts = data.responseData.translatedText.split(/\s*\|\|\|\s*/);
        if (parts.length === batch.indices.length) {
          batch.indices.forEach((origIdx, pIdx) => {
            results[origIdx] = parts[pIdx].trim();
            successCount++;
          });
        } else {
          // Fallback to single-item calls for this small batch if separator was altered
          for (const origIdx of batch.indices) {
            const singleUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
              texts[origIdx].slice(0, 420)
            )}&langpair=${src}|${tgt}`;
            const sRes = await fetch(singleUrl, { signal: AbortSignal.timeout(5000) });
            if (sRes.ok) {
              const sData = (await sRes.json()) as {
                responseStatus?: number;
                responseData?: { translatedText?: string };
              };
              if (sData.responseStatus === 200 && sData.responseData?.translatedText) {
                results[origIdx] = sData.responseData.translatedText;
                successCount++;
              }
            }
          }
        }
      }
    } catch {
      // Keep original text for failed batch without aborting others
    }
  }

  return successCount > 0 ? results : null;
}

export async function callExternalProvider(
  texts: string[],
  sourceLang: string,
  targetLang: string,
  targetLangName: string,
  tone: TranslationTone,
  preferred: TranslationProviderId,
  byok?: UserByokConfig
): Promise<{ translations: string[]; providerUsed: TranslationProviderId } | null> {
  const src = normaliseCode(sourceLang);
  const tgt = normaliseCode(targetLang);
  const prompt = buildSemanticPrompt(texts, sourceLang, targetLangName, tone);

  // 1. User's own API key (BYOK)
  if (byok?.apiKey) {
    const byokRes = await callByokProvider(byok, texts, targetLang, prompt);
    if (byokRes) return byokRes;
  }

  // 2. Server-side Free-Tier & Cloud Failover Chain
  if (preferred === "auto") {
    const serverChain: Array<{
      id: TranslationProviderId;
      run: () => Promise<string[] | null>;
    }> = [
      ...(process.env.GROQ_API_KEY
        ? [
            {
              id: "groq" as TranslationProviderId,
              run: () =>
                callOpenAiCompatible({
                  baseUrl: "https://api.groq.com/openai/v1",
                  apiKey: process.env.GROQ_API_KEY!,
                  model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
                  prompt,
                  expectedLen: texts.length,
                }),
            },
          ]
        : []),
      ...(process.env.GEMINI_API_KEY
        ? [
            {
              id: "gemini" as TranslationProviderId,
              run: () => callGemini(process.env.GEMINI_API_KEY!, prompt, texts.length),
            },
          ]
        : []),
      ...(process.env.OPENROUTER_API_KEY
        ? [
            {
              id: "openrouter" as TranslationProviderId,
              run: () =>
                callOpenAiCompatible({
                  baseUrl: "https://openrouter.ai/api/v1",
                  apiKey: process.env.OPENROUTER_API_KEY!,
                  model:
                    process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free",
                  prompt,
                  expectedLen: texts.length,
                }),
            },
          ]
        : []),
      ...(process.env.MISTRAL_API_KEY
        ? [
            {
              id: "mistral" as TranslationProviderId,
              run: () =>
                callOpenAiCompatible({
                  baseUrl: "https://api.mistral.ai/v1",
                  apiKey: process.env.MISTRAL_API_KEY!,
                  model: process.env.MISTRAL_MODEL || "mistral-small-latest",
                  prompt,
                  expectedLen: texts.length,
                }),
            },
          ]
        : []),
      ...(process.env.TOGETHER_API_KEY
        ? [
            {
              id: "together" as TranslationProviderId,
              run: () =>
                callOpenAiCompatible({
                  baseUrl: "https://api.together.xyz/v1",
                  apiKey: process.env.TOGETHER_API_KEY!,
                  model:
                    process.env.TOGETHER_MODEL || "meta-llama/Llama-3.3-70B-Instruct-Turbo",
                  prompt,
                  expectedLen: texts.length,
                }),
            },
          ]
        : []),
      ...(process.env.OPENAI_API_KEY
        ? [
            {
              id: "openai" as TranslationProviderId,
              run: () =>
                callOpenAiCompatible({
                  baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
                  apiKey: process.env.OPENAI_API_KEY!,
                  model: process.env.OPENAI_MODEL || "gpt-4o-mini",
                  prompt,
                  expectedLen: texts.length,
                }),
            },
          ]
        : []),
      ...(process.env.DEEPL_API_KEY
        ? [
            {
              id: "deepl" as TranslationProviderId,
              run: () => callDeepL(process.env.DEEPL_API_KEY!, texts, targetLang),
            },
          ]
        : []),
      ...(process.env.CF_ACCOUNT_ID && process.env.CF_API_TOKEN
        ? [
            {
              id: "cloudflare" as TranslationProviderId,
              run: () => callCloudflareWorkersAi(prompt, texts.length),
            },
          ]
        : []),
    ];

    for (const item of serverChain) {
      const res = await item.run();
      if (res) return { translations: res, providerUsed: item.id };
    }
  }

  // 3. Optional local Ollama open-weight LLM
  const ollamaUrl = process.env.OLLAMA_URL;
  if (ollamaUrl && preferred === "auto") {
    try {
      const model = process.env.OLLAMA_MODEL || "gemma2:9b";
      const res = await fetch(`${ollamaUrl.replace(/\/$/, "")}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, prompt, stream: false, format: "json" }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = (await res.json()) as { response?: string };
        const parsed = data.response ? parseJsonArrayResponse(data.response, texts.length) : null;
        if (parsed) return { translations: parsed, providerUsed: "ollama" };
      }
    } catch {
      // Fall through
    }
  }

  // 4. LibreTranslate / Argos / NLLB / MarianMT microservices
  const libreUrl = process.env.LIBRETRANSLATE_URL;
  if (libreUrl && (preferred === "auto" || preferred === "libretranslate")) {
    try {
      const results: string[] = [];
      for (const q of texts) {
        const res = await fetch(`${libreUrl.replace(/\/$/, "")}/translate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q, source: src, target: tgt, format: "text" }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) throw new Error(`LibreTranslate HTTP ${res.status}`);
        const data = (await res.json()) as { translatedText?: string };
        results.push(data.translatedText ?? q);
      }
      return { translations: results, providerUsed: "libretranslate" };
    } catch {
      // Fall through
    }
  }

  const endpointMap: Array<{ id: TranslationProviderId; url?: string }> = [
    { id: "nllb", url: process.env.NLLB_ENDPOINT },
    { id: "argos", url: process.env.ARGOS_TRANSLATE_URL },
    { id: "marian", url: process.env.MARIAN_ENDPOINT },
  ];

  for (const entry of endpointMap) {
    if (!entry.url) continue;
    if (preferred !== "auto" && preferred !== entry.id) continue;
    try {
      const res = await fetch(entry.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts, source_lang: src, target_lang: tgt }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { translations?: string[] };
      if (Array.isArray(data.translations) && data.translations.length === texts.length) {
        return { translations: data.translations, providerUsed: entry.id };
      }
    } catch {
      // Fall through
    }
  }

  // 5. Fast zero-key public fallbacks (GTX first, then MyMemory)
  if (preferred === "auto" || preferred === "semantic-fallback") {
    const gtxRes = await callGtxFallback(texts, src, tgt);
    if (gtxRes) {
      return { translations: gtxRes, providerUsed: "semantic-fallback" };
    }
    const fallbackRes = await callCommunityFallback(texts, src, tgt);
    if (fallbackRes) {
      return { translations: fallbackRes, providerUsed: "semantic-fallback" };
    }
  }

  return null;
}
