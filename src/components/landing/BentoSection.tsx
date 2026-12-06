"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";

const IDIOMS = [
  {
    phrase: "He kicked the bucket.",
    literal: "उसने बाल्टी को लात मारी",
    meaning: "उनका निधन हो गया",
    lang: "Hindi",
  },
  {
    phrase: "It's a piece of cake.",
    literal: "यह केक का एक टुकड़ा है",
    meaning: "यह बहुत आसान है",
    lang: "Hindi",
  },
  {
    phrase: "Hit the nail on the head.",
    literal: "Golpeaste el clavo en la cabeza",
    meaning: "Diste en el clavo",
    lang: "Spanish",
  },
];

const SCRIPTS = ["हिन्दी", "தமிழ்", "বাংলা", "العربية (RTL)", "اردو (RTL)", "Español", "日本語", "Français"];

export function BentoSection() {
  const [selectedIdiom, setSelectedIdiom] = useState(0);
  const current = IDIOMS[selectedIdiom];

  return (
    <section id="bento" className="py-16 sm:py-24">
      <div className="nm-container">
        <div className="max-w-xl">
          <span className="badge badge-solid" data-tone="accent">
            Why Verba
          </span>
          <h2 className="type-h1 mt-4">Built for meaning, not literal guesswork.</h2>
        </div>

        {/* 3-card tilted grid (Section 4 of DESIGN.md: tilt -1.5deg to 1.5deg, resets on hover) */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <article className="card card-interactive" style={{ transform: "rotate(-1deg)" }}>
            <span className="badge badge-soft" data-tone="warning">
              01 · Idiom Check
            </span>
            <h3 className="type-h3 mt-4">Real meaning, zero nonsense</h3>
            <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
              We rewrite idioms to their true meaning before translation so jokes and tone stay
              intact.
            </p>
            <div className="mt-4 flex gap-1.5">
              {IDIOMS.map((item, idx) => (
                <button
                  key={item.phrase}
                  type="button"
                  onClick={() => setSelectedIdiom(idx)}
                  className={`btn btn-sm !h-8 !px-3 ${
                    selectedIdiom === idx ? "btn-primary" : "btn-outline"
                  }`}
                >
                  #{idx + 1}
                </button>
              ))}
            </div>
            <div
              className="mt-4 space-y-2 rounded-xl p-3 text-sm"
              style={{ background: "var(--muted)", border: "2px solid var(--border)" }}
            >
              <p className="flex items-center gap-1.5 line-through">
                <X className="h-4 w-4 shrink-0" />
                {current.literal}
              </p>
              <p className="flex items-center gap-1.5 font-bold" style={{ color: "var(--success)" }}>
                <Check className="h-4 w-4 shrink-0" />
                {current.meaning}
              </p>
            </div>
          </article>

          <article className="card card-interactive" style={{ transform: "rotate(0.8deg)" }}>
            <span className="badge badge-soft" data-tone="success">
              02 · 25+ Languages
            </span>
            <h3 className="type-h3 mt-4">Global, Indian &amp; RTL scripts</h3>
            <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
              Auto-detects browser language and flips layout direction automatically for Arabic,
              Urdu, and Hebrew.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {SCRIPTS.map((s) => (
                <span
                  key={s}
                  className="rounded-lg px-2.5 py-1 text-xs font-bold"
                  style={{
                    background: "var(--card)",
                    border: "2px solid var(--border)",
                    boxShadow: "2px 2px 0 var(--border)",
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </article>

          <article className="card card-interactive" style={{ transform: "rotate(-0.8deg)" }}>
            <span className="badge badge-soft">03 · Open Source</span>
            <h3 className="type-h3 mt-4">Plug in free AI models</h3>
            <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
              Works out of the box and connects cleanly to self-hosted open-source translation
              engines.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["LibreTranslate", "Meta NLLB-200", "Argos", "MarianMT"].map((eng) => (
                <span
                  key={eng}
                  className="type-mono rounded-lg px-2.5 py-1 text-xs font-bold"
                  style={{
                    background: "var(--secondary)",
                    color: "var(--secondary-foreground)",
                    border: "2px solid var(--border)",
                  }}
                >
                  {eng}
                </span>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
