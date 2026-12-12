import type {
  SlideDeckDictionary,
  SlideImageRequest,
  SlideItem,
  SlideLayoutType,
} from '@/types/slides';
import { isValidDecorationId } from '@/lib/slideDecorations';

export interface SlideLayoutMeta {
  type: SlideLayoutType;
  label: string;
  emoji: string;
  category: 'Structure' | 'Vocabulary' | 'Reading' | 'Grammar & Drills' | 'Visual & Data' | 'Interactive';
  description: string;
}

export const SLIDE_LAYOUTS: SlideLayoutMeta[] = [
  { type: 'cover', label: 'Cover Page', emoji: '📘', category: 'Structure', description: 'Hero title, subtitle/level badge, central emblem or image, and dual footer callouts.' },
  { type: 'overview_map', label: 'Discovery Map / Overview', emoji: '🗺️', category: 'Structure', description: '4–5 numbered stations/milestones with optional image/emoji & trivia check.' },
  { type: 'warmup', label: 'Warm-Up / Talk Break', emoji: '☕', category: 'Interactive', description: '2 side-by-side discussion medallions/cards for icebreakers or mid-lesson breaks.' },
  { type: 'vocab_grid', label: 'Vocabulary / Concepts Grid', emoji: '🗂️', category: 'Vocabulary', description: '4–6 structured cards with term, part of speech, emoji, definition & example.' },
  { type: 'vocab_match', label: 'Vocabulary Match', emoji: '🔗', category: 'Vocabulary', description: 'Left column numbered terms paired with right column lettered definitions (A–E).' },
  { type: 'vocab_memory', label: 'Memory Recall Grid', emoji: '🧠', category: 'Vocabulary', description: 'Numbered recall tiles (1–6) plus an active retrieval prompt.' },
  { type: 'reading_passage', label: 'Reading Passage (Multi-Part)', emoji: '📖', category: 'Reading', description: 'Clean, spacious reading card (Part 1, Part 2) with **bold**, ==highlight== & side visual.' },
  { type: 'reading_comprehension', label: 'Reading + Comprehension', emoji: '📝', category: 'Reading', description: 'Split layout: framed passage on left + 2–4 MCQ, True/False, or open questions on right.' },
  { type: 'grammar_focus', label: 'Grammar / Concept + Check', emoji: '📐', category: 'Grammar & Drills', description: 'Clear rule box or reference table paired with 2–3 targeted practice challenges.' },
  { type: 'grammar_drill', label: 'Practice Drill Pack', emoji: '🎯', category: 'Grammar & Drills', description: 'Spot-the-Error, Categorize Word Bank, Choose-the-Form, or 1–5 Sequencing drill.' },
  { type: 'visual_observe', label: 'Visual Observation', emoji: '👀', category: 'Visual & Data', description: 'Large uploaded image or emoji scene + Word Box chips + guided description prompts.' },
  { type: 'chart_insight', label: 'Data & Concept Chart', emoji: '📊', category: 'Visual & Data', description: 'Vector SVG chart (7 chart types) + key takeaways + optional check question.' },
  { type: 'quote_reflection', label: 'Quote / Proverb Reflection', emoji: '💬', category: 'Interactive', description: 'Centered serif quote or cultural proverb with translation & reflection prompts.' },
  { type: 'debate', label: 'Structured Debate', emoji: '⚖️', category: 'Interactive', description: 'Team A (For) vs. Team B (Against) cards + Sentence Starters footer bar.' },
  { type: 'answer_key', label: 'Summary Answer Key', emoji: '✅', category: 'Structure', description: 'Optional standalone answer list (or use Exact-Replica Answer Slides on any activity).' },
  { type: 'recap', label: 'Lesson Recap & Confidence', emoji: '⭐', category: 'Structure', description: 'Key takeaway pillars + 1–5 star self-assessment + exit goal / homework box.' },
  { type: 'back_cover', label: 'Back Cover', emoji: '🏁', category: 'Structure', description: 'Warm target-language closing slide, emblem/image, and final parting takeaway.' },
];

export const VALID_LAYOUT_SET = new Set<string>(SLIDE_LAYOUTS.map((l) => l.type));

