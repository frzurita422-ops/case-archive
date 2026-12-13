'use client';

import { useEffect } from 'react';

/**
 * Registers the Progressive Web App service worker (/sw.js) on deployed HTTPS
 * hosts so mobile/tablet browsers install Case Archive as a standalone app
 * without a browser shortcut badge. On localhost dev, cleans up any dev SW cache
 * so Next.js edits appear immediately without stale caching.
 */
export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    const isLocalDev =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    if (isLocalDev) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => undefined);
      if ('caches' in window) {
        caches
          .keys()
          .then((keys) =>
            Promise.all(
              keys
                .filter((k) => k !== 'case-archive-library-offline-v1')
                .map((k) => caches.delete(k))
            )
          )
          .catch(() => undefined);
      }
      return;
    }

    const register = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          // Proactively check for updated service worker so installed PWAs update seamlessly
          reg.update().catch(() => undefined);
        })
        .catch(() => {
          // Ignore registration issues in unsupported contexts
        });
    };

    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
      return () => window.removeEventListener('load', register);
    }
  }, []);

  return null;
}
