"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Link2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/useI18n";

const STUDIO_SAMPLES = [
  {
    id: "podcast",
    tag: "Podcast RSS",
    title: "Design Systems Weekly · Ep. 42",
    original:
      "Building a calm reading tool is a piece of cake once you hit the nail on the head with context.",
    translations: {
      hi: "जब आप संदर्भ को बिल्कुल सही पकड़ लेते हैं, तो पढ़ने के लिए एक सहज और साफ़ टूल बनाना बहुत आसान हो जाता है।",
      es: "Crear una herramienta de lectura tranquila es pan comido cuando das en el clavo con el contexto.",
      ar: "بناء أداة قراءة هادئة أمر في غاية السهولة بمجرد أن تصيب كبد الحقيقة في فهم السياق.",
    },
    idiom: "piece of cake → बहुत आसान",
  },
  {
    id: "youtube",
    tag: "YouTube",
    title: "Why Great Products Feel Effortless",
    original:
      "When someone says he kicked the bucket, literal tools fail completely — meaning comes first.",
    translations: {
      hi: "जब कोई कहता है कि 'उसका निधन हो गया', तो शब्द-दर-शब्द अनुवाद करने वाले टूल पूरी तरह फेल हो जाते हैं — असली बात हमेशा सही अर्थ की होती है।",
      es: "Cuando alguien dice que falleció, las herramientas literales fallan por completo: el sentido va primero.",
      ar: "عندما يقول أحدهم إنه توفي، تفشل الترجمة الحرفية تماماً — المعنى يأتي أولاً.",
    },
    idiom: "kicked the bucket → उसका निधन हो गया",
  },
  {
    id: "article",
    tag: "Article",
    title: "The Craft of Open Software",
    original:
      "Good morning. Great software respects your time, works offline, and never locks knowledge behind paywalls.",
    translations: {
      hi: "सुप्रभात। अच्छा सॉफ़्टवेयर आपके समय की कद्र करता है, ऑफ़लाइन भी काम करता है, और ज्ञान को कभी पेवॉल के पीछे बंद नहीं करता।",
      es: "Buenos días. El buen software respeta tu tiempo y nunca encierra el conocimiento tras muros de pago.",
      ar: "صباح الخير. البرمجيات الجيدة تحترم وقتك ولا تحبس المعرفة خلف الجدران المدفوعة.",
    },
    idiom: "Tone: Warm, clear & direct",
  },
];

export function HeroSection() {
  const { t } = useI18n();
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [sampleIdx, setSampleIdx] = useState(0);
  const [lang, setLang] = useState<"hi" | "es" | "ar">("hi");

  const active = STUDIO_SAMPLES[sampleIdx];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = url.trim()
      ? `/workspace?url=${encodeURIComponent(url.trim())}`
      : "/workspace";
    router.push(target);
  };

  return (
    <section className="relative overflow-hidden py-14 sm:py-24">
      {/* Neo Memphis Confetti Shapes behind content (Section 1 & 9 of DESIGN.md) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 top-12 hidden h-32 w-32 opacity-90 md:block"
        viewBox="0 0 120 120"
        fill="none"
      >
        <path
          d="M15 80 C 30 30, 55 95, 75 40 C 88 15, 105 55, 110 35"
          stroke="var(--primary)"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-16 hidden h-28 w-28 md:block"
        viewBox="0 0 100 100"
        fill="none"
      >
        <polygon
          points="50,10 90,85 10,85"
          fill="var(--accent)"
          stroke="var(--border)"
          strokeWidth="4"
        />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-10 hidden h-20 w-20 md:block"
        viewBox="0 0 80 80"
        fill="none"
      >
        <path
          d="M10 60 A 30 30 0 0 1 70 60 Z"
          fill="var(--secondary)"
          stroke="var(--border)"
          strokeWidth="4"
        />
      </svg>

      <div className="nm-container relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <span className="badge badge-soft" data-tone="accent">
            {t("hero.badge")}
          </span>

          <h1 className="type-display mt-6">
            Read &amp; translate{" "}
            <span
              className="inline-block rounded-2xl px-3 py-1"
              style={{
                background: "var(--accent)",
                color: "var(--accent-foreground)",
                border: "2.5px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
                transform: "rotate(-1deg)",
              }}
            >
              real meaning
            </span>{" "}
            in seconds.
          </h1>

          <p
            className="mx-auto mt-6 max-w-xl text-base sm:text-lg"
            style={{ color: "var(--muted-foreground)" }}
          >
            {t("hero.subtitle")}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Link2
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: "var(--muted-foreground)" }}
              />
              <input
                type="text"
                aria-label="Paste a public URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={t("hero.placeholder")}
                className="input !pl-11"
              />
            </div>
            <button type="submit" className="btn btn-primary shrink-0">
              <span>{t("hero.cta")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/workspace")}
              className="btn btn-secondary btn-sm"
            >
              {t("hero.tryDemo")}
            </button>
            <span className="badge badge-soft" data-tone="success">
              100% Open-Source
            </span>
          </div>
        </div>

        {/* Neo Memphis Sticker Interactive Demo Card */}
        <div className="card mx-auto mt-14 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 pb-4" style={{ borderColor: "var(--border)" }}>
            <div className="tabs" role="tablist">
              {STUDIO_SAMPLES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={sampleIdx === idx}
                  onClick={() => setSampleIdx(idx)}
                  className="tab !h-9 !px-3.5 !text-sm"
                >
                  {s.tag}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { code: "hi", label: "हिन्दी" },
                  { code: "es", label: "Español" },
                  { code: "ar", label: "العربية" },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`btn btn-sm ${lang === item.code ? "btn-secondary" : "btn-outline"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div
              className="rounded-2xl p-5"
              style={{
                background: "var(--muted)",
                border: "2.5px solid var(--border)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="type-label">Original · EN-GB</span>
                <span className="type-mono text-xs">{active.title}</span>
              </div>
              <p className="mt-3 text-base font-semibold leading-relaxed">{active.original}</p>
              <div className="mt-4">
                <span className="badge badge-solid" data-tone="warning">
                  {active.idiom}
                </span>
              </div>
            </div>

            <div
              dir={lang === "ar" ? "rtl" : "ltr"}
              className="rounded-2xl p-5"
              style={{
                background: "var(--secondary)",
                color: "var(--secondary-foreground)",
                border: "2.5px solid var(--border)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="type-label">Meaning-First · {lang.toUpperCase()}</span>
                <span className="badge badge-solid" data-tone="success">
                  Tone Kept
                </span>
              </div>
              <p className="mt-3 text-base font-bold leading-relaxed">
                {active.translations[lang]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
