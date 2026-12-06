"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { BentoSection } from "@/components/landing/BentoSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { SourcesSection } from "@/components/landing/SourcesSection";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

const FAQS = [
  {
    q: "Is Verba free to use?",
    a: "Yes. Verba is built on open-source technologies and does not lock basic transcripts or exports behind a paywall.",
  },
  {
    q: "Why do Instagram Reels or some YouTube videos ask for a fallback?",
    a: "Some platforms block automated transcript access or do not publish public captions. Rather than scraping against platform rules, Verba gives you a fast paste or .vtt/.srt upload fallback.",
  },
  {
    q: "Which open-source translation models can I connect?",
    a: "Verba supports local open-weight LLMs via Ollama (OLLAMA_URL), LibreTranslate, Argos Translate, Meta NLLB-200, and MarianMT.",
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <BentoSection />
        <SourcesSection />

        {/* FAQ + Product Thinking CTA */}
        <section id="faq" className="py-16 sm:py-24">
          <div className="nm-container">
            <h2 className="type-h2">Common questions</h2>
            <div className="mt-6 space-y-4">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="card !p-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between text-left text-base font-bold"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm" style={{ color: "var(--muted-foreground)" }}>
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="card mt-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="badge badge-soft" data-tone="accent">
                  PM Portfolio
                </span>
                <h3 className="type-h3 mt-2">
                  Want to see the product discovery, trade-offs, and metrics?
                </h3>
              </div>
              <Link href="/product-thinking" className="btn btn-secondary shrink-0">
                <span>Read Product Thinking</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
