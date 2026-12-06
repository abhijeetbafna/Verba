import { parseSubtitlesOrText } from "./subtitleParser";
import { TranscriptDocument } from "./types";

function stripXml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extracts Podcasting 2.0 <podcast:transcript> files or episode show notes from public RSS feeds.
 */
export async function extractPodcastTranscript(url: string): Promise<TranscriptDocument> {
  const id = `tr_pod_${Date.now()}`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const xml = await res.text();
    const titleMatch = xml.match(/<item>[\s\S]*?<title>([\s\S]*?)<\/title>/i) || xml.match(/<title>([\s\S]*?)<\/title>/i);
    const authorMatch = xml.match(/<itunes:author>([\s\S]*?)<\/itunes:author>/i);
    const transcriptTag = xml.match(/<podcast:transcript[^>]+url=["']([^"']+)["']/i);
    const descMatch = xml.match(/<item>[\s\S]*?<description>([\s\S]*?)<\/description>/i);

    const title = titleMatch ? stripXml(titleMatch[1]) : "Podcast Episode";
    const author = authorMatch ? stripXml(authorMatch[1]) : undefined;

    if (transcriptTag && transcriptTag[1]) {
      const trRes = await fetch(transcriptTag[1], { signal: AbortSignal.timeout(8000) });
      if (trRes.ok) {
        const trText = await trRes.text();
        const segments = parseSubtitlesOrText(trText);
        if (segments.length > 0) {
          return {
            id,
            sourceUrl: url,
            sourceType: "podcast",
            supportLevel: "full",
            title,
            author,
            language: "en",
            durationSeconds: segments[segments.length - 1]?.end,
            segments,
            notice: "Loaded official Podcasting 2.0 <podcast:transcript> file from the RSS feed.",
          };
        }
      }
    }

    if (descMatch && descMatch[1]) {
      const showNotes = stripXml(descMatch[1]);
      const segments = parseSubtitlesOrText(showNotes);
      return {
        id,
        sourceUrl: url,
        sourceType: "podcast",
        supportLevel: "full",
        title,
        author,
        language: "en",
        segments,
        notice:
          "This podcast RSS feed does not include a <podcast:transcript> file yet. Showing episode show notes — connect a self-hosted Whisper worker in V2 for full audio transcription.",
      };
    }

    return {
      id,
      sourceUrl: url,
      sourceType: "podcast",
      supportLevel: "full",
      title,
      author,
      language: "en",
      segments: [],
      requiresFallback: true,
      notice: "No transcript tag found in this RSS feed. Paste a transcript or upload a .vtt / .srt file.",
    };
  } catch {
    return {
      id,
      sourceUrl: url,
      sourceType: "podcast",
      supportLevel: "full",
      title: "Podcast Feed",
      language: "en",
      segments: [],
      requiresFallback: true,
      notice:
        "Could not parse this podcast RSS feed. Make sure it is a direct public RSS XML link, or paste the transcript text.",
    };
  }
}
