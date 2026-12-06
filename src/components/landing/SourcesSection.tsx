"use client";

const SOURCES = [
  {
    name: "Public Webpages & Articles",
    status: "Full Support",
    tone: "success" as const,
    mechanism: "Semantic HTML reader",
    notes: "Reads clean article text from public links. Skips paywalls politely.",
  },
  {
    name: "Podcasts (RSS Feeds)",
    status: "Full Support",
    tone: "success" as const,
    mechanism: "Podcasting 2.0 <podcast:transcript>",
    notes: "Reads official transcript tags or episode show notes directly from RSS.",
  },
  {
    name: "Subtitle & Text Files",
    status: "Full Support",
    tone: "success" as const,
    mechanism: "Local .vtt / .srt / .txt parser",
    notes: "Parses uploaded files directly in your browser with zero limits.",
  },
  {
    name: "YouTube Videos",
    status: "Partial Support",
    tone: "warning" as const,
    mechanism: "Public timedtext + oEmbed",
    notes: "Extracts public creator captions. Never rips video streams; offers file fallback.",
  },
  {
    name: "Vimeo Videos",
    status: "Partial Support",
    tone: "warning" as const,
    mechanism: "Vimeo API v3 text tracks",
    notes: "Works with an authorised OAuth token or subtitle upload fallback.",
  },
  {
    name: "Instagram Reels",
    status: "Fallback Mode",
    tone: "accent" as const,
    mechanism: "Guided paste / upload",
    notes: "Meta blocks Reel scraping. Paste the caption or upload subtitles instead.",
  },
];

export function SourcesSection() {
  return (
    <section id="sources" className="py-16 sm:py-24">
      <div className="nm-container">
        <div className="max-w-2xl">
          <span className="badge badge-solid" data-tone="success">
            Honest Support
          </span>
          <h2 className="type-h1 mt-4">Platform rules &amp; fallback support.</h2>
          <p className="mt-3 text-base" style={{ color: "var(--muted-foreground)" }}>
            We never use brittle scraping that breaks platform rules. Where an API is locked, we
            give you a fast paste or subtitle upload fallback.
          </p>
        </div>

        <div className="card mt-10 overflow-x-auto !p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Status</th>
                <th>How It Works</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map((src) => (
                <tr key={src.name}>
                  <td className="font-bold">{src.name}</td>
                  <td>
                    <span className="badge badge-soft" data-tone={src.tone}>
                      {src.status}
                    </span>
                  </td>
                  <td className="type-mono text-xs">{src.mechanism}</td>
                  <td className="text-sm">{src.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
