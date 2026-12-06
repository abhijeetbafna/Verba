import { parseSubtitlesOrText } from "./subtitleParser";
import { TranscriptDocument, TranscriptSegment } from "./types";

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function parseTimedTextXml(xml: string): TranscriptSegment[] {
  const segments: TranscriptSegment[] = [];
  const regex = /<text start="([^"]+)"(?: dur="([^"]+)")?[^>]*>([\s\S]*?)<\/text>/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(xml)) !== null) {
    const start = Math.floor(parseFloat(match[1]) || 0);
    const dur = parseFloat(match[2] || "3");
    const text = decodeXmlEntities(match[3].replace(/<[^>]+>/g, ""));
    if (!text) continue;

    segments.push({
      id: `yt-${segments.length + 1}`,
      start,
      end: Math.ceil(start + dur),
      text,
    });
  }
  return segments;
}

/**
 * Compliant YouTube public caption extractor.
 * Uses oEmbed for metadata and public caption tracks when enabled by the creator.
 * Never downloads video/audio streams.
 */
export async function extractYouTubeTranscript(
  url: string,
  videoId?: string
): Promise<TranscriptDocument> {
  const id = `tr_yt_${Date.now()}`;
  let title = "YouTube Video";
  let author: string | undefined;

  // 1. Official oEmbed endpoint for public title & channel name
  try {
    const oembedRes = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (oembedRes.ok) {
      const meta = (await oembedRes.json()) as { title?: string; author_name?: string };
      if (meta.title) title = meta.title;
      if (meta.author_name) author = meta.author_name;
    }
  } catch {
    // Non-fatal metadata lookup
  }

  if (!videoId) {
    return {
      id,
      sourceUrl: url,
      sourceType: "youtube",
      supportLevel: "partial",
      title,
      author,
      language: "en",
      segments: [],
      requiresFallback: true,
      notice:
        "We could not find a valid YouTube video ID in this link. Please check the URL or paste a transcript.",
    };
  }

  // 2. Attempt public timedtext caption track (available when creator enables public captions)
  try {
    const timedTextUrl = `https://www.youtube.com/api/timedtext?v=${encodeURIComponent(videoId)}&lang=en`;
    const capRes = await fetch(timedTextUrl, { signal: AbortSignal.timeout(6000) });
    if (capRes.ok) {
      const xml = await capRes.text();
      const segments = xml.includes("<text")
        ? parseTimedTextXml(xml)
        : parseSubtitlesOrText(xml);

      if (segments.length > 0) {
        return {
          id,
          sourceUrl: url,
          sourceType: "youtube",
          supportLevel: "partial",
          title,
          author,
          language: "en",
          durationSeconds: segments[segments.length - 1]?.end,
          segments,
          notice: "Extracted from public creator captions via YouTube timedtext.",
        };
      }
    }
  } catch {
    // Fall through to honest fallback message
  }

  return {
    id,
    sourceUrl: url,
    sourceType: "youtube",
    supportLevel: "partial",
    title,
    author,
    language: "en",
    segments: [],
    requiresFallback: true,
    notice:
      "Public captions are not available for this YouTube video (or the creator has disabled them). To stay compliant with YouTube Terms of Service, Verba does not rip video streams. Please paste the transcript or upload a .vtt / .srt file.",
  };
}
