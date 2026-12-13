/* ============================================================================
   Case Archive — Domain Types & Modular Block Contracts
   ============================================================================ */

export type ThemeId =
  | 'clinical-sage'
  | 'judicial-parchment'
  | 'studio-blueprint'
  | 'terracotta-press'
  | 'midnight-archive'
  | 'nordic-frost'
  | 'oxford-burgundy'
  | 'kyoto-matcha'
  | 'sahara-sandstone'
  | 'coastal-slate'
  | 'lavender-vellum'
  | 'golden-amber'
  | 'rosewood-atelier'
  | 'alpine-pine'
  | 'indigo-inkwell'
  | 'obsidian-emerald'
  | 'espresso-noir'
  | 'abyssal-cobalt'
  | 'amethyst-dusk'
  | 'copper-foundry'
  | 'verdigris-patina'
  | 'sakura-washi'
  | 'sunlit-olive'
  | 'glacier-mint'
  | 'tuscan-linen'
  | 'royal-sapphire'
  | 'spiced-saffron'
  | 'plum-folio'
  | 'eucalyptus-mist'
  | 'cedar-library'
  | 'arctic-silver'
  | 'coral-sand'
  | 'moss-botanical'
  | 'crimson-velvet'
  | 'arctic-midnight'
  | 'jade-temple'
  | 'volcanic-ash'
  | 'nordic-spruce'
  | 'royal-obsidian'
  | 'sepia-darkroom';

export interface QuizQuestion {
  type?: 'mcq' | 'true_false';
  question: string;
  options: string[];
  correct_index: number;
  explanation?: string;
}

/* ---------- Table & Chart Structures ---------- */

export interface TableRowObject {
  cells?: string[];
  flagged?: boolean;
  flag_label?: string;
}

export interface ArchiveTable {
  title?: string;
  subtitle?: string;
  columns?: string[];
  rows?: (string[] | TableRowObject)[];
  footnotes?: string[];
  disclaimer?: string;
}

export type ChartType =
  | 'bar'
  | 'bar_vertical'
  | 'bar_horizontal'
  | 'line'
  | 'bar_line'
  | 'bubble'
  | 'violin'
  | 'bullet'
  | 'radar'
  | 'donut'
  | 'heatmap'
  | 'funnel';

export interface ChartSeries {
  name: string;
  type?: 'bar' | 'line';
  axis?: 'left' | 'right';
  values: number[];
}

export interface ChartBubblePoint {
  x: number;
  y: number;
  r?: number;
  label?: string;
  group?: string;
}

export interface ChartViolinGroup {
  name?: string;
  values?: number[];
  min?: number;
  q1?: number;
  median?: number;
  q3?: number;
  max?: number;
}

export interface ChartBulletItem {
  name?: string;
  subtitle?: string;
  actual: number;
  target?: number;
  ranges?: number[];
}

export interface ChartThreshold {
  value: number;
  label?: string;
}

export interface ChartDonutSegment {
  label: string;
  value: number;
}

export interface ChartFunnelStage {
  label: string;
  value: number;
  note?: string;
}

export interface ChartBlock {
  type?: 'chart';
  chart_type?: ChartType;
  title?: string;
  subtitle?: string;
  x_label?: string;
  y_label?: string;
  y2_label?: string;
  r_label?: string;
  labels?: string[];
  series?: ChartSeries[];
  points?: ChartBubblePoint[];
  groups?: ChartViolinGroup[];
  items?: ChartBulletItem[];
  threshold?: ChartThreshold;
  /* Radar */
  max_value?: number;
  /* Donut */
  segments?: ChartDonutSegment[];
  center_value?: string;
  center_label?: string;
  /* Heatmap */
  rows?: string[];
  cols?: string[];
  matrix?: number[][];
  value_unit?: string;
  /* Funnel */
  stages?: ChartFunnelStage[];
  caption?: string;
}

/* ---------- Modular Record Blocks ---------- */

export interface ProseBlock {
  type: 'prose';
  heading?: string;
  paragraphs?: string[];
  body?: string;
}

