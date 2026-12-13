import type { CaseDictionary, ThemeId } from '@/types/case';
import type { AppState } from '@/lib/stateStore';
import { applyTheme, renderThemePicker } from '@/lib/themeManager';
import { loadGlobalTheme } from '@/lib/globalTheme';
import { consumeLibraryQueryParam } from '@/lib/libraryLoader';
import { createDoubleBackExitGuard } from '@/lib/backGuard';
import { clearSavedSession, restoreSessionIntoState, saveSession } from '@/lib/sessionStorage';
import type { ImageSlotContext } from '@/lib/imageSlots';
import type { DictionaryLoaderContext } from '@/lib/dictionaryLoader';
import type { WorkspaceRendererContext } from '@/lib/workspaceRenderer';
import type { DetailViewEntry, ModalControllerContext, OpenModalParams } from '@/lib/modalController';
import type { EventBindingsContext } from '@/lib/eventBindings';
import {
  getAllCaseImages,
  getImagesForTarget,
  renderImageUploadPanel,
  updateLaunchButtonState,
} from '@/lib/imageSlots';
import { handleParseDictionary, loadJsonFile } from '@/lib/dictionaryLoader';
import { renderPlateCard } from '@/lib/plateRenderer';
import { renderBriefingScreen, renderWorkspace, updateHeaderStats } from '@/lib/workspaceRenderer';
import {
  closeAllDetailPages,
  closeModal,
  openAtlasModal,
  openClipboardView,
  openEvidenceDrawerView,
  openFinalQuizModal,
  openForumModal,
  openGuideModal,
  openJournalModal,
  openModal,
  openPromptPreview,
  openRecordModal,
} from '@/lib/modalController';
import { bindAppEvents } from '@/lib/eventBindings';
import { sanitizeAndParseAiJson, shuffleAllCaseQuizzes, validateDictionary } from '@/lib/caseParser';
import { copyText, downloadText, esc, targetDisplayName } from '@/lib/formatters';
import { buildMarkdownReport, printCaseReport } from '@/lib/reportGenerator';
import { openClipboardPage } from '@/lib/clipboardPage';
import { openEvidenceDrawerPage } from '@/lib/evidenceDrawerPage';
import { openEvidenceRecordModal } from '@/lib/recordModal';
import { openReferenceAtlasModal } from '@/lib/atlasModal';
import { openForumDiscussionModal } from '@/lib/forumModal';
import { openWorkingJournalModal } from '@/lib/journalModal';
import { openFinalAssessmentModal } from '@/lib/finalQuizModal';
import { openMethodologyGuideModal, openPromptPreviewModal } from '@/lib/guideModal';
import {
  getArchiveLabels,
  getCompletedItemCount,
  getTotalSectionCount,
  resetAppProgress,
} from '@/lib/stateStore';

export interface HomePageRuntime {
  showToast: (msg: string) => void;
  bindEvents: () => () => void;
}

