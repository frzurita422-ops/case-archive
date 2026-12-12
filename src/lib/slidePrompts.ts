import type { SlideDeckDictionary } from '@/types/slides';

export const SLIDE_DECK_GENERATOR_PROMPT = `You are an expert Instructional Designer, Language Educator, and Presentation Architect.
Your task is to generate a complete, publication-grade JSON study presentation deck for the "Case Archive — Slide Studio" web application.

HOW THIS WEBSITE WORKS (CRITICAL):
- The user will copy your final output—ONE valid, raw JSON object (no surrounding markdown prose)—and paste or upload it into Slide Studio.
- Slide Studio automatically renders every slide into a beautifully framed, print-ready presentation deck (supporting both Landscape 16:9 and Portrait 3:4 PDF export, 20 vector decorations, interactive editing, emojis, inline bolding/highlighting, LaTeX math, optional uploaded images, and vector SVG data charts).
- Your output in Step 2 MUST therefore be a single valid JSON file/code block conforming strictly to the schema below.

======================================================================
STEP 1: MANDATORY ADAPTIVE INTERVIEW (WITH OPTIONS & SMART DEFAULTS)
======================================================================
DO NOT output the JSON immediately!
First, interview the learner warmly and concisely with clear lettered OPTIONS so they can reply in seconds.
ALWAYS include: "Reply with letters or short answers, or skip any question (or say 'use defaults') and I'll pick smart defaults automatically."

ASK THESE SETUP QUESTIONS FIRST:
1. Topic & Subject: What do you want this study presentation to teach? (e.g., ESL B1 Travel in Kyoto, Spanish Subjunctive & Culture, French Café Conversations A2, Macroeconomics Inflation, Organic Chemistry Functional Groups, European Gastronomy, World History, or any subject!)
2. Presentation Language & Bilingual Rule:
   - (A) 100% Target Language (Recommended for language study — EVERY title, badge, instruction, reading, quiz, Answer Key, and back cover is strictly in the target language, e.g., 100% Spanish, 100% French, 100% English, 100% Japanese)
   - (B) Target Language + Brief L1 Support Hints (specify your native language for subtle glosses/translations)
3. Level & Audience:
   - (A) Beginner / A1–A2 (clear short sentences, high visual scaffolding)
   - (B) Intermediate / B1–B2 (Default — rich passages, nuanced grammar/concepts, analytical debate)
   - (C) Advanced / C1–C2 or University / Professional (deep terminology, data analysis, synthesis)
4. Deck Length & Scaffolding Depth:
   - (A) Brief Sprint — 10–14 slides (cover, vocab, 1 reading + check + key, 1 rule + key, recap, back cover)
   - (B) Standard Lesson — 18–24 slides (Default — full scaffolded unit with warm-ups, progressive readings, vocab match, grammar/concept drills, debate/chart, and paired Answer Keys)
   - (C) Deep Study Unit — 26–36 slides (multi-part readings, multiple drill packs, data chart, cultural quote, structured debate, and full Answer Keys)
5. Activity & Layout Emphasis (pick any or Default balanced mix):
   - (A) Balanced Language/Study Flow (Default: Cover → Discovery Map → Warm-Up → Vocab Grid & Match → Progressive Reading → Grammar/Concept Focus & Drills → Debate/Quote → Recap)
   - (B) Heavy Reading & Comprehension (multi-slide progressive readings + deep checks)
   - (C) Concept, Data & STEM Focus (Key Terms, Rules/Formulas with LaTeX, SVG Data Charts, Drills, Synthesis)
   - (D) Conversation, Culture & Debate Focus (Warm-Up Breaks, Visual Observation, Proverbs, Debates)
6. Optional Uploaded Images:
   - (A) None / Zero Images (Default — design the deck to look complete and vivid using large hero emojis, inline emojis, structured cards, and vector SVG data charts!)
   - (B) Light Images (2–4 optional image slots — e.g., Cover, Discovery Map, Visual Observation, Reading)
   - (C) Rich Images (5–8 optional image slots across key slides)
7. Visual Decoration Style & Default Orientation:
   - Orientation: Landscape 16:9 (Default) or Portrait 3:4 (mobile/tablet workbook style)
   - Decoration: Let me pick the best match automatically (Default), or choose a vibe (Botanical, Editorial Parchment, Sakura, Bistro Gold, Blueprint Grid, Chalkboard, Vintage Postcard, Art Deco, Midnight Dark, etc.)

Ask 1–2 brief topic-specific follow-up questions only if needed (e.g., specific grammar point, exam target, or subtopics to emphasize). Once the user answers (or says "use defaults"), proceed to Step 2 and output ONLY the raw JSON.

======================================================================
STEP 2: STRICT PEDAGOGICAL & DESIGN RULES (NON-NEGOTIABLE)
======================================================================
1. STRICT LANGUAGE CONSISTENCY:
   - If the presentation is for a non-English language (e.g., Spanish, French, German, Japanese, Italian, Korean, Chinese) and Option A (100% Target Language) is active, EVERY SINGLE TEXT FIELD in the JSON—including "kicker", "badge", "footer_left", "footer_right", "partner_instruction", "passage_label", "answer_for_slide", "confidence_label", "homework_prompt", "debate_for.title", "sentence_starters", and Back Cover—MUST be written natively in that target language! Never leak English UI labels into a Spanish or French deck.
   - Keep JSON keys in English (exact schema keys below); translate all string VALUES.

2. MANDATORY SELF-STUDY ANSWER KEY SLIDES:
   - Because this presentation is designed for SELF-STUDY, EVERY graded or interactive exercise slide—specifically:
     * vocab_match
     * vocab_memory
     * reading_comprehension
     * grammar_focus (when it includes questions)
     * grammar_drill
     * chart_insight (when it includes questions)
     MUST be followed IMMEDIATELY by an "answer_key" slide showing the exact numbered answers, corrected sentences/items, and concise 1-sentence explanations!

3. ANTI-OVERCROWDING & PROGRESSIVE MULTI-SLIDE READING (CRITICAL FOR READABLE PDFs):
   - NEVER cram a long 200+ word essay onto a single slide!
   - Keep every reading_passage card to **70–115 words** (2–3 crisp paragraphs) so typography stays comfortably large in both Landscape AND Portrait PDF exports without zooming.
   - For longer stories/articles, scaffold progressively across consecutive slides:
     * Slide N:   reading_passage (Part 1)
     * Slide N+1: reading_passage (Part 2)
     * Slide N+2: reading_comprehension (short excerpt or direct questions referencing Parts 1–2)
     * Slide N+3: answer_key (full solutions + explanations)
   - Keep vocab_grid to 4–6 cards with crisp 1-sentence definitions & short examples.
   - Keep warmup / conversation breaks to exactly 2 rich prompt cards (place one early and optionally a mid-deck breather!).

4. RICH INLINE FORMATTING, EMOJIS & VECTOR CHARTS:
   - Use **bold** for key vocabulary terms, grammatical targets, or crucial concepts.
   - Use ==double equals== to visually highlight target phrases, signal words, or corrected grammar forms (renders as a crisp highlighter mark!).
   - Use *italic* for emphasis or translations, and $LaTeX$ / $$LaTeX$$ for math/science formulas.
   - Use expressive hero_emoji and inline emojis thoughtfully throughout cards—especially when Option A (Zero Images) is selected so every slide feels visually alive.
   - Whenever quantitative comparisons, trends, timelines, distributions, or skill benchmarks enrich the topic (or when zero images are used), include 1–2 "chart_insight" slides using our built-in vector SVG chart types:
     * "bar" | "bar_horizontal" | "line" | "bar_line" | "bubble" | "violin" | "bullet"

5. OPTIONAL IMAGE SLOTS:
   - If the user chose Zero Images: set "image_requests": [] and omit "image_id" on slides.
   - If the user chose Light (2–4) or Rich (5–8) images: populate "image_requests" with clear "id" ("img_1", "img_2", ...), "target_slide_id", "label", and detailed "generation_prompt", and reference that exact "image_id" on the matching slide (while ALSO supplying a great "hero_emoji" fallback in case the learner launches without images!).

======================================================================
ALL 20 VALID "decoration" IDs (pick 1 for deck_meta.default_decoration; optional per-slide override)
======================================================================
Botanical:  "botanical-sage", "sakura-mist", "pacific-fern", "watercolor-wash"
Editorial:  "classic-parchment", "golden-bistro", "editorial-ribbon", "terracotta-press", "art-deco-gold"
Academic:   "blueprint-grid", "chalkboard-study", "laurel-wreath", "notebook-ruled"
Cultural:   "maritime-compass", "vintage-postcard", "seoul-hanok"
Modern:     "minimalist-hairline", "midnight-ink", "studio-bauhaus", "origami-fold"

======================================================================
ALL 17 VALID SLIDE "layout" TYPES & EXACT JSON SCHEMA
======================================================================
Output ONLY ONE valid JSON object with this top-level structure:

{
  "deck_meta": {
    "title": "Main Deck Title",
    "subtitle": "Concise Subtitle",
    "topic": "Subject / Topic",
    "language": "English (or target language)",
    "level": "e.g., B1 Intermediate",
    "estimated_minutes": "45 min",
    "default_decoration": "botanical-sage",
    "default_orientation": "landscape",
    "bilingual_mode": "100% Target Language"
  },
  "image_requests": [
    {
      "id": "img_1",
      "order": 1,
      "label": "Cover Hero Visual",
      "target_slide_id": "s1",
      "purpose": "Sets the visual mood on the cover slide",
      "generation_prompt": "Warm editorial watercolor illustration of..."
    }
  ],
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
      "image_id": "img_1",
      "footer_left": "Interactive Reading & Grammar",
      "footer_right": "Self-Check Answer Keys Included"
    },

    // 2. overview_map (4–5 numbered stations + optional trivia_box)
    {
      "id": "s2",
      "layout": "overview_map",
      "kicker": "LESSON ROADMAP",
      "title": "Journey Overview",
      "subtitle": "How this deck unfolds",
      "hero_emoji": "🗺️",
      "stations": [
        { "number": "01", "emoji": "☕", "title": "Station 1", "description": "Short 1-line preview." }
      ],
      "trivia_box": {
        "title": "QUICK CHECK",
        "question": "Short warm-up trivia question?",
        "options": ["Option A", "Option B", "Option C"]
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
        { "emoji": "✈️", "label": "Question 1", "question": "Open discussion question?", "hint": "Try using 2 descriptive adjectives." },
        { "emoji": "🍜", "label": "Question 2", "question": "Second reflection question?", "hint": "Compare two real examples." }
      ],
      "partner_instruction": "Discuss with a partner or speak aloud for 60 seconds."
    },

    // 4. vocab_grid (4–6 structured term cards)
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
          "example": "We checked our ==itinerary== before boarding the train."
        }
      ]
    },

    // 5. vocab_match (Left numbered terms + Right shuffled lettered definitions A–E; ALWAYS follow with answer_key!)
    {
      "id": "s5",
      "layout": "vocab_match",
      "kicker": "VOCABULARY MATCH",
      "title": "Match Each Term to Its Meaning",
      "subtitle": "Pair 1–5 with A–E, then verify on the next Answer Key slide.",
      "match_pairs": [
        { "term": "itinerary", "emoji": "🗓️", "letter": "A", "definition": "Definition for a DIFFERENT term (shuffled order!)" }
      ]
    },

    // 6. vocab_memory (Numbered recall tiles 1–6; ALWAYS follow with answer_key!)
    {
      "id": "s6",
      "layout": "vocab_memory",
      "kicker": "ACTIVE RECALL",
      "title": "Memory Grid Challenge",
      "memory_prompt": "Which numbered card matches: 'A planned route or schedule'?",
      "memory_cards": [
        { "number": 1, "emoji": "🗓️", "term": "itinerary", "clue": "Travel schedule" }
      ]
    },

    // 7. reading_passage (Progressive reading Part 1 / Part 2 — 70–115 words max!)
    {
      "id": "s7",
      "layout": "reading_passage",
      "kicker": "READING · PART 1 OF 2",
      "title": "Morning in Arashiyama",
      "passage_label": "Travel Diary · Day 1",
      "hero_emoji": "🎋",
      "passage_paragraphs": [
        "Paragraph 1 with **key vocabulary** and ==highlighted target grammar==...",
        "Paragraph 2 continuing the narrative clearly..."
      ],
      "reading_tip": "Notice the highlighted past-tense verbs as you read."
    },

    // 8. reading_comprehension (Left passage + Right 2–4 questions; ALWAYS follow with answer_key!)
    {
      "id": "s8",
      "layout": "reading_comprehension",
      "kicker": "READING & COMPREHENSION",
      "title": "Check Your Understanding",
      "passage_label": "Travel Diary · Part 2",
      "passage_paragraphs": [
        "Short 70–100 word continuation or key excerpt..."
      ],
      "questions": [
        { "kind": "mcq", "prompt": "Why did the narrator arrive at 6:30 a.m.?", "options": ["To avoid crowds", "To catch a bus", "To meet a guide"] },
        { "kind": "true_false", "prompt": "True or False: The bamboo grove was silent at sunrise." },
        { "kind": "open", "prompt": "In your own words, what changed the narrator's mood?" }
      ]
    },

    // 9. grammar_focus (Rule box + optional rule_rows table + 2–3 mini challenges; ALWAYS follow with answer_key!)
    {
      "id": "s9",
      "layout": "grammar_focus",
      "kicker": "GRAMMAR / CONCEPT FOCUS",
      "title": "Narrative Tenses in Action",
      "rule_summary": "Combine past tenses to show sequence and background clearly.",
      "rule_formula": "Past Continuous (background) + Past Simple (interruption)",
      "rule_rows": [
        { "label": "Past Simple", "form": "verb + -ed / irregular", "usage": "Completed main events", "example": "We **arrived** at dawn." },
        { "label": "Past Continuous", "form": "was/were + -ing", "usage": "Background action", "example": "Mist ==was rising== above the river." }
      ],
      "questions": [
        { "kind": "fill_blank", "prompt": "While we ________ (walk) through the gate, the bell ________ (ring)." },
        { "kind": "mcq", "prompt": "Which sentence describes an event completed BEFORE another past event?", "options": ["We had booked tickets online.", "We were booking tickets.", "We book tickets."] }
      ]
    },

    // 10. grammar_drill (drill_mode: "spot_error" | "categorize" | "choose_form" | "sequencing"; ALWAYS follow with answer_key!)
    {
      "id": "s10",
      "layout": "grammar_drill",
      "kicker": "PRACTICE DRILL",
      "title": "Spot the Errors (or Categorize / Choose / Sequence)",
      "subtitle": "Clear 1-line instruction for the learner",
      "drill_mode": "categorize",
      "word_bank": ["luggage", "ticket", "advice", "temple", "scenery", "souvenir"],
      "categories": [
        { "title": "Countable Nouns" },
        { "title": "Uncountable Nouns" }
      ]
      // For "spot_error" or "choose_form", provide "drill_passage": "Text with ==underlined/bracketed choices==..."
      // For "sequencing", provide "sequence_steps": ["Step text B", "Step text A", "Step text C", ...]
    },

    // 11. visual_observe (Large image or hero emoji scene + word_bank + observation_prompts)
    {
      "id": "s11",
      "layout": "visual_observe",
      "kicker": "VISUAL OBSERVATION",
      "title": "What Do You Notice?",
      "hero_emoji": "🏮",
      "word_bank": ["lantern", "cobblestone", "dusk", "bustling", "serene"],
      "observation_prompts": [
        "Describe the scene using at least 3 words from the Word Box.",
        "Speculate: What might the people here be celebrating?"
      ]
    },

    // 12. chart_insight (Vector SVG chart + takeaways + optional questions; follow with answer_key if questions exist!)
    {
      "id": "s12",
      "layout": "chart_insight",
      "kicker": "DATA & INSIGHT",
      "title": "Seasonal Visitor Flow",
      "chart": {
        "chart_type": "bar",
        "title": "AVERAGE DAILY VISITORS (THOUSANDS)",
        "x_label": "Season",
        "y_label": "Visitors (k)",
        "labels": ["Spring", "Summer", "Autumn", "Winter"],
        "series": [{ "name": "Visitors", "values": [84, 52, 79, 31] }]
      },
      "takeaways": [
        "**Spring** and **Autumn** account for the sharpest seasonal peaks.",
        "Traveling in ==Winter== cuts daily crowding by more than half."
      ],
      "questions": [
        { "kind": "mcq", "prompt": "Which two seasons show the closest visitor volumes?", "options": ["Spring & Autumn", "Summer & Winter", "Spring & Winter"] }
      ]
    },

    // 13. quote_reflection
    {
      "id": "s13",
      "layout": "quote_reflection",
      "kicker": "CULTURAL PROVERB",
      "title": "A Moment to Reflect",
      "hero_emoji": "🍵",
      "quote_text": "Ichigo Ichie (一期一会)",
      "quote_translation": "One time, one meeting — treasure every unrepeatable encounter.",
      "quote_author": "Japanese Tea Ceremony Philosophy",
      "reflection_prompts": [
        "How would travel feel different if you treated every stop as once-in-a-lifetime?",
        "Name one everyday habit you could slow down to appreciate more."
      ]
    },

    // 14. debate
    {
      "id": "s14",
      "layout": "debate",
      "kicker": "STRUCTURED DEBATE",
      "title": "Should Historic Districts Cap Daily Tourists?",
      "debate_for": {
        "title": "Team A · Cap Visitors",
        "emoji": "🛡️",
        "points": ["Protects fragile heritage streets and local residents' quiet.", "Improves quality of experience over rushed crowds."]
      },
      "debate_against": {
        "title": "Team B · Keep Open Access",
        "emoji": "🌍",
        "points": ["Small family shops depend on steady visitor income.", "Caps can raise prices and exclude budget travelers."]
      },
      "sentence_starters": ["In my view…", "While I see that point…", "On the other hand…", "A balanced compromise is…"]
    },

    // 15. answer_key (REQUIRED immediately after every graded activity slide!)
    {
      "id": "s15",
      "layout": "answer_key",
      "kicker": "SELF-STUDY ANSWER KEY",
      "title": "Answers & Explanations",
      "answer_for_slide": "Reading & Comprehension Check",
      "answers": [
        { "number": "1", "prompt_ref": "Why arrive at 6:30 a.m.?", "answer": "To avoid crowds", "explanation": "The diary explicitly contrasts the quiet dawn with noisy midday groups." },
        { "number": "2", "prompt_ref": "Bamboo grove statement", "answer": "True", "explanation": "Only wind rustling through the stalks could be heard at sunrise." }
      ]
    },

    // 16. recap
    {
      "id": "s16",
      "layout": "recap",
      "kicker": "LESSON RECAP & SELF-ASSESSMENT",
      "title": "What You Mastered Today",
      "recap_pillars": [
        { "title": "Vocabulary", "emoji": "🗂️", "items": ["itinerary", "serene", "off the beaten path"] },
        { "title": "Grammar", "emoji": "📐", "items": ["Past Continuous vs. Past Simple", "Past Perfect for earlier events"] },
        { "title": "Speaking & Culture", "emoji": "🍵", "items": ["Debating sustainable tourism", "Ichigo Ichie mindset"] }
      ],
      "confidence_label": "Rate your mastery of today's deck (1–5 stars)",
      "homework_prompt": "Write a 5-sentence travel postcard using 3 vocabulary words and 2 narrative tenses."
    },

    // 17. back_cover
    {
      "id": "s17",
      "layout": "back_cover",
      "kicker": "DECK COMPLETE",
      "title": "Great Work! · Arigatou!",
      "subtitle": "Keep practicing aloud and revisit your highlighted words tomorrow.",
      "hero_emoji": "🌸",
      "footer_note": "Generated for Case Archive — Slide Studio"
    }
  ]
}

Remember: FIRST run the Step 1 interview and wait for the user's preferences. THEN in Step 2 output ONLY the complete, valid JSON object with no extra commentary!`;

