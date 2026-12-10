import type { CaseDictionary, CaseRecord, UploadedImageItem } from '@/types/case';
import type { MasteryFeedback, RecordModalContext } from '@/lib/recordModal';
import type { AtlasModalContext } from '@/lib/atlasModal';
import type { ForumModalContext } from '@/lib/forumModal';
import type { JournalModalContext, JournalTab } from '@/lib/journalModal';
import type { FinalQuizModalContext } from '@/lib/finalQuizModal';
import type { GuideModalContext } from '@/lib/guideModal';
import type { ReportContext } from '@/lib/reportGenerator';
import { bindCodeCopyButtons } from '@/lib/blockRenderer';
import { renderMathInElement } from '@/lib/mathRenderer';

export interface OpenModalParams {
  kicker: string;
  title: string;
  provenanceLeft?: string;
  provenanceRight?: string;
  bodyHtml: string;
  footerHtml?: string;
  preserveScroll?: boolean;
}

export interface ModalControllerContext {
  getElementById: (id: string) => HTMLElement | null;
  getCaseData: () => CaseDictionary | null;
  getLabels: () => {
    clipboard_title: string;
    clipboard_badge: string;
    records_heading: string;
    record_modal_kicker: string;
    practitioner_note_title: string;
    atlas_title: string;
    forum_title: string;
    journal_title: string;
    final_quiz_title: string;
  };
  getCompletedCount: () => number;
  getTotalSections: () => number;
  getCompletedRecordIds: () => Set<string>;
  getTargetImages: (target: string) => Array<{ id: string; title?: string; caption?: string; file: UploadedImageItem | null }>;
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
  openEvidenceRecordModal: (rec: CaseRecord, ctx: RecordModalContext, opts?: { preserveScroll?: boolean }) => void;
  openReferenceAtlasModal: (data: CaseDictionary, ctx: AtlasModalContext, opts?: { preserveScroll?: boolean }) => void;
  openForumDiscussionModal: (data: CaseDictionary, ctx: ForumModalContext, opts?: { preserveScroll?: boolean }) => void;
  openWorkingJournalModal: (data: CaseDictionary, ctx: JournalModalContext) => void;
  openFinalAssessmentModal: (data: CaseDictionary, ctx: FinalQuizModalContext, opts?: { preserveScroll?: boolean }) => void;
  openMethodologyGuideModal: (ctx: GuideModalContext) => void;
  openPromptPreviewModal: (
    title: string,
    text: string,
    filename: string,
    ctx: Pick<GuideModalContext, 'copyText' | 'downloadText' | 'openModal' | 'closeModal' | 'showToast'>
  ) => void;
  buildMarkdownReport: (ctx: ReportContext) => string;
  printCaseReport: (ctx: ReportContext) => void;
  copyText: (text: string, label: string, onToast: (msg: string) => void) => void;
  downloadText: (filename: string, text: string, onToast: (msg: string) => void) => void;
  tutorPrompt: string;
}

export function openModal(params: OpenModalParams, ctx: ModalControllerContext): void {
  const {
    kicker,
    title,
    provenanceLeft = '',
    provenanceRight = '',
    bodyHtml,
    footerHtml = '',
    preserveScroll = false,
  } = params;

  const bodyEl = ctx.getElementById('modal-body');
  const kickerEl = ctx.getElementById('modal-kicker');
  const titleEl = ctx.getElementById('modal-title');
  const provEl = ctx.getElementById('modal-provenance');
  const footEl = ctx.getElementById('modal-footer');
  const backdrop = ctx.getElementById('modal-backdrop');
  if (!bodyEl || !kickerEl || !titleEl || !provEl || !footEl || !backdrop) return;

  const prevScroll = preserveScroll ? bodyEl.scrollTop : 0;
  kickerEl.textContent = kicker;
  titleEl.textContent = title;
  if (provenanceLeft || provenanceRight) {
    provEl.innerHTML = `<span>${ctx.esc(provenanceLeft)}</span><span>${ctx.esc(provenanceRight)}</span>`;
    provEl.classList.remove('hidden');
  } else {
    provEl.classList.add('hidden');
  }
  bodyEl.innerHTML = bodyHtml;
  footEl.innerHTML = footerHtml;
  backdrop.classList.remove('hidden');
  bodyEl.scrollTop = prevScroll;
  ctx.bindZoomableImages(bodyEl);
  bindCodeCopyButtons(bodyEl, ctx.copyText, ctx.showToast);
  renderMathInElement(bodyEl);
}

export function closeModal(ctx: ModalControllerContext): void {
  ctx.getElementById('modal-backdrop')?.classList.add('hidden');
}

export function openRecordModal(
  recordId: string,
  ctx: ModalControllerContext,
  { preserveScroll = false } = {}
): void {
  const rec: CaseRecord | undefined = ctx.getCaseData()?.records.find((r) => r.id === recordId);
  if (!rec) return;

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
      refreshWorkspace: ctx.refreshWorkspace,
      showToast: ctx.showToast,
    },
    { preserveScroll }
  );
}

export function openAtlasModal(ctx: ModalControllerContext, { preserveScroll = false } = {}): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;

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
      refreshWorkspace: ctx.refreshWorkspace,
      showToast: ctx.showToast,
    },
    { preserveScroll }
  );
}

export function openForumModal(ctx: ModalControllerContext, { preserveScroll = false } = {}): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;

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
      refreshWorkspace: ctx.refreshWorkspace,
      showToast: ctx.showToast,
    },
    { preserveScroll }
  );
}

export function openJournalModal(ctx: ModalControllerContext): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;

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
    refreshWorkspace: ctx.refreshWorkspace,
  });
}

export function openFinalQuizModal(ctx: ModalControllerContext, { preserveScroll = false } = {}): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;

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

export function openGuideModal(ctx: ModalControllerContext): void {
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
  ctx: ModalControllerContext
): void {
  ctx.openPromptPreviewModal(title, text, filename, {
    copyText: ctx.copyText,
    downloadText: ctx.downloadText,
    openModal: (p: OpenModalParams) => openModal(p, ctx),
    closeModal: () => closeModal(ctx),
    showToast: ctx.showToast,
  });
}