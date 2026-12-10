export type AnnotationColor = 'amber' | 'mint' | 'rose' | 'blue';

export interface StrokePoint {
  x: number;
  y: number;
}

export interface AnnotationStroke {
  id: string;
  color: AnnotationColor;
  width: number;
  points: StrokePoint[];
}

export interface TextHighlight {
  id: string;
  text: string;
  prefix: string;
  suffix: string;
  color: AnnotationColor;
}

export interface StickyNote {
  id: string;
  x: number;
  y: number;
  text: string;
  color: AnnotationColor;
}

export interface SurfaceAnnotations {
  strokes: AnnotationStroke[];
  highlights: TextHighlight[];
  notes: StickyNote[];
}

type StoredAnnotationMap = Record<string, SurfaceAnnotations>;

const ANNOTATIONS_STORAGE_KEY = 'case_archive_annotations_v1';

export const ANNOTATION_COLORS: Array<{
  id: AnnotationColor;
  label: string;
  strokeHex: string;
  highlightBg: string;
  noteBg: string;
  noteBorder: string;
}> = [
  {
    id: 'amber',
    label: 'Warm Amber',
    strokeHex: '#c27803',
    highlightBg: 'rgba(251, 211, 77, 0.48)',
    noteBg: '#fef9e7',
    noteBorder: '#d9a441',
  },
  {
    id: 'mint',
    label: 'Sage Mint',
    strokeHex: '#1f6f54',
    highlightBg: 'rgba(110, 207, 162, 0.38)',
    noteBg: '#edf8f2',
    noteBorder: '#3b8c6e',
  },
  {
    id: 'rose',
    label: 'Terracotta Rose',
    strokeHex: '#b83c2c',
    highlightBg: 'rgba(242, 140, 128, 0.36)',
    noteBg: '#fdf2f0',
    noteBorder: '#c95c4e',
  },
  {
    id: 'blue',
    label: 'Blueprint Blue',
    strokeHex: '#1d56a5',
    highlightBg: 'rgba(125, 179, 245, 0.38)',
    noteBg: '#eef5fc',
    noteBorder: '#3c74c4',
  },
];

export function createEmptySurfaceAnnotations(): SurfaceAnnotations {
  return { strokes: [], highlights: [], notes: [] };
}

export function getColorConfig(color: AnnotationColor) {
  return ANNOTATION_COLORS.find((c) => c.id === color) || ANNOTATION_COLORS[0];
}

function readStore(): StoredAnnotationMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ANNOTATIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredAnnotationMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store: StoredAnnotationMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ANNOTATIONS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function loadSurfaceAnnotations(surfaceKey: string): SurfaceAnnotations {
  const store = readStore();
  const found = store[surfaceKey];
  if (!found) return createEmptySurfaceAnnotations();
  return {
    strokes: Array.isArray(found.strokes) ? found.strokes : [],
    highlights: Array.isArray(found.highlights) ? found.highlights : [],
    notes: Array.isArray(found.notes) ? found.notes : [],
  };
}

export function saveSurfaceAnnotations(surfaceKey: string, data: SurfaceAnnotations): void {
  const store = readStore();
  if (
    data.strokes.length === 0 &&
    data.highlights.length === 0 &&
    data.notes.length === 0
  ) {
    delete store[surfaceKey];
  } else {
    store[surfaceKey] = data;
  }
  writeStore(store);
}

export function clearSurfaceAnnotations(surfaceKey: string): void {
  const store = readStore();
  delete store[surfaceKey];
  writeStore(store);
}

export function clearAllAnnotations(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ANNOTATIONS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function makeAnnotationId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
