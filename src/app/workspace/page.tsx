"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  FileUp,
  KeyRound,
  Languages,
  Lightbulb,
  Link2,
  ListChecks,
  Moon,
  Play,
  Search,
  Sun,
  Upload,
} from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { detectSourceFromUrl } from "@/lib/extractors/detector";
import { TranscriptDocument } from "@/lib/extractors/types";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { SUPPORTED_LANGUAGES } from "@/lib/translation/languages";
import {
  ByokProvider,
  TranslationProviderId,
  TranslationResponse,
  TranslationTone,
} from "@/lib/translation/types";

const DEMO_DOC: TranscriptDocument = {
  id: "demo-idioms",
  sourceType: "manual",
  supportLevel: "full",
  title: "Why Meaning Matters More Than Literal Words",
  author: "Verba Demo",
  language: "en-GB",
  durationSeconds: 42,
  segments: [
    {
      id: "d-1",
      start: 0,
      end: 12,
      text: "Good morning. When a speaker uses an everyday idiom, word-for-word translation often fails completely.",
    },
    {
      id: "d-2",
      start: 12,
      end: 26,
      text: "For example, if someone says he kicked the bucket, they do not mean anyone struck a literal bucket.",
    },
    {
      id: "d-3",
      start: 26,
      end: 42,
      text: "Building a clean reading experience is a piece of cake once you hit the nail on the head with real context.",
    },
  ],
};

interface SummaryData {
  takeaways: string[];
  keywords: string[];
  chapters: Array<{ start: number; title: string }>;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function NeoMemphisWorkspace() {
  const searchParams = useSearchParams();
  const initialUrl = searchParams.get("url") || "";
  const { theme, toggleTheme } = useTheme();

  const [urlInput, setUrlInput] = useState(initialUrl);
  const [doc, setDoc] = useState<TranscriptDocument>(DEMO_DOC);
  const [loadingExtract, setLoadingExtract] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPaste, setShowPaste] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [translationEnabled, setTranslationEnabled] = useState(false);
  const [targetLang, setTargetLang] = useState("hi");
  const [tone, setTone] = useState<TranslationTone>("neutral");
  const [provider, setProvider] = useState<TranslationProviderId>("auto");
  const [translation, setTranslation] = useState<TranslationResponse | null>(null);
  const [loadingTrans, setLoadingTrans] = useState(false);
  const [transError, setTransError] = useState<string | null>(null);

