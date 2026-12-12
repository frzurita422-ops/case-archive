# Case Archive — Architecture & Learner's Code Guide

This guide explains how every file, UI component, container, type definition, and library module inside **`case-archive`** fits together—written so you can calmly read the codebase, trace how data flows through the app, and make your own modifications with confidence.

---

## 1. The Big Picture (How Data Flows)

```text
  src/app/layout.tsx  (Loads fonts + offline KaTeX CSS + globals.css)
         │
         ▼
  src/app/page.tsx    (Mounts the 5 UI shells + creates in-memory AppState)
         │
         ▼
  src/lib/homePageRuntime.ts  (Wires state, renderers, modals, themes & events together)
         │
         ├──▶ Screen 1: HomeScreen.tsx
         │      • Prompt Kit (prompts.ts)
         │      • JSON Paste / Drop (caseParser.ts + dictionaryLoader.ts)
         │      • Ordered Image Slots (imageSlots.ts)
         │      • Theme Picker (themeManager.ts)
         │
         ├──▶ Screen 2: BriefingScreen.tsx
         │      • Case Vignette, Objective, Why This Matters & Plate Preview
         │      • Rendered by workspaceRenderer.ts + plateRenderer.ts
         │
         └──▶ Screen 3: WorkspaceScreen.tsx + InvestigationHeader.tsx
                • Left Sidebar: Clipboard, Objective, Records 01–06, Nudges
                • Right Stage: Main Visual Plate (click-to-zoom lightbox)
                • Bottom Dock: Journal [J], Atlas [G], Final Quiz (8/8 locked)
                • Shared Modal Shell (CaseModal.tsx + modalController.ts)
                    ├── Evidence Record Modal (recordModal.ts → blockRenderer.ts → chartRenderer.ts)
                    ├── Reference Atlas Modal (atlasModal.ts → chartRenderer.ts + blockRenderer.ts)
                    ├── Working Journal Modal (journalModal.ts)
                    ├── Final Assessment Modal (finalQuizModal.ts → reportGenerator.ts)
                    └── Guide & Prompt Preview Modal (guideModal.ts)
                • Offline Math Typesetting (mathRenderer.ts runs KaTeX on rendered DOM)
```

Everything stays **stateless and in-memory**—no database or backend API is required. Closing or refreshing the browser clears the session cleanly.

---

## 2. Layer-by-Layer Directory Map

### A. Application Entry & Styling (`src/app/`)