export function getLayoutMeta(layout: SlideLayoutType): SlideLayoutMeta {
  return SLIDE_LAYOUTS.find((l) => l.type === layout) || SLIDE_LAYOUTS[0];
}

export function getDefaultAnswerBadgeForLanguage(language?: string): string {
  const lang = (language || '').toLowerCase();
  if (lang.includes('fr') || lang.includes('french') || lang.includes('français')) return '✅ CORRIGÉ';
  if (lang.includes('es') || lang.includes('span') || lang.includes('español')) return '✅ RESPUESTAS';
  if (lang.includes('de') || lang.includes('germ') || lang.includes('deutsch')) return '✅ LÖSUNGEN';
  if (lang.includes('it') || lang.includes('ital')) return '✅ SOLUZIONI';
  if (lang.includes('pt') || lang.includes('port')) return '✅ GABARITO';
  if (lang.includes('ja') || lang.includes('japan')) return '✅ 解答・解説';
  if (lang.includes('ko') || lang.includes('kor')) return '✅ 정답 확인';
  if (lang.includes('zh') || lang.includes('chin')) return '✅ 参考答案';
  return '✅ ANSWER KEY';
}

/**
 * Checks whether a slide contains embedded answer metadata that can power an
 * exact-replica solved slide automatically.
 */
export function slideHasEmbeddedAnswers(slide: SlideItem): boolean {
  if (slide.is_answer_slide || slide.layout === 'answer_key') return false;

  if (
    Array.isArray(slide.questions) &&
    slide.questions.some(
      (q) =>
        typeof q.correct_option_index === 'number' ||
        typeof q.correct_bool === 'boolean' ||
        (typeof q.correct_answer === 'string' && q.correct_answer.trim().length > 0)
    )
  ) {
    return true;
  }

  if (
    Array.isArray(slide.match_pairs) &&
    slide.match_pairs.some((p) => typeof p.match_letter === 'string' && p.match_letter.trim().length > 0)
  ) {
    return true;
  }

  if (Array.isArray(slide.memory_cards) && slide.memory_cards.some((c) => Boolean(c.is_correct))) {
    return true;
  }

  if (Array.isArray(slide.correct_choices) && slide.correct_choices.length > 0) {
    return true;
  }

  if (typeof slide.drill_passage === 'string' && /\[[^\]]*\*[^\]]*\]/.test(slide.drill_passage)) {
    return true;
  }

  if (Array.isArray(slide.corrections) && slide.corrections.length > 0) {
    return true;
  }

  if (
    Array.isArray(slide.categories) &&
    slide.categories.some((c) => Array.isArray(c.solution_items) && c.solution_items.length > 0)
  ) {
    return true;
  }

  if (Array.isArray(slide.correct_order) && slide.correct_order.length > 0) {
    return true;
  }

  return false;
}

/**
 * Clones an activity slide into a 100% pixel-identical Exact-Replica Answer Slide.
 */
export function createAnswerReplicaSlide(
  source: SlideItem,
  fallbackBadge = '✅ ANSWER KEY'
): SlideItem {
  const clone = JSON.parse(JSON.stringify(source)) as SlideItem;
  clone.id = `${source.id}-answers`;
  clone.is_answer_slide = true;
  clone.auto_answer_slide = false;
  clone.answer_badge = source.answer_badge || fallbackBadge;
  return clone;
}

/**
 * Creates a clean starter slide when the user clicks "+ Add Slide" in the studio.
 */
