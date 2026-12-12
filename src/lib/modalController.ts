import type { CaseDictionary, CaseRecord, ImageRequest, UploadedImageItem } from '@/types/case';
import type { MasteryFeedback, RecordModalContext } from '@/lib/recordModal';
import type { AtlasModalContext } from '@/lib/atlasModal';
import type { ForumModalContext } from '@/lib/forumModal';
import type { JournalModalContext, JournalTab } from '@/lib/journalModal';
import type { FinalQuizModalContext } from '@/lib/finalQuizModal';
import type { GuideModalContext } from '@/lib/guideModal';
import type { ClipboardPageContext } from '@/lib/clipboardPage';
import type { EvidenceDrawerPageContext } from '@/lib/evidenceDrawerPage';
import type { ReportContext } from '@/lib/reportGenerator';
import { bindCodeCopyButtons } from '@/lib/blockRenderer';
import { renderMathInElement } from '@/lib/mathRenderer';

export type DetailViewEntry =
  | { kind: 'clipboard' }
  | { kind: 'record'; recordId: string }
  | { kind: 'evidence_drawer' }
  | { kind: 'atlas' }
  | { kind: 'forum' }
  | { kind: 'journal' }
  | { kind: 'final_quiz' }
  | { kind: 'guide' }
  | { kind: 'prompt_preview'; title: string; text: string; filename: string };

export interface OpenModalParams {
  scopeKey?: string;
  kicker: string;
  title: string;
  provenanceLeft?: string;
  provenanceRight?: string;
  bodyHtml: string;
  footerHtml?: string;
  showJournalAction?: boolean;
  preserveScroll?: boolean;
}

export interface ModalControllerContext {
  getElementById: (id: string) => HTMLElement | null;
  getActiveScreen: () => 'home' | 'briefing' | 'workspace';
  showScreen: (name: 'home' | 'briefing' | 'workspace') => void;
  getDetailStack: () => DetailViewEntry[];
  setDetailStack: (stack: DetailViewEntry[]) => void;
  getCaseData: () => CaseDictionary | null;
  getLabels: () => {
    clipboard_title: string;
    clipboard_badge: string;
    records_heading: string;
    record_modal_kicker: string;
    practitioner_note_title: string;
    atlas_title: string;
    forum_title: string;
    evidence_drawer_title: string;
    journal_title: string;
    final_quiz_title: string;
  };
  getCompletedCount: () => number;
  getTotalSections: () => number;
  getCompletedRecordIds: () => Set<string>;
  isClipboardInspected: () => boolean;
  markClipboardInspected: () => void;
  getTargetImages: (
    target: string
  ) => Array<ImageRequest & { file: UploadedImageItem | null }>;
  getAllCaseImages: () => Array<ImageRequest & { file: UploadedImageItem | null }>;
  getRecordAnswers: (id: string) => (number | null)[];
  setRecordAnswers: (id: string, ans: (number | null)[]) => void;
  getRecordFeedback: (id: string) => MasteryFeedback | undefined;
  setRecordFeedback: (id: string, fb: MasteryFeedback) => void;
  markRecordCompleted: (id: string) => void;
  getAtlasAnswers: () => (number | null)[];
  setAtlasAnswers: (ans: (number | null)[]) => void;
  getAtlasFeedback: () => MasteryFeedback | null;
  setAtlasFeedback: (fb: MasteryFeedback) => void;
  isAtlasCompleted: () => boolean;
  markAtlasCompleted: () => void;
  getForumAnswer: () => number | null;
  setForumAnswer: (optIdx: number) => void;
  getForumFeedback: () => { submitted: boolean; passed: boolean } | null;
  setForumFeedback: (fb: { submitted: boolean; passed: boolean }) => void;
  isForumCompleted: () => boolean;
  markForumCompleted: () => void;
  getEvidenceDrawerAnswers: () => (number | null)[];
  setEvidenceDrawerAnswers: (ans: (number | null)[]) => void;
  getEvidenceDrawerFeedback: () => MasteryFeedback | null;
  setEvidenceDrawerFeedback: (fb: MasteryFeedback) => void;
  isEvidenceDrawerCompleted: () => boolean;
  markEvidenceDrawerCompleted: () => void;
  getJournalTab: () => JournalTab;
  setJournalTab: (tab: JournalTab) => void;
  getJournalNotes: () => string;
  setJournalNotes: (notes: string) => void;
  getNudgesRevealed: () => number;
  incrementNudgesRevealed: () => void;
  getFinalAnswers: () => (number | null)[];
  setFinalAnswer: (qIdx: number, oIdx: number) => void;
  isFinalSubmitted: () => boolean;
  markFinalSubmitted: () => void;
  recordAttempt: (correctCount: number, totalCount: number) => void;
  getReportContext: () => {
    caseData: CaseDictionary;
    completedCount: number;
    totalSections: number;
    finalAnswers: (number | null)[];
    journalNotes: string;
    nudgesRevealed: number;
    totalAttempts: number;
    totalCorrectAttempts: number;
    clipboardTitle: string;
    getElementById: (id: string) => HTMLElement | null;
  } | null;
  bindZoomableImages: (el: HTMLElement) => void;
  refreshWorkspace: () => void;
  updateHeaderStats: () => void;
  showToast: (msg: string) => void;
  esc: (str: unknown) => string;
  openClipboardPage: (data: CaseDictionary, ctx: ClipboardPageContext) => void;
  openEvidenceDrawerPage: (
    data: CaseDictionary,
    ctx: EvidenceDrawerPageContext,
    opts?: { preserveScroll?: boolean }
  ) => void;
  openEvidenceRecordModal: (
    rec: CaseRecord,
    ctx: RecordModalContext,
    opts?: { preserveScroll?: boolean }
  ) => void;
  openReferenceAtlasModal: (
    data: CaseDictionary,
    ctx: AtlasModalContext,
    opts?: { preserveScroll?: boolean }
  ) => void;
  openForumDiscussionModal: (
    data: CaseDictionary,
    ctx: ForumModalContext,
    opts?: { preserveScroll?: boolean }
  ) => void;
  openWorkingJournalModal: (data: CaseDictionary, ctx: JournalModalContext) => void;
  openFinalAssessmentModal: (
    data: CaseDictionary,
    ctx: FinalQuizModalContext,
    opts?: { preserveScroll?: boolean }
  ) => void;
  openMethodologyGuideModal: (ctx: GuideModalContext) => void;
  openPromptPreviewModal: (
    title: string,
    text: string,
    filename: string,
    ctx: Pick<
      GuideModalContext,
      'copyText' | 'downloadText' | 'openModal' | 'closeModal' | 'showToast'
    >
  ) => void;
  buildMarkdownReport: (ctx: ReportContext) => string;
  printCaseReport: (ctx: ReportContext) => void;
  copyText: (text: string, label: string, onToast: (msg: string) => void) => void;
  downloadText: (filename: string, text: string, onToast: (msg: string) => void) => void;
  tutorPrompt: string;
}