| File | Responsibility |
| :--- | :--- |
| `src/app/layout.tsx` | Root HTML shell. Loads `DM Sans`, `Newsreader`, and `JetBrains Mono` via `next/font/google`, imports **local offline KaTeX CSS**, wires up PWA metadata (`manifest`, `appleWebApp`, `icons`, `themeColor`), and mounts `PwaRegistrar`. |
| `src/app/manifest.ts` | Next.js Web App Manifest (`/manifest.webmanifest`) configured with `display: "standalone"`, `start_url: "/"`, and `any` + `maskable` PNG app icons so Android/iOS/desktop install Case Archive as a standalone app with no browser shortcut badge. |
| `src/app/globals.css` | Complete visual design system. Defines CSS custom properties (`--surface-paper`, `--ink-primary`, `--accent-green`, `--chart-1`, etc.) for all **5 live themes** (`:root` + 4 `[data-theme="..."]` blocks) plus layout rules for every screen, modal, Career Path Builder document, code card, math proof block, chart card, and publication-grade PDF `@media print` styles. |
| `src/app/page.tsx` | Ultra-clean entry component (`'use client'`). Initializes `createInitialAppState()`, boots `createHomePageRuntime()`, binds DOM/keyboard events on mount, and renders the 5 declarative screen/modal containers. |
| `src/app/career-path/page.tsx` | Dedicated **Career Path Builder** route (`/career-path`). Mirrors Case Archive's 2-step flow: Step 0 Career Path Generator Prompt, Step 1 JSON paste/upload validation with summary metrics, Step 2 collapsed Theme Picker + explicit **Enter Career Path →** launch trigger (with persistent **Clear** reset), leading into the phase-by-phase viewer and full PDF export. |
| `src/app/social-media/page.tsx` | Dedicated **Social Media Simulator** route (`/social-media`). Uses the same 2-step flow (Step 0 Social Media Generator Prompt → Step 1 JSON paste/upload → Step 2 collapsed Theme Picker + **Enter Social Feed →**), opening a full Twitter/X-style timeline (`SocialFeedView.tsx`) with clickable nested comment threads, likes/retweets/bookmarks, hashtag/author filters, local replies, and safely sanitized AI-generated inline SVG visuals. |
| `src/app/cuedeck/page.tsx` | Ultra-clean ~32-line entry shell for **CueDeck Studio** (`/cuedeck`), a stateless YouTube (16:9) & Shorts (9:16) teleprompter and visual recording studio. Mounts 5 modular view/modal components inside `.cuedeck-root` (isolated CSS via `src/components/cuedeck/cuedeck.css`) and runs `createCueDeckRuntime()`. |
| `src/app/slides/page.tsx` | Ultra-clean entry shell for **Slide Studio** (`/slides`), a stateless printable study presentation builder powered by AI-generated JSON. Renders `SlideStudio.tsx` with 17 modular slide layouts, 20 vector decorations (`slideDecorations.ts`), Landscape (16:9) & Portrait (3:4) modes, paired self-study Answer Key slides, IndexedDB image storage, SVG charts, offline KaTeX math, live slide editing, and 1-slide-per-page PDF export. |

---

### B. UI Components & Screen Containers (`src/components/`)

Each file here is a **pure layout container**—it defines the HTML structure and element IDs for one visual area without burying complex state logic inside JSX.

| Component | What It Renders |
| :--- | :--- |
| `src/components/BrandWordmark.tsx` | Reusable top-left archive icon + title (`CASE ARCHIVE`) + subtitle (`MODULAR INVESTIGATION STUDIO`). |
| `src/components/HomeScreen.tsx` | **Screen 1 (Setup & Protocol Menu):** Step 0 Engineered Prompt Kit (Copy / Download `.txt` / Preview), Step 1 JSON Dictionary box with `.json` file loader & drag-and-drop, Step 2 Ordered Raster Image upload slots + skip toggle, and **Step 2B Visual Design Theme Picker** (`#theme-grid`). |
| `src/components/InvestigationHeader.tsx` | **Top Bar** (anchored in place at the top of the Briefing & Workspace screens—no sticky floating): Brand wordmark, active domain/case breadcrumb, completed counter, Quiz Accuracy %, **live Theme Switcher dropdown** (`#hdr-theme-select`), Guide & Tutor button, and New Case reset button. |
| `src/components/BriefingScreen.tsx` | **Screen 2 (Case Briefing):** Domain line, serif title/subtitle, opening vignette, Your Objective, Why This Matters callout, metadata tags, Enter Workspace CTA, visual plate preview card, and 8/8 gating summary. |
| `src/components/WorkspaceScreen.tsx` | **Screen 3 (Investigation Workspace):** Two-column layout—left sidebar following one continuous top-to-bottom workflow (collapsible Clipboard, Objective, Records list, Journal Nudges, and the 3 stacked synthesis cards: `Journal [J]`, `Atlas [G]`, and `Final quiz`) beside the right-hand stage holding the **5-Slide Presentation + Check** card and the static built-in **Workspace Field Guide** instructions card beneath it, anchored above a clean workspace footer. |
| `src/components/CaseModal.tsx` | **Shared Dialog, Lightbox & Print Shells:** Holds the reusable modal dialog (`#modal-backdrop`, `#modal-body`, `#modal-footer`), full-resolution image lightbox (`#lightbox`), and hidden print-only report container (`#print-report`). |
| `src/components/CareerPathDocument.tsx` | **Career Path Editorial Viewer:** Renders the loaded Career Path JSON (overview banner, strategy & prerequisites, phase jump pills, topic cards with progress checkmarks, one-click `Copy Full Prompt (Prompt 01 + Topic)` / `Copy Topic Only` buttons, capstone section, and Download/Print PDF & Markdown controls). |
| `src/components/AnnotationToolkit.tsx` | **Floating Page Annotation Bubble:** Docked on the right side of the Investigation Workspace & open section modals. Lets you highlight text, write freehand ink, and place draggable sticky notes anchored directly to each section's scrollable content (persisted per section in `localStorage` via `annotationStorage.ts`, `annotationHighlighter.ts`, and `annotationLayer.ts`). |
| `src/components/PwaRegistrar.tsx` | **PWA Service Worker Registrar:** Registers `/sw.js` cleanly on load so deployed HTTPS builds install as standalone mobile/tablet apps. |
| `src/components/cuedeck/*` | **CueDeck Studio Containers:** `CueDeckHeader.tsx`, `CueDeckSetupView.tsx`, `CueDeckMediaView.tsx`, `CueDeckStudioView.tsx`, `CueDeckModals.tsx`, and `.cuedeck-root`-scoped `cuedeck.css`. |