export function createBlankSlide(layout: SlideLayoutType, index: number): SlideItem {
  const id = `slide-${Date.now().toString(36)}-${index + 1}`;
  switch (layout) {
    case 'cover':
      return {
        id,
        layout,
        kicker: 'STUDY DECK',
        title: 'Untitled Presentation',
        subtitle: 'Self-Study Guide & Interactive Practice',
        badge: 'Level: Intermediate',
        hero_emoji: '📚',
        footer_left: 'Interactive Learning & Self-Check',
        footer_right: 'Guided Concepts & Exact-Replica Keys',
      };
    case 'overview_map':
      return {
        id,
        layout,
        kicker: 'ROADMAP',
        title: 'Lesson Discovery Map',
        subtitle: 'What you will master step by step',
        hero_emoji: '🗺️',
        stations: [
          { number: '01', emoji: '🌱', title: 'Foundations', description: 'Key terms and core mental model.' },
          { number: '02', emoji: '📖', title: 'Guided Reading', description: 'Applied passage with highlighted cues.' },
          { number: '03', emoji: '📐', title: 'Rules & Drills', description: 'Structured practice with instant replica answer slides.' },
          { number: '04', emoji: '⭐', title: 'Synthesis', description: 'Debate, reflection, and confidence check.' },
        ],
      };
    case 'warmup':
      return {
        id,
        layout,
        kicker: 'WARM-UP · CONVERSATION BREAK',
        title: 'Pause & Reflect',
        subtitle: 'Take two minutes to think aloud or jot quick notes.',
        prompt_cards: [
          { emoji: '💭', label: 'Prompt 01', question: 'What do you already know about this topic from daily life?', hint: 'List 2–3 quick associations.' },
          { emoji: '🧭', label: 'Prompt 02', question: 'Which part of this subject feels most challenging right now?', hint: 'Keep it in mind as you read.' },
        ],
        partner_instruction: 'Speak aloud for 60 seconds or write 3 bullet notes before moving on.',
      };
    case 'vocab_grid':
      return {
        id,
        layout,
        kicker: 'CORE VOCABULARY',
        title: 'Key Terms & Expressions',
        vocab_items: [
          { term: 'Term One', part_of_speech: 'n.', emoji: '🔑', definition: 'Clear, concise explanation of the concept.', example: 'Example using **Term One** in context.' },
          { term: 'Term Two', part_of_speech: 'v.', emoji: '⚡', definition: 'Action or process linked to the topic.', example: 'You can ==apply Term Two== in everyday analysis.' },
          { term: 'Term Three', part_of_speech: 'adj.', emoji: '✨', definition: 'Descriptive quality or distinction.', example: 'Notice how **Term Three** changes the tone.' },
          { term: 'Term Four', part_of_speech: 'n.', emoji: '🎯', definition: 'Essential benchmark or outcome.', example: 'Review **Term Four** before the check.' },
        ],
      };
    case 'vocab_match':
      return {
        id,
        layout,
        kicker: 'VOCABULARY MATCH',
        title: 'Connect Each Term to Its Meaning',
        subtitle: 'Match items 1–4 with definitions A–D, then flip to the next slide to check.',
        match_pairs: [
          { term: 'Concept A', emoji: '🔹', letter: 'A', definition: 'Definition belonging to Concept C.', match_letter: 'B' },
          { term: 'Concept B', emoji: '🔸', letter: 'B', definition: 'Definition belonging to Concept A.', match_letter: 'D' },
          { term: 'Concept C', emoji: '🌿', letter: 'C', definition: 'Definition belonging to Concept D.', match_letter: 'A' },
          { term: 'Concept D', emoji: '🧭', letter: 'D', definition: 'Definition belonging to Concept B.', match_letter: 'C' },
        ],
      };
    case 'vocab_memory':
      return {
        id,
        layout,
        kicker: 'ACTIVE RECALL',
        title: 'Memory Grid Check',
        memory_prompt: 'Without looking back, recall which numbered tile matches the target definition.',
        memory_cards: [
          { number: 1, emoji: '🌿', term: 'Card 1', clue: 'Key idea #1', is_correct: true },
          { number: 2, emoji: '🔥', term: 'Card 2', clue: 'Key idea #2' },
          { number: 3, emoji: '🌊', term: 'Card 3', clue: 'Key idea #3' },
          { number: 4, emoji: '⛰️', term: 'Card 4', clue: 'Key idea #4' },
        ],
      };
    case 'reading_passage':
      return {
        id,
        layout,
        kicker: 'GUIDED READING · PART 1',
        title: 'Reading Passage',
        passage_label: 'Field Journal · Entry 01',
        hero_emoji: '📖',
        passage_paragraphs: [
          'Write a focused, **readable paragraph** (70–100 words) so the typography stays large and crisp in both Landscape and Portrait PDF exports.',
          'Use ==double equals== to highlight key vocabulary or structures you want the learner to notice immediately.',
        ],
        reading_tip: 'Notice the highlighted phrases—you will test them on the comprehension slide next.',
      };
    case 'reading_comprehension':
      return {
        id,
        layout,
        kicker: 'READING & CHECK',
        title: 'Read & Verify Understanding',
        passage_label: 'Excerpt',
        passage_paragraphs: [
          'A concise passage sits cleanly on the left while targeted comprehension checks sit on the right. Flip to the replica answer slide to see green checkmarks right in place.',
        ],
        questions: [
          { kind: 'mcq', prompt: 'What is the main takeaway of the excerpt?', options: ['Clarity and focus', 'Long dense text', 'Skipping checks'], correct_option_index: 0, explanation: 'The excerpt highlights brevity and clarity.' },
          { kind: 'true_false', prompt: 'The passage emphasizes brevity and clarity.', correct_bool: true, explanation: 'Stated directly in the opening sentence.' },
        ],
      };
    case 'grammar_focus':
      return {
        id,
        layout,
        kicker: 'CONCEPT & STRUCTURE FOCUS',
        title: 'Core Rule & Mini Challenge',
        rule_summary: 'Summarize the core pattern clearly before testing it.',
        rule_formula: 'Subject + Pattern + Key Complement',
        rule_rows: [
          { label: 'Pattern A', form: 'Base form', usage: 'Everyday routine or general truth', example: 'We **review** the notes daily.' },
          { label: 'Pattern B', form: 'Expanded form', usage: 'Action currently unfolding', example: 'We ==are reviewing== the slides right now.' },
        ],
        questions: [
          { kind: 'fill_blank', prompt: 'Complete the sentence: She ________ (study) every morning.', correct_answer: 'studies', explanation: 'Routine habit takes present simple.' },
          { kind: 'rewrite', prompt: 'Rewrite in the progressive form: They read the article.', correct_answer: 'They are reading the article.' },
        ],
      };
    case 'grammar_drill':
      return {
        id,
        layout,
        kicker: 'PRACTICE DRILL',
        title: 'Choose the Correct Form',
        subtitle: 'Select the right option inside each bracket, then flip to the solved replica slide.',
        hero_emoji: '✍️',
        drill_mode: 'choose_form',
        drill_passage: 'Yesterday morning, I [*walked / was walking] to the market while the sun [rose / *was rising] over the rooftops. Suddenly, a friend [*called / was calling] my name.',
        drill_tip_label: 'QUICK CUE',
        drill_tip: 'Use **Past Continuous** for ongoing scenery and **Past Simple** for completed or interrupting actions.',
      };
    case 'visual_observe':
      return {
        id,
        layout,
        kicker: 'VISUAL OBSERVATION',
        title: 'What Do You See?',
        hero_emoji: '🏙️',
        word_bank: ['foreground', 'contrast', 'atmosphere', 'detail'],
        observation_prompts: [
          'Describe two concrete details you notice first.',
          'What might have happened right before this moment?',
        ],
      };
    case 'chart_insight':
      return {
        id,
        layout,
        kicker: 'DATA & CONCEPT CHART',
        title: 'Interpreting the Pattern',
        chart: {
          chart_type: 'bar',
          title: 'COMPARISON OVERVIEW',
          labels: ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4'],
          series: [{ name: 'Score', values: [35, 58, 76, 92] }],
        },
        takeaways: [
          'Notice the steady climb from **Stage 1** to **Stage 4**.',
          'Ask yourself which driver explains the ==steepest jump==.',
        ],
      };
    case 'quote_reflection':
      return {
        id,
        layout,
        kicker: 'CULTURAL REFLECTION',
        title: 'Pause for Perspective',
        hero_emoji: '✨',
        quote_text: 'Learning is not the filling of a pail, but the lighting of a fire.',
        quote_author: 'Traditional Proverb',
        reflection_prompts: [
          'How does this quote connect to today’s lesson?',
          'Share one real example from your own experience.',
        ],
      };
    case 'debate':
      return {
        id,
        layout,
        kicker: 'STRUCTURED DEBATE',
        title: 'Two Perspectives',
        debate_for: {
          title: 'Position A · For',
          emoji: '👍',
          points: ['Key supporting argument 1.', 'Evidence or practical benefit 2.'],
        },
        debate_against: {
          title: 'Position B · Against',
          emoji: '🤔',
          points: ['Key counterargument 1.', 'Trade-off or risk to consider 2.'],
        },
        sentence_starters: ['In my view…', 'On the other hand…', 'A stronger point is…', 'Even though…'],
      };
    case 'answer_key':
      return {
        id,
        layout,
        kicker: 'SELF-STUDY ANSWER KEY',
        title: 'Answers & Explanations',
        answer_for_slide: 'Previous Activity Slide',
        answers: [
          { number: '1', answer: 'Correct answer #1', explanation: 'Brief rationale explaining why this is right.' },
          { number: '2', answer: 'Correct answer #2', explanation: 'Key rule or clue from the passage.' },
        ],
      };
    case 'recap':
      return {
        id,
        layout,
        kicker: 'LESSON RECAP & SELF-CHECK',
        title: 'What You Mastered Today',
        recap_pillars: [
          { title: 'Vocabulary', emoji: '🗂️', items: ['Key term 1', 'Key term 2'] },
          { title: 'Structure', emoji: '📐', items: ['Core pattern 1', 'Common pitfall avoided'] },
          { title: 'Next Step', emoji: '🎯', items: ['Apply in 3 original sentences'] },
        ],
        confidence_label: 'Rate your confidence (1–5 stars)',
        homework_prompt: 'Write a 4-sentence summary using at least 3 highlighted words from this deck.',
      };
    case 'back_cover':
    default:
      return {
        id,
        layout: 'back_cover',
        kicker: 'END OF DECK',
        title: 'Well Done!',
        subtitle: 'Review your solved replica slides anytime to reinforce long-term retention.',
        hero_emoji: '🎉',
        footer_note: 'Ready for the next study presentation.',
      };
  }
}