export function createHomePageRuntime(
  state: AppState,
  getElementById: (id: string) => HTMLElement | null,
  prompts: { dictionaryGeneratorPrompt: string; tutorScreensharePrompt: string }
): HomePageRuntime {
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let detailStack: DetailViewEntry[] = [];

  const showToast = (msg: string, durationMs = 2600, variant: 'default' | 'warn' = 'default') => {
    const el = getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('toast-warn', variant === 'warn');
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('hidden');
      el.classList.remove('toast-warn');
    }, durationMs);
  };

  const hideToast = () => {
    const el = getElementById('toast');
    if (!el) return;
    if (toastTimer) clearTimeout(toastTimer);
    el.classList.add('hidden');
    el.classList.remove('toast-warn');
  };

  let backGuard: ReturnType<typeof createDoubleBackExitGuard> | null = null;

  const getCompletedCount = () => getCompletedItemCount(state);
  const getTotalSections = () => getTotalSectionCount(state);
  const getLabels = () => getArchiveLabels(state);
  const getTargetImages = (target: string) => getImagesForTarget(state.caseData, state.uploadedImages, target);
  const getAllImages = () => getAllCaseImages(state.caseData, state.uploadedImages);
  const persist = () => saveSession(state);
  const resetProgressState = () => {
    detailStack = [];
    resetAppProgress(state, getElementById);
    persist();
  };

  const selectTheme = (themeId: ThemeId) => {
    applyTheme(themeId, getElementById, (chosen) => {
      state.theme = chosen;
      persist();
    });
  };

  const bindZoomableImages = (el: HTMLElement) => {
    el.querySelectorAll<HTMLImageElement>('.zoomable-img').forEach((img) => {
      img.addEventListener('click', () => {
        const lbImg = getElementById('lightbox-img') as HTMLImageElement | null;
        const lbCap = getElementById('lightbox-caption');
        const lb = getElementById('lightbox');
        if (lbImg && lbCap && lb) {
          lbImg.src = img.src;
          lbCap.textContent = img.dataset.caption || img.alt || '';
          lb.classList.remove('hidden');
        }
      });
    });
  };

  const showScreen = (name: 'home' | 'briefing' | 'workspace') => {
    state.activeScreen = name;
    getElementById('screen-detail')?.classList.add('hidden');
    getElementById('screen-home')?.classList.toggle('hidden', name !== 'home');
    getElementById('app-header')?.classList.toggle('hidden', name === 'home');
    getElementById('screen-briefing')?.classList.toggle('hidden', name !== 'briefing');
    getElementById('screen-workspace')?.classList.toggle('hidden', name !== 'workspace');
    backGuard?.sync();
    persist();
  };

  const imageSlotCtx: ImageSlotContext = {
    getElementById,
    getCaseData: () => state.caseData,
    getUploadedImages: () => state.uploadedImages,
    setUploadedImage: (slotId, item) => {
      if (item) state.uploadedImages[slotId] = item;
      else delete state.uploadedImages[slotId];
      persist();
    },
    isSkipImages: () => state.skipImages,
    setSkipImages: (skip) => {
      state.skipImages = skip;
      persist();
    },
    esc,
    targetDisplayName,
    copyText,
    showToast,
  };

  const dictionaryLoaderCtx: DictionaryLoaderContext = {
    getElementById,
    getCaseData: () => state.caseData,
    setCaseData: (data) => {
      state.caseData = data;
      persist();
    },
    setAtlasAnswers: (answers) => {
      state.atlasAnswers = answers;
      persist();
    },
    setFinalAnswers: (answers) => {
      state.finalAnswers = answers;
      persist();
    },
    resetProgressState,
    renderImageUploadPanel: () => renderImageUploadPanel(imageSlotCtx),
    sanitizeAndParseAiJson,
    validateDictionary,
    shuffleAllCaseQuizzes,
    esc,
    showToast,
  };

  const workspaceRendererCtx: WorkspaceRendererContext = {
    getElementById,
    getCaseData: () => state.caseData,
    getLabels,
    getCompletedCount,
    getTotalSections,
    getCompletedRecordIds: () => state.completedRecords,
    isClipboardInspected: () => state.clipboardInspected,
    isAtlasCompleted: () => state.atlasCompleted,
    isForumCompleted: () => state.forumCompleted,
    isEvidenceDrawerCompleted: () => state.evidenceDrawerCompleted,
    getNudgesRevealed: () => state.nudgesRevealed,
    getTotalAttempts: () => state.totalAttempts,
    getTotalCorrectAttempts: () => state.totalCorrectAttempts,
    renderPlateCard: (containerEl, mode = 'interactive') =>
      renderPlateCard(
        containerEl,
        {
          getCaseData: () => state.caseData,
          getSlideIndex: () => state.presentationSlideIndex,
          setSlideIndex: (idx) => {
            state.presentationSlideIndex = idx;
            persist();
          },
          getPresentationAnswer: () => state.presentationAnswer,
          setPresentationAnswer: (oIdx) => {
            state.presentationAnswer = oIdx;
            persist();
          },
          getPresentationFeedback: () => state.presentationFeedback,
          setPresentationFeedback: (fb) => {
            state.presentationFeedback = fb;
            persist();
          },
          isPresentationCompleted: () => state.presentationCompleted,
          markPresentationCompleted: () => {
            state.presentationCompleted = true;
            persist();
          },
          recordAttempt: (correctCount, totalCount) => {
            state.totalAttempts += totalCount;
            state.totalCorrectAttempts += correctCount;
            persist();
          },
          updateHeaderStats: () => updateHeaderStats(workspaceRendererCtx),
          showToast,
          esc,
        },
        mode
      ),
    openRecordModal: (recordId, opts) => openRecordModal(recordId, modalControllerCtx, opts),
    showScreen,
    esc,
  };

  const modalControllerCtx: ModalControllerContext = {
    getElementById,
    getActiveScreen: () => state.activeScreen,
    showScreen,
    getDetailStack: () => detailStack,
    setDetailStack: (nextStack) => {
      detailStack = nextStack;
    },
    getCaseData: () => state.caseData,
    getLabels,
    getCompletedCount,
    getTotalSections,
    getCompletedRecordIds: () => state.completedRecords,
    isClipboardInspected: () => state.clipboardInspected,
    markClipboardInspected: () => {
      state.clipboardInspected = true;
      persist();
    },
    getTargetImages,
    getAllCaseImages: getAllImages,
    getRecordAnswers: (id) => state.recordAnswers[id] || [],
    setRecordAnswers: (id, ans) => {
      state.recordAnswers[id] = ans;
      persist();
    },
    getRecordFeedback: (id) => state.recordFeedback[id],
    setRecordFeedback: (id, fb) => {
      state.recordFeedback[id] = fb;
      persist();
    },
    markRecordCompleted: (id) => {
      state.completedRecords.add(id);
      persist();
    },
    getAtlasAnswers: () => state.atlasAnswers,
    setAtlasAnswers: (ans) => {
      state.atlasAnswers = ans;
      persist();
    },
    getAtlasFeedback: () => state.atlasFeedback,
    setAtlasFeedback: (fb) => {
      state.atlasFeedback = fb;
      persist();
    },
    isAtlasCompleted: () => state.atlasCompleted,
    markAtlasCompleted: () => {
      state.atlasCompleted = true;
      persist();
    },
    getForumAnswer: () => state.forumAnswer,
    setForumAnswer: (optIdx) => {
      state.forumAnswer = optIdx;
      persist();
    },
    getForumFeedback: () => state.forumFeedback,
    setForumFeedback: (fb) => {
      state.forumFeedback = fb;
      persist();
    },
    isForumCompleted: () => state.forumCompleted,
    markForumCompleted: () => {
      state.forumCompleted = true;
      persist();
    },
    getEvidenceDrawerAnswers: () => state.evidenceDrawerAnswers,
    setEvidenceDrawerAnswers: (ans) => {
      state.evidenceDrawerAnswers = ans;
      persist();
    },
    getEvidenceDrawerFeedback: () => state.evidenceDrawerFeedback,
    setEvidenceDrawerFeedback: (fb) => {
      state.evidenceDrawerFeedback = fb;
      persist();
    },
    isEvidenceDrawerCompleted: () => state.evidenceDrawerCompleted,
    markEvidenceDrawerCompleted: () => {
      state.evidenceDrawerCompleted = true;
      persist();
    },
    getJournalTab: () => state.journalTab,
    setJournalTab: (tab) => {
      state.journalTab = tab;
      persist();
    },
    getJournalNotes: () => state.journalNotes,
    setJournalNotes: (notes) => {
      state.journalNotes = notes;
      persist();
    },
    getNudgesRevealed: () => state.nudgesRevealed,
    incrementNudgesRevealed: () => {
      state.nudgesRevealed += 1;
      persist();
    },
    getFinalAnswers: () => state.finalAnswers,
    setFinalAnswer: (qIdx, oIdx) => {
      state.finalAnswers[qIdx] = oIdx;
      persist();
    },
    isFinalSubmitted: () => state.finalSubmitted,
    markFinalSubmitted: () => {
      state.finalSubmitted = true;
      persist();
    },
    recordAttempt: (correctCount, totalCount) => {
      state.totalAttempts += totalCount;
      state.totalCorrectAttempts += correctCount;
      persist();
    },
    getReportContext: () =>
      state.caseData
        ? {
            caseData: state.caseData,
            completedCount: getCompletedCount(),
            totalSections: getTotalSections(),
            finalAnswers: state.finalAnswers,
            journalNotes: state.journalNotes,
            nudgesRevealed: state.nudgesRevealed,
            totalAttempts: state.totalAttempts,
            totalCorrectAttempts: state.totalCorrectAttempts,
            clipboardTitle: getLabels().clipboard_title,
            getElementById,
          }
        : null,
    bindZoomableImages,
    refreshWorkspace: () => renderWorkspace(workspaceRendererCtx),
    updateHeaderStats: () => updateHeaderStats(workspaceRendererCtx),
    showToast,
    esc,
    openClipboardPage,
    openEvidenceDrawerPage,
    openEvidenceRecordModal,
    openReferenceAtlasModal,
    openForumDiscussionModal,
    openWorkingJournalModal,
    openFinalAssessmentModal,
    openMethodologyGuideModal,
    openPromptPreviewModal,
    buildMarkdownReport,
    printCaseReport,
    copyText,
    downloadText,
    tutorPrompt: prompts.tutorScreensharePrompt,
  };

  const eventBindingsCtx: EventBindingsContext = {
    getElementById,
    getCaseData: () => state.caseData,
    setCaseData: (data: CaseDictionary | null) => {
      state.caseData = data;
      if (!data) clearSavedSession();
      else persist();
    },
    getTotalSections,
    getNudgesRevealed: () => state.nudgesRevealed,
    incrementNudgesRevealed: () => {
      state.nudgesRevealed += 1;
      persist();
    },
    setSkipImages: (skip) => {
      state.skipImages = skip;
      persist();
    },
    selectTheme,
    resetProgressState,
    updateLaunchButtonState: () => updateLaunchButtonState(imageSlotCtx),
    handleParseDictionary: () => handleParseDictionary(dictionaryLoaderCtx),
    loadJsonFile: (file) => loadJsonFile(file, dictionaryLoaderCtx),
    renderBriefingScreen: () => renderBriefingScreen(workspaceRendererCtx),
    renderWorkspace: () => renderWorkspace(workspaceRendererCtx),
    showScreen,
    openClipboardView: () => openClipboardView(modalControllerCtx),
    openEvidenceDrawerView: (opts) => openEvidenceDrawerView(modalControllerCtx, opts),
    openGuideModal: () => openGuideModal(modalControllerCtx),
    openPromptPreview: (title, text, filename) => openPromptPreview(title, text, filename, modalControllerCtx),
    openJournalModal: () => openJournalModal(modalControllerCtx),
    openAtlasModal: (opts) => openAtlasModal(modalControllerCtx, opts),
    openForumModal: (opts) => openForumModal(modalControllerCtx, opts),
    openFinalQuizModal: (opts) => openFinalQuizModal(modalControllerCtx, opts),
    closeModal: () => closeModal(modalControllerCtx),
    closeAllDetailPages: () => closeAllDetailPages(modalControllerCtx),
    copyText,
    downloadText,
    showToast,
    dictionaryGeneratorPrompt: prompts.dictionaryGeneratorPrompt,
    tutorScreensharePrompt: prompts.tutorScreensharePrompt,
  };

  const hydrateHomeFromRestoredCase = () => {
    const d = state.caseData;
    if (!d) return;

    const pill = getElementById('dict-status-pill');
    const feedback = getElementById('parse-feedback');
    const summary = getElementById('parsed-summary');
    const uploadCard = getElementById('image-upload-card');
    const skipToggle = getElementById('toggle-skip-images') as HTMLInputElement | null;

    if (skipToggle) skipToggle.checked = state.skipImages;
    if (pill) pill.textContent = 'SESSION RESTORED';
    if (feedback) {
      feedback.className = 'status-banner success';
      feedback.innerHTML = `Active session: <strong>${esc(d.case_briefing.title)}</strong> (${esc(d.archive_meta?.domain || 'General Study')}).`;
      feedback.classList.remove('hidden');
    }
    if (summary) {
      const recordMcqTotal = d.records.reduce((sum, r) => sum + (r.quiz?.length || 0), 0);
      const presMcqTotal = d.presentation?.quiz ? 1 : 0;
      const forumMcqTotal = d.forum?.quiz ? 1 : 0;
      const drawerMcqTotal = d.evidence_drawer?.quiz?.length || 0;
      const totalMcqs =
        recordMcqTotal +
        presMcqTotal +
        forumMcqTotal +
        drawerMcqTotal +
        d.atlas.quiz.length +
        d.final_quiz.questions.length;
      summary.innerHTML = `
        <div class="metric-cell"><span class="micro-label">DOMAIN</span><div class="metric-val">${esc(d.archive_meta?.domain || 'General')}</div></div>
        <div class="metric-cell"><span class="micro-label">RECORDS</span><div class="metric-val">${d.records.length}</div></div>
        <div class="metric-cell"><span class="micro-label">TOTAL MCQS</span><div class="metric-val">${totalMcqs}</div></div>
        <div class="metric-cell"><span class="micro-label">IMAGES REQUESTED</span><div class="metric-val">${(d.image_requests || []).length}</div></div>
      `;
      summary.classList.remove('hidden');
    }
    renderImageUploadPanel(imageSlotCtx);
    uploadCard?.classList.remove('hidden');
  };

  return {
    showToast,
    bindEvents: () => {
      backGuard = createDoubleBackExitGuard({
        isActive: () =>
          Boolean(state.caseData) &&
          (state.activeScreen === 'briefing' || state.activeScreen === 'workspace'),
        onWarn: (msg, durationMs) => showToast(msg, durationMs, 'warn'),
        onClearWarn: hideToast,
      });

      const restored = restoreSessionIntoState(state);
      state.theme = loadGlobalTheme(state.theme);
      renderThemePicker(state.theme, getElementById, selectTheme);
      applyTheme(state.theme, getElementById);

      if (restored && state.caseData) {
        hydrateHomeFromRestoredCase();
        if (state.activeScreen === 'workspace') {
          renderWorkspace(workspaceRendererCtx);
        } else if (state.activeScreen === 'briefing') {
          renderBriefingScreen(workspaceRendererCtx);
        } else {
          showScreen('home');
        }
      }
      backGuard.sync();

      const cleanup = bindAppEvents(eventBindingsCtx);

      // Auto-load & validate if navigated from 📚 Demo Library (?library=<slug>)
      void consumeLibraryQueryParam('case-study')
        .then((loaded) => {
          if (!loaded) return;
          showScreen('home');
          const textarea = getElementById('json-input') as HTMLTextAreaElement | null;
          if (textarea) textarea.value = loaded.rawJson;
          handleParseDictionary(dictionaryLoaderCtx);
          showToast(`Loaded "${loaded.item.title}" from Library — ready to launch!`);
          const fb = getElementById('parse-feedback');
          fb?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        })
        .catch(() => {
          showToast('Could not load demo file from Library.');
        });

      return () => {
        backGuard?.destroy();
        backGuard = null;
        cleanup();
      };
    },
  };
}

export type { OpenModalParams };
export { openModal };