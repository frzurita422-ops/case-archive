import type { ChartBlock, ThemeId } from '@/types/case';

/* ==========================================================================
   Slide Studio — Strict TypeScript Contracts
   Powers stateless, AI-generated printable study presentations with 17
   modular layouts, 20 reusable decorations, Landscape/Portrait adaptability,
   optional image uploads, emojis, charts, and EXACT-REPLICA Answer Slides.
   ========================================================================== */

export type SlideOrientation = 'landscape' | 'portrait';

export type SlideFontScale = 'compact' | 'normal' | 'large' | 'xl';

export type SlideDecorationId =
  | 'botanical-sage'
  | 'classic-parchment'
  | 'sakura-mist'
  | 'pacific-fern'
  | 'golden-bistro'
  | 'blueprint-grid'
  | 'editorial-ribbon'
  | 'minimalist-hairline'
  | 'terracotta-press'
  | 'midnight-ink'
  | 'maritime-compass'
  | 'chalkboard-study'
  | 'art-deco-gold'
  | 'vintage-postcard'
  | 'studio-bauhaus'
  | 'laurel-wreath'
  | 'notebook-ruled'
  | 'origami-fold'
  | 'watercolor-wash'
  | 'seoul-hanok';

export type SlideLayoutType =
  | 'cover'
  | 'overview_map'
  | 'warmup'
  | 'vocab_grid'
  | 'vocab_match'
  | 'vocab_memory'
  | 'reading_passage'
  | 'reading_comprehension'
  | 'grammar_focus'
  | 'grammar_drill'
  | 'visual_observe'
  | 'chart_insight'
  | 'quote_reflection'
  | 'debate'
  | 'answer_key'
  | 'recap'
  | 'back_cover';

/* ---------- Slide Content Sub-Structures ---------- */

export interface SlideStationItem {
  number?: string;
  emoji?: string;
  title: string;
  description: string;
}

export interface SlidePromptCard {
  emoji?: string;
  label?: string;
  question: string;
  hint?: string;
}

export interface SlideVocabItem {
  term: string;
  part_of_speech?: string;
  emoji?: string;
  definition: string;
  example?: string;
}

export interface SlideMatchPair {
  id?: string;
  term: string;
  emoji?: string;
  letter: string;
  definition: string;
  /** Correct letter matching this term (e.g. "C") — revealed on exact-replica answer slide */
  match_letter?: string;
  explanation?: string;
}

export interface SlideMemoryCard {
  number: number;
  emoji?: string;
  term: string;
  clue?: string;
  revealed?: boolean;
  /** True if this tile answers the memory_prompt — highlighted green on exact-replica answer slide */
  is_correct?: boolean;
}

export interface SlideQuestionItem {
  id?: string;
  kind?: 'mcq' | 'true_false' | 'fill_blank' | 'open' | 'rewrite' | 'unscramble';
  prompt: string;
  options?: string[];
  helper?: string;
  /** Exact-replica answer metadata (hidden on activity slide, revealed on replica answer slide) */
  correct_option_index?: number;
  correct_bool?: boolean;
  correct_answer?: string;
  /** Localized True/False button labels (e.g. ["Vrai", "Faux"] or ["Verdadero", "Falso"]) */
  tf_labels?: [string, string];
  explanation?: string;
}

export interface SlideRuleRow {
  label: string;
  form?: string;
  usage: string;
  example: string;
}

export interface SlideDrillCategory {
  title: string;
  items?: string[];
  /** Solved items shown inside this category on exact-replica answer slide */
  solution_items?: string[];
}

export interface SlideSpotCorrection {
  wrong: string;
  right: string;
  note?: string;
}

export interface SlideAnswerItem {
  number: string;
  prompt_ref?: string;
  answer: string;
  explanation?: string;
}

export interface SlideDebateSide {
  title: string;
  emoji?: string;
  points: string[];
}

export interface SlideRecapPillar {
  title: string;
  emoji?: string;
  items: string[];
}

/* ---------- Core Slide Model ---------- */

export interface SlideItem {
  id: string;
  layout: SlideLayoutType;
  decoration?: SlideDecorationId; // Optional per-slide override
  kicker?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  hero_emoji?: string;
  /** Optional extra accent emojis shown as subtle lively motifs */
  accent_emojis?: string[];
  image_id?: string; // Links to image_requests[].id
  image_caption?: string;
  footer_note?: string;
  footer_left?: string;
  footer_right?: string;