/**
 * Tolerant AI JSON extractor and sanitizer (strips markdown fences,
 * fixes smart quotes, removes trailing commas, isolates outermost JSON object).
 */
export function sanitizeAndParseSlideJson(raw: string): {
  data: unknown;
  error?: string;
} {
  let cleaned = (raw || '').trim();
  if (!cleaned) {
    return { data: null, error: 'The JSON input box is empty. Paste or upload a generated presentation JSON first.' };
  }

  cleaned = cleaned.replace(/^\uFEFF/, '');
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  const tryParse = (str: string) => {
    try {
      return { ok: true as const, value: JSON.parse(str) };
    } catch (err) {
      return { ok: false as const, message: err instanceof Error ? err.message : 'Invalid JSON syntax' };
    }
  };

  let attempt = tryParse(cleaned);
  if (attempt.ok) return { data: attempt.value };

  const repaired = cleaned
    .replace(/,\s*([}\]])/g, '$1')
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");

  attempt = tryParse(repaired);
  if (attempt.ok) return { data: attempt.value };

  return {
    data: null,
    error: `JSON parsing failed: ${attempt.message}. Make sure the AI finished outputting the complete JSON object.`,
  };
}

/**
 * Fisher-Yates shuffles an option array while tracking the winning index cleanly.
 */
