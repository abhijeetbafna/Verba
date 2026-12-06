import { TranscriptSegment } from "./types";

function parseTimestampToSeconds(ts: string): number {
  const clean = ts.trim().replace(",", ".");
  const parts = clean.split(":").map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

/**
 * Parses .srt, .vtt, or plain text into clean timestamped TranscriptSegments.
 */
export function parseSubtitlesOrText(raw: string): TranscriptSegment[] {
  const normalized = raw.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  // Check if content looks like SRT or WebVTT
  const hasTimestamps = /\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3}\s*-->\s*\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3}/.test(
    normalized
  );

  if (hasTimestamps) {
    const blocks = normalized
      .replace(/^WEBVTT[^\n]*\n+/i, "")
      .split(/\n\s*\n/);
    const segments: TranscriptSegment[] = [];

    for (const block of blocks) {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length === 0) continue;

      const timeLineIdx = lines.findIndex((l) => l.includes("-->"));
      if (timeLineIdx === -1) continue;

      const [startStr, endStr] = lines[timeLineIdx].split("-->").map((s) => s.trim().split(" ")[0]);
      const text = lines
        .slice(timeLineIdx + 1)
        .join(" ")
        .replace(/<[^>]+>/g, "")
        .trim();

      if (!text) continue;

      segments.push({
        id: `seg-${segments.length + 1}`,
        start: Math.floor(parseTimestampToSeconds(startStr)),
        end: Math.ceil(parseTimestampToSeconds(endStr)),
        text,
      });
    }

    if (segments.length > 0) return segments;
  }

  // Plain text fallback: split into readable paragraph/sentence segments
  const paragraphs = normalized
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let cursor = 0;
  return paragraphs.map((p, idx) => {
    const wordCount = p.split(/\s+/).length;
    const duration = Math.max(4, Math.round(wordCount / 2.5));
    const seg: TranscriptSegment = {
      id: `seg-${idx + 1}`,
      start: cursor,
      end: cursor + duration,
      text: p,
    };
    cursor += duration;
    return seg;
  });
}