export interface CodeBlock {
  type: 'code';
  title?: string;
  filename?: string;
  language?: string;
  code: string;
  caption?: string;
}

export interface MathProofStep {
  label?: string;
  explanation?: string;
  formula?: string;
}

export interface MathProofBlock {
  type: 'math_proof';
  title?: string;
  mode?: 'proof' | 'derivation' | 'formula_sheet' | string;
  steps: MathProofStep[];
}

export interface TransitionBlock {
  type: 'transition';
  label?: string;
  body: string;
}

export interface QuoteBlock {
  type: 'quote';
  speaker_label?: string;
  quote: string;
}

export interface BulletsBlock {
  type: 'bullets';
  title?: string;
  tone?: 'absent' | 'warning' | 'neutral' | string;
  items: string[];
}

export interface SequenceItem {
  label?: string;
  time?: string;
  title?: string;
  event?: string;
  detail?: string;
  significance?: string;
  badge?: string;
}

export interface SequenceBlock {
  type: 'sequence';
  title?: string;
  mode?: 'timeline' | 'cascade' | 'workflow' | 'stages' | string;
  items: SequenceItem[];
}

export interface TableBlock extends ArchiveTable {
  type: 'table';
}

export interface ChartRecordBlock extends ChartBlock {
  type: 'chart';
}

export interface ComparisonSplitBlock {
  type: 'comparison_split';
  title?: string;
  left_title?: string;
  left_badge?: string;
  left_points?: string[];
  right_title?: string;
  right_badge?: string;
  right_points?: string[];
}

export interface KeyValuesBlock {
  type: 'key_values';
  title?: string;
  items: { label: string; value: string }[];
}

export interface CalloutBlock {
  type: 'callout';
  style?: 'practitioner' | 'limitation' | 'why_matters' | 'alert' | string;
  title?: string;
  body: string;
}

export interface ReadingGuideBlock {
  type: 'reading_guide';
  title?: string;
  why_it_matters?: string;
  establishes?: string;
  does_not_establish?: string;
  next_question?: string;
  bullets?: string[];
  concepts?: string[];
}

export interface ImageSlotBlock {
  type: 'image_slot';
  caption?: string;
}

export interface InfographicCardItem {
  emoji?: string;
  label: string;
  value: string;
  delta?: string;
  tone?: 'positive' | 'negative' | 'warning' | 'neutral' | string;
  detail?: string;
}

export interface InfographicCardsBlock {
  type: 'infographic_cards';
  title?: string;
  subtitle?: string;
  cards: InfographicCardItem[];
}

export interface ProcessFlowNode {
  step?: string;
  emoji?: string;
  title: string;
  detail?: string;
  badge?: string;
  highlight?: boolean;
}

export interface ProcessFlowBlock {
  type: 'process_flow';
  title?: string;
  subtitle?: string;
  direction?: 'horizontal' | 'vertical' | string;
  nodes: ProcessFlowNode[];
}

export interface ConceptMatrixQuadrant {
  title: string;
  badge?: string;
  emoji?: string;
  tone?: 'accent' | 'warning' | 'neutral' | string;
  points: string[];
}

export interface ConceptMatrixBlock {
  type: 'concept_matrix';
  title?: string;
  x_axis?: string;
  y_axis?: string;
  quadrants: ConceptMatrixQuadrant[];
}

export interface SpectrumZone {
  label: string;
  tone?: 'safe' | 'caution' | 'danger' | 'neutral' | string;
}

export interface SpectrumBarBlock {
  type: 'spectrum_bar';
  title?: string;
  left_label: string;
  right_label: string;
  marker_percent: number;
  marker_label: string;
  marker_value?: string;
  zones?: SpectrumZone[];
  caption?: string;
}

