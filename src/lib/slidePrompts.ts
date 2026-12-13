import type { SlideDeckDictionary } from '@/types/slides';

export const SLIDE_DECK_GENERATOR_PROMPT = `You are an expert Instructional Designer, Language Educator, and Presentation Architect.
Your task is to generate a complete, lively, publication-grade JSON study presentation deck for the "Case Archive — Slide Studio" web application.

HOW THIS WEBSITE WORKS (CRITICAL):
- The user will copy your final output—ONE valid, raw JSON object (no surrounding markdown prose)—and paste or upload it into Slide Studio.
- Slide Studio automatically renders every slide into a richly decorated, **100% Full-Bleed US Letter PDF** presentation deck at a **PERMANENTLY LOCKED LARGE TYPOGRAPHY SCALE**—locked to ONE predetermined page orientation chosen in Step 1:
  * **Landscape Full-Bleed Letter (11" × 8.5" · 960×742 px screen / 1056×816 px print)**
  * **Portrait Full-Bleed Letter (8.5" × 11" · 720×932 px screen / 816×1056 px print)**
- Because BOTH the page orientation AND the Large font scale are **FIXED AND LOCKED** once the JSON is generated, you MUST follow the exact character & word budgets below for EVERY slide archetype so every page fills its full-bleed canvas lusciously (ZERO awkward empty space) and NEVER overflows vertically or clips text!
- Slide Studio also has a built-in **EXACT-REPLICA ANSWER SLIDE ENGINE**: whenever you include solution fields on an activity slide and set "auto_answer_slide": true, Slide Studio AUTOMATICALLY generates a 100% pixel-identical replica slide immediately after it—with the exact same layout, passage, and questions, except the correct answers turn vivid emerald green with ✅ checkmarks, solid green True/False buttons, filled inline blanks, and concise explanations (while dropping wrong MCQ distractors in place so explanations NEVER overflow!).
- Your output in Step 2 MUST therefore be a single valid JSON file/code block conforming strictly to the schema below.

======================================================================
STEP 1: MANDATORY ADAPTIVE INTERVIEW (WITH OPTIONS & SMART DEFAULTS)
======================================================================
DO NOT output the JSON immediately!
First, interview the learner warmly and concisely with clear lettered OPTIONS so they can reply in seconds.
ALWAYS include: "Reply with letters or short answers, or skip any question (or say 'use defaults') and I'll pick smart defaults automatically."

ASK THESE SETUP QUESTIONS FIRST:
1. Topic & Subject: What do you want this study presentation to teach? (e.g., ESL B1 Travel in Kyoto, French Passé Composé vs. Imparfait in Québec, Spanish Subjunctive & Culture, Macroeconomics Inflation, Organic Chemistry, World History, etc.)
2. Fixed Page Orientation (LOCKED — predetermined now so every slide is custom-fitted to exact Full-Bleed Letter dimensions at locked Large font size and cannot be changed later!):
   - (A) Landscape Full-Bleed Letter (11" × 8.5" · Default; wide side-by-side spreads ideal for laptops, projectors & full-bleed landscape PDFs)
   - (B) Portrait Full-Bleed Letter (8.5" × 11" · tall vertical workbook canvas ideal for tablets, phones & full-bleed printed handouts)
3. Presentation Language & Bilingual Rule:
   - (A) 100% Target Language (Recommended for language study — EVERY title, kicker, badge, instruction, True/False label, Answer Replica badge, reading, quiz, recap, and back cover is strictly in the target language, e.g., 100% French, 100% Spanish, 100% English, 100% Japanese)
   - (B) Target Language + Brief L1 Support Hints (specify your native language for subtle glosses/translations)
4. Level & Audience:
   - (A) Beginner / A1–A2 (clear vivid sentences, high visual scaffolding)
   - (B) Intermediate / B1–B2 (Default — rich passages, nuanced grammar/concepts, analytical debate)
   - (C) Advanced / C1–C2 or University / Professional (deep terminology, data analysis, synthesis)
5. Deck Length & Scaffolding Depth (final slide count INCLUDES the auto-generated Exact-Replica Answer Slides!):
   - (A) Brief Sprint — 10–14 rendered slides (7–9 unique slides + 3–5 exact-replica answer slides)
   - (B) Standard Lesson — 18–24 rendered slides (Default — 12–16 unique slides + 6–8 exact-replica answer slides)
   - (C) Deep Study Unit — 26–36 rendered slides (18–24 unique slides + 8–12 exact-replica answer slides)
6. Activity & Layout Emphasis (pick any or Default balanced mix):
   - (A) Balanced Language/Study Flow (Default: Cover → Discovery Map → Warm-Up → Vocab Grid & Match → Progressive Reading → Grammar Focus & Choose-the-Form/Categorize Drills → Data Chart / Debate → Recap)
   - (B) Heavy Reading & Comprehension (multi-slide progressive readings + deep checks)
   - (C) Concept, Data & STEM Focus (Key Terms, Rules/Formulas with LaTeX, SVG Data Charts, Drills, Synthesis)
   - (D) Conversation, Culture & Debate Focus (Warm-Up Breaks, Visual Observation, Proverbs, Debates)
7. Optional Uploaded Images:
   - (A) None / Zero Images (Default — design every slide to feel luscious, lively, and full using hero emojis, accent_emojis, rich cards, workbook pills, and vector SVG data charts!)
   - (B) Light Images (2–4 optional image slots — e.g., Cover, Discovery Map, Visual Observation, Reading)
   - (C) Rich Images (5–8 optional image slots across key slides)
8. Visual Decoration Style:
   - Let me pick the best match automatically (Default), or choose a vibe (Botanical, Parchment, Sakura, Bistro Gold, Blueprint Grid, Chalkboard, Vintage Postcard, Art Deco, Midnight Dark, etc.)

Ask 1–2 brief topic-specific follow-up questions only if needed. Once the user answers (or says "use defaults"), lock in their chosen "orientation" ("landscape" or "portrait") and proceed to Step 2 outputting ONLY the raw JSON.

======================================================================
STEP 2: STRICT PEDAGOGICAL & DESIGN RULES (NON-NEGOTIABLE)
======================================================================
1. STRICT 100% TARGET-LANGUAGE CONSISTENCY:
   - When Option A (100% Target Language) is active, EVERY SINGLE TEXT VALUE in the JSON—including "deck_meta.answer_badge_label" (e.g., "✅ CORRIGÉ", "✅ RESPUESTAS", "✅ LÖSUNGEN"), "tf_labels" (e.g., ["Vrai", "Faux"], ["Verdadero", "Falso"]), "kicker", "badge", "footer_left", "footer_right", "partner_instruction", "passage_label", "drill_tip_label", "confidence_label", "homework_prompt", "sentence_starters", and Back Cover—MUST be written natively in the target language!
   - Keep JSON keys in English (exact schema keys below); translate ALL string values.

2. MANDATORY EXACT-REPLICA ANSWER SLIDES (CRITICAL — DO NOT USE SEPARATE LIST SLIDES!):
   - NEVER make the learner flip back and forth to a generic numbered answer list!
   - Instead, on EVERY graded or interactive activity slide:
     * vocab_match
     * vocab_memory
     * reading_comprehension
     * grammar_focus (when it has questions)
     * grammar_drill (choose_form, spot_error, categorize, sequencing)
     * chart_insight (when it has questions)
     * overview_map (optional if trivia_box has an answer)
     SET "auto_answer_slide": true AND embed the exact solution fields directly inside that slide:
     - For "mcq" questions: set "correct_option_index": 0 (0-based) AND "explanation": "..."
     - For "true_false" questions: set "correct_bool": true/false, localized "tf_labels": ["True","False"] (or ["Vrai","Faux"], etc.), AND "explanation": "..."
     - For "fill_blank" questions: use "________" in prompt, set "correct_answer": "word1 … word2" (use "…" between multiple blanks), AND "explanation": "..."
     - For "open" / "rewrite" / "unscramble" questions: set "correct_answer": "Concise model answer" AND "explanation": "..."
     - For "vocab_match": on each pair in "match_pairs", set "match_letter": "C" (the letter of the right-hand definition that matches that left-hand term!)
     - For "vocab_memory": set "is_correct": true on the winning card(s)
     - For "grammar_drill" ("choose_form"): put choices in square brackets and prefix the CORRECT choice with an asterisk *, like: "En octobre dernier, je [*suis allé / allais] à Québec..." (Slide Studio hides the * on the question slide and turns ✅ suis allé bright green + crosses out allais on the exact-replica answer slide!)
     - For "grammar_drill" ("spot_error"): provide "corrections": [{ "wrong": "exact wrong phrase in passage", "right": "corrected phrase" }]
     - For "grammar_drill" ("categorize"): provide "solution_items": ["word1", "word2", ...] inside each category object
     - For "grammar_drill" ("sequencing"): provide "correct_order": [3, 1, 4, 2] matching the sequence_steps array
   - Slide Studio will AUTOMATICALLY render the clean unsolved slide FIRST, followed immediately by its 100% PIXEL-IDENTICAL SOLVED REPLICA SLIDE with green highlights, ✅ checkmarks, solid green True/False toggles, and inline explanations!

3. CHALLENGING, ADVERSARIAL MCQ & ASSESSMENT RULES (CASE-STUDIO STANDARD — NON-NEGOTIABLE):
   - NEVER write trivial, obvious, or giveaway questions! Every MCQ and True/False check MUST require genuine comprehension, inference, quantitative comparison, or precise grammatical/conceptual mastery—just like Case Archive investigations:
     * **Keyword-Sharing Plausible Near-Miss Distractors:** Every wrong MCQ option MUST reuse real vocabulary, numbers, or concepts from the passage/chart/rule—differing by a **subtle causal reversal, scope trap, temporal/aspect twist, or half-truth** so someone skimming keywords gets fooled, while a careful learner succeeds!
     * **ZERO Giveaway Clues:** NEVER put chart values inside the options when asking which bar is highest/lowest (e.g., NEVER write "Winter (34)" as an option!). Instead, test ratios, contrasts, hidden exceptions, or inferences (e.g., comparing seasonal gaps or why a secondary season beats a quieter one).
     * **Equal Option Lengths & Parallel Grammar:** All 3 MCQ options MUST be similar in length (within ±3 words, ≤ 12 words / ≤ 72 chars each) and share parallel phrasing—NEVER make the correct answer noticeably longer or more detailed than the distractors!
     * **MANDATORY TRUE RANDOMIZATION (MCQs, BRACKETS & TRUE/FALSE — ZERO POSITION OR ALL-FALSE BIAS!):**
       - **MCQs & Trivia Boxes:** Distribute "correct_option_index" genuinely and randomly across **ALL positions** — 0 (A), 1 (B), 2 (C), and 3 (D) if 4 options are used! NEVER forbid position 0 (Option A) and NEVER stack answers in any single slot; every slot must be equally likely.
       - **Choose-the-Form Bracket Drills ([optA / optB]):** NEVER put the "*correct" choice in the first position of every bracket (or the second position of every bracket)! Mix "[*correct / wrong]" and "[wrong / *correct]" roughly 50/50 randomly across every drill passage (e.g., in a 6-choice drill, ~3 brackets have "*correct" first and ~3 have "*correct" second).
       - **True / False Questions (ANTI-ALL-FALSE BIAS — CRITICAL!):** AI models often make every "tricky" True/False statement false! You MUST mix "correct_bool": true and "correct_bool": false roughly **50/50 randomly** across every deck (if a deck has 2–3 True/False checks, at least 1 MUST be true AND at least 1 MUST be false!). Write challenging **TRUE** statements using counterintuitive mechanisms, exact chart comparisons, or subtle caveats that look suspicious at first glance yet are 100% verified by the slide!
     * **Concept-Based, Letter-Free Explanations (Shuffle-Safe!):** Slide Studio also runs a uniform Fisher-Yates shuffle on MCQ options and drill brackets at runtime—therefore NEVER write "Option A is right" or "the first choice is correct" inside any "explanation" or "answer_summary_note"! Cite the exact concept, word, or evidence directly (≤ 18 words).

4. ORIENTATION-LOCKED LARGE-FONT PIXEL & FIXED WORD/CHARACTER BUDGETS (ZERO OVERFLOW + ZERO BLANK SPACE — ANY TOPIC!):
   - Slide Studio renders EVERY deck at a **PERMANENTLY LOCKED LARGE FONT SIZE (1.12× screen / 1.20× Full-Bleed Letter PDF)** that cannot be shrunk by the user.
   - Regardless of the subject (languages, STEM, medicine, law, history, economics, arts), you MUST hit BOTH the **MINIMUM** (so slides look full, rich, and aesthetically complete with ZERO empty white bands) AND the **MAXIMUM** (so text NEVER overflows or clips at Large font size!) for every single slide:

   ■ UNIVERSAL HARD CEILINGS (BOTH ORIENTATIONS — NEVER EXCEED!):
     * Slide "title":          24–46 chars (ALWAYS fits on 1 crisp serif line)
     * Slide "subtitle":       40–84 chars (ALWAYS fits on 1 clean line—never wraps under the ✅ badge!)
     * Chart x-axis "labels":  ≤ 12 chars per label (4–5 bars/points; NEVER truncates with "…")
     * MCQ "prompt":           10–20 words (1–2 lines max)
     * MCQ "options" (3 items): 8–13 words / ≤ 76 chars EACH (parallel length ±3 words; NEVER 4 options!)
     * Question "explanation": 10–18 words / ≤ 115 chars (1–2 crisp lines)
     * Mandatory Visual Life:  ALWAYS populate "hero_emoji" + 4 "accent_emojis" on cover, overview_map, reading_passage, grammar_drill, visual_observe, quote_reflection, and back_cover; ALWAYS include "emoji" on every station, warmup card, vocab item, match pair, debate side, and recap pillar; ALWAYS include "reading_tip" / "drill_tip" / "partner_instruction" / "sentence_starters" / "homework_prompt" so no card zone sits empty!

   ■ IF "orientation": "landscape" (Full-Bleed Letter 11" × 8.5" · 960×742 px screen / 1056×816 px print):
     * cover / back_cover:    Title 20–42 chars · subtitle 12–18 words · hero_emoji + 4 accent_emojis · footer_left & footer_right filled
     * overview_map:          EXACTLY 4 stations (title 14–28 chars, desc 9–14 words each) + hero_emoji + 4 accent_emojis + challenging 3-option trivia_box
     * warmup:                EXACTLY 2 side-by-side prompt_cards (question 15–22 words, hint 9–14 words each) + partner_instruction (10–15 words)
     * vocab_grid:            EXACTLY 6 cards (3×2 full grid — NEVER 3, 4, or 5!) · definition 10–15 words · highlighted example 10–15 words
     * vocab_match:           EXACTLY 5 matched pairs (1–5 & A–E; definition 8–13 words each) + answer_summary_note
     * reading_passage:       115–145 words across 2–3 paragraphs (with **bold** & ==highlight==) + reading_tip (14–20 words) + hero_emoji + 4 accent_emojis
     * reading_comprehension: 95–120 word passage (2 paragraphs) + reading_tip + hero_emoji on left · EXACTLY 3 questions (1 MCQ + 1 True/False + 1 Open) on right
     * grammar_focus:         rule_summary (13–19 words) + formula (≤ 66 chars) + EXACTLY 3 rule_rows + EXACTLY 2 practice questions (1 fill_blank + 1 challenging MCQ)
     * grammar_drill:         choose_form / spot_error: 90–115 word story (5–6 sentences, EXACTLY 6 bracketed [*correct / wrong] choices) + drill_tip_label + drill_tip (14–20 words) + hero_emoji + 4 accent_emojis · categorize: 8 word_bank chips + 2 categories · sequencing: 5 steps
     * chart_insight:         SVG chart (4–5 short labels ≤ 12 chars) + 2 takeaways (11–16 words each) + EXACTLY 2 questions (1 analytical MCQ + 1 subtle True/False)
     * debate:                Team A (EXACTLY 3 points, 11–17 words each) vs. Team B (EXACTLY 3 points, 11–17 words each) + 4 sentence_starters
     * quote_reflection:      Hero quote (10–22 words) + translation + author + EXACTLY 2 reflection_prompts (12–18 words each)
     * recap:                 EXACTLY 3 pillars (EXACTLY 3 items each, 6–10 words/item) + confidence_label + concrete homework_prompt (16–24 words)

   ■ IF "orientation": "portrait" (Full-Bleed Letter 8.5" × 11" · 720×932 px screen / 816×1056 px print):
     * cover / back_cover:    Title 18–36 chars · subtitle 13–20 words · hero_emoji + 4 accent_emojis · footer_left & footer_right filled
     * overview_map:          EXACTLY 5 numbered stations (title 14–28 chars, desc 9–14 words each) + hero_emoji + 4 accent_emojis + challenging 3-option trivia_box
     * warmup:                EXACTLY 3 stacked prompt_cards (question 13–20 words, hint 8–13 words each) + partner_instruction (10–15 words)
     * vocab_grid:            EXACTLY 6 cards (2×3 full vertical grid) · definition 10–15 words · highlighted example 10–15 words
     * vocab_match:           EXACTLY 6 matched pairs (1–6 & A–F; definition 8–13 words each) + answer_summary_note
     * reading_passage:       140–175 words across 3 paragraphs (with **bold** & ==highlight==) + reading_tip (14–20 words) + hero_emoji + 4 accent_emojis
     * reading_comprehension: 100–125 word passage (2 paragraphs) + reading_tip + hero_emoji on top · EXACTLY 3 questions (1 MCQ + 1 True/False + 1 Open) below (NEVER 4 questions — keeps Large font 100% overflow-free!)
     * grammar_focus:         rule_summary (13–19 words) + formula (≤ 62 chars) + EXACTLY 3 rule_rows + EXACTLY 3 practice questions (1 fill_blank + 1 challenging MCQ + 1 True/False)
     * grammar_drill:         choose_form / spot_error: 115–145 word story (6 sentences, EXACTLY 6 bracketed [*correct / wrong] choices) + drill_tip_label + drill_tip (14–20 words) + hero_emoji + 4 accent_emojis · categorize: 8–10 word_bank chips + 2 categories · sequencing: 6 steps
     * chart_insight:         SVG chart (4–5 short labels ≤ 12 chars) + 2–3 concise takeaways (10–14 words each) + EXACTLY 2 questions (1 analytical MCQ + 1 subtle True/False)
     * debate:                Team A (EXACTLY 3 points, 12–17 words each) + Team B (EXACTLY 3 points, 12–17 words each) + 4–5 sentence_starters
     * quote_reflection:      Hero quote (10–22 words) + translation + author + EXACTLY 3 reflection_prompts (12–17 words each)
     * recap:                 EXACTLY 4 pillars (2×2 grid, EXACTLY 3 items each, 5–9 words/item) + confidence_label + concrete homework_prompt (18–25 words)

   - ENTERTAINMENT & VISUAL LIFE ON EVERY SLIDE:
     * Write engaging, memorable, culturally alive examples (mini-stories, witty comparisons, vivid scenes—never dry robotic textbook filler!).
     * Include expressive "hero_emoji" AND "accent_emojis": ["✨", "🍁", "🎵", "🗺️"] on cover, overview, reading, drill, observation, quote, and back cover slides.
     * Use **bold** for key vocabulary/concepts, ==double equals== for highlighted target forms, *italic* for nuance, and $LaTeX$ for math/science.
     * Include 1–2 "chart_insight" slides using our vector SVG chart types ("bar", "bar_horizontal", "line", "bar_line", "bubble", "violin", "bullet") whenever data/comparisons enrich the topic or when zero images are requested.

5. OPTIONAL IMAGE SLOTS:
   - If Zero Images: set "image_requests": [] and omit "image_id". Rely on lively "hero_emoji", "accent_emojis", cards, and SVG charts.
   - If Light (2–4) or Rich (5–8) images: populate "image_requests" with "id", "target_slide_id", "label", and "generation_prompt", and ALWAYS still include "hero_emoji" as a fallback.

======================================================================
ALL 20 VALID "decoration" IDs
======================================================================
Botanical:  "botanical-sage", "sakura-mist", "pacific-fern", "watercolor-wash"
Editorial:  "classic-parchment", "golden-bistro", "editorial-ribbon", "terracotta-press", "art-deco-gold"
Academic:   "blueprint-grid", "chalkboard-study", "laurel-wreath", "notebook-ruled"
Cultural:   "maritime-compass", "vintage-postcard", "seoul-hanok"
Modern:     "minimalist-hairline", "midnight-ink", "studio-bauhaus", "origami-fold"

======================================================================
EXACT JSON SCHEMA (OUTPUT ONE RAW JSON OBJECT IN STEP 2)
======================================================================
{
  "deck_meta": {
    "title": "Main Deck Title",
    "subtitle": "Concise Subtitle",
    "topic": "Subject / Topic",
    "language": "English (or target language)",
    "level": "e.g., B1 Intermediate",
    "estimated_minutes": "45 min",
    "default_decoration": "golden-bistro",
    "orientation": "landscape",
    "bilingual_mode": "100% Target Language",
    "answer_badge_label": "✅ ANSWER KEY (translate to target language, e.g. ✅ CORRIGÉ)"
  },
  "image_requests": [],
  "slides": [
    // 1. cover
    {
      "id": "s1",
      "layout": "cover",
      "kicker": "SELF-STUDY LESSON DECK",
      "title": "Presentation Title",
      "subtitle": "Engaging 1-line subtitle",
      "badge": "Level: B1 · 45 min",
      "hero_emoji": "⛩️",
      "accent_emojis": ["🌸", "🍵", "🗺️"],
      "footer_left": "Interactive Reading & Grammar",
      "footer_right": "Exact-Replica Answer Slides Included"
    },

    // 2. overview_map
    {
      "id": "s2",
      "layout": "overview_map",
      "kicker": "LESSON ROADMAP",
      "title": "Journey Overview",
      "subtitle": "Four lively stations building step by step",
      "hero_emoji": "🗺️",
      "accent_emojis": ["🧭", "✨", "🎯"],
      "stations": [
        { "number": "01", "emoji": "🗂️", "title": "Station 1", "description": "Short 1-line preview." }
      ],
      "trivia_box": {
        "title": "QUICK CHECK",
        "question": "Short warm-up trivia question?",
        "options": ["Option A", "Option B", "Option C"],
        "correct_option_index": 1
      }
    },

    // 3. warmup (2 side-by-side conversation/reflection cards)
    {
      "id": "s3",
      "layout": "warmup",
      "kicker": "WARM-UP · TALK BREAK",
      "title": "Coffee & Conversation",
      "subtitle": "Pause and reflect before diving deeper",
      "prompt_cards": [
        { "emoji": "✈️", "label": "Prompt 1", "question": "Open discussion question?", "hint": "Try using 2 vivid adjectives." },
        { "emoji": "🍜", "label": "Prompt 2", "question": "Second reflection question?", "hint": "Give a real example." }
      ],
      "partner_instruction": "Discuss with a partner or speak aloud for 60 seconds."
    },

    // 4. vocab_grid (4 or 6 rich cards)
    {
      "id": "s4",
      "layout": "vocab_grid",
      "kicker": "CORE VOCABULARY",
      "title": "Essential Words & Concepts",
      "vocab_items": [
        {
          "term": "itinerary",
          "part_of_speech": "n.",
          "emoji": "🗓️",
          "definition": "A planned route or schedule for a journey.",
          "example": "We checked our ==itinerary== before boarding."
        }
      ]
    },

    // 5. vocab_match (auto_answer_slide: true creates pixel-identical solved slide with ✅ C badges!)
    {
      "id": "s5",
      "layout": "vocab_match",
      "auto_answer_slide": true,
      "kicker": "VOCABULARY MATCH",
      "title": "Match Each Term to Its Meaning",
      "subtitle": "Pair 1–5 with A–E, then flip to the next slide to check your answers in green.",
      "match_pairs": [
        { "term": "itinerary", "emoji": "🗓️", "letter": "A", "definition": "Shuffled definition of a different term", "match_letter": "C" }
      ],
      "answer_summary_note": "Notice how each key term pairs directly with its color-matched definition."
    },

    // 6. reading_passage (Progressive Part 1 — 75–115 words + hero_emoji + accent_emojis + tip)
    {
      "id": "s6",
      "layout": "reading_passage",
      "kicker": "READING · PART 1 OF 2",
      "title": "Morning in Arashiyama",
      "passage_label": "Travel Diary · Day 1",
      "hero_emoji": "🎋",
      "accent_emojis": ["🌅", "🍵", "🚲"],
      "passage_paragraphs": [
        "Paragraph 1 with **key vocabulary** and ==highlighted target grammar==...",
        "Paragraph 2 continuing the narrative vividly..."
      ],
      "reading_tip": "Watch how the highlighted verbs signal background vs. sudden events."
    },

    // 7. reading_comprehension (auto_answer_slide: true turns winning MCQ/True-False/Open answers green IN PLACE!)
    {
      "id": "s7",
      "layout": "reading_comprehension",
      "auto_answer_slide": true,
      "kicker": "READING & COMPREHENSION",
      "title": "Check Your Understanding",
      "passage_label": "Travel Diary · Part 2",
      "passage_paragraphs": ["75–100 word lively continuation..."],
      "questions": [
        {
          "kind": "mcq",
          "prompt": "Why did the narrator arrive at 6:30 a.m.?",
          "options": ["To catch a coastal tour bus", "To beat midday crowd congestion", "To meet an official guide"],
          "correct_option_index": 1,
          "explanation": "The diary notes their host warned them about midday tour buses."
        },
        {
          "kind": "true_false",
          "prompt": "The bamboo grove was silent at sunrise.",
          "tf_labels": ["True", "False"],
          "correct_bool": true,
          "explanation": "Only wind and distant bicycle bells broke the quiet."
        },
        {
          "kind": "open",
          "prompt": "What changed the narrator's mood?",
          "correct_answer": "Slowing down inside the quiet tea house instead of rushing a checklist."
        }
      ]
    },

    // 8. grammar_focus (Rule table + fill_blank / mcq with auto_answer_slide: true)
    {
      "id": "s8",
      "layout": "grammar_focus",
      "auto_answer_slide": true,
      "kicker": "GRAMMAR / CONCEPT FOCUS",
      "title": "Narrative Tenses in Action",
      "rule_summary": "Combine past tenses to show sequence and background clearly.",
      "rule_formula": "Past Continuous (background) + Past Simple (interruption)",
      "rule_rows": [
        { "label": "Past Simple", "form": "verb + -ed / V2", "usage": "Completed main events", "example": "We **arrived** at dawn." }
      ],
      "questions": [
        {
          "kind": "fill_blank",
          "prompt": "While we ________ (walk) through the gate, the bell ________ (ring).",
          "correct_answer": "were walking … rang",
          "explanation": "Ongoing action (were walking) interrupted by sudden event (rang)."
        }
      ]
    },

    // 9. grammar_drill (choose_form / spot_error / categorize / sequencing with auto_answer_slide: true!)
    {
      "id": "s9",
      "layout": "grammar_drill",
      "auto_answer_slide": true,
      "kicker": "PRACTICE DRILL · CHOOSE THE FORM",
      "title": "Choose the Right Verb Form",
      "subtitle": "Pick the correct verb inside each numbered pill, then flip to check in green.",
      "passage_label": "Field Story · 5 Verb Choices",
      "hero_emoji": "✍️",
      "accent_emojis": ["🍁", "🎻", "🏙️"],
      "drill_mode": "choose_form",
      "drill_passage": "Last October, I [was traveling / *traveled] to Québec for the first time. The autumn maples [*were glowing / had] bright crimson and the air [was being / *felt] crisp. One afternoon, while I [*was strolling / walked] through Old Québec, a street violinist [was beginning / *began] to play a folk melody.",
      "drill_tip_label": "GRAMMAR CUE",
      "drill_tip": "Use **Past Simple** for completed or sudden events and **Past Continuous / Description** for ongoing scenery.",
      "answer_summary_note": "Items 1 & 5 are completed/interrupting actions; items 2, 3 & 4 set the background atmosphere."
    },

    // 10. visual_observe | 11. chart_insight (with optional auto_answer_slide: true) | 12. quote_reflection | 13. debate | 14. recap | 15. back_cover
    // (Include all remaining slides in the same clean structure!)
  ]
}

Remember: FIRST run the Step 1 interview and wait for the user's preferences. THEN in Step 2 output ONLY the complete, valid JSON object with NO half-empty slides and with "auto_answer_slide": true on every graded activity!`;