function isSameDetailEntry(a: DetailViewEntry | undefined, b: DetailViewEntry): boolean {
  if (!a || a.kind !== b.kind) return false;
  if (a.kind === 'record' && b.kind === 'record') return a.recordId === b.recordId;
  if (a.kind === 'prompt_preview' && b.kind === 'prompt_preview') return a.title === b.title;
  return true;
}

function pushDetailEntry(entry: DetailViewEntry, ctx: ModalControllerContext): void {
  const stack = [...ctx.getDetailStack()];
  const top = stack[stack.length - 1];
  if (isSameDetailEntry(top, entry)) {
    return;
  }
  stack.push(entry);
  ctx.setDetailStack(stack);
}

/**
 * Renders any section as a dedicated full-page view (`#screen-detail`),
 * hiding the underlying home/briefing/workspace screen so scrolling, headers,
 * and persistent highlights behave like a real standalone page.
 */
export function openModal(params: OpenModalParams, ctx: ModalControllerContext): void {
  const {
    scopeKey,
    kicker,
    title,
    provenanceLeft = '',
    provenanceRight = '',
    bodyHtml,
    footerHtml = '',
    showJournalAction = false,
    preserveScroll = false,
  } = params;

  const detailScreen = ctx.getElementById('screen-detail');
  const articleEl = ctx.getElementById('detail-article');
  const bodyEl = ctx.getElementById('modal-body');
  const kickerEl = ctx.getElementById('modal-kicker');
  const titleEl = ctx.getElementById('modal-title');
  const provEl = ctx.getElementById('modal-provenance');
  const footEl = ctx.getElementById('modal-footer');
  const topJournalBtn = ctx.getElementById('detail-top-journal-btn');
  const topStatusEl = ctx.getElementById('detail-top-status');
  if (!detailScreen || !articleEl || !bodyEl || !kickerEl || !titleEl || !provEl || !footEl) {
    return;
  }

  const prevScrollY = preserveScroll && typeof window !== 'undefined' ? window.scrollY : 0;

  // Hide base screens so there is NO background page stealing scroll
  ctx.getElementById('screen-home')?.classList.add('hidden');
  ctx.getElementById('screen-briefing')?.classList.add('hidden');
  ctx.getElementById('screen-workspace')?.classList.add('hidden');

  // Keep investigation header visible when opened from briefing/workspace, hidden when opened from home
  const baseScreen = ctx.getActiveScreen();
  ctx.getElementById('app-header')?.classList.toggle('hidden', baseScreen === 'home');

  kickerEl.textContent = kicker;
  titleEl.textContent = title;
  articleEl.dataset.scopeKey = scopeKey || title;

  if (provenanceLeft || provenanceRight) {
    provEl.innerHTML = `<span>${ctx.esc(provenanceLeft)}</span><span>${ctx.esc(provenanceRight)}</span>`;
    provEl.classList.remove('hidden');
  } else {
    provEl.classList.add('hidden');
  }

  if (topStatusEl) {
    topStatusEl.textContent = provenanceRight || '';
  }

  if (topJournalBtn) {
    const canShowJournal = showJournalAction && Boolean(ctx.getCaseData()) && baseScreen !== 'home';
    topJournalBtn.classList.toggle('hidden', !canShowJournal);
  }

  bodyEl.innerHTML = bodyHtml;
  footEl.innerHTML = footerHtml;
  detailScreen.classList.remove('hidden');

  if (typeof window !== 'undefined') {
    window.scrollTo({ top: prevScrollY, behavior: 'auto' });
  }

  ctx.bindZoomableImages(bodyEl);
  bindCodeCopyButtons(bodyEl, ctx.copyText, ctx.showToast);
  renderMathInElement(bodyEl);
}

