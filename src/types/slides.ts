import type { ChartBlock, ThemeId } from '@/types/case';

/* ==========================================================================
   Slide Studio — Strict TypeScript Contracts
   Powers stateless, AI-generated printable study presentations with 17
   modular layouts, 20 reusable decorations, Landscape/Portrait adaptability,
   optional image uploads, emojis, charts, and self-study Answer Key slides.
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
}

export interface SlideMemoryCard {
  number: number;
  emoji?: string;
  term: string;
  clue?: string;
  revealed?: boolean;
}

export interface SlideQuestionItem {
  id?: string;
  kind?: 'mcq' | 'true_false' | 'fill_blank' | 'open' | 'rewrite' | 'unscramble';
  prompt: string;
  options?: string[];
  helper?: string;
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
  image_id?: string; // Links to image_requests[].id
  image_caption?: string;
  footer_note?: string;
  footer_left?: string;
  footer_right?: string;

  // Cover & Overview Map
  stations?: SlideStationItem[];
  trivia_box?: {
    title?: string;
    question: string;
    options?: string[];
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
  drill_passage?: string; // Used for spot_error or choose_form
  word_bank?: string[];
  categories?: SlideDrillCategory[];
  sequence_steps?: string[];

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

  // Self-Study Answer Key
  answer_for_slide?: string; // e.g., "Slide 6 · Reading Comprehension"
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
  default_orientation?: SlideOrientation;
  bilingual_mode?: string;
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