function shuffleOptionsWithAnswer(
  options: string[],
  correctIndex?: number,
  correctAnswerText?: string
): { options: string[]; correctIndex?: number } {
  if (!Array.isArray(options) || options.length < 2) {
    return { options, correctIndex };
  }
  const tagged = options.map((text, idx) => ({
    text,
    isCorrect:
      correctIndex === idx ||
      (correctIndex === undefined &&
        typeof correctAnswerText === 'string' &&
        text.trim().toLowerCase() === correctAnswerText.trim().toLowerCase()),
  }));

  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }

  const nextIdx = tagged.findIndex((item) => item.isCorrect);
  return {
    options: tagged.map((item) => item.text),
    correctIndex: nextIdx !== -1 ? nextIdx : correctIndex,
  };
}

/**
 * Randomly shuffles every `[optA / optB]` bracket pair inside a `choose_form` drill
 * passage while preserving `*` on the correct choice AND guaranteeing a balanced
 * left/right mix (never all-first or all-second when >= 2 brackets exist).
 */
function shuffleDrillBrackets(passage: string): string {
  const regex = /\[([^\]]+?\/[^\]]+?)\]/g;
  const matches = [...passage.matchAll(regex)];
  if (matches.length === 0) return passage;

  // Plan balanced random target slots (0 or 1) so multi-choice drills never lean 100% left or right
  const targetSlots: number[] = [];
  for (let i = 0; i < matches.length; i++) {
    targetSlots.push(i % 2);
  }
  for (let i = targetSlots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [targetSlots[i], targetSlots[j]] = [targetSlots[j], targetSlots[i]];
  }

  let bracketIdx = 0;
  return passage.replace(regex, (_full, inner: string) => {
    const parts = inner
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
    const slot = targetSlots[bracketIdx++] ?? Math.floor(Math.random() * parts.length);
    if (parts.length < 2) return `[${inner}]`;

    const starIdx = parts.findIndex((p) => p.startsWith('*'));
    if (parts.length === 2 && starIdx !== -1) {
      const winner = parts[starIdx];
      const loser = parts[starIdx === 0 ? 1 : 0];
      return slot === 0 ? `[${winner} / ${loser}]` : `[${loser} / ${winner}]`;
    }

    // 3+ options inside a bracket: full Fisher-Yates shuffle
    const copy = [...parts];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return `[${copy.join(' / ')}]`;
  });
}

