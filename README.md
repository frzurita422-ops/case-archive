# Case Archive — Modular Investigation Studio

A stateless, domain-agnostic case investigation and study studio built with **Next.js (App Router)**, **TypeScript**, and **offline KaTeX**. It transforms an AI-authored JSON case dictionary and optional raster artifacts (`PNG`, `JPG`, `JPEG`, `WebP`) into a gated, multi-step investigative workspace—complete with a modular block engine, 7 data-driven SVG chart types, syntax-framed code snippets, offline LaTeX math proofs, 5 live color themes, 8/8 mastery gating, a working journal, a reference atlas, and Markdown / Print-PDF post-mortem exports.

> **New to reading this codebase?** See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for a calm, step-by-step walkthrough of every screen container, type contract, and library module—plus a hands-on cookbook for making your own modifications.

---

## Key Features

- **Modular Record Engine (`blocks[]`):** Every record (`01`–`06`) can assemble any mix, order, and reading length (from concise 1-paragraph artifacts to extensive 8+ paragraph reports) using 14 block types: `prose`, `code` (line-numbered with Copy button), `math_proof` (step-by-step offline KaTeX), `transition` (narrative bridges), `chart`, `table` (with flagged rows, footnotes & disclaimers), `comparison_split`, `key_values`, `sequence` (timelines, causal cascades, workflows, execution traces), `bullets`, `quote`, `callout`, `reading_guide`, and `image_slot`. Legacy flat-field JSONs remain 100% compatible.
- **7 Data-Driven SVG Chart Types:** Vertical bar (`bar`), horizontal bar (`bar_horizontal`), single & multi-line (`line`), combo bar + line (`bar_line` with dual Y-axes), colored bubble chart (`bubble`), violin distribution plot (`violin` with KDE/IQR/median), and bullet graph (`bullet` with qualitative bands and target benchmark).
- **100% Offline Math Rendering:** Bundles `katex` locally in `package.json` so inline (`$...$`, `\(...\)`) and display (`$$...$$`, `\[...\]`) formulas render cleanly without any CDN or internet connection.
- **5 Live Color Themes:** Switch anytime on the setup screen or sticky header between **Clinical Sage**, **Judicial Parchment**, **Technical Blueprint**, **Editorial Terracotta**, and **Midnight Archive** (dark mode).
- **5-Slide Concept Presentation + Check:** The right-hand editorial plate displays an interactive 5-slide presentation ending with a required mastery MCQ (offline KaTeX supported). Any uploaded raster images appear directly inside their assigned Evidence Records or Atlas instead of the presentation stage.
- **Dynamic Mastery Gating & Scaled MCQs:** Brief/Normal cases feature **5 Records** (`8/8` gating: Clipboard + 5-Slide Presentation + 5 Records + Atlas, 2 MCQs/record + 2 Atlas) and Very Long/Extremely Long cases feature **10 Records** (`13/13` gating, 5 MCQs/record + 5 Atlas)—all unlocking a **10-question Final Assessment**. Legacy JSONs without a presentation deck also load seamlessly. Options are shuffled dynamically at runtime, and explanations are sanitized/prompted to stay letter-free so shuffled feedback never contradicts option letters.
- **Engineered Prompt Kit:** Includes downloadable/copyable prompts for both **Case Dictionary Generation** (interview-first workflow with adaptive `subject_type`, dynamic length/depth, and narrative coherence rules) and **Gemini Live Screen-Share Tutoring** (Socratic, zero-spoiler guidance).
- **Career Path Builder (`/career-path`):** Dedicated curricular roadmap studio accessible directly from the Home screen. Provides an interview-driven Career Path Generator Prompt (calibrating scope from a quick mini-course to a full university career path), renders the resulting JSON in any of the 5 live themes with studied-topic tracking, embeds a ready-to-copy Case Archive starter prompt (plus one-click `Prompt 01 + Topic` copy) on every topic, and exports a clean printable PDF or Markdown (`.md`) guide.
- **Social Media Simulator (`/social-media`):** Dedicated Twitter/X-style timeline studio accessible directly from the Home screen. Includes an interview-driven prompt (post volume from Few to Very Long, speech style, 4-tier emoji intensity, and inline SVG visuals) and renders an interactive multi-post feed with clickable nested comment threads, likes/retweets/bookmarks, hashtag & author filtering, local replies, and zoomable SVG graphics.
- **CueDeck Studio (`/cuedeck`):** Dedicated stateless YouTube (16:9) & Shorts (9:16) teleprompter and recording stage accessible directly from the Home screen. Includes the 10-YouTube-link Storyboard Generator Prompt, a 9-slide demo, 28 offline SVG templates (14 classic memes + 14 stick-figure sketches) plus custom IndexedDB meme storage, 8 visual modes with live Mode Content editing, 9 backgrounds + custom grid/filters/Ken Burns motions, per-slide persistent canvas annotations, Zen/Fullscreen modes, and Markdown shot-list + full `.json` bundle exports.

