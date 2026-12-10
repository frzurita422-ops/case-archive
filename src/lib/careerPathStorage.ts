import type { ThemeId } from '@/types/case';
import type { CareerPathDictionary } from '@/types/careerPath';
import { isValidThemeId } from '@/lib/themeManager';

const CAREER_STORAGE_KEY = 'case_archive_career_path_v1';
const CASE_SESSION_KEY = 'case_archive_session_v1';

export type CareerViewMode = 'setup' | 'viewer';

export interface SavedCareerPathState {
  careerPath: CareerPathDictionary | null;
  rawJson: string;
  completedTopics: string[];
  theme: ThemeId;
  viewMode: CareerViewMode;
  activeSection: string;
}

export function loadSavedCareerPathState(): SavedCareerPathState {
  const fallback: SavedCareerPathState = {
    careerPath: null,
    rawJson: '',
    completedTopics: [],
    theme: 'clinical-sage',
    viewMode: 'setup',
    activeSection: 'overview',
  };

  if (typeof window === 'undefined') return fallback;

  try {
    let inheritedTheme: ThemeId = 'clinical-sage';
    const mainRaw = window.localStorage.getItem(CASE_SESSION_KEY);
    if (mainRaw) {
      const mainParsed = JSON.parse(mainRaw) as { theme?: string };
      if (mainParsed?.theme && isValidThemeId(mainParsed.theme)) {
        inheritedTheme = mainParsed.theme;
      }
    }

    const raw = window.localStorage.getItem(CAREER_STORAGE_KEY);
    if (!raw) {
      return { ...fallback, theme: inheritedTheme };
    }

    const saved = JSON.parse(raw) as Partial<SavedCareerPathState>;
    const hasPath = Boolean(saved.careerPath);
    return {
      careerPath: saved.careerPath ?? null,
      rawJson: typeof saved.rawJson === 'string' ? saved.rawJson : '',
      completedTopics: Array.isArray(saved.completedTopics) ? saved.completedTopics : [],
      theme: saved.theme && isValidThemeId(saved.theme) ? saved.theme : inheritedTheme,
      viewMode: hasPath && saved.viewMode === 'viewer' ? 'viewer' : 'setup',
      activeSection: typeof saved.activeSection === 'string' && saved.activeSection ? saved.activeSection : 'overview',
    };
  } catch {
    return fallback;
  }
}

export function saveCareerPathState(state: SavedCareerPathState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CAREER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function clearCareerPathState(currentTheme: ThemeId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CAREER_STORAGE_KEY,
      JSON.stringify({
        careerPath: null,
        rawJson: '',
        completedTopics: [],
        theme: currentTheme,
        viewMode: 'setup',
        activeSection: 'overview',
      } satisfies SavedCareerPathState)
    );
  } catch {
    // Ignore storage errors
  }
}