function shuffleSlideChoicesInPlace(slide: SlideItem): void {
  if (slide.trivia_box && Array.isArray(slide.trivia_box.options) && slide.trivia_box.options.length >= 2) {
    const shuffled = shuffleOptionsWithAnswer(
      slide.trivia_box.options,
      slide.trivia_box.correct_option_index,
      slide.trivia_box.correct_answer
    );
    slide.trivia_box = {
      ...slide.trivia_box,
      options: shuffled.options,
      correct_option_index: shuffled.correctIndex,
    };
  }

  if (Array.isArray(slide.questions) && slide.questions.length > 0) {
    slide.questions = slide.questions.map((q) => {
      if (!Array.isArray(q.options) || q.options.length < 2) return q;
      const shuffled = shuffleOptionsWithAnswer(q.options, q.correct_option_index, q.correct_answer);
      return {
        ...q,
        options: shuffled.options,
        correct_option_index: shuffled.correctIndex,
      };
    });
  }

  if (typeof slide.drill_passage === 'string' && /\[[^\]]+?\/[^\]]+?\]/.test(slide.drill_passage)) {
    slide.drill_passage = shuffleDrillBrackets(slide.drill_passage);
  }
}

/**
 * Normalizes loosely formatted AI output into a strict SlideDeckDictionary,
 * optionally shuffles MCQ options & `[optA / optB]` workbook drill choices so answers
 * are never stuck in Option A / Position 1, AND automatically expands any activity slide
 * carrying embedded answers into a 100% pixel-identical Exact-Replica Answer Slide!
 */