function renderEntryWithoutPushing(entry: DetailViewEntry, ctx: ModalControllerContext): void {
  switch (entry.kind) {
    case 'clipboard':
      openClipboardView(ctx, { skipPush: true });
      break;
    case 'record':
      openRecordModal(entry.recordId, ctx, { skipPush: true });
      break;
    case 'evidence_drawer':
      openEvidenceDrawerView(ctx, { skipPush: true });
      break;
    case 'atlas':
      openAtlasModal(ctx, { skipPush: true });
      break;
    case 'forum':
      openForumModal(ctx, { skipPush: true });
      break;
    case 'journal':
      openJournalModal(ctx, { skipPush: true });
      break;
    case 'final_quiz':
      openFinalQuizModal(ctx, { skipPush: true });
      break;
    case 'guide':
      openGuideModal(ctx, { skipPush: true });
      break;
    case 'prompt_preview':
      openPromptPreview(entry.title, entry.text, entry.filename, ctx, { skipPush: true });
      break;
  }
}

/**
 * Navigates Back one step in the dedicated page stack.
 * - If Journal was opened from inside Record 03, Back returns directly to Record 03.
 * - If stack becomes empty, hides `#screen-detail` and restores the active base screen.
 */
export function closeModal(ctx: ModalControllerContext): void {
  const stack = [...ctx.getDetailStack()];
  if (stack.length > 0) {
    stack.pop();
    ctx.setDetailStack(stack);
  }

  if (stack.length > 0) {
    const previous = stack[stack.length - 1];
    renderEntryWithoutPushing(previous, ctx);
    return;
  }

  ctx.getElementById('screen-detail')?.classList.add('hidden');
  const baseScreen = ctx.getActiveScreen();
  if (baseScreen === 'workspace' && ctx.getCaseData()) {
    ctx.refreshWorkspace();
  } else {
    ctx.showScreen(baseScreen);
  }
}

/** Immediately exits all detail pages (used when jumping directly to Home / New Case). */
export function closeAllDetailPages(ctx: ModalControllerContext): void {
  ctx.setDetailStack([]);
  ctx.getElementById('screen-detail')?.classList.add('hidden');
}

