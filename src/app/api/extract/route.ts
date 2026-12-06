import { NextRequest, NextResponse } from "next/server";
import { detectSourceFromUrl } from "@/lib/extractors/detector";
import { extractPodcastTranscript } from "@/lib/extractors/podcast";
import { parseSubtitlesOrText } from "@/lib/extractors/subtitleParser";
import { TranscriptDocument } from "@/lib/extractors/types";
import { extractWebpageTranscript } from "@/lib/extractors/webpage";
import { extractYouTubeTranscript } from "@/lib/extractors/youtube";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      url?: string;
      rawText?: string;
      title?: string;
    };

    // 1. Direct text / uploaded .srt / .vtt fallback
    if (body.rawText && body.rawText.trim().length > 0) {
      const segments = parseSubtitlesOrText(body.rawText);
      const doc: TranscriptDocument = {
        id: `tr_manual_${Date.now()}`,
        sourceUrl: body.url || undefined,
        sourceType: body.url ? detectSourceFromUrl(body.url).sourceType : "manual",
        supportLevel: "full",
        title: body.title?.trim() || "Uploaded / Pasted Transcript",
        language: "en",
        durationSeconds: segments[segments.length - 1]?.end,
        segments,
      };
      return NextResponse.json(doc);
    }

    const url = body.url?.trim();
    if (!url) {
      return NextResponse.json(
        { error: "Please provide a public URL or paste transcript text." },
        { status: 400 }
      );
    }

    const detected = detectSourceFromUrl(url);

    // 2. Route to compliant, source-specific extractor
    if (detected.sourceType === "youtube") {
      const doc = await extractYouTubeTranscript(url, detected.videoId);
      return NextResponse.json(doc);
    }

    if (detected.sourceType === "podcast") {
      const doc = await extractPodcastTranscript(url);
      return NextResponse.json(doc);
    }

    if (detected.sourceType === "webpage") {
      const doc = await extractWebpageTranscript(url);
      return NextResponse.json(doc);
    }

    if (detected.sourceType === "instagram") {
      const doc: TranscriptDocument = {
        id: `tr_ig_${Date.now()}`,
        sourceUrl: url,
        sourceType: "instagram",
        supportLevel: "fallback",
        title: "Instagram Reel (Fallback Mode)",
        language: "en",
        segments: [],
        requiresFallback: true,
        notice:
          "Instagram does not provide a public transcript API for Reels, and scraping violates Meta Terms of Service. Paste the Reel caption or upload a .vtt/.srt file below to translate and study it.",
      };
      return NextResponse.json(doc);
    }

    if (detected.sourceType === "vimeo") {
      const doc: TranscriptDocument = {
        id: `tr_vimeo_${Date.now()}`,
        sourceUrl: url,
        sourceType: "vimeo",
        supportLevel: "partial",
        title: "Vimeo Video",
        language: "en",
        segments: [],
        requiresFallback: true,
        notice:
          "Vimeo text tracks require an authorised Vimeo OAuth token. Configure VIMEO_ACCESS_TOKEN or upload a .vtt / .srt subtitle file below.",
      };
      return NextResponse.json(doc);
    }

    return NextResponse.json(
      { error: "Unsupported input. Please enter a valid https:// URL." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while processing this request." },
      { status: 500 }
    );
  }
}