export function normalizeSlideDeck(
  raw: unknown,
  opts?: { shuffleChoices?: boolean }
): SlideDeckDictionary {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawMeta = (obj.deck_meta && typeof obj.deck_meta === 'object'
    ? obj.deck_meta
    : obj.meta && typeof obj.meta === 'object'
      ? obj.meta
      : {}) as Record<string, unknown>;

  const rawSlides = Array.isArray(obj.slides) ? obj.slides : [];
  const rawImages = Array.isArray(obj.image_requests) ? obj.image_requests : [];

  const defaultDec = isValidDecorationId(rawMeta.default_decoration)
    ? rawMeta.default_decoration
    : 'botanical-sage';

  const lockedOrientation =
    rawMeta.orientation === 'portrait' || rawMeta.default_orientation === 'portrait'
      ? 'portrait'
      : 'landscape';

  const language = typeof rawMeta.language === 'string' ? rawMeta.language : 'English';
  const defaultAnswerBadge =
    typeof rawMeta.answer_badge_label === 'string' && rawMeta.answer_badge_label.trim()
      ? rawMeta.answer_badge_label.trim()
      : getDefaultAnswerBadgeForLanguage(language);

  const image_requests: SlideImageRequest[] = rawImages
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `img_${idx + 1}`,
      order: typeof item.order === 'number' ? item.order : idx + 1,
      label: typeof item.label === 'string' && item.label.trim() ? item.label.trim() : `Visual ${idx + 1}`,
      target_slide_id: typeof item.target_slide_id === 'string' ? item.target_slide_id : undefined,
      purpose: typeof item.purpose === 'string' ? item.purpose : undefined,
      generation_prompt:
        typeof item.generation_prompt === 'string'
          ? item.generation_prompt
          : typeof item.prompt === 'string'
            ? item.prompt
            : 'Clean editorial illustration matching the slide topic.',
    }));

  const parsedSlides: SlideItem[] = rawSlides
    .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
    .map((s, idx) => {
      const rawLayout = typeof s.layout === 'string' ? s.layout.trim().toLowerCase() : 'reading_passage';
      const layout: SlideLayoutType = VALID_LAYOUT_SET.has(rawLayout)
        ? (rawLayout as SlideLayoutType)
        : 'reading_passage';

      const slide = {
        ...s,
        id: typeof s.id === 'string' && s.id.trim() ? s.id.trim() : `slide-${idx + 1}`,
        layout,
        decoration: isValidDecorationId(s.decoration) ? s.decoration : undefined,
        title: typeof s.title === 'string' && s.title.trim() ? s.title.trim() : `Slide ${idx + 1}`,
      } as SlideItem;

      const maybeBody = (s as Record<string, unknown>).body;
      if (!slide.passage_paragraphs && typeof maybeBody === 'string' && maybeBody.trim()) {
        slide.passage_paragraphs = maybeBody
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);
      }

      return slide;
    });

  // Expand auto exact-replica answer slides safely (never double-expand already-saved decks)
  const shouldShuffle = Boolean(opts?.shuffleChoices);
  const slides: SlideItem[] = [];
  for (let i = 0; i < parsedSlides.length; i++) {
    const current = parsedSlides[i];
    const next = parsedSlides[i + 1];

    const alreadyFollowedByAnswer =
      next &&
      (next.is_answer_slide === true ||
        next.layout === 'answer_key' ||
        next.id === `${current.id}-answers`);

    // Shuffle freshly loaded decks BEFORE cloning the Exact-Replica Answer Slide so both stay 100% identical!
    if (shouldShuffle && !current.is_answer_slide && !alreadyFollowedByAnswer) {
      shuffleSlideChoicesInPlace(current);
    }

    slides.push(current);

    const shouldAutoClone =
      !alreadyFollowedByAnswer &&
      current.auto_answer_slide !== false &&
      (current.auto_answer_slide === true || slideHasEmbeddedAnswers(current));

    if (shouldAutoClone) {
      slides.push(createAnswerReplicaSlide(current, defaultAnswerBadge));
    }
  }

  return {
    deck_meta: {
      title:
        typeof rawMeta.title === 'string' && rawMeta.title.trim()
          ? rawMeta.title.trim()
          : slides[0]?.title || 'Untitled Study Presentation',
      subtitle: typeof rawMeta.subtitle === 'string' ? rawMeta.subtitle : undefined,
      topic: typeof rawMeta.topic === 'string' ? rawMeta.topic : undefined,
      language,
      level: typeof rawMeta.level === 'string' ? rawMeta.level : undefined,
      estimated_minutes: typeof rawMeta.estimated_minutes === 'string' ? rawMeta.estimated_minutes : undefined,
      default_decoration: defaultDec,
      orientation: lockedOrientation,
      default_orientation: lockedOrientation,
      bilingual_mode: typeof rawMeta.bilingual_mode === 'string' ? rawMeta.bilingual_mode : undefined,
      answer_badge_label: defaultAnswerBadge,
      author_note: typeof rawMeta.author_note === 'string' ? rawMeta.author_note : undefined,
    },
    image_requests,
    slides,
  };
}

export function validateSlideDeck(deck: SlideDeckDictionary): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!deck.deck_meta?.title) {
    errors.push('Missing deck_meta.title.');
  }
  if (!Array.isArray(deck.slides) || deck.slides.length === 0) {
    errors.push('Deck must contain at least 1 slide in the "slides" array.');
  } else {
    const answerCount = deck.slides.filter(
      (s) => s.is_answer_slide || s.layout === 'answer_key'
    ).length;
    const graded = deck.slides.filter(
      (s) =>
        !s.is_answer_slide &&
        ['vocab_match', 'vocab_memory', 'reading_comprehension', 'grammar_focus', 'grammar_drill'].includes(
          s.layout
        )
    ).length;
    if (graded > 0 && answerCount === 0) {
      warnings.push(
        'No Answer Replica slides detected. Add embedded answer fields or click "+ Create Answer Replica" in the Studio editor.'
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
