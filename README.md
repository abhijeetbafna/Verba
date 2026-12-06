# Verba — Universal AI Transcript & Meaning-First Translation Studio

Verba is an open-source web application that extracts, cleans, translates, and exports transcripts from publicly accessible content across the internet — built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and a **Neo Memphis** design system with full Light & Dark mode support.

## Key Features

- **Compliant Multi-Source Extraction (`/api/extract`):**
  - **Public Webpages & Articles:** Extracts clean article text while stripping navigation, ads, and social-share clutter (respects paywalls without bypassing).
  - **Podcasts (RSS Feeds):** Reads official Podcasting 2.0 `<podcast:transcript>` tags and episode show notes.
  - **YouTube & Vimeo:** Extracts public creator captions via oEmbed / `timedtext` without stream-ripping, with a guided `.vtt` / `.srt` / paste fallback.
  - **Instagram Reels & Local Files:** Compliant paste and `.vtt` / `.srt` / `.txt` upload workflow.
- **Opt-In Meaning-First Translation (`/api/translate`):**
  - **Off by default** in `/workspace` so reading & searching is instant and zero quota is wasted until needed.
  - Rewrites common idioms into their semantic meaning before translation and surfaces cultural context notes.
  - Supports **25+ languages** including Global, Indian (`हिन्दी`, `தமிழ்`, `বাংলা`, `తెలుగు`, `मराठी`, etc.), Regional, and RTL (`العربية`, `اردو`, `עברית`, `فارسی` with automatic `dir="rtl"` mirroring).
- **$0/Month Multi-Provider Failover & BYOK:**
  - Cascades through **User BYOK** (`Groq`, `Gemini`, `OpenRouter`, `OpenAI`, `Together AI`, `Mistral`, `DeepL`) → **Server Free Tiers** (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `CF_ACCOUNT_ID`) → **Self-Hosted OSS** (`OLLAMA_URL`, `LIBRETRANSLATE_URL`, `NLLB_ENDPOINT`, `ARGOS_TRANSLATE_URL`, `MARIAN_ENDPOINT`) → **Batched Zero-Key Fallback**.
  - Includes 24-hour shared translation caching (Upstash Redis or in-memory LRU) and per-IP rate limiting (`20/hr` for anonymous visitors).
- **Study Notes & Exports (`/api/summarize`):**
  - One-click extractive keywords, chapter markers, and takeaways, plus `.txt` and Markdown (`.md`) exports.
- **Dedicated Product Thinking Case Study (`/product-thinking`):**
  - Full PM portfolio page featuring user personas, competitive product teardown, RICE prioritisation matrix, architectural trade-offs, system flow, and North Star metrics.

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Optional: copy .env.example to .env.local and add any free-tier API keys
cp .env.example .env.local

# 3. Run in development
npm run dev

# 4. Or build and start on port 7001
npm run build
npm run start -- -p 7001
```

## Project Structure

```text
verba/
├── prisma/
│   └── schema.prisma              # V2/V3 PostgreSQL schema (Library, Collections, Cache)
├── src/
│   ├── app/
│   │   ├── page.tsx               # Landing page
│   │   ├── workspace/page.tsx     # 3-column Transcript & Opt-in Translation Workspace
│   │   ├── product-thinking/      # PM Case Study & Product Teardown
│   │   └── api/                   # /extract, /translate, /summarize
│   ├── components/
│   │   ├── landing/               # HeroSection, BentoSection, SourcesSection
│   │   └── layout/                # Navbar, Footer, BrandMark, Providers
│   └── lib/
│       ├── extractors/            # Webpage, Podcast RSS, YouTube, Subtitle parser
│       ├── translation/           # Semantic engine, multi-provider failover, cache & rate limit
│       ├── i18n/                  # Dynamic UI internationalisation
│       └── theme/                 # Light & Dark mode provider
└── .env.example                   # Supported API keys & OSS endpoints
```
