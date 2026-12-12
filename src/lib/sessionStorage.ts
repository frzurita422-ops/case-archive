import type { AppState } from '@/lib/stateStore';
import { clearAllAnnotations } from '@/lib/annotationStorage';

const STORAGE_KEY = 'case_archive_session_v1';

interface SerializedSession {
  activeScreen: AppState['activeScreen'];
  theme: AppState['theme'];
  caseData: AppState['caseData'];
  uploadedImages: AppState['uploadedImages'];
  skipImages: boolean;
  clipboardInspected: boolean;
  clipboardOpen: boolean;
  presentationSlideIndex: number;
  presentationAnswer: number | null;
  presentationFeedback: AppState['presentationFeedback'];
  presentationCompleted: boolean;
  completedRecords: string[];
  atlasCompleted: boolean;
  forumCompleted: boolean;
  evidenceDrawerCompleted?: boolean;
  recordAnswers: AppState['recordAnswers'];
  recordFeedback: AppState['recordFeedback'];
  atlasAnswers: AppState['atlasAnswers'];
  atlasFeedback: AppState['atlasFeedback'];
  forumAnswer: number | null;
  forumFeedback: AppState['forumFeedback'];
  evidenceDrawerAnswers?: AppState['evidenceDrawerAnswers'];
  evidenceDrawerFeedback?: AppState['evidenceDrawerFeedback'];
  finalAnswers: AppState['finalAnswers'];
  finalSubmitted: boolean;
  journalNotes: string;
  nudgesRevealed: number;
  journalTab: AppState['journalTab'];
  totalAttempts: number;
  totalCorrectAttempts: number;
}

/**
 * Persists the current in-browser session (active screen, case data, quiz progress,
 * theme, and notes) into localStorage so refreshing the page restores the exact
 * page and progress without a backend server.
 */
export function saveSession(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    // Only persist images stored as portable data: URLs (blob: URLs expire on reload)
    const persistableImages: AppState['uploadedImages'] = {};
    for (const [slotId, item] of Object.entries(state.uploadedImages)) {
      if (item?.url?.startsWith('data:')) {
        persistableImages[slotId] = item;
      }
    }

    const payload: SerializedSession = {
      activeScreen: state.activeScreen,
      theme: state.theme,
      caseData: state.caseData,
      uploadedImages: persistableImages,
      skipImages: state.skipImages,
      clipboardInspected: state.clipboardInspected,
      clipboardOpen: state.clipboardOpen,
      presentationSlideIndex: state.presentationSlideIndex,
      presentationAnswer: state.presentationAnswer,
      presentationFeedback: state.presentationFeedback,
      presentationCompleted: state.presentationCompleted,
      completedRecords: Array.from(state.completedRecords),
      atlasCompleted: state.atlasCompleted,
      forumCompleted: state.forumCompleted,
      evidenceDrawerCompleted: state.evidenceDrawerCompleted,
      recordAnswers: state.recordAnswers,
      recordFeedback: state.recordFeedback,
      atlasAnswers: state.atlasAnswers,
      atlasFeedback: state.atlasFeedback,
      forumAnswer: state.forumAnswer,
      forumFeedback: state.forumFeedback,
      evidenceDrawerAnswers: state.evidenceDrawerAnswers,
      evidenceDrawerFeedback: state.evidenceDrawerFeedback,
      finalAnswers: state.finalAnswers,
      finalSubmitted: state.finalSubmitted,
      journalNotes: state.journalNotes,
      nudgesRevealed: state.nudgesRevealed,
      journalTab: state.journalTab,
      totalAttempts: state.totalAttempts,
      totalCorrectAttempts: state.totalCorrectAttempts,
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // If large data-URL images exceed browser storage quota, save progress without image blobs
      payload.uploadedImages = {};
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function restoreSessionIntoState(state: AppState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw) as Partial<SerializedSession>;
    if (!saved || typeof saved !== 'object') return false;

    if (saved.theme) state.theme = saved.theme;
    if (saved.activeScreen === 'home' || saved.activeScreen === 'briefing' || saved.activeScreen === 'workspace') {
      state.activeScreen = saved.activeScreen;
    }
    if (saved.caseData) state.caseData = saved.caseData;
    if (saved.uploadedImages) state.uploadedImages = saved.uploadedImages;
    if (typeof saved.skipImages === 'boolean') state.skipImages = saved.skipImages;
    if (typeof saved.clipboardInspected === 'boolean') state.clipboardInspected = saved.clipboardInspected;
    if (typeof saved.clipboardOpen === 'boolean') state.clipboardOpen = saved.clipboardOpen;
    if (typeof saved.presentationSlideIndex === 'number') state.presentationSlideIndex = saved.presentationSlideIndex;
    if (saved.presentationAnswer === null || typeof saved.presentationAnswer === 'number') {
      state.presentationAnswer = saved.presentationAnswer;
    }
    if (saved.presentationFeedback !== undefined) state.presentationFeedback = saved.presentationFeedback;
    if (typeof saved.presentationCompleted === 'boolean') state.presentationCompleted = saved.presentationCompleted;
    if (Array.isArray(saved.completedRecords)) state.completedRecords = new Set(saved.completedRecords);
    if (typeof saved.atlasCompleted === 'boolean') state.atlasCompleted = saved.atlasCompleted;
    if (typeof saved.forumCompleted === 'boolean') state.forumCompleted = saved.forumCompleted;
    if (typeof saved.evidenceDrawerCompleted === 'boolean') {
      state.evidenceDrawerCompleted = saved.evidenceDrawerCompleted;
    }
    if (saved.recordAnswers) state.recordAnswers = saved.recordAnswers;
    if (saved.recordFeedback) state.recordFeedback = saved.recordFeedback;
    if (Array.isArray(saved.atlasAnswers)) state.atlasAnswers = saved.atlasAnswers;
    if (saved.atlasFeedback !== undefined) state.atlasFeedback = saved.atlasFeedback;
    if (saved.forumAnswer === null || typeof saved.forumAnswer === 'number') {
      state.forumAnswer = saved.forumAnswer;
    }
    if (saved.forumFeedback !== undefined) state.forumFeedback = saved.forumFeedback;
    if (Array.isArray(saved.evidenceDrawerAnswers)) {
      state.evidenceDrawerAnswers = saved.evidenceDrawerAnswers;
    }
    if (saved.evidenceDrawerFeedback !== undefined) {
      state.evidenceDrawerFeedback = saved.evidenceDrawerFeedback;
    }
    if (Array.isArray(saved.finalAnswers)) state.finalAnswers = saved.finalAnswers;
    if (typeof saved.finalSubmitted === 'boolean') state.finalSubmitted = saved.finalSubmitted;
    if (typeof saved.journalNotes === 'string') state.journalNotes = saved.journalNotes;
    if (typeof saved.nudgesRevealed === 'number') state.nudgesRevealed = saved.nudgesRevealed;
    if (saved.journalTab === 'observations' || saved.journalTab === 'notes') state.journalTab = saved.journalTab;
    if (typeof saved.totalAttempts === 'number') state.totalAttempts = saved.totalAttempts;
    if (typeof saved.totalCorrectAttempts === 'number') state.totalCorrectAttempts = saved.totalCorrectAttempts;

    return true;
  } catch {
    return false;
  }
}

export function clearSavedSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    clearAllAnnotations();
  } catch {
    // Ignore storage errors
  }
}