---

### C. Type Contracts (`src/types/`)

| File | Responsibility |
| :--- | :--- |
| `src/types/case.ts` | Single source of truth for the Case Archive JSON protocol. Declares `ThemeId`, `QuizQuestion`, `ArchiveTable`, `ChartBlock` (all 7 chart types), the 14-variant `RecordBlock` discriminated union, `CaseRecord`, `CaseDictionary`, and `UploadedImageItem`. |
| `src/types/careerPath.ts` | TypeScript contract for the Career Path Builder JSON (`CareerPathDictionary`, `CareerPathMeta`, `CareerStrategy`, `CareerPhase`, `CareerTopic` with `case_study_prompt`, and `CareerCapstone`). |
| `src/types/cuedeck.ts` | TypeScript contracts for CueDeck Studio (`CueDeckProject`, `CueDeckSlide`, `CueDeckSlideVisual`, `CueDeckStroke`, `CueDeckCustomMeme`, `CueDeckState`). |

---

### D. Modular Logic Libraries (`src/lib/`)

#### 1. Core State, Runtime & Events
- **`src/lib/stateStore.ts`** — Holds the in-memory `AppState` object (active `activeScreen`, `theme`, `caseData`, uploaded image URLs, 5-slide presentation progress, completion flags, quiz answers/feedback, accuracy counters, working notes, nudges), plus `resetAppProgress()`, `getCompletedItemCount()`, `getTotalSectionCount()`, and domain-adaptive `getArchiveLabels()`.
- **`src/lib/sessionStorage.ts`** — Automatically persists your active page (`home`, `briefing`, or `workspace`), theme, loaded JSON, uploaded data-URL images, notes, and quiz progress into browser `localStorage` so refreshing the page restores your exact place with zero lost progress (cleared when you click **Clear**).
- **`src/lib/homePageRuntime.ts`** — The central "switchboard" connecting `AppState` to each specialized module via typed context objects. Keeping wiring here lets `src/app/page.tsx` stay ~40 lines long.
- **`src/lib/eventBindings.ts`** — Registers all button clicks, file uploads, drag-and-drop listeners, header theme switching, clipboard toggle, dock navigation, modal closing, and keyboard shortcuts (`J` for Journal, `G` for Atlas, `Escape` to close). Returns a cleanup function for React `useEffect`.

