export type SourceType =
  | "youtube"
  | "podcast"
  | "webpage"
  | "vimeo"
  | "instagram"
  | "manual";

export type SupportLevel = "full" | "partial" | "fallback";

export interface TranscriptSegment {
  id: string;
  start: number; // seconds
  end: number;   // seconds
  text: string;
  speaker?: string;
}

export interface TranscriptDocument {
  id: string;
  sourceUrl?: string;
  sourceType: SourceType;
  supportLevel: SupportLevel;
  title: string;
  author?: string;
  language: string;
  durationSeconds?: number;
  segments: TranscriptSegment[];
  notice?: string;
  requiresFallback?: boolean;
}
