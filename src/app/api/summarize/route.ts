import { NextRequest, NextResponse } from "next/server";
import { TranscriptSegment } from "@/lib/extractors/types";

const STOP_WORDS = new Set([
  "the", "and", "that", "this", "with", "from", "they", "have", "were", "been",
  "what", "when", "where", "which", "about", "there", "their", "would", "could",
  "should", "into", "just", "like", "more", "some", "than", "then", "also", "very",
  "because", "your", "will", "make", "only", "over", "such", "most", "even",
]);

/**
 * V2 Extractive Summary, Chapter & Keyword Generator (zero-cost open-source baseline).
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      title?: string;
      segments?: TranscriptSegment[];
    };

    const segments = body.segments || [];
    if (segments.length === 0) {
      return NextResponse.json({ error: "No segments to summarise." }, { status: 400 });
    }

    // 1. Keyword frequency scoring
    const freq = new Map<string, number>();
    for (const seg of segments) {
      const words = seg.text.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
      for (const w of words) {
        if (w.length > 3 && !STOP_WORDS.has(w)) {
          freq.set(w, (freq.get(w) || 0) + 1);
        }
      }
    }

    const keywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word]) => word);

    // 2. Score segments by keyword density for top takeaways
    const scored = segments.map((seg, idx) => {
      const words = seg.text.toLowerCase().split(/\s+/);
      const score = words.reduce((acc, w) => acc + (freq.get(w) || 0), 0);
      return { seg, idx, score };
    });

    const takeaways = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.min(3, segments.length))
      .sort((a, b) => a.idx - b.idx)
      .map((item) => item.seg.text);

    // 3. Generate simple chapters
    const chunkSize = Math.max(1, Math.ceil(segments.length / 3));
    const chapters = [];
    for (let i = 0; i < segments.length; i += chunkSize) {
      const chunk = segments[i];
      chapters.push({
        start: chunk.start,
        title: `Part ${chapters.length + 1}: ${chunk.text.slice(0, 48)}${chunk.text.length > 48 ? "..." : ""}`,
      });
    }

    return NextResponse.json({
      title: body.title || "Transcript Summary",
      takeaways,
      keywords,
      chapters,
    });
  } catch {
    return NextResponse.json({ error: "Could not generate summary." }, { status: 500 });
  }
}
