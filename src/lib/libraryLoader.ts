import {
  findLibraryItemBySlug,
  type LibraryDemoItem,
  type LibraryStudioId,
} from '@/lib/libraryCatalog';
import { LIBRARY_OFFLINE_CACHE } from '@/lib/offlineCache';

export interface LoadedLibraryDemo {
  item: LibraryDemoItem;
  rawJson: string;
}

async function readFromOfflineCache(jsonPath: string): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const libCache = await window.caches.open(LIBRARY_OFFLINE_CACHE);
    const hit = (await libCache.match(jsonPath)) || (await window.caches.match(jsonPath));
    if (hit && hit.ok) {
      return await hit.text();
    }
  } catch {
    // Ignore Cache Storage errors in private/restricted browsers
  }
  return null;
}

/**
 * Checks if the current URL contains `?library=<slug>` matching the active studio.
 * If present, strips the query param cleanly from browser history (so refreshes keep
 * user progress instead of re-fetching) and loads the static pre-validated JSON file
 * with seamless offline Cache Storage fallback.
 */
export async function consumeLibraryQueryParam(
  expectedStudio: LibraryStudioId
): Promise<LoadedLibraryDemo | null> {
  if (typeof window === 'undefined') return null;

  const url = new URL(window.location.href);
  const slug = url.searchParams.get('library');
  if (!slug) return null;

  const item = findLibraryItemBySlug(slug);
  if (!item || item.studio !== expectedStudio) return null;

  // Clean URL immediately while preserving Next.js App Router history state
  url.searchParams.delete('library');
  const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(window.history.state, '', cleanUrl);

  // If offline, read directly from Cache Storage without waiting for network timeout
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const cachedJson = await readFromOfflineCache(item.jsonPath);
    if (cachedJson) return { item, rawJson: cachedJson };
  }

  try {
    const res = await fetch(item.jsonPath);
    if (!res.ok) {
      throw new Error(`Could not load demo file (${res.status})`);
    }
    // Opportunistically persist into offline library cache for future airplane-mode access
    if ('caches' in window) {
      const clone = res.clone();
      window.caches
        .open(LIBRARY_OFFLINE_CACHE)
        .then((cache) => cache.put(item.jsonPath, clone))
        .catch(() => undefined);
    }
    const rawJson = await res.text();
    return { item, rawJson };
  } catch (err) {
    // Offline or flaky connection fallback
    const cachedJson = await readFromOfflineCache(item.jsonPath);
    if (cachedJson) return { item, rawJson: cachedJson };
    throw err instanceof Error
      ? err
      : new Error('This demo is not cached offline yet. Open Demo Library online and tap "Save All Offline".');
  }
}
