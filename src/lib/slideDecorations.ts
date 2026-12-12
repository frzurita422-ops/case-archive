import type { SlideDecorationId } from '@/types/slides';

export interface SlideDecorationPreset {
  id: SlideDecorationId;
  name: string;
  category: 'Botanical' | 'Editorial' | 'Academic' | 'Cultural' | 'Modern';
  description: string;
  isDark?: boolean;
  bg: string;
  surface: string;
  surfaceSoft: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  accentSecondary: string;
  border: string;
  highlightBg: string;
  highlightInk: string;
  patternCss?: string;
  /** Decorative inline SVG frame overlay (viewBox 0 0 1200 800, preserveAspectRatio="none") */
  ornamentKind:
    | 'botanical-corners'
    | 'double-classic'
    | 'sakura-petals'
    | 'fern-fronds'
    | 'bistro-stars'
    | 'blueprint-ticks'
    | 'top-ribbon'
    | 'minimal-ticks'
    | 'terracotta-stripe'
    | 'midnight-frame'
    | 'compass-corners'
    | 'chalk-dash'
    | 'art-deco'
    | 'postcard-airmail'
    | 'bauhaus-blocks'
    | 'laurel-corners'
    | 'notebook-margin'
    | 'origami-folds'
    | 'watercolor-blobs'
    | 'hanok-lattice';
}