#### 2. Parsing, Validation, Shuffling & Images
- **`src/lib/caseParser.ts`** — Sanitizes messy AI JSON output (strips Markdown fences, `//` and `/* */` comments, trailing commas, and curly structural quotes), validates schema requirements (6 records × 2 MCQs, Atlas 2 MCQs, Final Quiz), and runs `shuffleAllCaseQuizzes()` so correct answers never cluster in one letter position.
- **`src/lib/dictionaryLoader.ts`** — Reads pasted text or uploaded `.json`/`.txt` files, runs parsing/validation/shuffling, normalizes record IDs and image targets, renders the validation summary strip, and reveals Step 2.
- **`src/lib/imageSlots.ts`** — Enforces raster-only uploads (PNG, JPG, JPEG, WebP — rejects SVG), manages browser `ObjectURL` previews/cleanup, renders numbered upload cards with copyable AI image prompts, and computes launch readiness (including the "Deactivate image requirement" toggle).
- **`src/lib/plateRenderer.ts`** — Renders the double-framed **5-Slide Interactive Concept Presentation + Final Check MCQ** on the workspace stage (with `← Previous` / `Next →`, clickable step pills, offline KaTeX math, and live mastery gating), plus Slide 1 preview on the Briefing screen. All uploaded raster images now render inside Evidence Records / Atlas rather than the presentation plate.

#### 3. Modular Content, Charts, Offline Math & Themes *(New Modular Engines)*
- **`src/lib/blockRenderer.ts`** — Powers the flexible record layout engine:
  - `normalizeRecordToBlocks()` converts legacy flat-field JSONs into `blocks[]` automatically so old and new dictionaries both work seamlessly.
  - `renderRecordBlock()` renders any combination and length of all **14 modular block types** (`prose`, `code`, `math_proof`, `transition`, `quote`, `bullets`, `sequence`, `table`, `chart`, `comparison_split`, `key_values`, `callout`, `reading_guide`, `image_slot`).
  - `renderTablesHtml()` renders structured tables with flagged anomalous rows, `footnotes`, and `disclaimer`.
  - `bindCodeCopyButtons()` and `bindReadingGuideToggles()` wire up interactive buttons inside rendered blocks.
- **`src/lib/chartRenderer.ts`** — Pure zero-dependency SVG chart engine supporting **7 visualization types**:
  1. `bar` / `bar_vertical` — Vertical bar chart (single or grouped series + optional threshold line)
  2. `bar_horizontal` — Horizontal bar chart (ideal for long labels/rankings)
  3. `line` — Single or multi-series line plot (1, 2, 3+ distinct dashed/solid lines)
  4. `bar_line` — Combo bar + line chart with optional dual left/right Y-axes
  5. `bubble` — Colored bubble chart grouped by category with proportional radius sizing
  6. `violin` — Violin distribution plot (Gaussian KDE envelope from raw `values[]` or summary quartiles `min/q1/median/q3/max`, plus IQR box & median dot)
  7. `bullet` — Stephen Few bullet graph (qualitative background bands, actual bar, and terracotta target marker)
- **`src/lib/mathRenderer.ts`** — **100% offline KaTeX engine** backed by the locally installed `katex` npm package (zero CDN required). `renderMathInElement()` walks text nodes inside any container—skipping `<pre>`, `<code>`, `<svg>`, and `<textarea>`—and typesets `$$...$$`, `\[...\]`, `\(...\)`, and `$...$` while safely ignoring literal currency like `$500`.
- **`src/lib/themeManager.ts`** — Defines the **5 color themes** (`Clinical Sage`, `Judicial Parchment`, `Technical Blueprint`, `Editorial Terracotta`, `Midnight Archive`), toggles `data-theme` on `<html>`, renders the Step 2B swatch cards, and syncs the header dropdown.

