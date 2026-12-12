export type CueDeckView = 'setup' | 'media' | 'studio';

export type CueDeckOrientation = 'landscape' | 'portrait';

export type CueDeckThemeId =
  | 'clinical-sage'
  | 'judicial-parchment'
  | 'studio-blueprint'
  | 'terracotta-press'
  | 'midnight-archive';

export type CueDeckSlideMode =
  | 'kinetic-full'
  | 'kinetic-keywords'
  | 'image'
  | 'meme'
  | 'hybrid'
  | 'stat'
  | 'quote'
  | 'compare';

export type CueDeckRevealStyle = 'left-to-right' | 'line-by-line' | 'instant';

export type CueDeckBgPreset =
  | 'theme-paper'
  | 'ocean'
  | 'emerald'
  | 'blueprint'
  | 'grid-sage'
  | 'grid-slate'
  | 'grid-paper'
  | 'spotlight'
  | 'paper'
  | 'custom';

export type CueDeckImageFilter =
  | 'none'
  | 'cinematic'
  | 'noir'
  | 'vintage'
  | 'vibrant'
  | 'blur'
  | 'cyber';

export type CueDeckMotion =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right'
  | 'static';

export type CueDeckTransition =
  | 'none'
  | 'fade'
  | 'fade-black'
  | 'fade-white'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'slide-down'
  | 'page-turn'
  | 'flip-3d'
  | 'zoom-in'
  | 'zoom-out'
  | 'blur-dissolve'
  | 'wipe-left'
  | 'iris-circle'
  | 'curtain-split';

export type CueDeckTransitionSpeed = 'fast' | 'normal' | 'slow';

export type CueDeckAnnotTool = 'pen' | 'highlighter' | 'arrow' | 'box' | 'circle';

export type CueDeckMemeFilter = 'all' | 'classic' | 'sketch';

export interface CueDeckThemeMeta {
  id: CueDeckThemeId;
  name: string;
  desc: string;
  swatches: readonly [string, string, string, string];
}

export interface CueDeckSlideVisual {
  description: string;
  imagePrompt: string;
  memeId: string;
  topText: string;
  bottomText: string;
  motion: CueDeckMotion;
  badge: string;
  bgPreset: CueDeckBgPreset;
  customBg: string;
  gridOverlay: boolean;
  gridColor: string;
  hideOverlays: boolean;
  filter: CueDeckImageFilter;
  vignette: boolean;
  transition?: CueDeckTransition;
}

export interface CueDeckSlideStat {
  value: string;
  label: string;
  sublabel: string;
}

export interface CueDeckSlideQuote {
  text: string;
  author: string;
}

export interface CueDeckSlideCompare {
  leftTitle: string;
  leftItems: string[];
  rightTitle: string;
  rightItems: string[];
}

export interface CueDeckSlide {
  id: string;
  section: string;
  script: string;
  deliveryCue: string;
  mode: CueDeckSlideMode;
  revealStyle: CueDeckRevealStyle;
  keywords: string[];
  visual: CueDeckSlideVisual;
  stat: CueDeckSlideStat;
  quote: CueDeckSlideQuote;
  compare: CueDeckSlideCompare;
}

export interface CueDeckProject {
  title: string;
  hook: string;
  niche: string;
  orientation: CueDeckOrientation;
  targetWpm: number;
  defaultTheme: CueDeckThemeId;
  sourceLinks: string[];
  thumbnailIdea: string;
  altTitles: string[];
}

export interface CueDeckData {
  project: CueDeckProject;
  slides: CueDeckSlide[];
}

export interface CueDeckPoint {
  x: number;
  y: number;
}

export interface CueDeckStroke {
  tool: CueDeckAnnotTool;
  color: string;
  width: number;
  points: CueDeckPoint[];
}

export interface CueDeckCustomMeme {
  id: string;
  name: string;
  dataUrl: string;
}

export interface CueDeckBuiltinMeme {
  id: string;
  category?: 'classic' | 'sketch';
  name: string;
  defaultTop: string;
  defaultBottom: string;
  svg: () => string;
}

export interface CueDeckParsedBundle {
  project: CueDeckProject;
  slides: CueDeckSlide[];
  annotations: Record<string, CueDeckStroke[]> | null;
  embeddedImages: Record<string, string> | null;
}

export interface CueDeckPersistedSession {
  data: CueDeckData | null;
  annotations: Record<string, CueDeckStroke[]>;
  currentView: CueDeckView;
  currentIndex: number;
  theme: CueDeckThemeId;
  orientation: CueDeckOrientation;
  wpm: number;
  transitionSpeed?: CueDeckTransitionSpeed;
}

export interface CueDeckAnnotState {
  active: boolean;
  tool: CueDeckAnnotTool;
  color: string;
  width: number;
  isDrawing: boolean;
  draftStroke: CueDeckStroke | null;
}

export interface CueDeckState {
  data: CueDeckData | null;
  currentView: CueDeckView;
  currentIndex: number;
  visited: Record<number, boolean>;
  slideImages: Record<string, string>;
  annotations: Record<string, CueDeckStroke[]>;
  customMemes: CueDeckCustomMeme[];
  theme: CueDeckThemeId;
  orientation: CueDeckOrientation;
  wpm: number;
  transitionSpeed: CueDeckTransitionSpeed;
  tpFontSize: number;
  recGuide: boolean;
  zenMode: boolean;
  revealPaused: boolean;
  revealTimers: ReturnType<typeof setTimeout>[];
  revealElements: HTMLElement[];
  revealCursor: number;
  progressInterval: ReturnType<typeof setInterval> | null;
  progressStart: number;
  progressDuration: number;
  recTimerRunning: boolean;
  recTimerSec: number;
  recTimerInterval: ReturnType<typeof setInterval> | null;
  pendingImageSlideIdx: number | null;
  memeTargetSlideIdx: number | null;
  memeFilter: CueDeckMemeFilter;
  annot: CueDeckAnnotState;
}