export const SLIDE_DECORATIONS: SlideDecorationPreset[] = [
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    category: 'Botanical',
    description: 'Soft ivory paper framed by pressed sage leaves and double archival lines.',
    bg: '#f7f5ee',
    surface: '#ffffff',
    surfaceSoft: '#eef4ef',
    ink: '#1a2f24',
    inkMuted: '#4e6357',
    accent: '#2c6b4f',
    accentSoft: '#e4f0e8',
    accentSecondary: '#c48a42',
    border: '#b8ccb9',
    highlightBg: '#fef08a',
    highlightInk: '#1a2f24',
    ornamentKind: 'botanical-corners',
  },
  {
    id: 'classic-parchment',
    name: 'Classic Parchment',
    category: 'Editorial',
    description: 'Warm archival cream with antique double borders and amber chapter accents.',
    bg: '#faf6ec',
    surface: '#fffdf7',
    surfaceSoft: '#f3ebd8',
    ink: '#2a2117',
    inkMuted: '#6a5b4a',
    accent: '#8c5319',
    accentSoft: '#f5e7cf',
    accentSecondary: '#3b6450',
    border: '#d3c2a4',
    highlightBg: '#fde68a',
    highlightInk: '#2a2117',
    ornamentKind: 'double-classic',
  },
  {
    id: 'sakura-mist',
    name: 'Sakura Mist',
    category: 'Botanical',
    description: 'Delicate blush petals and soft plum ink inspired by spring travel lessons.',
    bg: '#fdf7f8',
    surface: '#ffffff',
    surfaceSoft: '#faeef1',
    ink: '#2f1d24',
    inkMuted: '#6f515c',
    accent: '#b84b6b',
    accentSoft: '#fce7ee',
    accentSecondary: '#4d7c68',
    border: '#e7c5cf',
    highlightBg: '#fde2e8',
    highlightInk: '#5c1830',
    ornamentKind: 'sakura-petals',
  },
  {
    id: 'pacific-fern',
    name: 'Pacific Fern',
    category: 'Botanical',
    description: 'Tropical ocean teal and sunlit fern flourishes for vibrant travel & culture decks.',
    bg: '#f3f9f7',
    surface: '#ffffff',
    surfaceSoft: '#e4f3ef',
    ink: '#133135',
    inkMuted: '#456a6f',
    accent: '#0f766e',
    accentSoft: '#d8f3ee',
    accentSecondary: '#d97706',
    border: '#a9d5ce',
    highlightBg: '#fef08a',
    highlightInk: '#133135',
    ornamentKind: 'fern-fronds',
  },
  {
    id: 'golden-bistro',
    name: 'Golden Bistro',
    category: 'Editorial',
    description: 'Refined champagne ivory with burgundy & brushed gold culinary star motifs.',
    bg: '#fbf8f1',
    surface: '#ffffff',
    surfaceSoft: '#f4eee0',
    ink: '#261c18',
    inkMuted: '#68584f',
    accent: '#9f2b36',
    accentSoft: '#f8e6e8',
    accentSecondary: '#b8860b',
    border: '#d9c8a9',
    highlightBg: '#fef3c7',
    highlightInk: '#3d2506',
    ornamentKind: 'bistro-stars',
  },
  {
    id: 'blueprint-grid',
    name: 'Blueprint Grid',
    category: 'Academic',
    description: 'Crisp drafting graph paper with cobalt technical accents and registration marks.',
    bg: '#f4f8fc',
    surface: '#ffffff',
    surfaceSoft: '#e7f0fa',
    ink: '#13263d',
    inkMuted: '#486280',
    accent: '#1d4ed8',
    accentSoft: '#dbeafe',
    accentSecondary: '#0d9488',
    border: '#b5cde8',
    highlightBg: '#fef08a',
    highlightInk: '#13263d',
    patternCss:
      'linear-gradient(to right, rgba(29,78,216,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(29,78,216,0.055) 1px, transparent 1px)',
    ornamentKind: 'blueprint-ticks',
  },
  {
    id: 'editorial-ribbon',
    name: 'Editorial Ribbon',
    category: 'Editorial',
    description: 'Clean white magazine spread anchored by a crisp forest-emerald header band.',
    bg: '#ffffff',
    surface: '#fcfcfa',
    surfaceSoft: '#f1f5f3',
    ink: '#17211d',
    inkMuted: '#53625b',
    accent: '#1b5e43',
    accentSoft: '#e3f1ea',
    accentSecondary: '#c2593f',
    border: '#d0dad5',
    highlightBg: '#fef08a',
    highlightInk: '#17211d',
    ornamentKind: 'top-ribbon',
  },
  {
    id: 'minimalist-hairline',
    name: 'Minimalist Hairline',
    category: 'Modern',
    description: 'Ultra-clean gallery mat with precision corner ticks and maximum white space.',
    bg: '#ffffff',
    surface: '#fafafa',
    surfaceSoft: '#f3f4f6',
    ink: '#111827',
    inkMuted: '#525d70',
    accent: '#1f2937',
    accentSoft: '#e5e7eb',
    accentSecondary: '#2563eb',
    border: '#d1d5db',
    highlightBg: '#fef08a',
    highlightInk: '#111827',
    ornamentKind: 'minimal-ticks',
  },
  {
    id: 'terracotta-press',
    name: 'Terracotta Press',
    category: 'Editorial',
    description: 'Sunbaked Mediterranean clay strip with warm linen surfaces and ink typography.',
    bg: '#fcf7f2',
    surface: '#ffffff',
    surfaceSoft: '#f7ebe2',
    ink: '#2d1c15',
    inkMuted: '#6d5144',
    accent: '#b4482c',
    accentSoft: '#fae5dd',
    accentSecondary: '#2f6b55',
    border: '#dfc1b4',
    highlightBg: '#fde68a',
    highlightInk: '#2d1c15',
    ornamentKind: 'terracotta-stripe',
  },
  {
    id: 'midnight-ink',
    name: 'Midnight Ink',
    category: 'Modern',
    description: 'Deep archival charcoal slide with luminous sage-mint & champagne gold framing.',
    isDark: true,
    bg: '#131b21',
    surface: '#1b262e',
    surfaceSoft: '#22313b',
    ink: '#f1f5f4',
    inkMuted: '#a6bac4',
    accent: '#5eead4',
    accentSoft: 'rgba(94, 234, 212, 0.14)',
    accentSecondary: '#fbbf24',
    border: '#324754',
    highlightBg: '#facc15',
    highlightInk: '#111827',
    ornamentKind: 'midnight-frame',
  },
  {
    id: 'maritime-compass',
    name: 'Maritime Compass',
    category: 'Cultural',
    description: 'Nautical navy chart lines with delicate compass corner motifs for explorations.',
    bg: '#f5f8fb',
    surface: '#ffffff',
    surfaceSoft: '#e8eff6',
    ink: '#142438',
    inkMuted: '#4c607a',
    accent: '#1e4b7a',
    accentSoft: '#ddebf7',
    accentSecondary: '#c06c38',
    border: '#b8cbe0',
    highlightBg: '#fef08a',
    highlightInk: '#142438',
    ornamentKind: 'compass-corners',
  },
  {
    id: 'chalkboard-study',
    name: 'Chalkboard Study',
    category: 'Academic',
    description: 'Classic classroom slate-green board with crisp chalk dashed border & warm highlights.',
    isDark: true,
    bg: '#1a2f28',
    surface: '#223c33',
    surfaceSoft: '#29483e',
    ink: '#f7f7f2',
    inkMuted: '#bdd2c9',
    accent: '#fcd34d',
    accentSoft: 'rgba(252, 211, 77, 0.15)',
    accentSecondary: '#86efac',
    border: '#446d5f',
    highlightBg: '#fde047',
    highlightInk: '#162620',
    ornamentKind: 'chalk-dash',
  },
  {
    id: 'art-deco-gold',
    name: 'Geometric Art Deco',
    category: 'Editorial',
    description: 'Stepped gold corner brackets and symmetrical Deco lines on cream cardstock.',
    bg: '#f9f6ee',
    surface: '#ffffff',
    surfaceSoft: '#f2ece0',
    ink: '#1f1d18',
    inkMuted: '#5f5848',
    accent: '#9a7122',
    accentSoft: '#f6ebd2',
    accentSecondary: '#1c4d52',
    border: '#d6c398',
    highlightBg: '#fde68a',
    highlightInk: '#1f1d18',
    ornamentKind: 'art-deco',
  },
  {
    id: 'vintage-postcard',
    name: 'Vintage Postcard',
    category: 'Cultural',
    description: 'Airmail red-and-cobalt perimeter ticks perfect for travel logs and language decks.',
    bg: '#fdfaf3',
    surface: '#ffffff',
    surfaceSoft: '#f3efe4',
    ink: '#1f2937',
    inkMuted: '#5a6475',
    accent: '#c0392b',
    accentSoft: '#fbe6e4',
    accentSecondary: '#1d4f91',
    border: '#d4cab6',
    highlightBg: '#fef08a',
    highlightInk: '#1f2937',
    ornamentKind: 'postcard-airmail',
  },
  {
    id: 'studio-bauhaus',
    name: 'Studio Bauhaus',
    category: 'Modern',
    description: 'Bold modernist color-block spine in vermilion, cobalt, and ochre on crisp paper.',
    bg: '#fbfbfa',
    surface: '#ffffff',
    surfaceSoft: '#f3f3ef',
    ink: '#18181b',
    inkMuted: '#52525b',
    accent: '#d9381e',
    accentSoft: '#fee8e4',
    accentSecondary: '#1d4ed8',
    border: '#d4d4d8',
    highlightBg: '#fde047',
    highlightInk: '#18181b',
    ornamentKind: 'bauhaus-blocks',
  },
  {
    id: 'laurel-wreath',
    name: 'Academic Laurel',
    category: 'Academic',
    description: 'Scholarly alabaster paper with olive laurel sprigs for university & exam prep.',
    bg: '#f8f9f4',
    surface: '#ffffff',
    surfaceSoft: '#eef1e6',
    ink: '#20291b',
    inkMuted: '#55614c',
    accent: '#4d6b34',
    accentSoft: '#e7f0de',
    accentSecondary: '#8a6226',
    border: '#c5d1b8',
    highlightBg: '#fef08a',
    highlightInk: '#20291b',
    ornamentKind: 'laurel-corners',
  },
  {
    id: 'notebook-ruled',
    name: 'Study Notebook',
    category: 'Academic',
    description: 'Clean lined notebook paper with a subtle left margin rule for active study notes.',
    bg: '#fefdf8',
    surface: '#ffffff',
    surfaceSoft: '#f5f7fb',
    ink: '#1d2738',
    inkMuted: '#54627a',
    accent: '#2b589c',
    accentSoft: '#e4eefb',
    accentSecondary: '#cc4b4b',
    border: '#cbd6e6',
    highlightBg: '#fef08a',
    highlightInk: '#1d2738',
    patternCss: 'linear-gradient(to bottom, transparent 27px, rgba(43,88,156,0.08) 28px)',
    ornamentKind: 'notebook-margin',
  },
  {
    id: 'origami-fold',
    name: 'Origami Fold',
    category: 'Modern',
    description: 'Geometric folded paper corner accents in crisp indigo and seafoam.',
    bg: '#f7f8fc',
    surface: '#ffffff',
    surfaceSoft: '#eceffb',
    ink: '#1b203b',
    inkMuted: '#555d80',
    accent: '#4338ca',
    accentSoft: '#e5e7fe',
    accentSecondary: '#0d9488',
    border: '#c7ccf0',
    highlightBg: '#fef08a',
    highlightInk: '#1b203b',
    ornamentKind: 'origami-folds',
  },
  {
    id: 'watercolor-wash',
    name: 'Watercolor Wash',
    category: 'Botanical',
    description: 'Soft organic lavender-and-peach corner washes framing bright airy content cards.',
    bg: '#fcfaff',
    surface: '#ffffff',
    surfaceSoft: '#f4effc',
    ink: '#271e38',
    inkMuted: '#63567a',
    accent: '#6d3bb5',
    accentSoft: '#efe6fc',
    accentSecondary: '#d97757',
    border: '#d9ccf0',
    highlightBg: '#fef08a',
    highlightInk: '#271e38',
    ornamentKind: 'watercolor-blobs',
  },
  {
    id: 'seoul-hanok',
    name: 'Heritage Lattice',
    category: 'Cultural',
    description: 'Warm hanji rice paper with traditional wooden window lattice corner ornaments.',
    bg: '#faf6ef',
    surface: '#ffffff',
    surfaceSoft: '#f2eadc',
    ink: '#241e19',
    inkMuted: '#64584c',
    accent: '#9c362e',
    accentSoft: '#f8e5e3',
    accentSecondary: '#2d6a6b',
    border: '#d6c7b2',
    highlightBg: '#fde68a',
    highlightInk: '#241e19',
    ornamentKind: 'hanok-lattice',
  },
];

export const SLIDE_DECORATION_MAP: Record<SlideDecorationId, SlideDecorationPreset> =
  SLIDE_DECORATIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<SlideDecorationId, SlideDecorationPreset>
  );

export function isValidDecorationId(val: unknown): val is SlideDecorationId {
  return typeof val === 'string' && val in SLIDE_DECORATION_MAP;
}

export function getSlideDecoration(id?: string): SlideDecorationPreset {
  if (id && isValidDecorationId(id)) {
    return SLIDE_DECORATION_MAP[id];
  }
  return SLIDE_DECORATION_MAP['botanical-sage'];
}