export function openClipboardView(
  ctx: ModalControllerContext,
  { skipPush = false } = {}
): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;
  if (!skipPush) pushDetailEntry({ kind: 'clipboard' }, ctx);

  ctx.openClipboardPage(caseData, {
    getElementById: ctx.getElementById,
    getLabels: ctx.getLabels,
    getTotalSections: ctx.getTotalSections,
    isClipboardInspected: ctx.isClipboardInspected,
    markClipboardInspected: ctx.markClipboardInspected,
    openModal: (p: OpenModalParams) => openModal(p, ctx),
    closeModal: () => closeModal(ctx),
    openJournalModal: () => openJournalModal(ctx),
    refreshWorkspace: () => ctx.updateHeaderStats(),
    showToast: ctx.showToast,
  });
}

export function openEvidenceDrawerView(
  ctx: ModalControllerContext,
  { preserveScroll = false, skipPush = false } = {}
): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;
  if (!skipPush) pushDetailEntry({ kind: 'evidence_drawer' }, ctx);

  ctx.openEvidenceDrawerPage(
    caseData,
    {
      getElementById: ctx.getElementById,
      getLabels: ctx.getLabels,
      getAllImages: ctx.getAllCaseImages,
      getAnswers: ctx.getEvidenceDrawerAnswers,
      setAnswers: ctx.setEvidenceDrawerAnswers,
      getFeedback: ctx.getEvidenceDrawerFeedback,
      setFeedback: ctx.setEvidenceDrawerFeedback,
      isCompleted: ctx.isEvidenceDrawerCompleted,
      markCompleted: ctx.markEvidenceDrawerCompleted,
      recordAttempt: ctx.recordAttempt,
      openModal: (p: OpenModalParams) => openModal(p, ctx),
      closeModal: () => closeModal(ctx),
      openJournalModal: () => openJournalModal(ctx),
      refreshWorkspace: () => ctx.updateHeaderStats(),
      showToast: ctx.showToast,
    },
    { preserveScroll }
  );
}

export function openRecordModal(
  recordId: string,
  ctx: ModalControllerContext,
  { preserveScroll = false, skipPush = false } = {}
): void {
  const rec: CaseRecord | undefined = ctx.getCaseData()?.records.find((r) => r.id === recordId);
  if (!rec) return;
  if (!skipPush) pushDetailEntry({ kind: 'record', recordId }, ctx);

  ctx.openEvidenceRecordModal(
    rec,
    {
      getElementById: ctx.getElementById,
      getLabels: ctx.getLabels,
      getImagesForTarget: ctx.getTargetImages,
      getAnswers: ctx.getRecordAnswers,
      setAnswers: ctx.setRecordAnswers,
      getFeedback: ctx.getRecordFeedback,
      setFeedback: ctx.setRecordFeedback,
      isCompleted: (id: string) => ctx.getCompletedRecordIds().has(id),
      markCompleted: ctx.markRecordCompleted,
      recordAttempt: ctx.recordAttempt,
      openModal: (p: OpenModalParams) => openModal(p, ctx),
      closeModal: () => closeModal(ctx),
      openJournalModal: () => openJournalModal(ctx),
      refreshWorkspace: () => ctx.updateHeaderStats(),
      showToast: ctx.showToast,
    },
    { preserveScroll }
  );
}

export function openAtlasModal(
  ctx: ModalControllerContext,
  { preserveScroll = false, skipPush = false } = {}
): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;
  if (!skipPush) pushDetailEntry({ kind: 'atlas' }, ctx);

  ctx.openReferenceAtlasModal(
    caseData,
    {
      getElementById: ctx.getElementById,
      getLabels: ctx.getLabels,
      getImagesForTarget: ctx.getTargetImages,
      getAnswers: ctx.getAtlasAnswers,
      setAnswers: ctx.setAtlasAnswers,
      getFeedback: ctx.getAtlasFeedback,
      setFeedback: ctx.setAtlasFeedback,
      isCompleted: ctx.isAtlasCompleted,
      markCompleted: ctx.markAtlasCompleted,
      recordAttempt: ctx.recordAttempt,
      openModal: (p: OpenModalParams) => openModal(p, ctx),
      closeModal: () => closeModal(ctx),
      openJournalModal: () => openJournalModal(ctx),
      refreshWorkspace: () => ctx.updateHeaderStats(),
      showToast: ctx.showToast,
    },
    { preserveScroll }
  );
}