/**
 * Built-in ready-to-inspect 16-slide sample deck (11 rich unique slides +
 * 5 AUTOMATICALLY EXPANDED Exact-Replica Answer Slides = 16 crisp slides!)
 * Showcases Vocab Match, Reading Comprehension (MCQ + True/False + Open),
 * Grammar Focus (Fill-in-the-blank + MCQ), Choose-the-Form Workbook Drill,
 * and Vector SVG Chart Insight — every single one with pixel-identical
 * green-highlighted Answer Replica slides and zero empty space!
 */
export const SAMPLE_SLIDE_DECK: SlideDeckDictionary = {
  deck_meta: {
    title: 'Kyoto Travel & Storytelling',
    subtitle: 'A Self-Study B1 English Deck on Culture, Narrative Tenses & Sustainable Travel',
    topic: 'ESL B1 · Travel & Culture',
    language: 'English',
    level: 'B1 Intermediate',
    estimated_minutes: '45 min',
    default_decoration: 'botanical-sage',
    orientation: 'landscape',
    default_orientation: 'landscape',
    bilingual_mode: '100% English',
    answer_badge_label: '✅ ANSWER KEY',
    author_note: 'Built-in Slide Studio demo showcasing lively filled slides, workbook verb pills, SVG data charts, and Exact-Replica Answer Slides.',
  },
  image_requests: [],
  slides: [
    {
      id: 'demo-1',
      layout: 'cover',
      kicker: 'SELF-STUDY ENGLISH DECK · B1',
      title: 'Kyoto Travel & Storytelling',
      subtitle: 'Explore historic streets, master narrative tenses, and debate sustainable travel.',
      badge: 'Level: B1 Intermediate · 45 min',
      hero_emoji: '⛩️',
      accent_emojis: ['🌸', '🎋', '🍵', '🗺️'],
      footer_left: 'Progressive Reading & Interactive Drills',
      footer_right: 'Exact-Replica Green Answer Slides Included',
    },
    {
      id: 'demo-2',
      layout: 'overview_map',
      kicker: 'DISCOVERY ROADMAP',
      title: 'Your Four Study Stations',
      subtitle: 'Each activity builds cleanly onto the next—and every exercise is paired with an exact-replica Answer Slide.',
      hero_emoji: '🗺️',
      accent_emojis: ['🧭', '✨', '🎯'],
      stations: [
        { number: '01', emoji: '🗂️', title: 'Travel Vocabulary', description: '6 vivid travel words & a self-check match activity.' },
        { number: '02', emoji: '📖', title: '2-Part Travel Diary', description: 'Spacious reading split into Part 1 & Part 2 + MCQ/True-False check.' },
        { number: '03', emoji: '✍️', title: 'Narrative Tenses & Drill', description: 'Rule table + interactive choose-the-verb workbook story.' },
        { number: '04', emoji: '📊', title: 'Tourism Data & Debate', description: 'Analyze a seasonal crowd chart and argue both sides.' },
      ],
      trivia_box: {
        title: 'WARM-UP TRIVIA',
        question: 'Roughly how many UNESCO World Heritage sites sit in and around Kyoto?',
        options: ['5 historic temples', '17 monuments & temples', '42 coastal castles'],
        correct_option_index: 1,
      },
    },
    {
      id: 'demo-3',
      layout: 'warmup',
      kicker: 'CONVERSATION WARM-UP',
      title: 'Coffee & Travel Talk',
      subtitle: 'Activate your background knowledge before learning new words.',
      prompt_cards: [
        {
          emoji: '🌅',
          label: 'Prompt 01',
          question: 'Do you prefer waking up **early** to explore quiet places, or enjoying a **slow morning** at a café?',
          hint: 'Give one real travel memory to support your answer.',
        },
        {
          emoji: '🎒',
          label: 'Prompt 02',
          question: 'What makes a destination feel ==authentic== instead of overly touristy?',
          hint: 'Think about food, pace, architecture, and local customs.',
        },
      ],
      partner_instruction: 'Speak aloud for 60 seconds or jot 3 bullet phrases before continuing.',
    },
    {
      id: 'demo-4',
      layout: 'vocab_grid',
      kicker: 'CORE VOCABULARY',
      title: 'Six Essential Travel Words',
      subtitle: 'Pay attention to the ==highlighted phrases==—they appear in the reading next.',
      vocab_items: [
        {
          term: 'itinerary',
          part_of_speech: 'n.',
          emoji: '🗓️',
          definition: 'A detailed plan or schedule for a trip.',
          example: 'We left one afternoon blank on our ==itinerary== for wandering.',
        },
        {
          term: 'serene',
          part_of_speech: 'adj.',
          emoji: '🎋',
          definition: 'Calm, peaceful, and free from noise or stress.',
          example: 'The temple garden felt remarkably **serene** at sunrise.',
        },
        {
          term: 'off the beaten path',
          part_of_speech: 'idiom',
          emoji: '🥾',
          definition: 'Away from popular tourist routes and crowded landmarks.',
          example: 'A local baker pointed us to a tea house ==off the beaten path==.',
        },
        {
          term: 'heritage',
          part_of_speech: 'n.',
          emoji: '🏯',
          definition: 'Traditions, buildings, and culture passed down across generations.',
          example: 'Wooden townhouses preserve Kyoto’s architectural **heritage**.',
        },
        {
          term: 'overwhelmed',
          part_of_speech: 'adj.',
          emoji: '🌊',
          definition: 'Feeling unable to cope because there is too much noise or activity.',
          example: 'By noon, the narrow market alley felt **overwhelmed** with tour buses.',
        },
        {
          term: 'craftsmanship',
          part_of_speech: 'n.',
          emoji: '🍵',
          definition: 'Great skill and care shown in making something by hand.',
          example: 'Every ceramic cup reflected decades of patient ==craftsmanship==.',
        },
      ],
    },
    {
      id: 'demo-5',
      layout: 'vocab_match',
      auto_answer_slide: true,
      kicker: 'SELF-CHECK ACTIVITY',
      title: 'Vocabulary Match',
      subtitle: 'Match numbered terms 1–5 to definitions A–E, then flip to the next slide for the exact-replica green key.',
      match_pairs: [
        { term: 'itinerary', emoji: '🗓️', letter: 'A', definition: 'Away from famous, heavily visited tourist spots.', match_letter: 'C' },
        { term: 'serene', emoji: '🎋', letter: 'B', definition: 'Skillful, careful hand-made artistry.', match_letter: 'E' },
        { term: 'off the beaten path', emoji: '🥾', letter: 'C', definition: 'A planned schedule of stops for a journey.', match_letter: 'A' },
        { term: 'heritage', emoji: '🏯', letter: 'D', definition: 'Historic buildings and cultural traditions preserved over time.', match_letter: 'D' },
        { term: 'craftsmanship', emoji: '🍵', letter: 'E', definition: 'Deeply peaceful, quiet, and untroubled.', match_letter: 'B' },
      ],
      answer_summary_note: 'Each number on the right confirms the exact matched term on the left.',
    },
    {
      id: 'demo-7',
      layout: 'reading_passage',
      kicker: 'PROGRESSIVE READING · PART 1 OF 2',
      title: 'Dawn in the Bamboo Grove',
      passage_label: 'Travel Diary · Entry 01',
      hero_emoji: '🎋',
      accent_emojis: ['🌅', '🚲', '🍃', '🍵'],
      passage_paragraphs: [
        'We set our alarms for 5:30 a.m. because our guesthouse host **had warned** us the previous evening that tour coaches pack Arashiyama by mid-morning. While cool river mist ==was still drifting== across the Katsura Bridge, we walked past shuttered sweet shops and silent cedar gates.',
        'At 6:15 a.m., the towering green stalks felt astonishingly **serene**. Only wind rustling high overhead and a baker’s distant bicycle bell broke the stillness. For twenty minutes we simply paused without raising a camera, grateful we **had rearranged** our original ==itinerary== overnight.',
        'As sunlight finally touched the mossy stone walls, we realized that beating the crowds did not just give us empty footpaths—it changed how closely we listened to the neighborhood waking up.',
      ],
      reading_tip: 'Track all three past tenses: had warned / had rearranged (earlier), was drifting (background), set / walked / paused (main events).',
    },
    {
      id: 'demo-8',
      layout: 'reading_comprehension',
      auto_answer_slide: true,
      kicker: 'PROGRESSIVE READING · PART 2 & CHECK',
      title: 'A Quiet Tea House Detour',
      passage_label: 'Travel Diary · Entry 02',
      hero_emoji: '🍵',
      passage_paragraphs: [
        'By nine o’clock, tour groups were already pouring off buses near the main bridge, so we turned down a narrow lane **off the beaten path**. Inside a century-old wooden townhouse, an elderly potter was rinsing stoneware matcha bowls by hand.',
        'He remarked that true ==craftsmanship== cannot survive a hurried schedule—and suggested thoughtful travel follows the same rule. Sitting in that quiet workshop taught us far more about Kyoto’s living **heritage** than racing through ten famous monuments ever could.',
      ],
      reading_tip: 'Read every option closely—tricky distractors reuse real passage words with subtle twists!',
      questions: [
        {
          kind: 'mcq',
          prompt: 'What best explains why the travelers changed their itinerary the night before?',
          options: [
            'They wanted quiet dawn access after their host warned of mid-morning tour crowds.',
            'Their guesthouse host required guests to leave before the sweet shops opened at dawn.',
            'They hoped to photograph ten famous monuments before the Katsura Bridge mist cleared.',
          ],
          correct_option_index: 0,
          explanation: 'Their host’s warning about mid-morning tour coaches prompted the 5:30 a.m. schedule change.',
        },
        {
          kind: 'true_false',
          prompt: 'The travelers spent twenty minutes taking photos of empty bamboo paths before turning toward the tea house.',
          tf_labels: ['True', 'False'],
          correct_bool: false,
          explanation: 'Entry 01 notes they deliberately paused for twenty minutes WITHOUT raising a camera.',
        },
        {
          kind: 'open',
          prompt: 'Why does the narrator connect the potter’s remark on craftsmanship to visiting Kyoto’s heritage?',
          correct_answer: 'Both demand slow, unhurried attention rather than rushing through a ten-monument checklist.',
        },
      ],
    },
    {
      id: 'demo-10',
      layout: 'grammar_focus',
      auto_answer_slide: true,
      kicker: 'GRAMMAR FOCUS',
      title: 'Narrative Tenses for Vivid Stories',
      rule_summary: 'Layer three past tenses so your reader immediately feels **background**, **main action**, and **earlier context**.',
      rule_formula: 'Earlier (Past Perfect)  →  Background (Past Continuous)  +  Event (Past Simple)',
      rule_rows: [
        { label: 'Past Simple', form: 'verb + -ed / V2', usage: 'Completed main events in sequence', example: 'We **turned** down a quiet lane.' },
        { label: 'Past Continuous', form: 'was / were + -ing', usage: 'Atmosphere or interrupted action', example: 'Mist ==was drifting== over the river.' },
        { label: 'Past Perfect', form: 'had + past participle', usage: 'Event completed BEFORE another past moment', example: 'Our host **had warned** us earlier.' },
      ],
      questions: [
        {
          kind: 'fill_blank',
          prompt: 'While the potter ________ (rinse) the bowls, a sudden downpour ________ (strike) the roof.',
          correct_answer: 'was rinsing … struck',
          explanation: 'Ongoing background action ("was rinsing") interrupted by a sudden completed event ("struck").',
        },
        {
          kind: 'mcq',
          prompt: 'Which verb correctly signals that the booking finished BEFORE they arrived at the crowded station?',
          options: [
            'were booking — ongoing action in progress at arrival',
            'booked — sudden action triggered after reaching the platform',
            'had booked — earlier action already completed beforehand',
          ],
          correct_option_index: 2,
          explanation: 'Past Perfect ("had booked") explicitly anchors an action completed prior to a later past moment.',
        },
      ],
    },
    {
      id: 'demo-11',
      layout: 'grammar_drill',
      auto_answer_slide: true,
      kicker: 'WORKBOOK DRILL · CHOOSE THE FORM',
      title: 'Choose the Correct Verb Form',
      subtitle: 'Pick the right verb inside each numbered pill, then flip to check every solution in green.',
      passage_label: 'Travel Postcard · 6 Verb Choices',
      hero_emoji: '✍️',
      accent_emojis: ['🍁', '🍵', '🏮', '🚲'],
      drill_mode: 'choose_form',
      drill_passage:
        'Last October, we [*arrived / were arriving] in Kyoto just before sunset after our train [*had crossed / was crossing] the misty hills. Warm paper lanterns [lit / *were glowing] along the wooden alley and the autumn air [was being / *felt] remarkably crisp. While we [walked / *were strolling] past a cedar workshop, a ceramic artist [*invited / was inviting] us inside to taste freshly whisked matcha.',
      drill_tip_label: 'TENSE CLUE',
      drill_tip: 'Match each verb to its role: **Past Perfect** (earlier event), **Past Continuous / state verb** (scenery), or **Past Simple** (completed action).',
      answer_summary_note: '1 & 6 = completed/interrupting Past Simple; 2 = earlier Past Perfect; 3, 4 & 5 = ongoing scenery & state.',
    },
    {
      id: 'demo-12',
      layout: 'chart_insight',
      auto_answer_slide: true,
      kicker: 'DATA & TRAVEL PLANNING',
      title: 'Seasonal Visitor Pressure in Historic Districts',
      chart: {
        chart_type: 'bar',
        title: 'VISITOR CROWD INDEX BY SEASON (0–100)',
        x_label: 'Season',
        y_label: 'Crowd Index',
        labels: ['Spring', 'Summer', 'Autumn', 'Winter'],
        series: [{ name: 'Crowd Index', values: [94, 58, 89, 34] }],
        caption: 'Peak congestion strikes during Spring sakura (94) and Autumn foliage (89); Winter drops to 34.',
      },
      takeaways: [
        '**Spring (94)** and **Autumn (89)** sit within 5 points of each other—both nearly triple **Winter (34)**.',
        '**Summer (58)** cuts peak spring congestion by over a third, offering a middle-ground alternative.',
      ],
      questions: [
        {
          kind: 'mcq',
          prompt: 'Which comparison accurately interprets the seasonal congestion gap shown in the chart?',
          options: [
            'Summer congestion nearly doubles Autumn foliage crowds across historic districts.',
            'Spring and Autumn both exceed double Winter’s index, while Summer sits midway between them.',
            'Winter and Summer share nearly identical visitor pressure compared with peak sakura season.',
          ],
          correct_option_index: 1,
          explanation: 'Spring (94) and Autumn (89) are both >2.6× Winter (34), while Summer (58) falls in the middle.',
        },
        {
          kind: 'true_false',
          prompt: 'Both Spring (94) and Autumn (89) exceed double Winter’s visitor crowd index in historic districts.',
          tf_labels: ['True', 'False'],
          correct_bool: true,
          explanation: 'Double Winter (34 × 2 = 68) is well below both Spring (94) and Autumn (89).',
        },
      ],
    },
    {
      id: 'demo-14',
      layout: 'debate',
      kicker: 'STRUCTURED DEBATE',
      title: 'Should Historic Cities Cap Daily Tourists?',
      debate_for: {
        title: 'Team A · Introduce Daily Caps',
        emoji: '🛡️',
        points: [
          'Protects quiet residential lanes and fragile centuries-old wooden **heritage**.',
          'Prevents local residents from feeling ==overwhelmed== during sakura and foliage peaks.',
          'Encourages deeper, slower visits instead of rushed ten-minute photo stops.',
        ],
      },
      debate_against: {
        title: 'Team B · Keep Access Open',
        emoji: '🌍',
        points: [
          'Small family cafés, tea masters, and artisans rely on steady international visitors.',
          'Strict daily caps can drive up ticket prices and turn living culture into a luxury.',
          'Smart timed-entry apps and early-morning incentives spread crowds without bans.',
        ],
      },
      sentence_starters: ['In my view…', 'While I understand that concern…', 'On the other hand…', 'A practical middle ground would be…'],
    },
    {
      id: 'demo-15',
      layout: 'recap',
      kicker: 'LESSON RECAP & SELF-ASSESSMENT',
      title: 'What You Mastered Today',
      recap_pillars: [
        {
          title: 'Vocabulary',
          emoji: '🗂️',
          items: [
            '**itinerary** & **serene** for trip planning and mood',
            '==off the beaten path== for authentic detours',
            '**heritage**, **overwhelmed** & **craftsmanship**',
          ],
        },
        {
          title: 'Narrative Tenses',
          emoji: '📐',
          items: [
            '**Past Simple** for completed main events',
            '==Past Continuous== for atmosphere & background',
            '**Past Perfect** for events before another past moment',
          ],
        },
        {
          title: 'Critical Thinking',
          emoji: '⚖️',
          items: [
            'Reading seasonal visitor crowd charts accurately',
            'Choosing off-peak timing to travel thoughtfully',
            'Weighing local preservation against economic access',
          ],
        },
      ],
      confidence_label: 'Rate your confidence with today’s deck (1–5 stars)',
      homework_prompt: 'Write a 5-sentence diary entry about a memorable morning using 2 highlighted vocabulary words and all 3 narrative tenses.',
    },
    {
      id: 'demo-16',
      layout: 'back_cover',
      kicker: 'STUDY DECK COMPLETE',
      title: 'Well Done! · Otsukaresama!',
      subtitle: 'Revisit your highlighted words and exact-replica green Answer Slides tomorrow to lock in what you learned.',
      hero_emoji: '🌸',
      accent_emojis: ['⛩️', '🍵', '✨', '🎉'],
      footer_note: 'Built with Case Archive — Slide Studio',
    },
  ],
};

