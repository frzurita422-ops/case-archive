import type { ThemeId } from '@/types/case';
import { isValidThemeId } from '@/lib/themeManager';

export const GLOBAL_THEME_STORAGE_KEY = 'case_archive_global_theme_v1';

export function loadGlobalTheme(fallback: ThemeId = 'clinical-sage'): ThemeId {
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
  } catch {
    // Ignore storage quota / privacy errors
  }
}
