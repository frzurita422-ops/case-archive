import type { CaseDictionary, ThemeId } from '@/types/case';
import { isValidThemeId } from '@/lib/themeManager';

export interface EventBindingsContext {
  getElementById: (id: string) => HTMLElement | null;
  getCaseData: () => CaseDictionary | null;
  setCaseData: (data: CaseDictionary | null) => void;
  isClipboardInspected: () => boolean;
  setClipboardInspected: (inspected: boolean) => void;
  isClipboardOpen: () => boolean;
  setClipboardOpen: (open: boolean) => void;
  getTotalSections: () => number;
  getNudgesRevealed: () => number;
  incrementNudgesRevealed: () => void;
  setSkipImages: (skip: boolean) => void;
  selectTheme: (themeId: ThemeId) => void;
  resetProgressState: () => void;
  updateLaunchButtonState: () => void;
  handleParseDictionary: () => void;
  loadJsonFile: (file: File) => void;
  renderBriefingScreen: () => void;
  renderWorkspace: () => void;
  showScreen: (name: 'home' | 'briefing' | 'workspace') => void;
  openGuideModal: () => void;
  openPromptPreview: (title: string, text: string, filename: string) => void;
  openJournalModal: () => void;
  openAtlasModal: (opts?: { preserveScroll?: boolean }) => void;
  openForumModal: (opts?: { preserveScroll?: boolean }) => void;
  openFinalQuizModal: (opts?: { preserveScroll?: boolean }) => void;
  closeModal: () => void;
  copyText: (text: string, label: string, onToast: (msg: string) => void) => void;
  downloadText: (filename: string, text: string, onToast: (msg: string) => void) => void;
  showToast: (msg: string) => void;
  dictionaryGeneratorPrompt: string;
  tutorScreensharePrompt: string;
}

