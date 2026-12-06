"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, X } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

const COMPETITORS = [
  {
    tool: "YouTube Built-in",
    sources: "YouTube only",
    translation: "Auto-translate captions (literal)",
    cost: "Free",
    exportNotes: "No clean export",
  },
  {
    tool: "Paid AI Wrappers",
    sources: "Mostly video/audio",
    translation: "Good, but behind paywalls",
    cost: "$15–$30 / mo",
    exportNotes: "Limited on free tier",
  },
  {
    tool: "Standard Translators",
    sources: "Manual copy-paste only",
    translation: "Word-for-word (breaks idioms)",
    cost: "Free / API fees",
    exportNotes: "None",
  },
  {
    tool: "Verba (Ours)",
    sources: "Webpages, RSS, YT, .vtt/.srt",
    translation: "Opt-in, meaning-first + $0 failover",
    cost: "Free & Open-Source",
    exportNotes: "Copy, .txt, .md + Summary",
  },
];

const RICE_ITEMS = [
  {
    feature: "Webpage & Podcast RSS Extraction",
    phase: "MVP",
    tone: "success" as const,
    reach: "High",
    impact: "3x",
    effort: "Low",
    rationale: "Open standards (HTML, RSS) work reliably without ToS risk.",
  },
  {
    feature: "Opt-in Semantic Translation + $0 Failover",
    phase: "MVP",
    tone: "success" as const,
    reach: "High",
    impact: "3x",
    effort: "Medium",
    rationale: "Off by default saves 80% quota; multi-provider chain prevents downtime.",
  },
  {
    feature: "Guided .vtt / .srt / Paste Fallback",
    phase: "MVP",
    tone: "success" as const,
    reach: "Medium",
    impact: "2x",
    effort: "Low",
    rationale: "Keeps Instagram & captionless videos usable without brittle scraping.",
  },
  {
    feature: "Extractive Summary & Chapters",
    phase: "V2",
    tone: "warning" as const,
    reach: "High",
    impact: "2x",
    effort: "Low",
    rationale: "Zero-cost keyword & chapter extraction before adding heavy LLMs.",
  },
  {
    feature: "Self-Hosted Whisper Audio Worker",
    phase: "V2",
    tone: "warning" as const,
    reach: "Medium",
    impact: "3x",
    effort: "High",
    rationale: "Unlocks podcasts without <podcast:transcript> tags.",
  },
  {
    feature: "Personal Library & Flashcards",
    phase: "V3",
    tone: "accent" as const,
    reach: "Medium",
    impact: "2x",
    effort: "High",
    rationale: "Turns one-off reading into long-term learning retention.",
  },
];

const JOURNEY_STEPS = [
  {
    step: "01 · Paste & Detect",
    action: "User pastes any URL or drops a .vtt/.srt file.",
    design: "Instant source badge tells the user what is supported before they click.",
    frictionRemoved: "No sign-up wall, no silent failures.",
  },
  {
    step: "02 · Clean Reading",
    action: "Strips ads, navbars, and social-share clutter into timestamped cards.",
    design: "Left study rail + searchable transcript in warm cream or night indigo.",
    frictionRemoved: "Eliminates 20-minute video scrubbing.",
  },
  {
    step: "03 · Opt-in Meaning",
    action: "User toggles Translate: On only when they need another language.",
    design: "Idiom notes explain why literal translation was avoided + RTL auto-mirror.",
    frictionRemoved: "Zero wasted quota; preserves tone and idioms.",
  },
  {
    step: "04 · Export & Retain",
    action: "One-click copy per line, full .txt, or Markdown study notes.",
    design: "Extractive keywords and chapters ready for Notion or Obsidian.",
    frictionRemoved: "No paywall on exports.",
  },
];

