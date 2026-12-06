import { parseSubtitlesOrText } from "./subtitleParser";
import { TranscriptDocument } from "./types";

function stripHtmlTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<button[\s\S]*?<\/button>/gi, " ")
    .replace(/<aside[\s\S]*?<\/aside>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<\/(p|h1|h2|h3|h4|li|blockquote|div)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

/**
 * Extracts clean readable article text from a publicly accessible webpage.
 * Respects HTTP 401/403 (paywalls/login gates) without bypassing.
 */
export async function extractWebpageTranscript(url: string): Promise<TranscriptDocument> {
  const id = `tr_web_${Date.now()}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "VerbaBot/1.0 (+https://verba.app; public-content-reader)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (res.status === 401 || res.status === 403) {
      return {
        id,
        sourceUrl: url,
        sourceType: "webpage",
        supportLevel: "full",
        title: "Restricted Webpage",
        language: "en",
        segments: [],
        requiresFallback: true,
        notice:
          "This page requires a login or subscription (HTTP " +
          res.status +
          "). Verba does not bypass paywalls. You can copy and paste the text you have access to.",
      };
    }

    if (!res.ok) {
      return {
        id,
        sourceUrl: url,
        sourceType: "webpage",
        supportLevel: "full",
        title: "Could not load webpage",
        language: "en",
        segments: [],
        requiresFallback: true,
        notice: `The server returned HTTP ${res.status}. Please check the link or paste the text directly.`,
      };
    }

    const html = await res.text();
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const authorMatch = html.match(/<meta[^>]+name=["']author["'][^>]+content=["']([^"']+)["']/i);
    const articleMatch =
      html.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
      html.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
      html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

    const rawBody = articleMatch ? articleMatch[1] : html;
    const cleaned = stripHtmlTags(rawBody);
    const lines = cleaned
      .split("\n")
      .map((l) =>
        l
          .replace(/^list of \d+ items\s*/i, "")
          .replace(/^list \d+ of \d+\s*/i, "")
          .trim()
      )
      .filter(
        (l) =>
          l.length > 35 &&
          !/^(share|facebook|whatsapp|twitter|copylink|toggle play|related|recommended)/i.test(l)
      );

    const segments = parseSubtitlesOrText(lines.slice(0, 120).join("\n"));

    return {
      id,
      sourceUrl: url,
      sourceType: "webpage",
      supportLevel: "full",
      title: titleMatch ? stripHtmlTags(titleMatch[1]) : new URL(url).hostname,
      author: authorMatch ? authorMatch[1] : undefined,
      language: "en",
      durationSeconds: segments[segments.length - 1]?.end,
      segments,
    };
  } catch {
    return {
      id,
      sourceUrl: url,
      sourceType: "webpage",
      supportLevel: "full",
      title: "Webpage unavailable",
      language: "en",
      segments: [],
      requiresFallback: true,
      notice:
        "Could not reach this webpage from the server. Check the URL or paste the article text directly.",
    };
  }
}
