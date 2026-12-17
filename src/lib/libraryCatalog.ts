/* ============================================================================
   Case Archive — Library Types & Studio Metadata (Content served from Supabase)
   ============================================================================ */

export type LibraryStudioId =
  | 'course'
  | 'case-study'
  | 'slide-studio'
  | 'career-path'
  | 'social-media'
  | 'cuedeck';

export interface LibraryStudioMeta {
  id: LibraryStudioId;
  label: string;
  shortLabel: string;
  emoji: string;
  route: string;
  ctaLabel: string;
  accentHex: string;
  softBgHex: string;
  borderHex: string;
}

export interface LibraryDemoItem {
  id?: string;
  slug: string;
  studio: LibraryStudioId;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  emoji: string;
  orientation?: 'landscape' | 'portrait';
  tags: string[];
  stats: string;
  estimatedTime: string;
  jsonPath: string;
}

export const LIBRARY_STUDIOS: readonly LibraryStudioMeta[] = [
  {
    id: 'course',
    label: 'Course',
    shortLabel: 'Courses',
    emoji: '🎓',
    route: '/courses',
    ctaLabel: 'Open Course →',
    accentHex: '#1d4ed8',
    softBgHex: '#eff6ff',
    borderHex: '#93c5fd',
  },
  {
    id: 'case-study',
    label: 'Case Study',
    shortLabel: 'Case Study',
    emoji: '🔎',
    route: '/case-studio',
    ctaLabel: 'Load in Case Studio →',
    accentHex: '#25644a',
    softBgHex: '#edf6f1',
    borderHex: '#a4cfbc',
  },
  {
    id: 'slide-studio',
    label: 'Slide Studio',
    shortLabel: 'Slide Studio',
    emoji: '📊',
    route: '/slides',
    ctaLabel: 'Load in Slide Studio →',
    accentHex: '#1f5b8f',
    softBgHex: '#eef5fb',
    borderHex: '#aac8e3',
  },
  {
    id: 'career-path',
    label: 'Career Path',
    shortLabel: 'Career Path',
    emoji: '🧭',
    route: '/career-path',
    ctaLabel: 'Load in Career Path →',
    accentHex: '#92400e',
    softBgHex: '#fef7ed',
    borderHex: '#e6c298',
  },
  {
    id: 'social-media',
    label: 'Social Media',
    shortLabel: 'Social Media',
    emoji: '💬',
    route: '/social-media',
    ctaLabel: 'Load in Social Media →',
    accentHex: '#7e22ce',
    softBgHex: '#f6effd',
    borderHex: '#d2b4f2',
  },
  {
    id: 'cuedeck',
    label: 'CueDeck Studio',
    shortLabel: 'CueDeck',
    emoji: '🎬',
    route: '/cuedeck',
    ctaLabel: 'Load in CueDeck →',
    accentHex: '#be185d',
    softBgHex: '#fdf2f8',
    borderHex: '#f0b8d1',
  },
];

export const LIBRARY_CATEGORIES = [
  'All Topics',
  'Languages',
  'AI',
  'Cybersecurity',
  'Engineering',
  'Math',
  'Science',
  'History',
  'Medicine',
  'Psychology',
  'Business',
  'Music',
  'Climate & Energy',
  'Space & Robotics',
  'Law & Policy',
  'Economics & FinTech',
] as const;

export function getLibraryStudioMeta(id: LibraryStudioId): LibraryStudioMeta {
  return LIBRARY_STUDIOS.find((s) => s.id === id) || LIBRARY_STUDIOS[0];
}

/**
 * Case Studies now live in Supabase `public.case_studies` (loaded via `/api/case-studies`).
 * Kept as an empty typed fallback so legacy static imports remain type-safe.
 */
export const LIBRARY_CATALOG: readonly LibraryDemoItem[] = [];

export function findLibraryItemBySlug(slug: string | null | undefined): LibraryDemoItem | null {
  if (!slug) return null;
  const clean = slug.trim();
  return LIBRARY_CATALOG.find((item) => item.slug === clean) || null;
}
