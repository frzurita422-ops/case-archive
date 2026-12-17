import { LIBRARY_CATALOG, type LibraryDemoItem } from '@/lib/libraryCatalog';

export const PWA_APP_CACHE = 'case-archive-pwa-v7';
export const LIBRARY_OFFLINE_CACHE = 'case-archive-library-offline-v1';

export const OFFLINE_APP_ROUTES = [
  '/',
  '/case-studio',
  '/career-path',
  '/social-media',
  '/cuedeck',
  '/slides',
  '/library',
] as const;

export interface OfflineSyncProgress {
  done: number;
  total: number;
  phase: 'routes' | 'demos' | 'done';
}

export interface OfflineCacheStatus {
  supported: boolean;
  cachedDemos: number;
  totalDemos: number;
  isComplete: boolean;
}

/**
 * Inspects browser Cache Storage to count how many of the current LIBRARY_CATALOG
 * JSON files are already stored offline on this device.
 */
export async function getOfflineCacheStatus(
  items: readonly LibraryDemoItem[] = LIBRARY_CATALOG
): Promise<OfflineCacheStatus> {
  const totalDemos = items.length;
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { supported: false, cachedDemos: 0, totalDemos, isComplete: false };
  }

  try {
    const cache = await window.caches.open(LIBRARY_OFFLINE_CACHE);
    const keys = await cache.keys();
    const cachedPaths = new Set(
      keys.map((req) => {
        try {
          return new URL(req.url).pathname;
        } catch {
          return req.url;
        }
      })
    );

    let cachedDemos = 0;
    for (const item of items) {
      if (cachedPaths.has(item.jsonPath)) cachedDemos++;
    }

    return {
      supported: true,
      cachedDemos,
      totalDemos,
      isComplete: cachedDemos >= totalDemos && totalDemos > 0,
    };
  } catch {
    return { supported: false, cachedDemos: 0, totalDemos, isComplete: false };
  }
}

/**
 * Extracts Next.js static asset URLs (`/_next/static/...`) from an HTML document
 * so every studio's JS/CSS/font bundles are also cached for true airplane-mode use.
 */
function extractStaticAssetUrls(html: string): string[] {
  const matches = new Set<string>();
  const regex = /(?:href|src)=["'](\/_next\/static\/[^"']+)["']/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(html)) !== null) {
    if (m[1]) matches.add(m[1]);
  }
  return Array.from(matches);
}

/**
 * Downloads and caches all 7 app routes, their linked `/_next/static/*` JS/CSS bundles,
 * and every pre-validated demo JSON in `LIBRARY_CATALOG` into browser Cache Storage.
 */
export async function syncAllOfflineAssets(
  onProgress?: (progress: OfflineSyncProgress) => void,
  items: readonly LibraryDemoItem[] = LIBRARY_CATALOG
): Promise<OfflineCacheStatus> {
  const totalDemos = items.length;
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { supported: false, cachedDemos: 0, totalDemos, isComplete: false };
  }

  const appCache = await window.caches.open(PWA_APP_CACHE);
  const libCache = await window.caches.open(LIBRARY_OFFLINE_CACHE);

  // Phase 1: Cache all 7 studio HTML pages and their referenced static bundles
  onProgress?.({ done: 0, total: totalDemos, phase: 'routes' });
  const staticAssets = new Set<string>([
    '/manifest.webmanifest',
    '/icon.svg',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/icons/icon-maskable-512.png',
    '/icons/apple-touch-icon.png',
  ]);

  await Promise.all(
    OFFLINE_APP_ROUTES.map(async (route) => {
      try {
        const res = await fetch(route, { credentials: 'same-origin' });
        if (res.ok) {
          const clone = res.clone();
          await appCache.put(route, clone);
          const html = await res.text();
          for (const asset of extractStaticAssetUrls(html)) {
            staticAssets.add(asset);
          }
        }
      } catch {
        // Ignore single route failure; continue caching remaining routes
      }
    })
  );

  // Cache static JS/CSS/icon bundles in parallel batches
  const staticList = Array.from(staticAssets);
  const STATIC_BATCH = 10;
  for (let i = 0; i < staticList.length; i += STATIC_BATCH) {
    const slice = staticList.slice(i, i + STATIC_BATCH);
    await Promise.all(
      slice.map(async (assetUrl) => {
        try {
          const existing = await appCache.match(assetUrl);
          if (existing) return;
          const res = await fetch(assetUrl, { credentials: 'same-origin' });
          if (res.ok) await appCache.put(assetUrl, res);
        } catch {
          // Non-fatal
        }
      })
    );
  }

  // Phase 2: Cache all 256 Library demo JSON files in batches of 12
  const existingKeys = await libCache.keys();
  const existingPaths = new Set(
    existingKeys.map((req) => {
      try {
        return new URL(req.url).pathname;
      } catch {
        return req.url;
      }
    })
  );

  let done = 0;
  const toFetch: string[] = [];
  for (const item of items) {
    if (existingPaths.has(item.jsonPath)) {
      done++;
    } else {
      toFetch.push(item.jsonPath);
    }
  }
  onProgress?.({ done, total: totalDemos, phase: 'demos' });

  const DEMO_BATCH = 12;
  for (let i = 0; i < toFetch.length; i += DEMO_BATCH) {
    const batch = toFetch.slice(i, i + DEMO_BATCH);
    await Promise.all(
      batch.map(async (jsonPath) => {
        try {
          const res = await fetch(jsonPath, { credentials: 'same-origin' });
          if (res.ok) {
            await libCache.put(jsonPath, res);
          }
        } catch {
          // Continue caching remaining demos
        } finally {
          done++;
        }
      })
    );
    onProgress?.({ done, total: totalDemos, phase: 'demos' });
  }

  const finalStatus = await getOfflineCacheStatus(items);
  onProgress?.({ done: finalStatus.cachedDemos, total: totalDemos, phase: 'done' });
  return finalStatus;
}