export function openForumModal(
  ctx: ModalControllerContext,
  { preserveScroll = false, skipPush = false } = {}
): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;
  if (!skipPush) pushDetailEntry({ kind: 'forum' }, ctx);

  ctx.openForumDiscussionModal(
    caseData,
    {
      getElementById: ctx.getElementById,
      getLabels: ctx.getLabels,
      getAnswer: ctx.getForumAnswer,
      setAnswer: ctx.setForumAnswer,
      getFeedback: ctx.getForumFeedback,
      setFeedback: ctx.setForumFeedback,
      isCompleted: ctx.isForumCompleted,
      markCompleted: ctx.markForumCompleted,
      recordAttempt: ctx.recordAttempt,
      openModal: (p: OpenModalParams) => openModal(p, ctx),
      closeModal: () => closeModal(ctx),
      openJournalModal: () => openJournalModal(ctx),
      refreshWorkspace: () => ctx.updateHeaderStats(),
      showToast: ctx.showToast,
    },
    { preserveScroll }
  );
}

export function openJournalModal(
  ctx: ModalControllerContext,
  { skipPush = false } = {}
): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;
  if (!skipPush) pushDetailEntry({ kind: 'journal' }, ctx);

  ctx.openWorkingJournalModal(caseData, {
    getElementById: ctx.getElementById,
    getLabels: ctx.getLabels,
    getCompletedCount: ctx.getCompletedCount,
    getTotalSections: ctx.getTotalSections,
    getCompletedRecordIds: ctx.getCompletedRecordIds,
    getActiveTab: ctx.getJournalTab,
    setActiveTab: ctx.setJournalTab,
    getNotes: ctx.getJournalNotes,
    setNotes: ctx.setJournalNotes,
    getNudgesRevealed: ctx.getNudgesRevealed,
    incrementNudgesRevealed: ctx.incrementNudgesRevealed,
    openModal: (p: OpenModalParams) => openModal(p, ctx),
    closeModal: () => closeModal(ctx),
    refreshWorkspace: () => ctx.updateHeaderStats(),
  });
}

export function openFinalQuizModal(
  ctx: ModalControllerContext,
  { preserveScroll = false, skipPush = false } = {}
): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;
  // Only push onto detail stack if unlocked (otherwise toast returns early)
  const unlocked = ctx.getCompletedCount() >= ctx.getTotalSections();
  if (!skipPush && unlocked) pushDetailEntry({ kind: 'final_quiz' }, ctx);

  ctx.openFinalAssessmentModal(
    caseData,
    {
      getElementById: ctx.getElementById,
      getLabels: ctx.getLabels,
      getCompletedCount: ctx.getCompletedCount,
      getTotalSections: ctx.getTotalSections,
      getAnswers: ctx.getFinalAnswers,
      setAnswer: ctx.setFinalAnswer,
      isSubmitted: ctx.isFinalSubmitted,
      markSubmitted: (correctCount: number, totalCount: number) => {
        ctx.markFinalSubmitted();
        ctx.recordAttempt(correctCount, totalCount);
      },
      getReportContext: ctx.getReportContext,
      buildMarkdownReport: ctx.buildMarkdownReport,
      printCaseReport: ctx.printCaseReport,
      downloadText: ctx.downloadText,
      openModal: (p: OpenModalParams) => openModal(p, ctx),
      closeModal: () => closeModal(ctx),
      openJournalModal: () => openJournalModal(ctx),
      updateHeaderStats: ctx.updateHeaderStats,
      showToast: ctx.showToast,
    },
    { preserveScroll }
  );
}

export function openGuideModal(
  ctx: ModalControllerContext,
  { skipPush = false } = {}
): void {
  if (!skipPush) pushDetailEntry({ kind: 'guide' }, ctx);

  ctx.openMethodologyGuideModal({
    tutorPrompt: ctx.tutorPrompt,
    copyText: ctx.copyText,
    downloadText: ctx.downloadText,
    openModal: (p: OpenModalParams) => openModal(p, ctx),
    closeModal: () => closeModal(ctx),
    showToast: ctx.showToast,
  });
}

export function openPromptPreview(
  title: string,
  text: string,
  filename: string,
  ctx: ModalControllerContext,
  { skipPush = false } = {}
): void {
  if (!skipPush) pushDetailEntry({ kind: 'prompt_preview', title, text, filename }, ctx);

  ctx.openPromptPreviewModal(title, text, filename, {
    copyText: ctx.copyText,
    downloadText: ctx.downloadText,
    openModal: (p: OpenModalParams) => openModal(p, ctx),
    closeModal: () => closeModal(ctx),
    showToast: ctx.showToast,
  });
}
