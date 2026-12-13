import type { ThemeId } from '@/types/case';
import { applyDocumentTheme, isValidThemeId, pickRandomTheme } from '@/lib/themeManager';

export const GLOBAL_THEME_STORAGE_KEY = 'case_archive_global_theme_v1';
const SESSION_ACTIVE_KEY = 'case_archive_session_active_v1';
const ACTIVITY_CYCLE_KEY = 'case_archive_activity_cycle_v1';

function readStoredTheme(fallback: ThemeId = 'clinical-sage'): ThemeId {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(GLOBAL_THEME_STORAGE_KEY);
    if (raw && isValidThemeId(raw)) return raw;
  } catch {
    // Ignore storage access errors
  }
  return fallback;
}

export function saveGlobalTheme(themeId: ThemeId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GLOBAL_THEME_STORAGE_KEY, themeId);
    window.sessionStorage.setItem(SESSION_ACTIVE_KEY, '1');
  } catch {
    // Ignore storage quota / privacy errors
  }
}

/**
 * Loads the active global theme for the current browser/app session.
 * If this is a brand-new session (app restarted / reopened fresh), automatically
 * selects and persists a fresh random theme different from the previous session's theme.
 */
export function loadGlobalTheme(fallback: ThemeId = 'clinical-sage'): ThemeId {
  if (typeof window === 'undefined') return fallback;

  const previous = readStoredTheme(fallback);
  try {
    const sessionActive = window.sessionStorage.getItem(SESSION_ACTIVE_KEY);
    if (!sessionActive) {
      const fresh = pickRandomTheme(previous);
      window.sessionStorage.setItem(SESSION_ACTIVE_KEY, '1');
      window.localStorage.setItem(GLOBAL_THEME_STORAGE_KEY, fresh);
      applyDocumentTheme(fresh);
      return fresh;
    }
  } catch {
    // Fallback cleanly if sessionStorage is restricted
  }

  applyDocumentTheme(previous);
  return previous;
}

/**
 * Marks that the user entered an actual generated studio activity (Case Briefing/Record,
 * Slide Studio Deck, Career Path Roadmap, Social Media Feed, or CueDeck Stage).
 * Returning to the Landing Page after this cycle automatically rotates to a fresh random theme.
 */
export function markActivityCycleEntered(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ACTIVITY_CYCLE_KEY, '1');
  } catch {
    // Ignore sessionStorage errors
  }
}

/**
 * Called when arriving at the Landing Page (`/`):
 * - Ensures session-restart rotation has run.
 * - If the user just returned after entering an active studio activity, consumes the
 *   cycle flag and rotates to a fresh random theme automatically.
 */
export function consumeActivityCycleAndRotateTheme(fallback: ThemeId = 'clinical-sage'): ThemeId {
  const current = loadGlobalTheme(fallback);
  if (typeof window === 'undefined') return current;

  try {
    if (window.sessionStorage.getItem(ACTIVITY_CYCLE_KEY) === '1') {
      window.sessionStorage.removeItem(ACTIVITY_CYCLE_KEY);
      const next = pickRandomTheme(current);
      saveGlobalTheme(next);
      applyDocumentTheme(next);
      return next;
    }
  } catch {
    // Ignore storage errors
  }

  applyDocumentTheme(current);
  return current;
}