#### 4. Screens, Modals, Prompts & Exports
- **`src/lib/workspaceRenderer.ts`** — Renders Screen 2 (`renderBriefingScreen`), Screen 3 (`renderWorkspace`), and sticky header counters (`updateHeaderStats`), running offline KaTeX math rendering on both screens.
- **`src/lib/modalController.ts`** — Central modal opener/closer. Every time any modal opens, `openModal()` automatically binds zoomable images, binds code-snippet **Copy** buttons, and runs `renderMathInElement()` for offline math!
- **`src/lib/recordModal.ts`** — Renders Evidence Records `01`–`06` via `blockRenderer.ts` plus the gated 2-question Mastery Check (`renderTwoQuestionMasteryHtml` + `bindMasteryQuizEvents`). Preserves scroll position on submission so you stay right on the quiz.
- **`src/lib/atlasModal.ts`** — Renders the Reference Atlas (`orientation`, `systems_and_structures`, `compare_and_discriminate`, `charts[]`, `comparison_guides`, `safety_reminder`, `core_vocabulary`, `case_application`) plus its scaled Mastery Check.
- **`src/lib/forumModal.ts`** — Renders the required **Forum Discussion** modal (`op_post`, threaded `comments[]` with nested counterargument `replies[]`, stance badges, and offline KaTeX) plus its 1-question comprehension check that gates the Final Quiz.
- **`src/lib/journalModal.ts`** — Renders the two-tab Working Journal (`Observations` summarizing completed records from either `blocks[]` or legacy fields, and `Working notes` with live in-memory notes + progressive nudges).
- **`src/lib/finalQuizModal.ts`** — Enforces the 8/8 unlock check, grades the final synthesis quiz, shows letter-free shuffled-safe feedback (`sanitizeExplanation`), and triggers `.md` or Print/PDF post-mortem exports.
- **`src/lib/guideModal.ts`** — Renders the "How to investigate" methodology modal and raw prompt preview modal.
- **`src/lib/prompts.ts`** — Stores `DICTIONARY_GENERATOR_PROMPT` (Step 1 interview, dynamic depth/variety, all 14 blocks, all 7 charts, narrative coherence bridges, letter-free MCQ rules) and `TUTOR_SCREENSHARE_PROMPT` (Socratic screen-share rules).
- **`src/lib/formatters.ts`** — Small pure helpers: `esc()` (HTML escaping), `sanitizeExplanation()` (strips accidental `"Option A/B/C/D"` prefixes), `targetDisplayName()`, `copyText()`, and `downloadText()`.
- **`src/lib/reportGenerator.ts`** — Builds the downloadable Markdown post-mortem (`buildMarkdownReport`) and print/PDF layout (`printCaseReport`).

#### 5. Career Path Builder Modules (`/career-path`)
- **`src/lib/careerPathPrompt.ts`** — Stores `CAREER_PATH_GENERATOR_PROMPT` (adaptive interview with lettered options and smart defaults distinguishing Mini-Course, Focused Skill Course, Professional Roadmap, and Full University Career Path, requiring a tailored `case_study_prompt` per topic).
- **`src/lib/careerPathParser.ts`** — Auto-sanitizes AI JSON output, validates required Career Path fields, and normalizes phase/topic IDs and counts.
- **`src/lib/careerPathExport.ts`** — Builds combined `Prompt 01 + Topic` prompts (`buildCombinedCasePrompt`), clean filenames, and downloadable Markdown (`.md`) study guides (`buildCareerPathMarkdown`).
- **`src/lib/careerPathStorage.ts`** — Persists the loaded Career Path JSON, studied-topic checkmarks, and selected theme in browser `localStorage` (`case_archive_career_path_v1`).

