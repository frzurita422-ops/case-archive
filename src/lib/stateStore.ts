import type { CaseDictionary, ThemeId, UploadedImageItem } from '@/types/case';
import type { MasteryFeedback } from '@/lib/recordModal';
import type { JournalTab } from '@/lib/journalModal';

export interface AppState {
  activeScreen: 'home' | 'briefing' | 'workspace';
  theme: ThemeId;
  caseData: CaseDictionary | null;
  uploadedImages: Record<string, UploadedImageItem>;
  skipImages: boolean;
  clipboardInspected: boolean;
  clipboardOpen: boolean;
  presentationSlideIndex: number;
  presentationAnswer: number | null;
  presentationFeedback: { submitted: boolean; passed: boolean } | null;
  presentationCompleted: boolean;
  completedRecords: Set<string>;
  atlasCompleted: boolean;
  forumCompleted: boolean;
  evidenceDrawerCompleted: boolean;
  recordAnswers: Record<string, (number | null)[]>;
  recordFeedback: Record<string, MasteryFeedback>;
  atlasAnswers: (number | null)[];
  atlasFeedback: MasteryFeedback | null;
  forumAnswer: number | null;
  forumFeedback: { submitted: boolean; passed: boolean } | null;
  evidenceDrawerAnswers: (number | null)[];
  evidenceDrawerFeedback: MasteryFeedback | null;
  finalAnswers: (number | null)[];
  finalSubmitted: boolean;
  journalNotes: string;
  nudgesRevealed: number;
  journalTab: JournalTab;
  totalAttempts: number;
  totalCorrectAttempts: number;
}

export function createInitialAppState(): AppState {
  return {
    activeScreen: 'home',
    theme: 'clinical-sage',
    caseData: null,
    uploadedImages: {},
    skipImages: false,
    clipboardInspected: false,
    clipboardOpen: false,
    presentationSlideIndex: 0,
    presentationAnswer: null,
    presentationFeedback: null,
    presentationCompleted: false,
    completedRecords: new Set<string>(),
    atlasCompleted: false,
    forumCompleted: false,
    evidenceDrawerCompleted: false,
    recordAnswers: {},
    recordFeedback: {},
    atlasAnswers: [],
    atlasFeedback: null,
    forumAnswer: null,
    forumFeedback: null,
    evidenceDrawerAnswers: [],
    evidenceDrawerFeedback: null,
    finalAnswers: [],
    finalSubmitted: false,
    journalNotes: '',
    nudgesRevealed: 0,
    journalTab: 'observations',
    totalAttempts: 0,
    totalCorrectAttempts: 0,
  };
}

export function resetAppProgress(state: AppState, getElementById: (id: string) => HTMLElement | null): void {
  Object.values(state.uploadedImages).forEach((img) => {
    if (img?.url?.startsWith('blob:')) URL.revokeObjectURL(img.url);
  });
  state.uploadedImages = {};
  state.skipImages = false;
  const skipToggle = getElementById('toggle-skip-images') as HTMLInputElement | null;
  if (skipToggle) skipToggle.checked = false;
  state.clipboardInspected = false;
  state.clipboardOpen = false;
  state.presentationSlideIndex = 0;
  state.presentationAnswer = null;
  state.presentationFeedback = null;
  state.presentationCompleted = false;
  state.completedRecords = new Set<string>();
  state.atlasCompleted = false;
  state.forumCompleted = false;
  state.evidenceDrawerCompleted = false;
  state.recordAnswers = {};
  state.recordFeedback = {};
  state.atlasAnswers = [];
  state.atlasFeedback = null;
  state.forumAnswer = null;
  state.forumFeedback = null;
  state.evidenceDrawerAnswers = [];
  state.evidenceDrawerFeedback = null;
  state.finalAnswers = [];
  state.finalSubmitted = false;
  state.journalNotes = '';
  state.nudgesRevealed = 0;
  state.journalTab = 'observations';
  state.totalAttempts = 0;
  state.totalCorrectAttempts = 0;
}

export function hasPresentationRequirement(state: AppState): boolean {
  return Boolean(
    state.caseData?.presentation &&
      Array.isArray(state.caseData.presentation.slides) &&
      state.caseData.presentation.slides.length > 0 &&
      state.caseData.presentation.quiz
  );
}

export function hasForumRequirement(state: AppState): boolean {
  return Boolean(
    state.caseData?.forum &&
      Array.isArray(state.caseData.forum.comments) &&
      state.caseData.forum.comments.length > 0 &&
      state.caseData.forum.quiz
  );
}

export function hasEvidenceDrawerRequirement(state: AppState): boolean {
  return Boolean(
    state.caseData &&
      Array.isArray(state.caseData.image_requests) &&
      state.caseData.image_requests.length > 0
  );
}

export function getCompletedItemCount(state: AppState): number {
  const presDone = hasPresentationRequirement(state) && state.presentationCompleted ? 1 : 0;
  const forumDone = hasForumRequirement(state) && state.forumCompleted ? 1 : 0;
  const drawerDone = hasEvidenceDrawerRequirement(state) && state.evidenceDrawerCompleted ? 1 : 0;
  return (
    (state.clipboardInspected ? 1 : 0) +
    presDone +
    state.completedRecords.size +
    (state.atlasCompleted ? 1 : 0) +
    forumDone +
    drawerDone
  );
}

/**
 * Total gated sections = Clipboard (1) + Presentation Deck (1 when present)
 * + Evidence Records (5 or 10) + Reference Atlas (1) + Forum Discussion (1 when present)
 * + Evidence Drawer (1 when images are requested).
 */
export function getTotalSectionCount(state: AppState): number {
  const recCount = state.caseData?.records?.length || 5;
  const presCount = state.caseData ? (hasPresentationRequirement(state) ? 1 : 0) : 1;
  const forumCount = state.caseData ? (hasForumRequirement(state) ? 1 : 0) : 1;
  const drawerCount = state.caseData ? (hasEvidenceDrawerRequirement(state) ? 1 : 0) : 0;
  return 1 + presCount + recCount + 1 + forumCount + drawerCount;
}

export function getArchiveLabels(state: AppState) {
  return {
    clipboard_title: 'Case clipboard',
    clipboard_badge: 'SUBJECT PROFILE',
    records_heading: 'EVIDENCE RECORDS',
    record_modal_kicker: 'CASE RECORD',
    practitioner_note_title: "PRACTITIONER'S NOTE",
    atlas_title: 'Atlas',
    forum_title: 'Forum Discussion',
    evidence_drawer_title: 'Evidence Drawer',
    journal_title: 'Working Journal',
    final_quiz_title: 'FINAL CASE ASSESSMENT',
    ...(state.caseData?.archive_meta?.labels || {}),
  };
}