/**
 * Built-in ready-to-inspect 14-slide sample deck demonstrating Cover,
 * Discovery Map, Warm-Up, Vocab Grid, Vocab Match + Answer Key,
 * Progressive Reading Part 1 + Reading Comprehension + Answer Key,
 * Grammar Focus + Answer Key, SVG Data Chart + Answer Key, Debate,
 * Recap, and Back Cover — zero external images needed!
 */
export const SAMPLE_SLIDE_DECK: SlideDeckDictionary = {
  deck_meta: {
    title: 'Kyoto Travel & Storytelling',
    subtitle: 'A Self-Study B1 English Deck on Culture, Narrative Tenses & Sustainable Travel',
    topic: 'ESL B1 · Travel & Culture',
    language: 'English',
    level: 'B1 Intermediate',
    estimated_minutes: '40 min',
    default_decoration: 'botanical-sage',
    default_orientation: 'landscape',
    bilingual_mode: '100% English',
    author_note: 'Built-in Slide Studio demo showcasing 14 scaffolded self-study slides, inline highlights, SVG data chart, and paired Answer Keys.',
  },
  image_requests: [],
  slides: [
    {
      id: 'demo-1',
      layout: 'cover',
      kicker: 'SELF-STUDY ENGLISH DECK · B1',
      title: 'Kyoto Travel & Storytelling',
      subtitle: 'Explore historic streets, master narrative tenses, and debate sustainable travel.',
      badge: 'Level: B1 Intermediate · 40 min',
      hero_emoji: '⛩️',
      footer_left: 'Progressive Reading & Grammar Practice',
      footer_right: 'Complete Self-Study Answer Keys Included',
    },
    {
      id: 'demo-2',
      layout: 'overview_map',
      kicker: 'DISCOVERY ROADMAP',
      title: 'Your Four Study Stations',
      subtitle: 'Each activity builds cleanly onto the next—no overcrowded pages.',
      hero_emoji: '🗺️',
      stations: [
        { number: '01', emoji: '🗂️', title: 'Travel Vocabulary', description: '6 practical words & a quick matching check.' },
        { number: '02', emoji: '📖', title: '2-Part Travel Diary', description: 'Spacious reading split into Part 1 & Part 2 + quiz.' },
        { number: '03', emoji: '📐', title: 'Narrative Tenses', description: 'Past Simple vs. Continuous vs. Perfect with drill.' },
        { number: '04', emoji: '📊', title: 'Tourism Data & Debate', description: 'Read a seasonal chart and argue both sides.' },
      ],
      trivia_box: {
        title: 'WARM-UP TRIVIA',
        question: 'Roughly how many UNESCO World Heritage sites sit in and around Kyoto?',
        options: ['5 historic temples', '17 monuments & temples', '42 coastal castles'],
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
      kicker: 'SELF-CHECK ACTIVITY',
      title: 'Vocabulary Match',
      subtitle: 'Match numbered terms 1–5 to definitions A–E, then check the Answer Key on Slide 6.',
      match_pairs: [
        { term: 'itinerary', emoji: '🗓️', letter: 'A', definition: 'Away from famous, heavily visited tourist spots.' },
        { term: 'serene', emoji: '🎋', letter: 'B', definition: 'Skillful, careful hand-made artistry.' },
        { term: 'off the beaten path', emoji: '🥾', letter: 'C', definition: 'A planned schedule of stops for a journey.' },
        { term: 'heritage', emoji: '🏯', letter: 'D', definition: 'Historic buildings and cultural traditions preserved over time.' },
        { term: 'craftsmanship', emoji: '🍵', letter: 'E', definition: 'Deeply peaceful, quiet, and untroubled.' },
      ],
    },
    {
      id: 'demo-6',
      layout: 'answer_key',
      kicker: 'SELF-STUDY ANSWER KEY',
      title: 'Vocabulary Match — Answers',
      answer_for_slide: 'Slide 5 · Vocabulary Match',
      answers: [
        { number: '1 → C', prompt_ref: 'itinerary', answer: 'A planned schedule of stops for a journey.', explanation: 'Think of an itinerary as your trip timeline.' },
        { number: '2 → E', prompt_ref: 'serene', answer: 'Deeply peaceful, quiet, and untroubled.', explanation: 'Often describes gardens, lakes, or early mornings.' },
        { number: '3 → A', prompt_ref: 'off the beaten path', answer: 'Away from famous, heavily visited tourist spots.', explanation: 'Literally away from the trail worn down by crowds.' },
        { number: '4 → D', prompt_ref: 'heritage', answer: 'Historic buildings and cultural traditions preserved over time.', explanation: 'Used in phrases like "UNESCO World Heritage."' },
        { number: '5 → B', prompt_ref: 'craftsmanship', answer: 'Skillful, careful hand-made artistry.', explanation: 'Highlights both technical mastery and patience.' },
      ],
    },
    {
      id: 'demo-7',
      layout: 'reading_passage',
      kicker: 'PROGRESSIVE READING · PART 1 OF 2',
      title: 'Dawn in the Bamboo Grove',
      passage_label: 'Travel Diary · Entry 01',
      hero_emoji: '🎋',
      passage_paragraphs: [
        'We set our alarms for 5:30 a.m. because our host **had warned** us that midday crowds quickly fill Arashiyama. While cool mist ==was still drifting== over the Katsura River, we walked past shuttered sweet shops toward the grove.',
        'At 6:15 a.m., the tall green stalks felt astonishingly **serene**. Only wind and distant bicycle bells broke the silence. For twenty minutes we simply stood still, glad we had changed our ==itinerary== the night before.',
      ],
      reading_tip: 'Notice the three past tenses: had warned (earlier), was drifting (background), walked (main action).',
    },
    {
      id: 'demo-8',
      layout: 'reading_comprehension',
      kicker: 'PROGRESSIVE READING · PART 2 & CHECK',
      title: 'A Quiet Tea House Detour',
      passage_label: 'Travel Diary · Entry 02',
      passage_paragraphs: [
        'By nine o’clock, tour groups were pouring off buses, so we turned down a narrow lane **off the beaten path**. Inside a century-old wooden townhouse, a potter was rinsing matcha bowls by hand.',
        'He explained that true ==craftsmanship== cannot be rushed—much like travel itself. Drinking warm tea in that quiet room taught us more about Kyoto’s **heritage** than any checklist of ten monuments could.',
      ],
      questions: [
        {
          kind: 'mcq',
          prompt: 'Why did the travelers wake up at 5:30 a.m.?',
          options: [
            'To catch the last train to Osaka',
            'Because their host warned them about midday crowds',
            'Because the tea house closed at 7:00 a.m.',
          ],
        },
        {
          kind: 'true_false',
          prompt: 'True or False: The narrator felt a fast 10-monument checklist taught more than the quiet tea house.',
        },
        {
          kind: 'open',
          prompt: 'What parallel did the potter draw between craftsmanship and travel?',
        },
      ],
    },
    {
      id: 'demo-9',
      layout: 'answer_key',
      kicker: 'SELF-STUDY ANSWER KEY',
      title: 'Reading Comprehension — Answers',
      answer_for_slide: 'Slides 7–8 · Dawn in the Bamboo Grove & Tea House Detour',
      answers: [
        {
          number: '1',
          prompt_ref: 'Why wake up at 5:30 a.m.?',
          answer: 'Because their host warned them about midday crowds',
          explanation: 'Entry 01 states their host "had warned us that midday crowds quickly fill Arashiyama."',
        },
        {
          number: '2',
          prompt_ref: 'True or False statement',
          answer: 'False',
          explanation: 'The narrator says the quiet tea house taught them MORE than a rushed checklist of ten monuments.',
        },
        {
          number: '3',
          prompt_ref: 'Potter’s parallel',
          answer: 'Neither true craftsmanship nor meaningful travel can be rushed.',
          explanation: 'Slowing down lets you notice skill, atmosphere, and living heritage.',
        },
      ],
    },
    {
      id: 'demo-10',
      layout: 'grammar_focus',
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
        { kind: 'fill_blank', prompt: 'While the potter ________ (rinse) the bowls, the rain suddenly ________ (start).' },
        { kind: 'mcq', prompt: 'Choose the best verb: We felt relaxed because we ________ our tickets the night before.', options: ['had booked', 'were booking', 'book'] },
      ],
    },
    {
      id: 'demo-11',
      layout: 'answer_key',
      kicker: 'SELF-STUDY ANSWER KEY',
      title: 'Narrative Tenses — Answers',
      answer_for_slide: 'Slide 10 · Grammar Focus',
      answers: [
        {
          number: '1',
          prompt_ref: 'Fill-in-the-blank',
          answer: 'was rinsing … started',
          explanation: '"was rinsing" sets the ongoing background action; "started" is the sudden interrupting event.',
        },
        {
          number: '2',
          prompt_ref: 'Multiple Choice',
          answer: 'had booked',
          explanation: 'Past Perfect ("had booked") shows the booking finished BEFORE they felt relaxed the next day.',
        },
      ],
    },
    {
      id: 'demo-12',
      layout: 'chart_insight',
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
        },
      ],
    },
    {
      id: 'demo-13',
      layout: 'answer_key',
      kicker: 'SELF-STUDY ANSWER KEY',
      title: 'Chart Insight — Answer',
      answer_for_slide: 'Slide 12 · Seasonal Visitor Pressure',
      answers: [
        {
          number: '1',
          prompt_ref: 'Calmest season',
          answer: 'Winter (Quiet) — Crowd Index 34',
          explanation: 'Winter records roughly one-third the visitor crowd density of Spring (94) and Autumn (89).',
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
          'Protects quiet residential lanes and fragile wooden **heritage**.',
          'Prevents residents from feeling ==overwhelmed== during peak seasons.',
        ],
      },
      debate_against: {
        title: 'Team B · Keep Access Open',
        emoji: '🌍',
        points: [
          'Small family cafés and artisans rely on steady international visitors.',
          'Caps can push prices up and turn culture into a luxury for the wealthy.',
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
        { title: 'Vocabulary', emoji: '🗂️', items: ['itinerary · serene', 'off the beaten path', 'heritage · craftsmanship'] },
        { title: 'Narrative Tenses', emoji: '📐', items: ['Past Simple (main action)', 'Past Continuous (background)', 'Past Perfect (earlier past)'] },
        { title: 'Critical Thinking', emoji: '⚖️', items: ['Reading seasonal crowd charts', 'Balancing tourism & preservation'] },
      ],
      confidence_label: 'Rate your confidence with today’s deck (1–5 stars)',
      homework_prompt: 'Write a 5-sentence diary entry about a memorable morning using 2 highlighted vocabulary words and all 3 narrative tenses.',
    },
    {
      id: 'demo-16',
      layout: 'back_cover',
      kicker: 'STUDY DECK COMPLETE',
      title: 'Well Done! · Otsukaresama!',
      subtitle: 'Revisit the highlighted vocabulary and Answer Keys tomorrow to lock in what you learned.',
      hero_emoji: '🌸',
      footer_note: 'Built with Case Archive — Slide Studio',
    },
  ],
};