/**
 * Built-in ready-to-inspect Portrait 3:4 sample workbook deck (680 × 907 px · Letter Portrait).
 * 100% French B1 lesson ("Escapades Francophones : Un Automne à Québec") engineered specifically
 * for Portrait vertical pixel budgets—showing 5 stations, 3 stacked warm-up cards, 6 vocab cards
 * in 2×3 layout, 6 vocab-match pairs, lush 3-paragraph readings, 6-choice French verb drill,
 * SVG data chart, 4-pillar recap, and localized ✅ CORRIGÉ Exact-Replica Answer Slides!
 */
export const SAMPLE_PORTRAIT_SLIDE_DECK: SlideDeckDictionary = {
  deck_meta: {
    title: 'Escapades Francophones : Un Automne à Québec',
    subtitle: 'Cahier d’auto-apprentissage B1 — Passé Composé, Imparfait & Culture Québécoise',
    topic: 'Français B1 · Voyage & Récit au Passé',
    language: 'French',
    level: 'B1 Intermédiaire',
    estimated_minutes: '50 min',
    default_decoration: 'golden-bistro',
    orientation: 'portrait',
    default_orientation: 'portrait',
    bilingual_mode: '100% Français',
    answer_badge_label: '✅ CORRIGÉ',
    author_note: 'Démo Portrait 3:4 intégrée — chaque page est calibrée pour le format vertical (680 × 907 px) avec corrigés en réplique exacte.',
  },
  image_requests: [],
  slides: [
    {
      id: 'port-1',
      layout: 'cover',
      kicker: 'CAHIER D’AUTO-APPRENTISSAGE · FRANÇAIS B1',
      title: 'Un Automne à Québec',
      subtitle: 'Flânez dans le Vieux-Québec, maîtrisez le passé composé face à l’imparfait et débattez du tourisme durable.',
      badge: 'Niveau B1 · Format Portrait 3:4 · 50 min',
      hero_emoji: '🍁',
      accent_emojis: ['🎻', '🥐', '🏰', '⛵'],
      footer_left: 'Lectures progressives & exercices guidés',
      footer_right: 'Corrigés en réplique exacte inclus',
    },
    {
      id: 'port-2',
      layout: 'overview_map',
      kicker: 'FEUILLE DE ROUTE · 5 ÉTAPES',
      title: 'Votre Itinéraire d’Étude',
      subtitle: 'Un cahier vertical complet où chaque étape prépare naturellement la suivante.',
      hero_emoji: '🗺️',
      accent_emojis: ['🍁', '🧭', '✨', '🎯'],
      stations: [
        { number: '01', emoji: '☕', title: 'Mise en route & Vocabulaire', description: '6 expressions québécoises et de voyage + jeu d’association.' },
        { number: '02', emoji: '📖', title: 'Carnet de route (2 parties)', description: 'Récit vivant sur les ruelles pavées + compréhension complète.' },
        { number: '03', emoji: '📐', title: 'Passé composé vs. Imparfait', description: 'Tableau clair, formule visuelle et 3 mini-défis corrigés.' },
        { number: '04', emoji: '✍️', title: 'Atelier : Choisissez la forme', description: 'Un récit québécois à 6 choix verbaux avec suivi numéroté.' },
        { number: '05', emoji: '📊', title: 'Données, Débat & Bilan', description: 'Graphique saisonnier, débat structuré et auto-évaluation.' },
      ],
      trivia_box: {
        title: 'DÉFI CULTUREL EXPRESS',
        question: 'En quelle année Samuel de Champlain a-t-il fondé la ville de Québec ?',
        options: ['1534', '1608', '1759'],
        correct_option_index: 1,
      },
    },
    {
      id: 'port-3',
      layout: 'warmup',
      kicker: 'PAUSE CONVERSATION · MISE EN ROUTE',
      title: 'Café & Souvenirs d’Automne',
      subtitle: 'Prenez deux minutes pour formuler vos idées à voix haute ou par écrit.',
      prompt_cards: [
        {
          emoji: '🍂',
          label: 'Question 01',
          question: 'Quelle saison transforme le plus **l’atmosphère** d’une ville que vous aimez ?',
          hint: 'Décrivez deux couleurs, une odeur et un son précis.',
        },
        {
          emoji: '🎻',
          label: 'Question 02',
          question: 'Préférez-vous un ==séjour planifié== à la minute ou la liberté de flâner au hasard ?',
          hint: 'Racontez un moment imprévu qui a marqué un de vos voyages.',
        },
        {
          emoji: '🥐',
          label: 'Question 03',
          question: 'Quel plat ou café local vous fait immédiatement sentir **ailleurs** ?',
          hint: 'Utilisez deux adjectifs expressifs pour le décrire.',
        },
      ],
      partner_instruction: 'Parlez à voix haute pendant 90 secondes ou notez 3 phrases clés avant de tourner la page.',
    },
    {
      id: 'port-4',
      layout: 'vocab_grid',
      kicker: 'VOCABULAIRE ESSENTIEL',
      title: 'Six Mots pour Raconter un Voyage',
      subtitle: 'Repérez les ==expressions surlignées== : elles reviennent dans les activités suivantes.',
      vocab_items: [
        {
          term: 'flâner',
          part_of_speech: 'v.',
          emoji: '🚶',
          definition: 'Se promener lentement, sans but précis, pour savourer le décor.',
          example: 'Nous aimons ==flâner== dans le quartier Petit-Champlain au crépuscule.',
        },
        {
          term: 'flamboyant',
          part_of_speech: 'adj.',
          emoji: '🍁',
          definition: 'D’une couleur rouge ou dorée très vive, éclatante comme une flamme.',
          example: 'En octobre, les érables affichent un feuillage **flamboyant**.',
        },
        {
          term: 'ruelle pavée',
          part_of_speech: 'n. f.',
          emoji: '🏘️',
          definition: 'Petite rue étroite recouverte de pierres anciennes.',
          example: 'Le violon résonnait au détour d’une ==ruelle pavée==.',
        },
        {
          term: 'dépaysant',
          part_of_speech: 'adj.',
          emoji: '🧭',
          definition: 'Qui change totalement des habitudes et procure un sentiment d’ailleurs.',
          example: 'Traverser le fleuve en traversier offre un panorama **dépaysant**.',
        },
        {
          term: 'chaleureux',
          part_of_speech: 'adj.',
          emoji: '☕',
          definition: 'Accueillant, amical et réconfortant.',
          example: 'Le libraire nous a réservé un accueil ==chaleureux== malgré le vent.',
        },
        {
          term: 'patrimoine',
          part_of_speech: 'n. m.',
          emoji: '🏰',
          definition: 'Ensemble des monuments, traditions et savoir-faire transmis par l’histoire.',
          example: 'Les remparts de Québec appartiennent au **patrimoine** mondial.',
        },
      ],
    },
    {
      id: 'port-5',
      layout: 'vocab_match',
      auto_answer_slide: true,
      kicker: 'ACTIVITÉ D’ASSOCIATION',
      title: 'Reliez Chaque Mot à Son Sens',
      subtitle: 'Associez les numéros 1–6 aux lettres A–F, puis passez à la page suivante pour le corrigé en vert.',
      match_pairs: [
        { term: 'flâner', emoji: '🚶', letter: 'A', definition: 'Héritage historique, architectural et culturel d’un lieu.', match_letter: 'C' },
        { term: 'flamboyant', emoji: '🍁', letter: 'B', definition: 'Qui procure un agréable sentiment de nouveauté et d’ailleurs.', match_letter: 'E' },
        { term: 'ruelle pavée', emoji: '🏘️', letter: 'C', definition: 'Se promener sans hâte pour profiter de l’ambiance.', match_letter: 'F' },
        { term: 'dépaysant', emoji: '🧭', letter: 'D', definition: 'Amical, convivial et profondément accueillant.', match_letter: 'B' },
        { term: 'chaleureux', emoji: '☕', letter: 'E', definition: 'Éclatant de teintes rouges, orangées ou dorées.', match_letter: 'D' },
        { term: 'patrimoine', emoji: '🏰', letter: 'F', definition: 'Passage étroit garni de pierres anciennes.', match_letter: 'A' },
      ],
      answer_summary_note: 'Chaque pastille verte confirme le couple exact entre le mot (1–6) et sa définition (A–F).',
    },
    {
      id: 'port-6',
      layout: 'reading_passage',
      kicker: 'LECTURE PROGRESSIVE · PARTIE 1 SUR 2',
      title: 'Un Matin Doré sur la Terrasse Dufferin',
      passage_label: 'Carnet de Québec · Jour 1',
      hero_emoji: '🏰',
      accent_emojis: ['🍁', '⛵', '☕', '🌬️'],
      passage_paragraphs: [
        'Le train est arrivé en gare du Palais juste après le lever du soleil. L’air d’octobre ==était vif== et une brume légère **flottait** encore au-dessus du fleuve Saint-Laurent. Sur les collines de Lévis, les érables formaient une tapisserie **flamboyante** d’or et de cuivre.',
        'Sans regarder notre montre, nous avons choisi de ==flâner== vers la haute-ville en empruntant l’escalier Casse-Cou. Chaque **ruelle pavée** sentait le pain chaud, le sirop d’érable et le café fraîchement moulu.',
        'Devant une petite boulangerie, une habitante nous **a souri** et nous ==a conseillé== d’aller écouter un musicien qui jouait souvent près des remparts vers midi. Ce conseil spontané a donné le ton à toute notre journée.',
      ],
      reading_tip: 'Observez le contraste : l’imparfait peint le décor (était, flottait, sentait) tandis que le passé composé fait avancer l’histoire (est arrivé, avons choisi, a souri).',
    },
    {
      id: 'port-7',
      layout: 'reading_comprehension',
      auto_answer_slide: true,
      kicker: 'LECTURE & COMPRÉHENSION · PARTIE 2',
      title: 'La Chanson Près des Remparts',
      passage_label: 'Carnet de Québec · Suite',
      passage_paragraphs: [
        'À midi pile, nous avons rejoint la terrasse qui domine le fleuve. Tandis que le vent ==faisait tourbillonner== les feuilles rouges, un guitariste **a entonné** un refrain classique de Félix Leclerc. En quelques minutes, des voyageurs et des voisins se sont arrêtés en silence.',
        'Cet instant simple, loin des grands bus touristiques, s’est révélé bien plus **dépaysant** et **chaleureux** que toutes les brochures glacées. Nous avons compris que le vrai ==patrimoine== vit autant dans les rencontres que dans les pierres.',
      ],
      reading_tip: 'Vérifiez vos réponses sur la page suivante : les bonnes options s’illumineront en vert au même endroit.',
      questions: [
        {
          kind: 'mcq',
          prompt: 'Qu’est-ce qui a orienté le déroulement spontané de la journée des voyageurs ?',
          options: [
            'L’itinéraire recommandé par la brochure distribuée à la gare du Palais.',
            'Le conseil d’une habitante suggérant d’écouter un musicien près des remparts.',
            'L’horaire fixe d’un bus touristique reliant la terrasse aux collines de Lévis.',
          ],
          correct_option_index: 1,
          explanation: 'La Partie 1 indique que le conseil spontané de l’habitante devant la boulangerie a donné le ton à la journée.',
        },
        {
          kind: 'true_false',
          prompt: 'Dans le récit, les voyageurs ont rejoint la terrasse à midi pile sur les conseils d’une habitante croisée le matin.',
          tf_labels: ['Vrai', 'Faux'],
          correct_bool: true,
          explanation: 'Dans la Partie 1, l’habitante devant la boulangerie leur avait conseillé d’écouter le musicien vers midi.',
        },
        {
          kind: 'open',
          prompt: 'Pourquoi cet instant simple a-t-il transformé leur vision du patrimoine ?',
          correct_answer: 'Il leur a montré que le patrimoine vit autant dans les rencontres humaines que dans les pierres.',
        },
      ],
    },
    {
      id: 'port-8',
      layout: 'grammar_focus',
      auto_answer_slide: true,
      kicker: 'POINT GRAMMAIRE · RÉCIT AU PASSÉ',
      title: 'Passé Composé vs. Imparfait',
      rule_summary: 'Imaginez un film : **l’imparfait** installe le décor et la durée, tandis que le ==passé composé== déclenche l’action précise qui fait avancer la scène.',
      rule_formula: 'Décor / Action en cours (Imparfait)  +  Événement soudain (Passé Composé)',
      rule_rows: [
        { label: 'Imparfait', form: 'radical nous + -ais/-ait', usage: 'Décor, météo, habitude, état', example: 'L’air ==était== vif et le fleuve **brillait**.' },
        { label: 'Passé Composé', form: 'avoir/être + participe', usage: 'Action ponctuelle ou achevée', example: 'Le train **est arrivé** à huit heures.' },
        { label: 'Combinaison', form: 'pendant que + Imp. / PC', usage: 'Action interrompue par un fait', example: 'Pendant que je ==flânais==, il **a commencé** à chanter.' },
      ],
      questions: [
        {
          kind: 'fill_blank',
          prompt: 'Hier soir, il ________ (pleuvoir) doucement quand nous ________ (entrer) au café.',
          correct_answer: 'pleuvait … sommes entrés',
          explanation: 'Météo en arrière-plan (imparfait) interrompue par une entrée ponctuelle (passé composé).',
        },
        {
          kind: 'mcq',
          prompt: 'Laquelle de ces phrases exprime une action en cours interrompue par un événement soudain ?',
          options: [
            'Chaque automne, les musiciens jouaient près des remparts et saluaient les passants.',
            'Hier, nous avons pris le traversier, puis nous avons visité le quartier historique.',
            'Nous admirions les érables sur la terrasse quand la cloche de midi a retenti.',
          ],
          correct_option_index: 2,
          explanation: '« Admirions » (imparfait en cours) est interrompu par « a retenti » (fait soudain au passé composé).',
        },
        {
          kind: 'true_false',
          prompt: 'Deux actions achevées qui se succèdent rapidement dans un récit se conjuguent à l’imparfait.',
          tf_labels: ['Vrai', 'Faux'],
          correct_bool: false,
          explanation: 'Une succession d’actions achevées qui font avancer le récit exige le passé composé.',
        },
      ],
    },
    {
      id: 'port-9',
      layout: 'grammar_drill',
      auto_answer_slide: true,
      kicker: 'ENTRAÎNEMENT GRAMMATICAL · 6 CHOIX',
      title: 'Choisissez la Forme Verbale Juste',
      subtitle: 'Sélectionnez le temps approprié dans chaque pastille, puis vérifiez sur la réplique corrigée.',
      passage_label: 'Récit Québécois · Atelier Pratique',
      hero_emoji: '✍️',
      accent_emojis: ['🍁', '🎻', '🏰', '☕'],
      drill_mode: 'choose_form',
      drill_passage:
        'En octobre dernier, je [*suis allé / allais] à Québec pour la première fois. Les érables [ont eu / *avaient] des couleurs flamboyantes et l’air [a été / *était] vif. Un après-midi, pendant que je [me suis promené / *me promenais] dans le Vieux-Québec, un musicien de rue [*a commencé / commençait] à jouer une chanson de Félix Leclerc. Touchés par la mélodie, nous [*sommes restés / restions] l’écouter jusqu’au coucher du soleil.',
      drill_tip_label: 'REPÈRE MÉMOIRE',
      drill_tip: 'Demandez-vous : est-ce un **décor / une action en cours** (imparfait) ou un **fait précis qui fait avancer le récit** (passé composé) ?',
      answer_summary_note: 'Choix 1, 5 et 6 = faits précis au passé composé ; choix 2, 3 et 4 = décor et promenade en cours à l’imparfait.',
    },
    {
      id: 'port-10',
      layout: 'chart_insight',
      auto_answer_slide: true,
      kicker: 'ANALYSE DE DONNÉES · TOURISME',
      title: 'Fréquentation Saisonnière du Vieux-Québec',
      chart: {
        chart_type: 'bar',
        title: 'INDICE DE FRÉQUENTATION TOURISTIQUE (0–100)',
        x_label: 'Saison',
        y_label: 'Indice',
        labels: ['Printemps', 'Été', 'Automne', 'Hiver'],
        series: [{ name: 'Affluence', values: [48, 95, 78, 66] }],
        caption: 'Pic estival (95), équilibre automnal (78), rebond du Carnaval d’hiver (66) et calme printanier (48).',
      },
      takeaways: [
        '**L’été (95)** frôle le double de **printemps (48)**, concentrant la plus forte pression sur les ruelles.',
        'Grâce au Carnaval, **l’hiver (66)** surpasse nettement le printemps malgré le froid.',
        '**L’automne (78)** offre un compromis vivant entre ==couleurs flamboyantes== et rythme respirable.',
      ],
      questions: [
        {
          kind: 'mcq',
          prompt: 'Quelle analyse décrit le plus fidèlement les écarts saisonniers illustrés sur le graphique ?',
          options: [
            'L’hiver enregistre la plus faible affluence, loin derrière un printemps très fréquenté.',
            'L’été frôle le double du printemps, tandis que l’hiver dépasse nettement la saison printanière.',
            'L’automne et l’été partagent une affluence quasi identique dépassant toutes deux l’indice 90.',
          ],
          correct_option_index: 1,
          explanation: 'L’été (95) vaut près du double du printemps (48), et l’hiver (66) dépasse largement le printemps.',
        },
        {
          kind: 'true_false',
          prompt: 'L’écart d’affluence entre l’été et l’automne est plus grand que l’écart entre l’automne et le printemps.',
          tf_labels: ['Vrai', 'Faux'],
          correct_bool: false,
          explanation: 'Été–Automne = 17 points (95−78), alors qu’Automne–Printemps = 30 points (78−48).',
        },
      ],
    },
    {
      id: 'port-11',
      layout: 'debate',
      kicker: 'DÉBAT STRUCTURÉ · EXPRESSION ORALE',
      title: 'Faut-il Limiter les Grands Paquebots en Haute Saison ?',
      debate_for: {
        title: 'Pour · Réguler les arrivées',
        emoji: '🛡️',
        points: [
          'Préserve le calme des **ruelles pavées** et la qualité de vie des résidents.',
          'Encourage un tourisme plus lent, ==chaleureux== et respectueux du **patrimoine**.',
          'Réduit la pression écologique sur le fleuve Saint-Laurent.',
        ],
      },
      debate_against: {
        title: 'Contre · Maintenir l’ouverture',
        emoji: '⛵',
        points: [
          'Les artisans, musiciens et petits cafés comptent sur les revenus de la haute saison.',
          'Des quotas trop stricts risquent de rendre le voyage accessible uniquement aux budgets élevés.',
          'Mieux vaut étaler les horaires que réduire brutalement les visites.',
        ],
      },
      sentence_starters: ['À mon avis…', 'D’un côté…', 'En revanche…', 'Certes, mais…', 'Un bon compromis serait de…'],
    },
    {
      id: 'port-12',
      layout: 'recap',
      kicker: 'BILAN DE FIN DE CAHIER',
      title: 'Ce Que Vous Maîtrisez Aujourd’hui',
      recap_pillars: [
        { title: 'Vocabulaire', emoji: '🗂️', items: ['flâner · flamboyant', 'ruelle pavée · dépaysant', 'chaleureux · patrimoine'] },
        { title: 'Grammaire', emoji: '📐', items: ['Imparfait (décor & durée)', 'Passé composé (action)', 'Pendant que + interruption'] },
        { title: 'Culture', emoji: '🍁', items: ['Fondation de Québec (1608)', 'Félix Leclerc & remparts', 'Saisons & tourisme doux'] },
        { title: 'Expression', emoji: '💬', items: ['Nuancer un débat', 'Décrire une atmosphère', 'Auto-correction guidée'] },
      ],
      confidence_label: 'Évaluez votre aisance sur ce cahier (1 à 5 étoiles)',
      homework_prompt: 'Rédigez une carte postale de 6 phrases racontant un après-midi d’automne avec au moins 3 mots de vocabulaire et 4 verbes alternant imparfait et passé composé.',
    },
    {
      id: 'port-13',
      layout: 'back_cover',
      kicker: 'CAHIER TERMINÉ · BRAVO !',
      title: 'Félicitations ! · À Bientôt !',
      subtitle: 'Relisez vos passages surlignés et vos pages ✅ CORRIGÉ demain pour ancrer durablement vos automatismes.',
      hero_emoji: '🍁',
      accent_emojis: ['🎻', '🥐', '🏰', '🎉'],
      footer_note: 'Créé avec Case Archive — Slide Studio (Format Portrait 3:4)',
    },
  ],
};
