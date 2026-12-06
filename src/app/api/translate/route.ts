import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getCachedTranslation,
  hashTranslationKey,
  setCachedTranslation,
} from "@/lib/translation/cacheAndRateLimit";
import { UserByokConfig } from "@/lib/translation/providers";
import { translateSegments } from "@/lib/translation/semanticEngine";
import {
  TranscriptSegmentInput,
  TranslationProviderId,
  TranslationResponse,
  TranslationTone,
} from "@/lib/translation/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      segments?: TranscriptSegmentInput[];
      sourceLang?: string;
      targetLang?: string;
      tone?: TranslationTone;
      provider?: TranslationProviderId;
      byok?: UserByokConfig;
    };

    if (!Array.isArray(body.segments) || body.segments.length === 0) {
      return NextResponse.json(
        { error: "No transcript segments provided for translation." },
        { status: 400 }
      );
    }

    if (!body.targetLang) {
      return NextResponse.json(
        { error: "Please select a target language." },
        { status: 400 }
      );
    }

    const sourceLang = body.sourceLang || "en-GB";
    const tone = body.tone || "neutral";
    const provider = body.provider || "auto";

    // 1. Check shared cache first (skips rate limit and API quota!)
    const cacheKey = hashTranslationKey(
      JSON.stringify({
        texts: body.segments.map((s) => s.text),
        sourceLang,
        targetLang: body.targetLang,
        tone,
        provider: body.byok?.apiKey ? `byok-${body.byok.provider}` : provider,
      })
    );

    const cached = await getCachedTranslation<TranslationResponse>(cacheKey);
    if (cached) {
      return NextResponse.json({ ...cached, cached: true });
    }

    // 2. Per-IP rate limit for anonymous visitors (bypassed when user supplies BYOK key)
    if (!body.byok?.apiKey) {
      const ip =
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        req.headers.get("x-real-ip") ||
        "anonymous";
      const rate = await checkRateLimit(ip);
      if (!rate.allowed) {
        return NextResponse.json(
          {
            error:
              "Hourly free translation limit reached (20/hr). Add your own free Groq or Gemini key in Workspace settings to continue immediately.",
          },
          { status: 429 }
        );
      }
    }

    // 3. Run multi-provider failover chain
    const result = await translateSegments({
      segments: body.segments,
      sourceLang,
      targetLang: body.targetLang,
      tone,
      provider,
      byok: body.byok,
    });

    // Only cache if at least 85% of segments actually translated (never cache partial rate-limit failures)
    const translatedCount = result.segments.filter(
      (s) => s.translatedText.trim() !== s.text.trim()
    ).length;
    if (translatedCount / result.segments.length >= 0.85) {
      await setCachedTranslation(cacheKey, result);
    }

    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Translation failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