export type RecordBlock =
  | ProseBlock
  | CodeBlock
  | MathProofBlock
  | TransitionBlock
  | QuoteBlock
  | BulletsBlock
  | SequenceBlock
  | TableBlock
  | ChartRecordBlock
  | ComparisonSplitBlock
  | KeyValuesBlock
  | CalloutBlock
  | ReadingGuideBlock
  | ImageSlotBlock
  | InfographicCardsBlock
  | ProcessFlowBlock
  | ConceptMatrixBlock
  | SpectrumBarBlock;

/* ---------- Case Record (Supports Both Modular blocks[] & Legacy Flat Fields) ---------- */

export interface CaseRecord {
  id: string;
  number: string;
  title: string;
  category?: string;
  source_tag?: string;
  headline?: string;
  blocks?: RecordBlock[];
  /* Legacy flat fields (still supported automatically via normalizeRecordToBlocks) */
  narrative?: string[];
  primary_quote?: { speaker_label?: string; quote?: string };
  absent_features?: string[];
  chronology?: { time?: string; event?: string; significance?: string }[];
  tables?: ArchiveTable[];
  practitioner_note?: string;
  record_limitations?: string;
  reading_guide?: Omit<ReadingGuideBlock, 'type'>;
  quiz: QuizQuestion[];
}

export interface ImageRequest {
  id: string;
  target: string;
  title?: string;
  caption?: string;
  image_prompt?: string;
}

export interface PresentationSlide {
  kicker?: string;
  headline: string;
  subtitle?: string;
  body: string;
  takeaway?: string;
}

export interface PresentationDeck {
  title?: string;
  slides: PresentationSlide[];
  quiz: QuizQuestion;
}

export interface ForumComment {
  id?: string;
  author: string;
  handle?: string;
  role?: string;
  timestamp?: string;
  stance?: 'supports' | 'challenges' | 'nuance' | 'synthesizes' | 'question' | string;
  upvotes?: number;
  body: string;
  replies?: ForumComment[];
}

export interface ForumDiscussion {
  kicker?: string;
  title?: string;
  subtitle?: string;
  channel?: string;
  op_post: {
    author: string;
    handle?: string;
    role?: string;
    timestamp?: string;
    headline?: string;
    body: string;
    upvotes?: number;
  };
  comments: ForumComment[];
  quiz: QuizQuestion;
}

export interface EvidenceDrawerSection {
  kicker?: string;
  title?: string;
  subtitle?: string;
  intro?: string;
  quiz?: QuizQuestion[];
}

export interface CaseDictionary {
  schema_version?: string;
  archive_meta?: {
    brand_title?: string;
    brand_subtitle?: string;
    domain?: string;
    subject_type?: string;
    rotation_label?: string;
    case_code?: string;
    difficulty?: string;
    estimated_time?: string;
    labels?: Record<string, string>;
  };
  case_briefing: {
    kicker?: string;
    title: string;
    subtitle?: string;
    vignette?: string;
    objective?: string;
    why_this_matters?: string;
    tags?: string[];
    plate_title?: string;
    plate_subtitle?: string;
    plate_caption?: string;
  };
  clipboard: {
    header?: string;
    subheader?: string;
    rows: { label: string; value: string }[];
    footer_note?: string;
  };
  image_requests?: ImageRequest[];
  evidence_drawer?: EvidenceDrawerSection;
  presentation?: PresentationDeck;
  records: CaseRecord[];
  atlas: {
    kicker?: string;
    title: string;
    orientation?: string;
    systems_and_structures?: { title: string; summary: string; key_points?: string[] }[];
    compare_and_discriminate?: { title: string; summary: string }[];
    charts?: ChartBlock[];
    infographics?: RecordBlock[];
    comparison_guides?: ArchiveTable[];
    safety_reminder?: string;
    core_vocabulary?: { term: string; definition: string }[];
    case_application?: string;
    quiz: QuizQuestion[];
  };
  journal?: {
    current_question?: string;
    application_and_learning?: string;
    nudges?: string[];
  };
  forum?: ForumDiscussion;
  final_quiz: {
    title?: string;
    subtitle?: string;
    questions: QuizQuestion[];
  };
}

export interface UploadedImageItem {
  url: string;
  name: string;
  type: string;
}