---

## Project Layout at a Glance

```text
src/
├── app/
│   ├── layout.tsx               # Fonts + offline KaTeX CSS + globals.css
│   ├── globals.css              # Design tokens, 5 themes, Career Path & print styles
│   ├── page.tsx                 # Lightweight client shell mounting the Case Studio runtime
│   ├── career-path/
│   │   └── page.tsx             # Dedicated Career Path Builder page (/career-path)
│   ├── social-media/
│   │   └── page.tsx             # Dedicated Social Media Simulator page (/social-media)
│   └── cuedeck/
│       └── page.tsx             # Lightweight client shell for CueDeck Studio (/cuedeck)
├── components/
│   ├── cuedeck/                 # Scoped CueDeck CSS + Header, Setup, Media, Studio & Modals
│   ├── BrandWordmark.tsx        # Archive icon + clickable return-home wordmark
│   ├── HomeScreen.tsx           # Setup: Career Path link, Prompt Kit, JSON input & Theme Picker
│   ├── InvestigationHeader.tsx  # Anchored header: progress, accuracy & live theme switcher
│   ├── BriefingScreen.tsx       # Case vignette, objective, tags & slide preview
│   ├── WorkspaceScreen.tsx      # Sidebar workflow, 5-slide presentation & Field Guide
│   ├── CaseModal.tsx            # Shared dialog, image lightbox & print-report shell
│   └── CareerPathDocument.tsx   # Editorial Career Path renderer, topic prompts & PDF export
├── types/
│   ├── case.ts                  # TypeScript schemas for CaseDictionary, RecordBlock & ChartBlock
│   └── careerPath.ts            # TypeScript schema for CareerPathDictionary & topics
└── lib/
    ├── stateStore.ts            # In-memory session state, theme state & dynamic counters
    ├── sessionStorage.ts        # Browser localStorage persistence for active screen & progress
    ├── homePageRuntime.ts       # Runtime wiring connecting state, renderers & modals
    ├── eventBindings.ts         # Click, drag-drop, theme & keyboard listeners (J, G, Esc)
    ├── themeManager.ts          # 5 live themes, swatch picker & header sync
    ├── mathRenderer.ts          # Offline local KaTeX DOM renderer
    ├── chartRenderer.ts         # 7 pure data-driven SVG chart renderers
    ├── blockRenderer.ts         # 14 modular record blocks + legacy normalization
    ├── caseParser.ts            # AI JSON auto-sanitizer, validator & quiz shuffler
    ├── dictionaryLoader.ts      # Paste/file ingestion & summary banner updates
    ├── imageSlots.ts            # Ordered PNG/JPG/WebP slots & skip-image toggle
    ├── plateRenderer.ts         # 5-Slide Concept Presentation + Final Check renderer
    ├── workspaceRenderer.ts     # Briefing, sidebar, header & progress renderer
    ├── modalController.ts       # Modal lifecycle + auto-binding for zoom, code copy & KaTeX
    ├── recordModal.ts           # Evidence Record modal + scaled mastery quiz engine
    ├── atlasModal.ts            # Reference Atlas modal + Compare & Discriminate + charts
    ├── journalModal.ts          # Observations log & Working Hypothesis notes + nudges
    ├── finalQuizModal.ts        # Gated 10-question Final Assessment + export triggers
    ├── guideModal.ts            # Methodology guide & raw prompt preview modal
    ├── prompts.ts               # Engineered Case Generator & Screen-Share Tutor prompts
    ├── formatters.ts            # esc(), sanitizeExplanation(), copy/download helpers
    ├── reportGenerator.ts       # Markdown (.md) & Print/PDF post-mortem exporters
    ├── careerPathPrompt.ts      # Interview-driven Career Path Generator Prompt
    ├── careerPathParser.ts      # Career Path JSON sanitizer, validator & normalizer
    ├── careerPathExport.ts      # Combined Prompt 01 + Topic helper & Markdown (.md) exporter
    └── careerPathStorage.ts     # Browser localStorage persistence for /career-path
```

---

## Getting Started

```bash
npm install
npm run dev
```

Open **http://localhost:3000**, copy **Prompt 01** to author a custom case dictionary JSON with your preferred AI, paste or drag-and-drop the JSON onto Step 1, optionally upload raster images and pick your color theme in Step 2, and begin your investigation.
