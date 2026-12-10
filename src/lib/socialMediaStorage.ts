import type { ThemeId } from '@/types/case';
import type { SocialComment, SocialFeedDictionary } from '@/types/socialMedia';
import { isValidThemeId } from '@/lib/themeManager';

const SOCIAL_STORAGE_KEY = 'case_archive_social_feed_v1';
const CASE_SESSION_KEY = 'case_archive_session_v1';

export type SocialViewMode = 'setup' | 'feed';

export interface SavedSocialState {
  feed: SocialFeedDictionary | null;
  rawJson: string;
  theme: ThemeId;
  viewMode: SocialViewMode;
  selectedPostId: string | null;
  likedIds: string[];
  retweetedIds: string[];
  bookmarkedIds: string[];
  readPostIds: string[];
  userRepliesByPost: Record<string, SocialComment[]>;
}

export function loadSavedSocialState(): SavedSocialState {
  const fallback: SavedSocialState = {
    feed: null,
    rawJson: '',
    theme: 'clinical-sage',
    viewMode: 'setup',
    selectedPostId: null,
    likedIds: [],
    retweetedIds: [],
    bookmarkedIds: [],
    readPostIds: [],
    userRepliesByPost: {},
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

    const raw = window.localStorage.getItem(SOCIAL_STORAGE_KEY);
    if (!raw) return { ...fallback, theme: inheritedTheme };

    const saved = JSON.parse(raw) as Partial<SavedSocialState>;
    const hasFeed = Boolean(saved.feed);
    return {
      feed: saved.feed ?? null,
      rawJson: typeof saved.rawJson === 'string' ? saved.rawJson : '',
      theme: saved.theme && isValidThemeId(saved.theme) ? saved.theme : inheritedTheme,
      viewMode: hasFeed && saved.viewMode === 'feed' ? 'feed' : 'setup',
      selectedPostId: typeof saved.selectedPostId === 'string' ? saved.selectedPostId : null,
      likedIds: Array.isArray(saved.likedIds) ? saved.likedIds : [],
      retweetedIds: Array.isArray(saved.retweetedIds) ? saved.retweetedIds : [],
      bookmarkedIds: Array.isArray(saved.bookmarkedIds) ? saved.bookmarkedIds : [],
      readPostIds: Array.isArray(saved.readPostIds) ? saved.readPostIds : [],
      userRepliesByPost:
        saved.userRepliesByPost && typeof saved.userRepliesByPost === 'object'
          ? saved.userRepliesByPost
          : {},
    };
  } catch {
    return fallback;
  }
}

export function saveSocialState(state: SavedSocialState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOCIAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function clearSocialState(currentTheme: ThemeId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SOCIAL_STORAGE_KEY,
      JSON.stringify({
        feed: null,
        rawJson: '',
        theme: currentTheme,
        viewMode: 'setup',
        selectedPostId: null,
        likedIds: [],
        retweetedIds: [],
        bookmarkedIds: [],
        readPostIds: [],
        userRepliesByPost: {},
      } satisfies SavedSocialState)
    );
  } catch {
    // Ignore storage errors
  }
}