export default function ProductThinkingPage() {
  const [activeSection, setActiveSection] = useState<
    "teardown" | "strategy" | "architecture" | "metrics"
  >("teardown");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-14 sm:py-20">
        <div className="nm-container space-y-16">
          {/* 1. Executive Framing */}
          <section className="max-w-4xl">
            <span className="badge badge-solid" data-tone="accent">
              Product Management Case Study &amp; Teardown
            </span>
            <h1 className="type-display mt-5">
              How Verba was{" "}
              <span
                className="inline-block rounded-2xl px-3 py-1"
                style={{
                  background: "var(--secondary)",
                  color: "var(--secondary-foreground)",
                  border: "2.5px solid var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                thought through.
              </span>
            </h1>
            <p className="mt-5 text-lg" style={{ color: "var(--muted-foreground)" }}>
              A complete product breakdown: user discovery, competitive teardown, RICE
              prioritisation, legal &amp; technical trade-offs, system architecture, and success
              metrics.
            </p>

            {/* Quick PM Metadata */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { k: "Product", v: "Verba Studio" },
                { k: "Target Users", v: "Learners & Researchers" },
                { k: "Operating Cost", v: "$0 / month (OSS)" },
                { k: "North Star", v: "Completed Exports" },
              ].map((m) => (
                <div key={m.k} className="card !p-4">
                  <p className="type-label" style={{ color: "var(--muted-foreground)" }}>
                    {m.k}
                  </p>
                  <p className="mt-1 font-bold">{m.v}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Problem Discovery & Personas */}
          <section>
            <span className="badge badge-soft" data-tone="warning">
              01 · Discovery &amp; User Pain Points
            </span>
            <h2 className="type-h1 mt-3">Who we built this for &amp; what we found</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  persona: "University Learner",
                  pain: "Watches 45-minute English lectures at 1.5x speed just to find 3 key ideas.",
                  need: "Fast text skimming + accurate native-language translation (Hindi, Tamil, Arabic).",
                  tilt: "-0.8deg",
                },
                {
                  persona: "Async Researcher",
                  pain: "Reads articles, podcasts, and videos across platforms with no unified way to save quotes.",
                  need: "One clean reading view with instant Markdown (.md) notes export.",
                  tilt: "0.7deg",
                },
                {
                  persona: "Budget-Conscious User",
                  pain: "Every AI transcript tool asks for $20/month before letting them export a file.",
                  need: "Zero paywalls, zero mandatory sign-up, and transparent limits.",
                  tilt: "-0.6deg",
                },
              ].map((p) => (
                <article
                  key={p.persona}
                  className="card card-interactive"
                  style={{ transform: `rotate(${p.tilt})` }}
                >
                  <span className="badge badge-solid" data-tone="accent">
                    {p.persona}
                  </span>
                  <p className="mt-4 text-sm font-bold">Pain Point</p>
                  <p className="mt-1 text-sm" style={{ color: "var(--muted-foreground)" }}>
                    {p.pain}
                  </p>
                  <p className="mt-4 text-sm font-bold" style={{ color: "var(--success)" }}>
                    Core Need
                  </p>
                  <p className="mt-1 text-sm">{p.need}</p>
                </article>
              ))}
            </div>
          </section>

          {/* 3. Interactive Deep-Dive Tabs: Teardown | Strategy & RICE | Architecture | Metrics */}
          <section>
            <div className="tabs" role="tablist">
              {(
                [
                  { id: "teardown", label: "Product Teardown" },
                  { id: "strategy", label: "Prioritisation (RICE)" },
                  { id: "architecture", label: "Trade-offs & Flow" },
                  { id: "metrics", label: "Metrics & UX Journey" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSection === t.id}
                  onClick={() => setActiveSection(t.id)}
                  className="tab"
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB 1: PRODUCT TEARDOWN */}
            {activeSection === "teardown" && (
              <div className="mt-8 space-y-8">
                <div className="card overflow-x-auto !p-0">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Sources</th>
                        <th>Translation</th>
                        <th>Pricing</th>
                        <th>Notes &amp; Export</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPETITORS.map((c) => (
                        <tr key={c.tool}>
                          <td className="font-bold">{c.tool}</td>
                          <td>{c.sources}</td>
                          <td>{c.translation}</td>
                          <td>{c.cost}</td>
                          <td>{c.exportNotes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <article className="card">
                    <span className="badge badge-soft" data-tone="warning">
                      Teardown #1 · Translation
                    </span>
                    <h3 className="type-h3 mt-3">Why literal tools fail</h3>
                    <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
                      Standard phrase translators convert &ldquo;kicked the bucket&rdquo; into a
                      literal bucket. Verba detects idioms first, rewrites to semantic meaning, and
                      surfaces cultural context notes.
                    </p>
                    <div
                      className="mt-4 space-y-1.5 rounded-xl p-3 text-xs font-bold"
                      style={{ background: "var(--muted)", border: "2px solid var(--border)" }}
                    >
                      <p className="flex items-center gap-1.5 line-through">
                        <X className="h-3.5 w-3.5" /> उसने बाल्टी को लात मारी
                      </p>
                      <p className="flex items-center gap-1.5" style={{ color: "var(--success)" }}>
                        <Check className="h-3.5 w-3.5" /> उनका निधन हो गया
                      </p>
                    </div>
                  </article>

                  <article className="card">
                    <span className="badge badge-soft" data-tone="warning">
                      Teardown #2 · Scraping
                    </span>
                    <h3 className="type-h3 mt-3">Why scrapers break in prod</h3>
                    <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
                      Many indie tools promise &ldquo;paste any Reel or YouTube link&rdquo; using
                      fragile scrapers. Within weeks, IP bans and DOM changes break them silently.
                      Verba uses official feeds + honest 1-click fallbacks.
                    </p>
                  </article>

                  <article className="card">
                    <span className="badge badge-soft" data-tone="warning">
                      Teardown #3 · Quota &amp; UX
                    </span>
                    <h3 className="type-h3 mt-3">Why translation is opt-in</h3>
                    <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
                      Most users first want to read or search the transcript in its original
                      language. Making translation opt-in (Off by default) cuts server load by ~80%
                      and keeps the reading view fast.
                    </p>
                  </article>
                </div>
              </div>
            )}

            {/* TAB 2: RICE PRIORITISATION */}
            {activeSection === "strategy" && (
              <div className="card mt-8 overflow-x-auto !p-0">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Feature</th>
                      <th>Phase</th>
                      <th>Reach</th>
                      <th>Impact</th>
                      <th>Effort</th>
                      <th>PM Rationale</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RICE_ITEMS.map((item) => (
                      <tr key={item.feature}>
                        <td className="font-bold">{item.feature}</td>
                        <td>
                          <span className="badge badge-soft" data-tone={item.tone}>
                            {item.phase}
                          </span>
                        </td>
                        <td>{item.reach}</td>
                        <td className="type-mono font-bold">{item.impact}</td>
                        <td>{item.effort}</td>
                        <td className="text-sm">{item.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: ARCHITECTURE & TRADE-OFFS */}
            {activeSection === "architecture" && (
              <div className="mt-8 space-y-6">
                {/* Visual System Flow */}
                <div className="card" style={{ background: "var(--muted)" }}>
                  <p className="type-label">End-to-End System Flow</p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {[
                      "1. URL / File Input",
                      "2. Source Classifier",
                      "3. Compliant Extractor",
                      "4. Clean Reader + Search",
                      "5. Opt-in $0 Failover Chain",
                      "6. Cache + Export (.md/.txt)",
                    ].map((node, i, arr) => (
                      <div key={node} className="flex items-center gap-2">
                        <span
                          className="rounded-xl px-3 py-2 text-xs font-bold"
                          style={{
                            background: "var(--card)",
                            border: "2px solid var(--border)",
                            boxShadow: "var(--shadow-sm)",
                          }}
                        >
                          {node}
                        </span>
                        {i < arr.length - 1 && <ArrowRight className="h-4 w-4 shrink-0" />}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <article className="card">
                    <span className="badge badge-solid" data-tone="accent">
                      Trade-off 01
                    </span>
                    <h3 className="type-h3 mt-3">$0 Failover vs Single Paid API</h3>
                    <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
                      Instead of paying per token, Verba chains BYOK → Groq → Gemini → OpenRouter →
                      Cloudflare → Ollama → NLLB → batched zero-key fallback, backed by a 24-hour
                      shared cache.
                    </p>
                  </article>
                  <article className="card">
                    <span className="badge badge-solid" data-tone="accent">
                      Trade-off 02
                    </span>
                    <h3 className="type-h3 mt-3">Stateless MVP vs Forced Auth</h3>
                    <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
                      Adding login in MVP kills conversion. Verba runs statelessly (storing BYOK
                      keys only in browser localStorage) while keeping the Prisma PostgreSQL schema
                      ready for V3 libraries.
                    </p>
                  </article>
                  <article className="card">
                    <span className="badge badge-solid" data-tone="accent">
                      Trade-off 03
                    </span>
                    <h3 className="type-h3 mt-3">No Caching Partial Failures</h3>
                    <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
                      If a rate limit causes half an article to remain in English, caching it
                      poisons future users. Verba only caches when &ge; 85% of segments actually
                      translate.
                    </p>
                  </article>
                </div>
              </div>
            )}

            {/* TAB 4: METRICS & UX JOURNEY */}
            {activeSection === "metrics" && (
              <div className="mt-8 space-y-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      metric: "North Star · Exports",
                      target: "Weekly Exports",
                      note: "Tracks users who extracted, read/translated, and actually took notes away.",
                    },
                    {
                      metric: "Extraction Success",
                      target: "> 95%",
                      note: "On supported webpages, RSS feeds, and subtitle files.",
                    },
                    {
                      metric: "Cache Hit Ratio",
                      target: "> 65%",
                      note: "Shared cache serves popular links in < 20ms at zero API cost.",
                    },
                    {
                      metric: "Time Saved",
                      target: "~70%",
                      note: "Faster than watching a 20-minute video to capture key points.",
                    },
                  ].map((m) => (
                    <div key={m.metric} className="card">
                      <p className="type-label" style={{ color: "var(--muted-foreground)" }}>
                        {m.metric}
                      </p>
                      <p className="type-h2 mt-2">{m.target}</p>
                      <p className="mt-2 text-xs" style={{ color: "var(--muted-foreground)" }}>
                        {m.note}
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="type-h3 mb-4">4-Stage User Journey Map</h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    {JOURNEY_STEPS.map((j) => (
                      <div key={j.step} className="card !p-5">
                        <span className="badge badge-soft" data-tone="accent">
                          {j.step}
                        </span>
                        <p className="mt-3 text-sm font-bold">{j.action}</p>
                        <p className="mt-2 text-xs" style={{ color: "var(--muted-foreground)" }}>
                          {j.design}
                        </p>
                        <p className="mt-3 text-xs font-bold" style={{ color: "var(--success)" }}>
                          Fix: {j.frictionRemoved}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Bottom CTA */}
          <section className="card flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="type-h3">See these product decisions live in action</h2>
              <p className="mt-1 text-sm" style={{ color: "var(--muted-foreground)" }}>
                Test webpage extraction, opt-in translation, and Markdown export in the workspace.
              </p>
            </div>
            <Link href="/workspace" className="btn btn-primary shrink-0">
              <span>Open Workspace</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
