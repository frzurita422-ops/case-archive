'use client';

import { useEffect, useRef } from 'react';

export const EXIT_GUARD_WARNING_MESSAGE =
  '⚠ Are you sure you want to exit? Press Back again to leave.';
export const EXIT_GUARD_CONFIRM_WINDOW_MS = 3500;

interface DoubleBackGuardOptions {
  /** Returns true whenever the user is inside an active generated workspace that should be guarded. */
  isActive: () => boolean;
  /** Called on the first hardware/browser Back press to display a confirmation toast. */
  onWarn: (message: string, durationMs: number) => void;
  /** Optional callback to dismiss the warning toast immediately on the second Back press. */
  onClearWarn?: () => void;
  /** Time window (ms) in which a second Back press confirms exit. Defaults to 3500ms. */
  confirmWindowMs?: number;
}

export interface DoubleBackGuardController {
  /** Ensures a single history sentinel is armed if `isActive()` is currently true. */
  sync: () => void;
  /** Clears any active confirmation window (e.g. after navigating to a new page) and re-arms. */
  resetAndSync: () => void;
  /** Removes all listeners and cleans up timers. */
  destroy: () => void;
}

function hasSentinelFlag(state: unknown): boolean {
  return Boolean(
    state &&
      typeof state === 'object' &&
      (state as Record<string, unknown>).__caseArchiveBackGuard === true
  );
}

function pushSentinel(): void {
  if (typeof window === 'undefined') return;
  try {
    const current =
      window.history.state && typeof window.history.state === 'object'
        ? (window.history.state as Record<string, unknown>)
        : {};
    window.history.pushState(
      { ...current, __caseArchiveBackGuard: true },
      '',
      window.location.href
    );
  } catch {
    // Ignore history API restrictions in unusual sandboxed frames
  }
}

/**
 * Installs a zero-race, mobile/tablet-friendly "Press Back again to exit" guard:
 * 1. While inside an active generated workspace, keeps ONE sentinel history entry on top
 *    of the current route: `[previous page] -> [studio (base)] -> [studio (sentinel)]`.
 * 2. On the 1st hardware/browser Back press, the browser pops `[sentinel]` -> `[studio (base)]`.
 *    We intercept that pop, stay right on the studio, show the warning toast, and DO NOT
 *    re-push the sentinel during the 3.5s confirmation window.
 * 3. If the user presses Back a 2nd time within 3.5s, the browser NATIVELY pops
 *    `[studio (base)]` -> `[previous page]` (or exits standalone PWA) with zero race conditions!
 * 4. If 3.5s pass without a 2nd Back press, the sentinel silently re-arms for future protection.
 * 5. Never interferes with in-app links/buttons (`← Home`, `New Case`, `← Back` inside records).
 */
export function createDoubleBackExitGuard(
  options: DoubleBackGuardOptions
): DoubleBackGuardController {
  const confirmWindowMs = options.confirmWindowMs ?? EXIT_GUARD_CONFIRM_WINDOW_MS;
  let pendingConfirm = false;
  let rearmTimer: number | null = null;

  const clearRearmTimer = () => {
    if (rearmTimer !== null) {
      window.clearTimeout(rearmTimer);
      rearmTimer = null;
    }
  };

  const ensureSingleSentinel = () => {
    if (typeof window === 'undefined' || pendingConfirm) return;
    if (!options.isActive()) {
      clearRearmTimer();
      return;
    }
    if (!hasSentinelFlag(window.history.state)) {
      pushSentinel();
    }
  };

  const onUserGesture = () => {
    if (pendingConfirm || !options.isActive()) return;
    if (!hasSentinelFlag(window.history.state)) {
      pushSentinel();
    }
  };

  const onPopState = (event: PopStateEvent) => {
    // If we are inside the 3.5s confirmation window, let the 2nd Back press proceed
    // 100% natively through the browser & Next.js App Router!
    if (pendingConfirm) {
      pendingConfirm = false;
      clearRearmTimer();
      options.onClearWarn?.();
      return;
    }

    if (!options.isActive()) {
      return;
    }

    // 1st Back press popped our sentinel back onto the base studio entry -> stay here & warn!
    event.stopImmediatePropagation();
    pendingConfirm = true;
    options.onWarn(EXIT_GUARD_WARNING_MESSAGE, confirmWindowMs);

    clearRearmTimer();
    rearmTimer = window.setTimeout(() => {
      rearmTimer = null;
      pendingConfirm = false;
      if (options.isActive() && !hasSentinelFlag(window.history.state)) {
        pushSentinel();
      }
    }, confirmWindowMs);
  };

  const resetAndSync = () => {
    pendingConfirm = false;
    clearRearmTimer();
    options.onClearWarn?.();
    ensureSingleSentinel();
  };

  if (typeof window !== 'undefined') {
    // Capture phase intercepts the 1st sentinel pop BEFORE Next.js App Router's popstate handler.
    window.addEventListener('popstate', onPopState, true);
    window.addEventListener('pointerdown', onUserGesture, { passive: true });
    window.addEventListener('touchstart', onUserGesture, { passive: true });
    window.addEventListener('keydown', onUserGesture, { passive: true });
  }

  return {
    sync: ensureSingleSentinel,
    resetAndSync,
    destroy: () => {
      pendingConfirm = false;
      clearRearmTimer();
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', onPopState, true);
        window.removeEventListener('pointerdown', onUserGesture);
        window.removeEventListener('touchstart', onUserGesture);
        window.removeEventListener('keydown', onUserGesture);
      }
    },
  };
}

/**
 * React hook wrapper for Slide Studio, Career Path Builder, and Social Media Simulator.
 */
export function useDoubleBackExitGuard(
  active: boolean,
  onWarn: (message: string, durationMs?: number) => void
): void {
  const activeRef = useRef(active);
  const onWarnRef = useRef(onWarn);
  const controllerRef = useRef<DoubleBackGuardController | null>(null);

  useEffect(() => {
    activeRef.current = active;
    controllerRef.current?.sync();
  }, [active]);

  useEffect(() => {
    onWarnRef.current = onWarn;
  }, [onWarn]);

  useEffect(() => {
    const controller = createDoubleBackExitGuard({
      isActive: () => activeRef.current,
      onWarn: (msg, durationMs) => onWarnRef.current(msg, durationMs),
    });
    controllerRef.current = controller;
    controller.sync();

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);
}
