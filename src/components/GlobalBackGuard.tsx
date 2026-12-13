'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  createDoubleBackExitGuard,
  EXIT_GUARD_CONFIRM_WINDOW_MS,
  type DoubleBackGuardController,
} from '@/lib/backGuard';

/**
 * Universal Double-Back-to-Exit Guard active on EVERY page in Case Archive
 * (Landing Hub, Demo Library, setup screens, and all active studios).
 * Prevents accidental single-tap hardware/tablet Back presses from leaving a page
 * or exiting an installed PWA, while preserving normal in-app navigation links.
 */
export function GlobalBackGuard() {
  const pathname = usePathname();
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const controllerRef = useRef<DoubleBackGuardController | null>(null);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const clearToast = () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      setWarningMsg(null);
    };

    const controller = createDoubleBackExitGuard({
      isActive: () => true,
      confirmWindowMs: EXIT_GUARD_CONFIRM_WINDOW_MS,
      onWarn: (_defaultMsg, durationMs) => {
        if (toastTimerRef.current !== null) {
          window.clearTimeout(toastTimerRef.current);
        }
        const isLanding = pathnameRef.current === '/';
        setWarningMsg(
          isLanding
            ? '⚠ Press Back again to exit Case Archive.'
            : '⚠ Are you sure you want to go back? Press Back again to leave.'
        );
        toastTimerRef.current = window.setTimeout(() => {
          toastTimerRef.current = null;
          setWarningMsg(null);
        }, durationMs);
      },
      onClearWarn: clearToast,
    });

    controllerRef.current = controller;
    controller.sync();

    return () => {
      clearToast();
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  // Re-arm cleanly on every route navigation so the new page is also double-back protected
  useEffect(() => {
    const t = window.setTimeout(() => {
      controllerRef.current?.resetAndSync();
    }, 60);
    return () => window.clearTimeout(t);
  }, [pathname]);

  if (!warningMsg) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="no-print"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: '24px',
        transform: 'translateX(-50%)',
        zIndex: 99999,
        maxWidth: 'min(92vw, 440px)',
        padding: '11px 18px',
        background: 'var(--dock-bg)',
        color: '#ffffff',
        border: '1px solid var(--accent-amber)',
        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.34)',
        fontFamily: 'var(--font-sans)',
        fontSize: '13.5px',
        fontWeight: 600,
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      {warningMsg}
    </div>
  );
}