export function bindAppEvents(ctx: EventBindingsContext): () => void {
  const $ = ctx.getElementById;
  const showToast = ctx.showToast;

  // AbortController ensures EVERY DOM & document listener is cleanly removed
  // when React StrictMode unmounts/remounts in Next.js dev mode.
  const controller = new AbortController();
  const { signal } = controller;

  $('btn-copy-dict-prompt')?.addEventListener(
    'click',
    () => ctx.copyText(ctx.dictionaryGeneratorPrompt, 'Dictionary generator prompt', showToast),
    { signal }
  );
  $('btn-dl-dict-prompt')?.addEventListener(
    'click',
    () => ctx.downloadText('case-dictionary-generator-prompt.txt', ctx.dictionaryGeneratorPrompt, showToast),
    { signal }
  );
  $('btn-preview-dict-prompt')?.addEventListener(
    'click',
    () =>
      ctx.openPromptPreview(
        'Case Dictionary Generator Prompt',
        ctx.dictionaryGeneratorPrompt,
        'case-dictionary-generator-prompt.txt'
      ),
    { signal }
  );

  $('btn-copy-tutor-prompt')?.addEventListener(
    'click',
    () => ctx.copyText(ctx.tutorScreensharePrompt, 'Screen-share tutor prompt', showToast),
    { signal }
  );
  $('btn-dl-tutor-prompt')?.addEventListener(
    'click',
    () => ctx.downloadText('gemini-screenshare-tutor-prompt.txt', ctx.tutorScreensharePrompt, showToast),
    { signal }
  );
  $('btn-preview-tutor-prompt')?.addEventListener(
    'click',
    () =>
      ctx.openPromptPreview(
        'Gemini Tutor Screen-Share Prompt',
        ctx.tutorScreensharePrompt,
        'gemini-screenshare-tutor-prompt.txt'
      ),
    { signal }
  );

  $('btn-open-guide')?.addEventListener('click', ctx.openGuideModal, { signal });
  $('btn-hdr-guide')?.addEventListener('click', ctx.openGuideModal, { signal });

  $('btn-parse-json')?.addEventListener('click', ctx.handleParseDictionary, { signal });
  const jsonFileInput = $('json-file-input') as HTMLInputElement | null;
  jsonFileInput?.addEventListener(
    'change',
    (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) ctx.loadJsonFile(file);
      (e.target as HTMLInputElement).value = '';
    },
    { signal }
  );

  const jsonInputEl = $('json-input') as HTMLTextAreaElement | null;
  jsonInputEl?.addEventListener(
    'dragover',
    (e) => {
      e.preventDefault();
      jsonInputEl.classList.add('dragover');
    },
    { signal }
  );
  jsonInputEl?.addEventListener('dragleave', () => jsonInputEl.classList.remove('dragover'), { signal });
  jsonInputEl?.addEventListener(
    'drop',
    (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        e.preventDefault();
        jsonInputEl.classList.remove('dragover');
        ctx.loadJsonFile(file);
      }
    },
    { signal }
  );

  $('btn-clear-json')?.addEventListener(
    'click',
    () => {
      if (jsonInputEl) jsonInputEl.value = '';
      $('parse-feedback')?.classList.add('hidden');
      $('parsed-summary')?.classList.add('hidden');
      $('image-upload-card')?.classList.add('hidden');
      if ($('dict-status-pill')) $('dict-status-pill')!.textContent = 'AWAITING INPUT';
      ctx.resetProgressState();
      ctx.setCaseData(null);
    },
    { signal }
  );

  $('toggle-skip-images')?.addEventListener(
    'change',
    (e) => {
      ctx.setSkipImages((e.target as HTMLInputElement).checked);
      ctx.updateLaunchButtonState();
    },
    { signal }
  );

  const bindThemeSelect = (id: string) => {
    $(id)?.addEventListener(
      'change',
      (e) => {
        const val = (e.target as HTMLSelectElement).value;
        if (isValidThemeId(val)) {
          ctx.selectTheme(val);
        }
      },
      { signal }
    );
  };
  bindThemeSelect('hdr-theme-select');
  bindThemeSelect('home-theme-select');

  $('btn-launch-case')?.addEventListener('click', () => ctx.getCaseData() && ctx.renderBriefingScreen(), { signal });
  $('btn-enter-workspace')?.addEventListener('click', ctx.renderWorkspace, { signal });
  $('btn-return-home')?.addEventListener(
    'click',
    () => {
      ctx.closeModal();
      ctx.showScreen('home');
    },
    { signal }
  );
  $('btn-new-case')?.addEventListener(
    'click',
    () => {
      ctx.closeModal();
      ctx.showScreen('home');
    },
    { signal }
  );

  $('btn-toggle-clipboard')?.addEventListener(
    'click',
    () => {
      const nextOpen = !ctx.isClipboardOpen();
      ctx.setClipboardOpen(nextOpen);
      if (nextOpen && !ctx.isClipboardInspected()) {
        ctx.setClipboardInspected(true);
        showToast(`Case clipboard inspected (1/${ctx.getTotalSections()}).`);
      }
      ctx.renderWorkspace();
    },
    { signal }
  );

  $('btn-sidebar-nudge')?.addEventListener(
    'click',
    () => {
      const nudges = ctx.getCaseData()?.journal?.nudges || [];
      if (ctx.getNudgesRevealed() < nudges.length) {
        ctx.incrementNudgesRevealed();
        ctx.renderWorkspace();
      } else {
        showToast('All available nudges have been revealed.');
      }
    },
    { signal }
  );

  $('dock-journal')?.addEventListener('click', ctx.openJournalModal, { signal });
  $('dock-atlas')?.addEventListener('click', () => ctx.openAtlasModal(), { signal });
  $('dock-forum')?.addEventListener('click', () => ctx.openForumModal(), { signal });
  $('dock-final-quiz')?.addEventListener('click', () => ctx.openFinalQuizModal(), { signal });

  $('modal-close-btn')?.addEventListener('click', ctx.closeModal, { signal });
  $('modal-backdrop')?.addEventListener('click', (e) => e.target === $('modal-backdrop') && ctx.closeModal(), {
    signal,
  });
  $('lightbox-close')?.addEventListener('click', () => $('lightbox')?.classList.add('hidden'), { signal });
  $('lightbox')?.addEventListener('click', (e) => e.target === $('lightbox') && $('lightbox')?.classList.add('hidden'), {
    signal,
  });

  const handleKeyDown = (e: KeyboardEvent) => {
    const lb = $('lightbox');
    const mb = $('modal-backdrop');
    const ws = $('screen-workspace');
    if (e.key === 'Escape') {
      if (lb && !lb.classList.contains('hidden')) lb.classList.add('hidden');
      else if (mb && !mb.classList.contains('hidden')) ctx.closeModal();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || !ws || ws.classList.contains('hidden')) return;
    if (e.key.toLowerCase() === 'j') ctx.openJournalModal();
    if (e.key.toLowerCase() === 'g') ctx.openAtlasModal();
    if (e.key.toLowerCase() === 'f') ctx.openForumModal();
  };

  document.addEventListener('keydown', handleKeyDown, { signal });
  return () => controller.abort();
}
