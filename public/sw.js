const CACHE_NAME = 'case-archive-pwa-v7';
const LIBRARY_CACHE = 'case-archive-library-offline-v1';
const CORE_ASSETS = [
  '/',
  '/case-studio',
  '/career-path',
  '/social-media',
  '/cuedeck',
  '/slides',
  '/library',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== LIBRARY_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept local development traffic so Next.js Fast Refresh is always instant
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return;
  if (url.pathname.startsWith('/_next/webpack-hmr')) return;

  // Cache-first for static Demo Library JSON files (stored in preserved LIBRARY_CACHE)
  if (url.pathname.startsWith('/library/') && url.pathname.endsWith('.json')) {
    event.respondWith(
      caches.open(LIBRARY_CACHE).then((libCache) =>
        libCache.match(url.pathname).then((cached) => {
          if (cached) return cached;
          return fetch(request)
            .then((response) => {
              if (response && response.status === 200) {
                libCache.put(url.pathname, response.clone());
              }
              return response;
            })
            .catch(() => caches.match(request, { ignoreSearch: true }));
        })
      )
    );
    return;
  }

  // Cache-first for immutable Next.js static bundles, fonts, and app icons
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/icon.svg' ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then((appCache) =>
        appCache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((response) => {
            if (response && response.status === 200) {
              appCache.put(request, response.clone());
            }
            return response;
          });
        })
      )
    );
    return;
  }

  // Network-first for HTML page navigations with query-agnostic offline fallback
  // (ensures `/case-studio?library=...` resolves offline to cached `/case-studio`)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, clone));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(url.pathname)
            .then((cached) => cached || caches.match(request, { ignoreSearch: true }))
            .then((cached) => cached || caches.match('/'))
        )
    );
    return;
  }

  // Network-first for dynamic/RSC requests with cache fallback
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() =>
        caches
          .match(request)
          .then((cached) => cached || caches.match(request, { ignoreSearch: true }))
      )
  );
});
