import type { SavedSlideStudioState } from '@/types/slides';
import { isValidDecorationId } from '@/lib/slideDecorations';
import { isValidThemeId } from '@/lib/themeManager';

const STORAGE_KEY = 'case_archive_slide_studio_v1';
const IDB_NAME = 'CaseArchiveSlideStudioDB';
const IDB_STORE = 'slide_images';
const IDB_VERSION = 1;

export function getDefaultSlideStudioState(): SavedSlideStudioState {
  return {
    deck: null,
    rawJson: '',
    viewMode: 'setup',
    activeSlideIndex: 0,
    orientation: 'landscape',
    fontScale: 'normal',
    globalDecoration: 'botanical-sage',
    stageDisplayMode: 'single',
    skipImages: false,
    theme: 'clinical-sage',
  };
}

export function loadSavedSlideStudioState(): SavedSlideStudioState {
  const defaults = getDefaultSlideStudioState();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SavedSlideStudioState>;
    return {
      deck: parsed.deck && typeof parsed.deck === 'object' ? parsed.deck : null,
      rawJson: typeof parsed.rawJson === 'string' ? parsed.rawJson : '',
      viewMode: parsed.viewMode === 'studio' ? 'studio' : 'setup',
      activeSlideIndex:
        typeof parsed.activeSlideIndex === 'number' && parsed.activeSlideIndex >= 0
          ? parsed.activeSlideIndex
          : 0,
      orientation: parsed.orientation === 'portrait' ? 'portrait' : 'landscape',
      fontScale:
        parsed.fontScale === 'compact' ||
        parsed.fontScale === 'normal' ||
        parsed.fontScale === 'large' ||
        parsed.fontScale === 'xl'
          ? parsed.fontScale
          : 'normal',
      globalDecoration: isValidDecorationId(parsed.globalDecoration)
        ? parsed.globalDecoration
        : 'botanical-sage',
      stageDisplayMode: parsed.stageDisplayMode === 'grid' ? 'grid' : 'single',
      skipImages: Boolean(parsed.skipImages),
      theme: typeof parsed.theme === 'string' && isValidThemeId(parsed.theme) ? parsed.theme : 'clinical-sage',
    };
  } catch {
    return defaults;
  }
}

export function saveSlideStudioState(state: SavedSlideStudioState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearSlideStudioState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/* ---------- IndexedDB Image Persistence (No 5MB localStorage Limit) ---------- */

function openImagesDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadAllSlideImages(): Promise<Record<string, string>> {
  const db = await openImagesDb();
  if (!db) return {};
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const out: Record<string, string> = {};
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
            out[cursor.key] = cursor.value;
          }
          cursor.continue();
        } else {
          resolve(out);
        }
      };
      cursorReq.onerror = () => resolve(out);
    } catch {
      resolve({});
    }
  });
}

export async function saveSlideImage(key: string, dataUrl: string): Promise<void> {
  const db = await openImagesDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteSlideImage(key: string): Promise<void> {
  const db = await openImagesDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearAllSlideImages(): Promise<void> {
  const db = await openImagesDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
