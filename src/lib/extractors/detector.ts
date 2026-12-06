import { SourceType, SupportLevel } from "./types";

export interface DetectedSource {
  sourceType: SourceType;
  supportLevel: SupportLevel;
  label: string;
  summaryNote: string;
  videoId?: string;
}

export function extractYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      return u.pathname.replace(/^\//, "").split("/")[0] || null;
    }
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/shorts/")) {
        return u.pathname.split("/")[2] || null;
      }
      return u.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

export function detectSourceFromUrl(rawUrl: string): DetectedSource {
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      sourceType: "manual",
      supportLevel: "full",
      label: "Manual Text",
      summaryNote: "Direct text or subtitle input.",
    };
  }

  const host = parsed.hostname.toLowerCase();

  if (host.includes("youtube.com") || host.includes("youtu.be")) {
    return {
      sourceType: "youtube",
      supportLevel: "partial",
      label: "YouTube",
      summaryNote:
        "Extracts public creator captions when available. If captions are disabled, you can paste or upload a .vtt/.srt file.",
      videoId: extractYouTubeId(trimmed) ?? undefined,
    };
  }

  if (host.includes("instagram.com")) {
    return {
      sourceType: "instagram",
      supportLevel: "fallback",
      label: "Instagram Reel",
      summaryNote:
        "Instagram does not offer a public transcript API for other creators' Reels. Use our compliant paste or file-upload fallback below.",
    };
  }

  if (host.includes("vimeo.com")) {
    return {
      sourceType: "vimeo",
      supportLevel: "partial",
      label: "Vimeo",
      summaryNote:
        "Supports Vimeo videos with public text tracks or an authorised Vimeo API token; otherwise use the .vtt/.srt upload fallback.",
    };
  }

  if (
    trimmed.endsWith(".rss") ||
    trimmed.endsWith(".xml") ||
    host.includes("feeds.") ||
    host.includes("anchor.fm") ||
    host.includes("megaphone.fm") ||
    parsed.pathname.includes("feed") ||
    parsed.pathname.includes("podcast")
  ) {
    return {
      sourceType: "podcast",
      supportLevel: "full",
      label: "Podcast RSS / Feed",
      summaryNote:
        "Reads Podcasting 2.0 <podcast:transcript> tags and episode show notes directly from public RSS feeds.",
    };
  }

  return {
    sourceType: "webpage",
    supportLevel: "full",
    label: "Public Webpage",
    summaryNote: "Extracts clean article text from publicly accessible webpages.",
  };
}