  const [showByok, setShowByok] = useState(false);
  const [byokProvider, setByokProvider] = useState<ByokProvider>("groq");
  const [byokKey, setByokKey] = useState("");

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem("verba_byok_key") || "";
    const savedProv = (localStorage.getItem("verba_byok_provider") as ByokProvider) || "groq";
    setByokKey(savedKey);
    setByokProvider(savedProv);
  }, []);

  const detected = urlInput.trim().length > 4 ? detectSourceFromUrl(urlInput) : null;

  const extractUrl = async (url: string) => {
    setLoadingExtract(true);
    setError(null);
    setSummary(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not process this URL.");
        return;
      }
      setDoc(data as TranscriptDocument);
    } catch {
      setError("Network error while extracting transcript.");
    } finally {
      setLoadingExtract(false);
    }
  };

  const extractText = async (rawText: string, title?: string) => {
    setLoadingExtract(true);
    setError(null);
    setSummary(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText, title }),
      });
      const data = await res.json();
      if (res.ok) setDoc(data as TranscriptDocument);
    } finally {
      setLoadingExtract(false);
    }
  };

  useEffect(() => {
    if (initialUrl) extractUrl(initialUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  useEffect(() => {
    if (!translationEnabled || doc.segments.length === 0) {
      if (!translationEnabled) setTranslation(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadingTrans(true);
      setTransError(null);
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            segments: doc.segments,
            sourceLang: doc.language || "en-GB",
            targetLang,
            tone,
            provider,
            byok: byokKey.trim()
              ? { provider: byokProvider, apiKey: byokKey.trim() }
              : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok && !cancelled) {
          setTransError(data.error || "Translation failed.");
          return;
        }
        if (res.ok && !cancelled) {
          setTranslation(data as TranslationResponse);
        }
      } finally {
        if (!cancelled) setLoadingTrans(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [translationEnabled, doc, targetLang, tone, provider, byokKey, byokProvider]);

  const filteredSegments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return doc.segments;
    return doc.segments.filter((s) => s.text.toLowerCase().includes(q));
  }, [doc.segments, searchQuery]);

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const downloadFile = (ext: "txt" | "md") => {
    const content =
      ext === "md"
        ? `# ${doc.title}\n\n${doc.segments
            .map((s) => `- **${formatTime(s.start)}** — ${s.text}`)
            .join("\n")}`
        : doc.segments.map((s) => `[${formatTime(s.start)}] ${s.text}`).join("\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "transcript"}.${ext}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const runSummary = async () => {
    setLoadingSummary(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: doc.title, segments: doc.segments }),
      });
      if (res.ok) setSummary((await res.json()) as SummaryData);
    } finally {
      setLoadingSummary(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Neo Memphis Top Nav Bar */}
      <header className="nav sticky top-0 z-40 px-4 sm:px-6">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 py-2">
          <div className="flex items-center gap-3">
            <Link href="/" className="btn btn-outline btn-sm !px-2.5" aria-label="Back to home">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-2">
              <BrandMark className="h-8 w-8" />
              <span
                className="text-lg font-bold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Verba Workspace
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".vtt,.srt,.txt,.md"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                extractText(await file.text(), file.name.replace(/\.(vtt|srt|txt|md)$/i, ""));
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn btn-outline btn-sm"
            >
              <FileUp className="h-4 w-4" />
              <span>Upload .vtt/.srt</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPaste((v) => !v)}
              className="btn btn-outline btn-sm"
            >
              <Upload className="h-4 w-4" />
              <span>Paste</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSummary(null);
                setDoc({ ...DEMO_DOC, id: `demo-${Date.now()}` });
              }}
              className="btn btn-secondary btn-sm"
            >
              <Play className="h-4 w-4" />
              <span>Demo</span>
            </button>
            <button
              type="button"
              onClick={() => setTranslationEnabled((v) => !v)}
              className={`btn btn-sm ${translationEnabled ? "btn-primary" : "btn-outline"}`}
            >
              <Languages className="h-4 w-4" />
              <span>{translationEnabled ? "Translate: On" : "Translate: Off"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowByok((v) => !v)}
              className={`btn btn-sm ${byokKey.trim() ? "btn-secondary" : "btn-outline"}`}
            >
              <KeyRound className="h-4 w-4" />
              <span>{byokKey.trim() ? "Key Active" : "Free Key"}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="btn btn-outline btn-sm !px-2.5"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
        {showByok && (
          <div className="card !p-4 sm:!p-5" style={{ background: "var(--muted)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="badge badge-solid" data-tone="accent">
                Optional · Bring Your Own Free Key
              </span>
              <span className="text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>
                Saved only in your browser&apos;s localStorage. Bypasses hourly limits.
              </span>
            </div>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <select
                aria-label="BYOK Provider"
                value={byokProvider}
                onChange={(e) => {
                  const v = e.target.value as ByokProvider;
                  setByokProvider(v);
                  localStorage.setItem("verba_byok_provider", v);
                }}
                className="input sm:w-48"
              >
                <option value="groq">Groq (Free Tier)</option>
                <option value="gemini">Google Gemini (Free)</option>
                <option value="openrouter">OpenRouter (Free Models)</option>
                <option value="openai">OpenAI</option>
                <option value="together">Together AI</option>
                <option value="mistral">Mistral AI</option>
                <option value="deepl">DeepL (Free / Pro)</option>
              </select>
              <input
                type="password"
                value={byokKey}
                onChange={(e) => {
                  setByokKey(e.target.value);
                  localStorage.setItem("verba_byok_key", e.target.value);
                }}
                placeholder="Paste your free Groq or Gemini API key..."
                className="input flex-1"
              />
              {byokKey && (
                <button
                  type="button"
                  onClick={() => {
                    setByokKey("");
                    localStorage.removeItem("verba_byok_key");
                  }}
                  className="btn btn-outline"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}
        {/* URL Command Card */}
        <div className="card !p-4 sm:!p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (urlInput.trim()) extractUrl(urlInput.trim());
            }}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Link2
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: "var(--muted-foreground)" }}
              />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste YouTube, Podcast RSS, Vimeo, or public article URL..."
                className="input !pl-11"
              />
            </div>
            <button type="submit" disabled={loadingExtract} className="btn btn-primary shrink-0">
              {loadingExtract ? "Extracting..." : "Get Transcript"}
            </button>
          </form>

          {detected && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="badge badge-solid" data-tone="accent">
                {detected.label}
              </span>
              <span style={{ color: "var(--muted-foreground)" }}>{detected.summaryNote}</span>
            </div>
          )}

          {showPaste && (
            <div className="mt-4 space-y-3 border-t-2 pt-4" style={{ borderColor: "var(--border)" }}>
              <textarea
                rows={4}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste any transcript, Instagram Reel caption, or .vtt/.srt text..."
                className="input !h-auto py-3"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!pastedText.trim()}
                  onClick={() => {
                    extractText(pastedText, "Pasted Transcript");
                    setShowPaste(false);
                  }}
                  className="btn btn-primary btn-sm"
                >
                  Load into Workspace
                </button>
              </div>
            </div>
          )}
        </div>

        {(error || doc.notice) && (
          <div
            className="card !p-4 text-sm font-semibold"
            style={{
              background: error ? "var(--warning)" : "var(--muted)",
              color: error ? "var(--warning-foreground)" : "var(--foreground)",
            }}
          >
            {error ? (
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                {error}
              </span>
            ) : (
              <span>{doc.notice}</span>
            )}
          </div>
        )}

        {/* 3-Column Neo Memphis Workspace */}
        {doc.segments.length > 0 && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left: Source & Study Notes */}
            <aside className="card space-y-5 lg:col-span-3">
              <div className="flex items-center justify-between">
                <span className="badge badge-soft" data-tone="accent">
                  {doc.sourceType}
                </span>
              </div>

              <div>
                <h1 className="type-h3">{doc.title}</h1>
                {doc.author && (
                  <p className="mt-1 text-sm" style={{ color: "var(--muted-foreground)" }}>
                    By {doc.author}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      "all-orig",
                      doc.segments.map((s) => `[${formatTime(s.start)}] ${s.text}`).join("\n\n")
                    )
                  }
                  className="btn btn-outline btn-sm"
                >
                  {copiedKey === "all-orig" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === "all-orig" ? "Copied" : "Copy"}</span>
                </button>
                <button type="button" onClick={() => downloadFile("txt")} className="btn btn-outline btn-sm">
                  <Download className="h-3.5 w-3.5" />
                  <span>.txt</span>
                </button>
                <button type="button" onClick={() => downloadFile("md")} className="btn btn-outline btn-sm">
                  <FileText className="h-3.5 w-3.5" />
                  <span>.md</span>
                </button>
              </div>

              <div className="border-t-2 pt-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold">
                    <BookOpen className="h-4 w-4" />
                    Study Notes
                  </span>
                  <button
                    type="button"
                    onClick={runSummary}
                    disabled={loadingSummary}
                    className="btn btn-secondary btn-sm !h-8 !px-3"
                  >
                    <ListChecks className="h-3.5 w-3.5" />
                    <span>{loadingSummary ? "..." : summary ? "Refresh" : "Summarise"}</span>
                  </button>
                </div>

                {!summary ? (
                  <p className="mt-2.5 text-sm" style={{ color: "var(--muted-foreground)" }}>
                    Extract keywords, chapters, and key takeaways in one click.
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {summary.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="type-mono rounded-lg px-2 py-0.5 text-xs font-bold"
                          style={{ background: "var(--muted)", border: "2px solid var(--border)" }}
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                    <div className="space-y-1.5">
                      <p className="type-label">Chapters</p>
                      {summary.chapters.map((ch, i) => (
                        <div key={i} className="text-xs">
                          <span className="type-mono mr-1.5 font-bold" style={{ color: "var(--primary)" }}>
                            {formatTime(ch.start)}
                          </span>
                          {ch.title}
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1.5">
                      <p className="type-label">Takeaways</p>
                      {summary.takeaways.map((t, i) => (
                        <p key={i} className="text-xs leading-relaxed">
                          • {t}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* Center: Original Transcript */}
            <section
              className={`card space-y-4 ${
                translationEnabled ? "lg:col-span-4" : "lg:col-span-9"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="type-h3">Transcript</span>
                <span className="badge badge-soft">{filteredSegments.length} lines</span>
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--muted-foreground)" }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search transcript..."
                  className="input !h-10 !pl-10 text-sm"
                />
              </div>

              <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                {filteredSegments.map((seg) => (
                  <div
                    key={seg.id}
                    onMouseEnter={() => setHoveredId(seg.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="group flex items-start gap-3 rounded-xl p-3 transition-colors"
                    style={{
                      background: hoveredId === seg.id ? "var(--accent)" : "var(--muted)",
                      color: hoveredId === seg.id ? "var(--accent-foreground)" : "var(--foreground)",
                      border: "2px solid var(--border)",
                    }}
                  >
                    <span className="type-mono mt-0.5 shrink-0 text-xs font-bold">
                      {formatTime(seg.start)}
                    </span>
                    <p className="flex-1 text-sm font-semibold leading-relaxed">{seg.text}</p>
                    <button
                      type="button"
                      onClick={() => copyText(seg.id, seg.text)}
                      aria-label="Copy line"
                      className="mt-0.5 shrink-0"
                    >
                      {copiedKey === seg.id ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4 opacity-60 group-hover:opacity-100" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Right: Meaning-First Translation (Opt-in) */}
            {translationEnabled && (
              <section className="flex flex-col card space-y-4 lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 type-h3">
                  <Languages className="h-5 w-5" />
                  Translation
                </span>
                {translation && (
                  <div className="flex items-center gap-1.5">
                    {translation.cached && (
                      <span className="badge badge-soft" data-tone="accent">
                        Cached
                      </span>
                    )}
                    <span className="badge badge-soft" data-tone="success">
                      {translation.providerUsed}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select
                  aria-label="Target language"
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="input !h-10 !px-3 text-xs font-bold"
                >
                  {SUPPORTED_LANGUAGES.filter((l) => l.code !== "en-GB").map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.name})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as TranslationTone)}
                  className="input !h-10 !px-3 text-xs font-bold"
                >
                  <option value="neutral">Tone: Natural</option>
                  <option value="conversational">Tone: Casual</option>
                  <option value="formal">Tone: Formal</option>
                </select>

                <select
                  aria-label="Provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as TranslationProviderId)}
                  className="input !h-10 !px-3 text-xs font-bold"
                >
                  <option value="auto">Auto (OSS)</option>
                  <option value="libretranslate">LibreTranslate</option>
                  <option value="nllb">Meta NLLB-200</option>
                  <option value="argos">Argos</option>
                  <option value="marian">MarianMT</option>
                </select>
              </div>

              {translation && translation.culturalNotes.length > 0 && (
                <div
                  className="rounded-xl p-3.5"
                  style={{
                    background: "var(--accent)",
                    color: "var(--accent-foreground)",
                    border: "2.5px solid var(--border)",
                  }}
                >
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                    <Lightbulb className="h-4 w-4" />
                    Idiom Meaning Preserved
                  </p>
                  <div className="mt-2 space-y-1">
                    {translation.culturalNotes.map((n) => (
                      <p key={n.phrase} className="text-xs font-bold">
                        &ldquo;{n.phrase}&rdquo; → {n.preservedTranslation}{" "}
                        <span className="font-normal line-through opacity-75">
                          {n.literalWarning}
                        </span>
                      </p>
                    ))}
                  </div>
                </div>
              )}

              <div
                dir={translation?.isRtl ? "rtl" : "ltr"}
                className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1"
              >
                {transError ? (
                  <div
                    className="rounded-xl p-4 text-sm font-bold"
                    style={{
                      background: "var(--warning)",
                      color: "var(--warning-foreground)",
                      border: "2px solid var(--border)",
                    }}
                  >
                    {transError}
                  </div>
                ) : loadingTrans ? (
                  <p className="py-12 text-center text-sm font-bold">
                    Translating meaning and tone...
                  </p>
                ) : (
                  translation?.segments.map((seg) => (
                    <div
                      key={seg.id}
                      onMouseEnter={() => setHoveredId(seg.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className="group flex items-start justify-between gap-3 rounded-xl p-3 transition-colors"
                      style={{
                        background: hoveredId === seg.id ? "var(--accent)" : "var(--secondary)",
                        color:
                          hoveredId === seg.id
                            ? "var(--accent-foreground)"
                            : "var(--secondary-foreground)",
                        border: "2px solid var(--border)",
                      }}
                    >
                      <p className="flex-1 text-sm font-bold leading-relaxed">
                        {seg.translatedText}
                      </p>
                      <button
                        type="button"
                        onClick={() => copyText(`tr-${seg.id}`, seg.translatedText)}
                        aria-label="Copy translation"
                        className="mt-0.5 shrink-0"
                      >
                        {copiedKey === `tr-${seg.id}` ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4 opacity-60 group-hover:opacity-100" />
                        )}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-bold">Loading Workspace...</div>}>
      <NeoMemphisWorkspace />
    </Suspense>
  );
}