#### 6. CueDeck Studio Modules (`/cuedeck`)
- **`src/lib/cuedeck/promptsAndSample.ts`** — 10-YouTube-link Storyboard Generator Prompt, 5 shared themes, and built-in 9-slide demo storyboard.
- **`src/lib/cuedeck/memeLibrary.ts`** — 28 built-in offline SVG templates (14 classic memes + 14 hand-sketched stick-figure illustrations).
- **`src/lib/cuedeck/storage.ts`** — Client-side `IndexedDB` (`CueDeckStudioDB` for uploaded slide images & reusable custom memes) + `localStorage` session persistence (`cuedeck_studio_session_v3`).
- **`src/lib/cuedeck/parser.ts`** — Forgiving AI JSON sanitizer/normalizer, keyword extractor, highlight tokenizer, and Markdown shot-list / Full `.json` Bundle exporters.
- **`src/lib/cuedeck/stageRenderer.ts`** — Renders all 8 visual modes (`kinetic-full`, `kinetic-keywords`, `image`, `meme`, `hybrid`, `stat`, `quote`, `compare`), 9 background presets, custom colors/grids, 7 image filters, and 5 Ken Burns motions.
- **`src/lib/cuedeck/annotationEngine.ts`** — Per-slide normalized `<canvas>` drawing controller (Pen, Highlighter, Arrow, Box, Circle, 6 colors, stroke width, Undo, Clear Slide).
- **`src/lib/cuedeck/runtime.ts`** — AbortController-backed runtime wiring all 3 CueDeck views, live Mode Content Inspector, Teleprompter reveal engine, Recording Timer, modals, drag-and-drop uploads, and keyboard shortcuts.

---

## 3. Cookbook: How to Modify This Project Yourself

Want to customize the app by hand? Here are the exact files to edit for the most common changes:

### Add a 6th Color Theme
1. **`src/types/case.ts`**: Add your new theme ID (e.g., `'botanical-ink'`) to the `ThemeId` union.
2. **`src/app/globals.css`**: Copy one of the `[data-theme="..."] { ... }` blocks and adjust the hex variables.
3. **`src/lib/themeManager.ts`**: Add an entry to the `THEMES` array with its `id`, `name`, `desc`, and 4 `swatches`. Both the Home Theme Picker and Header dropdown update automatically!

### Add a Brand-New Modular Block Type (e.g., `"diagram_caption"` or `"flashcard"`)
1. **`src/types/case.ts`**: Define the new interface (e.g., `export interface FlashcardBlock { type: 'flashcard'; ... }`) and add it to the `RecordBlock` union.
2. **`src/lib/blockRenderer.ts`**: Add a new `case 'flashcard':` branch inside `renderRecordBlock()` returning the HTML string (use `esc(...)` on all user/JSON text!).
3. **`src/app/globals.css`**: Add any new CSS classes using existing variables (`var(--surface-card-inner)`, `var(--border-hairline)`, `var(--ink-primary)`) so it works across all 5 themes automatically.
4. **`src/lib/prompts.ts`**: Document your new block in Step 2 of `DICTIONARY_GENERATOR_PROMPT` so AI models know they can generate it!

### Add a New SVG Chart Type
1. **`src/types/case.ts`**: Add the new chart type string to `ChartType` and any optional data fields to `ChartBlock`.
2. **`src/lib/chartRenderer.ts`**: Add an `if (mode === 'your_chart') { ... return wrapCard(svg, legend); }` block using `var(--chart-1)`, `var(--chart-2)`, `var(--chart-3)`, and `var(--chart-grid)`.
3. **`src/lib/prompts.ts`**: Add its schema bullet under block `#9` (`chart`) in `DICTIONARY_GENERATOR_PROMPT`.

### Change the Gating Threshold or Quiz Rules
- **`src/lib/stateStore.ts`**: Edit `getCompletedItemCount()` and `getTotalSectionCount()` to change what counts toward unlocking the Final Quiz (default is `1 + records.length + 1`, i.e., `12/12` for 10-record cases).
- **`src/lib/recordModal.ts`**: `renderSectionMasteryHtml()` automatically adapts to whatever number of MCQs a section has (e.g., `2/2` for Brief/Normal, `5/5` for Very Long/Extremely Long).
- **`src/lib/caseParser.ts`**: Edit `validateDictionary()` if you want to change the allowed record count (`1–15`, 10 recommended) or minimum MCQs per section.

---

## 4. Running Locally

```bash
npm install
npm run dev
```

Open **http://localhost:3000** in your browser. KaTeX math rendering works **100% offline** via the locally bundled `katex` package.
