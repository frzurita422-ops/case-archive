import type { ThemeId } from '@/types/case';
import { applyDocumentTheme } from '@/lib/themeManager';

export const GLOBAL_THEME_STORAGE_KEY = 'case_archive_global_theme_v1';
const FIXED_THEME: ThemeId = 'clinical-sage';

export function saveGlobalTheme(_themeId: ThemeId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GLOBAL_THEME_STORAGE_KEY, FIXED_THEME);
  } catch {
    // Ignore storage errors
  }
  applyDocumentTheme(FIXED_THEME);
}

/**
 * Always applies the fixed light-gray editorial theme (no random rotation).
 */
export function loadGlobalTheme(_fallback: ThemeId = FIXED_THEME): ThemeId {
  if (typeof window === 'undefined') return FIXED_THEME;
  try {
    window.localStorage.setItem(GLOBAL_THEME_STORAGE_KEY, FIXED_THEME);
  } catch {
    // Ignore storage errors
  }
  applyDocumentTheme(FIXED_THEME);
  return FIXED_THEME;
}

export function markActivityCycleEntered(): void {
  // Theme rotation disabled — fixed light-gray palette stays consistent across sessions.
}

export function consumeActivityCycleAndRotateTheme(_fallback: ThemeId = FIXED_THEME): ThemeId {
  return loadGlobalTheme(FIXED_THEME);
}