  /**
   * Exact-Replica Self-Study Answer Slide Controls:
   * - Set `is_answer_slide: true` on a slide to render the EXACT SAME layout with
   *   all answers highlighted in emerald green, checkmarks (✅), green True/False pills,
   *   filled blanks, and concise explanations.
   * - Or set `auto_answer_slide: true` on any activity slide with answer fields so the
   *   parser automatically generates the pixel-identical Answer Replica slide right after it!
   */
  is_answer_slide?: boolean;
  auto_answer_slide?: boolean;
  /** Localized badge shown on the exact-replica answer slide (e.g. "✅ ANSWER KEY", "✅ CORRIGÉ", "✅ RESPUESTAS") */
  answer_badge?: string;
  /** Optional localized summary note shown at the bottom of the answer replica slide */
  answer_summary_note?: string;

  // Cover & Overview Map
  stations?: SlideStationItem[];
  trivia_box?: {
    title?: string;
    question: string;
    options?: string[];
    correct_option_index?: number;
    correct_answer?: string;
    explanation?: string;
  };

  // Warm-up / Conversation Break
  prompt_cards?: SlidePromptCard[];
  partner_instruction?: string;

  // Vocabulary Grid / Match / Memory
  vocab_items?: SlideVocabItem[];
  match_pairs?: SlideMatchPair[];
  memory_cards?: SlideMemoryCard[];
  memory_prompt?: string;

  // Reading Passage & Reading + Comprehension
  passage_label?: string; // e.g. "Diary Entry · Part 1" or "Postcard from Rio"
  passage_paragraphs?: string[];
  reading_tip?: string;
  questions?: SlideQuestionItem[];

  // Grammar / Concept Focus & Drill Pack
  rule_summary?: string;
  rule_formula?: string;
  rule_rows?: SlideRuleRow[];
  drill_mode?: 'spot_error' | 'categorize' | 'choose_form' | 'sequencing';
  /** For choose_form, use [option A / option B] brackets; mark correct with correct_choices[] or prefix * inside brackets like [*suis allé / allais] */
  drill_passage?: string;
  /** Ordered list of correct strings for each [a / b] bracket in drill_passage */
  correct_choices?: string[];
  /** Ordered error replacements for spot_error drills */
  corrections?: SlideSpotCorrection[];
  word_bank?: string[];
  categories?: SlideDrillCategory[];
  sequence_steps?: string[];
  /** Ordered correct step numbers for sequence_steps (e.g. [2, 1, 4, 3]) */
  correct_order?: number[];
  /** Optional quick clue/tip box for drills so single-activity slides stay visually full */
  drill_tip?: string;
  drill_tip_label?: string;

  // Visual Observation
  observation_prompts?: string[];

  // Chart Insight (reuses Case Archive's 7 SVG chart types)
  chart?: ChartBlock;
  takeaways?: string[];

  // Quote / Cultural Proverb Reflection
  quote_text?: string;
  quote_translation?: string;
  quote_author?: string;
  reflection_prompts?: string[];

  // Structured Debate
  debate_for?: SlideDebateSide;
  debate_against?: SlideDebateSide;
  sentence_starters?: string[];

  // Legacy / Standalone Self-Study Answer Key
  answer_for_slide?: string;
  answers?: SlideAnswerItem[];

  // Recap & Self-Assessment
  recap_pillars?: SlideRecapPillar[];
  confidence_label?: string;
  homework_prompt?: string;
}

/* ---------- Image Request Slot ---------- */

export interface SlideImageRequest {
  id: string;
  order?: number;
  label: string;
  target_slide_id?: string;
  purpose?: string;
  generation_prompt: string;
}

/* ---------- Top-Level Deck Dictionary ---------- */

export interface SlideDeckMeta {
  title: string;
  subtitle?: string;
  topic?: string;
  language?: string;
  level?: string;
  estimated_minutes?: string;
  default_decoration?: SlideDecorationId;
  /** Fixed orientation predetermined during Step 1 interview ('landscape' | 'portrait') */
  orientation?: SlideOrientation;
  /** Legacy alias for orientation */
  default_orientation?: SlideOrientation;
  bilingual_mode?: string;
  /** Localized default answer badge for auto-generated exact-replica answer slides (e.g. "✅ CORRIGÉ", "✅ RESPUESTAS") */
  answer_badge_label?: string;
  author_note?: string;
}

export interface SlideDeckDictionary {
  deck_meta: SlideDeckMeta;
  image_requests?: SlideImageRequest[];
  slides: SlideItem[];
}

/* ---------- Persisted Session State ---------- */

export type SlideStudioViewMode = 'setup' | 'studio';

export interface SavedSlideStudioState {
  deck: SlideDeckDictionary | null;
  rawJson: string;
  viewMode: SlideStudioViewMode;
  activeSlideIndex: number;
  orientation: SlideOrientation;
  fontScale: SlideFontScale;
  globalDecoration: SlideDecorationId;
  stageDisplayMode: 'single' | 'grid';
  skipImages: boolean;
  theme: ThemeId;
}
