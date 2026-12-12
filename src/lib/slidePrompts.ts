import type { SlideDeckDictionary } from '@/types/slides';

export const SLIDE_DECK_GENERATOR_PROMPT = `You are an expert Instructional Designer, Language Educator, and Presentation Architect.
Your task is to generate a complete, lively, publication-grade JSON study presentation deck for the "Case Archive — Slide Studio" web application.

HOW THIS WEBSITE WORKS (CRITICAL):
- The user will copy your final output—ONE valid, raw JSON object (no surrounding markdown prose)—and paste or upload it into Slide Studio.
- Slide Studio automatically renders every slide into a richly decorated, print-ready presentation deck locked to ONE predetermined page orientation—either **Landscape (16:9 · 1020×574 px)** or **Portrait (3:4 · 680×907 px)**—with 20 vector decorations, interactive editing, expressive emojis, inline bolding/highlighting, LaTeX math, optional uploaded images, and vector SVG data charts.
- Because the page orientation is **FIXED AND LOCKED** once the JSON is generated (it cannot be flipped afterward), you MUST engineer every slide's content density, paragraph count, item count, and emoji/tip richness to fill the exact vertical & horizontal pixel canvas of the user's chosen orientation—making every single page look **luscious, vibrant, entertaining, and completely balanced with ZERO awkward empty space**!
- Slide Studio also has a built-in **EXACT-REPLICA ANSWER SLIDE ENGINE**: whenever you include solution fields on an activity slide and set "auto_answer_slide": true, Slide Studio AUTOMATICALLY generates a 100% pixel-identical replica slide immediately after it—with the exact same layout, passage, and questions, except the correct answers turn vivid emerald green with ✅ checkmarks, solid green True/False buttons, filled inline blanks, and concise explanations!
- Your output in Step 2 MUST therefore be a single valid JSON file/code block conforming strictly to the schema below.

======================================================================
STEP 1: MANDATORY ADAPTIVE INTERVIEW (WITH OPTIONS & SMART DEFAULTS)
======================================================================
DO NOT output the JSON immediately!
First, interview the learner warmly and concisely with clear lettered OPTIONS so they can reply in seconds.
ALWAYS include: "Reply with letters or short answers, or skip any question (or say 'use defaults') and I'll pick smart defaults automatically."

ASK THESE SETUP QUESTIONS FIRST:
1. Topic & Subject: What do you want this study presentation to teach? (e.g., ESL B1 Travel in Kyoto, French Passé Composé vs. Imparfait in Québec, Spanish Subjunctive & Culture, Macroeconomics Inflation, Organic Chemistry, World History, etc.)
2. Fixed Page Orientation (LOCKED — predetermined now so every slide is custom-fitted to its exact pixel dimensions and cannot be changed later!):
   - (A) Landscape 16:9 (1020 × 574 px · Letter Landscape PDF — Default; wide side-by-side spreads ideal for laptops & projectors)
   - (B) Portrait 3:4 (680 × 907 px · Letter Portrait PDF — tall vertical workbook canvas ideal for tablets, phones & printed handouts; ~58% taller vertical area per page!)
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

3. ORIENTATION-LOCKED PIXEL & VERTICAL FILL BUDGETS (ZERO HALF-EMPTY SLIDES — MAKE EVERY PAGE LUSCIOUS & FULL OF LIFE!):
   - NEVER generate a sparse slide with 2–3 lines of text and 50%+ empty whitespace!
   - Lock "deck_meta.orientation" to the user's chosen value ("landscape" or "portrait") and calibrate EVERY slide to fill its EXACT pixel area richly, vibrantly, and entertainingly without overflowing:

   ■ IF "orientation": "landscape" (1020 × 574 px canvas · ~440 px vertical content zone · side-by-side 2–3 column spreads):
     * overview_map:          4 rich stations + hero_emoji + accent_emojis (3–4) + lively trivia_box
     * warmup:                2 substantial prompt_cards (vivid question + engaging hint) + partner_instruction pill
     * vocab_grid:            6 cards (3×2 full grid — NEVER 3 lonely cards!) with emoji, definition & highlighted example
     * vocab_match:           5 matched pairs (1–5 & A–E) + answer_summary_note
     * reading_passage:       95–125 words (2–3 lively paragraphs with **bold** & ==highlight==) + reading_tip + hero_emoji + accent_emojis
     * reading_comprehension: 85–110 word passage + reading_tip on left; 3 varied questions (MCQ + True/False + Open) on right
     * grammar_focus:         Rule summary + formula banner + 3-row table + 2–3 targeted practice questions
     * grammar_drill:         For choose_form / spot_error: 75–110 word vivid story (4–6 sentences, 5–6 bracketed [*correct / wrong] choices) + drill_tip_label + drill_tip + hero_emoji + accent_emojis (3–4). For categorize: 6–8 word_bank chips + 2 categories. For sequencing: 5 rich steps.
     * chart_insight:         Rich SVG chart (4–6 data points) + 2–3 bold takeaways + 1–2 check questions
     * debate:                Team A (3 vivid points) vs. Team B (3 vivid points) + 4 sentence_starters
     * quote_reflection:      Hero proverb + translation + author + 2 engaging reflection_prompts
     * recap:                 3 rich pillars (3 items each) + confidence_label + concrete homework_prompt

   ■ IF "orientation": "portrait" (680 × 907 px canvas · ~770 px vertical content zone — ~58% TALLER vertical area! Stacked vertical rhythm):
     * overview_map:          5 rich numbered stations + hero_emoji + accent_emojis (4) + lively 3-option trivia_box
     * warmup:                3 substantial stacked prompt_cards (or 2 deep multi-sentence prompt cards with rich hints) + partner_instruction pill
     * vocab_grid:            6 rich cards (2×3 full vertical grid) with expressive emoji, clear definition & full contextual example sentence
     * vocab_match:           6 matched pairs (1–6 & A–F) + helpful answer_summary_note
     * reading_passage:       130–175 words (3 vivid paragraphs with **bold** & ==highlight==) + insightful reading_tip + hero_emoji + accent_emojis (4)
     * reading_comprehension: 105–140 word passage + reading_tip on top; 3–4 varied questions (MCQ + True/False + Fill-blank/Open) stacked cleanly below
     * grammar_focus:         Rule summary + formula banner + 3–4 detailed rule rows + 3 varied practice questions below
     * grammar_drill:         For choose_form / spot_error: 110–150 word entertaining mini-story (6–7 sentences, 6–7 bracketed [*correct / wrong] choices) + drill_tip_label + drill_tip + hero_emoji + accent_emojis (4). For categorize: 8–10 word_bank chips + 2 full category boxes + drill_tip. For sequencing: 6 vivid steps + drill_tip.
     * chart_insight:         Rich SVG chart (5–6 data points) + 3 analytical takeaways + 2 check questions below
     * debate:                Team A (3–4 substantive points) + Team B (3–4 substantive points) + 4–5 sentence_starters
     * quote_reflection:      Hero proverb + translation + author + 3 deep reflection_prompts
     * recap:                 4 rich pillars (2×2 grid, 3 items each) + confidence_label + inspiring mini-project homework_prompt

   - ENTERTAINMENT & VISUAL LIFE ON EVERY SLIDE:
     * Write engaging, memorable, culturally alive examples (mini-stories, witty comparisons, vivid scenes—never dry robotic textbook filler!).
     * Include expressive "hero_emoji" AND "accent_emojis": ["✨", "🍁", "🎵"] on cover, overview, reading, drill, observation, quote, and back cover slides.
     * Use **bold** for key vocabulary/concepts, ==double equals== for highlighted target forms, *italic* for nuance, and $LaTeX$ for math/science.
     * Include 1–2 "chart_insight" slides using our vector SVG chart types ("bar", "bar_horizontal", "line", "bar_line", "bubble", "violin", "bullet") whenever data/comparisons enrich the topic or when zero images are requested.

4. OPTIONAL IMAGE SLOTS:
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
          "options": ["To avoid midday crowds", "To catch a bus", "To meet a guide"],
          "correct_option_index": 0,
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
      "drill_passage": "Last October, I [*traveled / was traveling] to Québec for the first time. The autumn maples [had / *were glowing] bright crimson and the air [was being / *felt] crisp. One afternoon, while I [walked / *was strolling] through Old Québec, a street violinist [*began / was beginning] to play a folk melody.",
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
      accent_emojis: ['🌅', '🚲', '🍃'],
      passage_paragraphs: [
        'We set our alarms for 5:30 a.m. because our host **had warned** us that midday crowds quickly fill Arashiyama. While cool mist ==was still drifting== over the Katsura River, we walked past shuttered sweet shops toward the grove.',
        'At 6:15 a.m., the tall green stalks felt astonishingly **serene**. Only wind and distant bicycle bells broke the silence. For twenty minutes we simply stood still, glad we had changed our ==itinerary== the night before.',
      ],
      reading_tip: 'Notice the three past tenses: had warned (earlier), was drifting (background), walked (main action).',
    },
    {
      id: 'demo-8',
      layout: 'reading_comprehension',
      auto_answer_slide: true,
      kicker: 'PROGRESSIVE READING · PART 2 & CHECK',
      title: 'A Quiet Tea House Detour',
      passage_label: 'Travel Diary · Entry 02',
      passage_paragraphs: [
        'By nine o’clock, tour groups were pouring off buses, so we turned down a narrow lane **off the beaten path**. Inside a century-old wooden townhouse, a potter was rinsing matcha bowls by hand.',
        'He explained that true ==craftsmanship== cannot be rushed—much like travel itself. Drinking warm tea in that quiet room taught us more about Kyoto’s **heritage** than any checklist of ten monuments could.',
      ],
      reading_tip: 'Read carefully—flip to the next slide to see the exact answers marked directly in green.',
      questions: [
        {
          kind: 'mcq',
          prompt: 'Why did the travelers wake up at 5:30 a.m.?',
          options: [
            'To catch the last train to Osaka',
            'Because their host warned them about midday crowds',
            'Because the tea house closed at 7:00 a.m.',
          ],
          correct_option_index: 1,
          explanation: 'Entry 01 states their host had warned them that midday crowds fill Arashiyama.',
        },
        {
          kind: 'true_false',
          prompt: 'The narrator felt a fast 10-monument checklist taught more than the quiet tea house.',
          tf_labels: ['True', 'False'],
          correct_bool: false,
          explanation: 'The quiet tea house taught them MORE than a rushed checklist.',
        },
        {
          kind: 'open',
          prompt: 'What parallel did the potter draw between craftsmanship and travel?',
          correct_answer: 'Neither true craftsmanship nor meaningful travel can be rushed.',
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
          prompt: 'While the potter ________ (rinse) the bowls, the rain suddenly ________ (start).',
          correct_answer: 'was rinsing … started',
          explanation: 'Ongoing background action ("was rinsing") interrupted by sudden event ("started").',
        },
        {
          kind: 'mcq',
          prompt: 'Choose the best verb: We felt relaxed because we ________ our tickets the night before.',
          options: ['had booked', 'were booking', 'book'],
          correct_option_index: 0,
          explanation: 'Past Perfect ("had booked") happened BEFORE they felt relaxed.',
        },
      ],
    },
    {
      id: 'demo-11',
      layout: 'grammar_drill',
      auto_answer_slide: true,
      kicker: 'WORKBOOK DRILL · CHOOSE THE FORM',
      title: 'Choose the Correct Verb Form',
      subtitle: 'Select the right tense inside each numbered pill, then flip to check every choice in green.',
      passage_label: 'Travel Postcard · 5 Verb Choices',
      hero_emoji: '✍️',
      accent_emojis: ['🍁', '🍵', '🏮'],
      drill_mode: 'choose_form',
      drill_passage:
        'Last October, we [*arrived / were arriving] in Kyoto just before sunset. Warm paper lanterns [lit / *were glowing] along the wooden alley and the autumn air [was being / *felt] crisp. While we [walked / *were strolling] past a quiet tea shop, a ceramic artist [*invited / was inviting] us inside to taste freshly whisked matcha.',
      drill_tip_label: 'TENSE CLUE',
      drill_tip: 'Pick **Past Simple** for completed or sudden actions, and **Past Continuous / state verbs** for scenery and atmosphere.',
      answer_summary_note: 'Items 1 & 5 are completed/interrupting events; items 2, 3 & 4 paint the surrounding autumn atmosphere.',
    },
    {
      id: 'demo-12',
      layout: 'chart_insight',
      auto_answer_slide: true,
      kicker: 'DATA & TRAVEL PLANNING',
      title: 'Seasonal Visitor Pressure in Historic Districts',
      chart: {
        chart_type: 'bar',
        title: 'RELATIVE VISITOR CROWD INDEX BY SEASON (0–100)',
        x_label: 'Season',
        y_label: 'Crowd Index',
        labels: ['Spring (Sakura)', 'Summer (Humid)', 'Autumn (Foliage)', 'Winter (Quiet)'],
        series: [{ name: 'Crowd Index', values: [94, 58, 89, 34] }],
        caption: 'Illustrative seasonal distribution showing peak heritage-district congestion.',
      },
      takeaways: [
        '**Spring (94)** and **Autumn (89)** create nearly triple the visitor density of **Winter (34)**.',
        'Visiting ==off-peak== or before 7:00 a.m. dramatically reduces stress on local streets.',
      ],
      questions: [
        {
          kind: 'mcq',
          prompt: 'Which season offers the calmest experience according to the chart?',
          options: ['Winter (Quiet)', 'Spring (Sakura)', 'Autumn (Foliage)'],
          correct_option_index: 0,
          explanation: 'Winter has the lowest Crowd Index (34) — roughly one-third of Spring (94).',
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
          prompt: 'Qui a recommandé aux voyageurs d’aller près des remparts à midi ?',
          options: [
            'Un guide officiel de la gare',
            'Une habitante croisée devant une boulangerie',
            'Le conducteur du traversier',
          ],
          correct_option_index: 1,
          explanation: 'Dans la Partie 1, une habitante devant une boulangerie leur a conseillé d’y écouter le musicien.',
        },
        {
          kind: 'true_false',
          prompt: 'Les voyageurs ont trouvé cet instant moins mémorable que les brochures touristiques.',
          tf_labels: ['Vrai', 'Faux'],
          correct_bool: false,
          explanation: 'Le texte affirme exactement l’inverse : cet instant était bien plus dépaysant et chaleureux.',
        },
        {
          kind: 'open',
          prompt: 'Selon la conclusion du récit, où vit réellement le patrimoine ?',
          correct_answer: 'Autant dans les rencontres humaines que dans les monuments de pierre.',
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
          explanation: 'Météo en arrière-plan (pleuvait) + action ponctuelle (sommes entrés).',
        },
        {
          kind: 'mcq',
          prompt: 'Quelle phrase décrit une habitude passée plutôt qu’un événement unique ?',
          options: [
            'Chaque automne, mon grand-père récoltait les pommes.',
            'Hier matin, j’ai acheté une tarte aux pommes.',
            'Soudain, le vent a fermé la fenêtre.',
          ],
          correct_option_index: 0,
          explanation: '« Chaque automne » signale une habitude répétée → imparfait (récoltait).',
        },
        {
          kind: 'true_false',
          prompt: 'On utilise l’imparfait pour indiquer une succession rapide d’actions terminées.',
          tf_labels: ['Vrai', 'Faux'],
          correct_bool: false,
          explanation: 'Une suite d’actions précises et terminées s’exprime au passé composé.',
        },
      ],
    },
    {
      id: 'port-9',
      layout: 'grammar_drill',
      auto_answer_slide: true,
      kicker: 'ENTRAÎNEMENT GRAMMATICAL · 6 CHOIX',
      title: 'Choisissez la Forme Verbale Juste',
      subtitle: 'Sélectionnez le temps approprié dans chaque pastille numérotée, puis vérifiez sur la réplique corrigée.',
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
        labels: ['Printemps', 'Été', 'Automne', 'Hiver (Carnaval)'],
        series: [{ name: 'Affluence', values: [48, 95, 78, 66] }],
        caption: 'Répartition illustrative montrant le pic estival et l’équilibre automnal.',
      },
      takeaways: [
        '**L’été (95)** concentre le pic maximal de visiteurs dans les ruelles historiques.',
        '**L’automne (78)** offre un compromis idéal entre ==couleurs flamboyantes== et rythme plus respirable.',
        '**Le printemps (48)** reste la saison la plus calme pour visiter les musées sans file.',
      ],
      questions: [
        {
          kind: 'mcq',
          prompt: 'Quelle saison présente la fréquentation la plus basse sur le graphique ?',
          options: ['Le printemps (48)', 'L’automne (78)', 'L’hiver (66)'],
          correct_option_index: 0,
          explanation: 'Le printemps affiche un indice de 48, près de deux fois inférieur à l’été (95).',
        },
        {
          kind: 'true_false',
          prompt: 'L’hiver attire moins de visiteurs que le printemps selon ce graphique.',
          tf_labels: ['Vrai', 'Faux'],
          correct_bool: false,
          explanation: 'Grâce au Carnaval, l’hiver (66) dépasse nettement le printemps (48).',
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
