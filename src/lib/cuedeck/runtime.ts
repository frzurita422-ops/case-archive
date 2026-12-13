import type {
  CueDeckAnnotTool,
  CueDeckBgPreset,
  CueDeckImageFilter,
  CueDeckMemeFilter,
  CueDeckMotion,
  CueDeckOrientation,
  CueDeckRevealStyle,
  CueDeckSlide,
  CueDeckSlideMode,
  CueDeckState,
  CueDeckThemeId,
  CueDeckTransition,
  CueDeckTransitionSpeed,
  CueDeckView,
} from '@/types/cuedeck';
import {
  CUEDECK_GENERATOR_PROMPT,
  CUEDECK_SAMPLE_VIDEO,
  CUEDECK_THEMES,
} from '@/lib/cuedeck/promptsAndSample';
import { BUILTIN_MEMES, getMemeSvgById } from '@/lib/cuedeck/memeLibrary';
import {
  clearCueDeckSessionStorage,
  dbClear,
  dbDelete,
  dbGetAllList,
  dbGetAllMap,
  dbPut,
  loadCueDeckSession,
  saveCueDeckSession,
} from '@/lib/cuedeck/storage';
import {
  buildCueDeckBundleJson,
  buildCueDeckMarkdown,
  countWords,
  downloadTextFile,
  escapeHtml,
  formatHighlights,
  formatTime,
  sanitizeAndParseCueDeckJson,
} from '@/lib/cuedeck/parser';
import { buildStageHtml, isLightBgSlide, MODE_LABELS } from '@/lib/cuedeck/stageRenderer';
import { createCueDeckAnnotationController } from '@/lib/cuedeck/annotationEngine';
import { loadGlobalTheme, saveGlobalTheme } from '@/lib/globalTheme';
import { consumeLibraryQueryParam } from '@/lib/libraryLoader';
import { createDoubleBackExitGuard } from '@/lib/backGuard';

function createInitialCueDeckState(): CueDeckState {
  const docTheme =
    typeof document !== 'undefined'
      ? (document.documentElement.getAttribute('data-theme') as CueDeckThemeId | null)
      : null;
  const initialTheme: CueDeckThemeId =
    docTheme && CUEDECK_THEMES.some((t) => t.id === docTheme) ? docTheme : 'clinical-sage';

  return {
    data: null,
    currentView: 'setup',
    currentIndex: 0,
    visited: {},
    slideImages: {},
    annotations: {},
    customMemes: [],
    theme: initialTheme,
    orientation: 'landscape',
    wpm: 150,
    transitionSpeed: 'normal',
    tpFontSize: 19,
    recGuide: false,
    zenMode: false,
    revealPaused: false,
    revealTimers: [],
    revealElements: [],
    revealCursor: 0,
    progressInterval: null,
    progressStart: 0,
    progressDuration: 8000,
    recTimerRunning: false,
    recTimerSec: 0,
    recTimerInterval: null,
    pendingImageSlideIdx: null,
    memeTargetSlideIdx: null,
    memeFilter: 'all',
    annot: {
      active: false,
      tool: 'pen',
      color: '#e4bf76',
      width: 5,
      isDrawing: false,
      draftStroke: null,
    },
  };
}

export function createCueDeckRuntime(root: HTMLElement): () => void {
  const ac = new AbortController();
  const { signal } = ac;
  const state = createInitialCueDeckState();
  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let transitionTimer: ReturnType<typeof setTimeout> | null = null;

  const TRANSITION_SPEED_MS: Record<CueDeckTransitionSpeed, number> = {
    fast: 350,
    normal: 560,
    slow: 850,
  };

  const ALL_TRANSITION_CLASSES = [
    'cd-tr-fade',
    'cd-tr-fade-black',
    'cd-tr-fade-white',
    'cd-tr-slide-left',
    'cd-tr-slide-right',
    'cd-tr-slide-up',
    'cd-tr-slide-down',
    'cd-tr-page-turn',
    'cd-tr-flip-3d',
    'cd-tr-zoom-in',
    'cd-tr-zoom-out',
    'cd-tr-blur-dissolve',
    'cd-tr-wipe-left',
    'cd-tr-iris-circle',
    'cd-tr-curtain-split',
  ] as const;

  const CURATED_TRANSITION_MIX: readonly CueDeckTransition[] = [
    'fade',
    'slide-left',
    'zoom-in',
    'page-turn',
    'fade-black',
    'flip-3d',
    'blur-dissolve',
    'wipe-left',
    'slide-up',
    'iris-circle',
    'curtain-split',
    'zoom-out',
  ];

  const clearActiveTransition = () => {
    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }
    const frame = $('cd-stageFrame');
    if (frame) {
      frame.classList.remove(...ALL_TRANSITION_CLASSES);
    }
    const outgoing = $('cd-stageOutgoing');
    if (outgoing) {
      outgoing.classList.remove('active', 'light-slide-bg', 'force-paper-ink');
      outgoing.innerHTML = '';
    }
  };

  const playSlideTransition = (
    transition: CueDeckTransition,
    outgoingHtml: string,
    outgoingLight: boolean,
    outgoingForcePaper: boolean
  ): number => {
    clearActiveTransition();
    if (!transition || transition === 'none' || !outgoingHtml) return 0;

    const frame = $('cd-stageFrame');
    const outgoing = $('cd-stageOutgoing');
    if (!frame || !outgoing) return 0;

    const durMs = TRANSITION_SPEED_MS[state.transitionSpeed] || 560;
    frame.style.setProperty('--cd-tr-dur', `${durMs}ms`);

    outgoing.innerHTML = outgoingHtml;
    outgoing.classList.toggle('light-slide-bg', outgoingLight);
    outgoing.classList.toggle('force-paper-ink', outgoingForcePaper);
    outgoing.classList.add('active');

    // Force synchronous reflow so CSS keyframe starts cleanly from frame 0
    void frame.offsetWidth;
    frame.classList.add(`cd-tr-${transition}`);

    transitionTimer = setTimeout(() => {
      clearActiveTransition();
    }, durMs + 40);

    return durMs;
  };

  const $ = <T extends HTMLElement = HTMLElement>(id: string): T | null =>
    root.querySelector<T>(`#${id}`);

  const showToast = (msg: string, durationMs = 2600) => {
    const el = $('cd-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), durationMs);
  };

  const backGuard = createDoubleBackExitGuard({
    isActive: () =>
      Boolean(state.data) && (state.currentView === 'media' || state.currentView === 'studio'),
    onWarn: (msg, durationMs) => showToast(msg, durationMs),
    onClearWarn: () => {
      const el = $('cd-toast');
      el?.classList.remove('show');
    },
  });

  const saveSession = () => {
    saveCueDeckSession({
      data: state.data,
      annotations: state.annotations,
      currentView: state.currentView,
      currentIndex: state.currentIndex,
      theme: state.theme,
      orientation: state.orientation,
      wpm: state.wpm,
      transitionSpeed: state.transitionSpeed,
    });
  };

  const closeModal = (id: string) => {
    $(id)?.classList.remove('open');
  };

  const openHelpModal = () => {
    $('cd-helpModal')?.classList.add('open');
  };

  const clearRevealTimers = () => {
    state.revealTimers.forEach((t) => clearTimeout(t));
    state.revealTimers = [];
    if (state.progressInterval) {
      clearInterval(state.progressInterval);
      state.progressInterval = null;
    }
    state.revealPaused = false;
    const pauseBtn = $('cd-btnPauseReveal');
    if (pauseBtn) pauseBtn.textContent = 'Pause';
  };

  /* -------------------------------------------------------------------------
     1. ANNOTATION CONTROLLER
  ------------------------------------------------------------------------- */
  const annotCtrl = createCueDeckAnnotationController(root, state, signal, {
    saveSession,
    renderSlideRail: () => renderSlideRail(),
    showToast,
  });

  /* -------------------------------------------------------------------------
     2. THEME ENGINE
  ------------------------------------------------------------------------- */
  const renderThemeGrid = () => {
    const grid = $('cd-themeGrid');
    if (!grid) return;
    grid.innerHTML = CUEDECK_THEMES.map(
      (t) => `
      <button type="button" class="theme-card ${
        state.theme === t.id ? 'active' : ''
      }" data-cd-action="set-theme" data-theme-id="${t.id}">
        <div class="theme-swatches">
          ${t.swatches.map((c) => `<span class="theme-swatch" style="background:${c};"></span>`).join('')}
        </div>
        <div class="theme-name">${escapeHtml(t.name)}</div>
        <div class="theme-desc">${escapeHtml(t.desc)}</div>
      </button>
    `
    ).join('');
  };

  const syncFxControls = (slide: CueDeckSlide | undefined) => {
    if (!slide) return;
    const v = slide.visual;
    const bg = v.bgPreset || 'theme-paper';
    root.querySelectorAll<HTMLElement>('.bg-swatch').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-bg') === bg);
    });
    const customBgEl = $<HTMLInputElement>('cd-customBgColor');
    if (customBgEl && v.customBg) customBgEl.value = v.customBg;
    $('cd-btnGridOverlay')?.classList.toggle('btn-active', Boolean(v.gridOverlay));
    const gridColorEl = $<HTMLInputElement>('cd-gridColorPicker');
    if (gridColorEl) gridColorEl.value = v.gridColor || '#66b8ff';
    const cleanBtn = $('cd-btnCleanVisual');
    if (cleanBtn) {
      cleanBtn.classList.toggle('btn-active', Boolean(v.hideOverlays));
      cleanBtn.textContent = v.hideOverlays ? 'Overlays Hidden (Show)' : 'Hide Badge & Text';
    }
    const filterEl = $<HTMLSelectElement>('cd-slideFilterSelect');
    if (filterEl) filterEl.value = v.filter || 'none';
    const motionEl = $<HTMLSelectElement>('cd-slideMotionSelect');
    if (motionEl) motionEl.value = v.motion || 'zoom-in';
    const transEl = $<HTMLSelectElement>('cd-slideTransitionSelect');
    if (transEl) transEl.value = v.transition || 'fade';
    const speedEl = $<HTMLSelectElement>('cd-transitionSpeedSelect');
    if (speedEl) speedEl.value = state.transitionSpeed;
    $('cd-btnVignetteToggle')?.classList.toggle('btn-active', Boolean(v.vignette));

    const frame = $('cd-stageFrame');
    if (frame) {
      frame.classList.toggle('light-slide-bg', isLightBgSlide(slide, state.theme));
      frame.classList.toggle(
        'force-paper-ink',
        v.bgPreset === 'paper' || v.bgPreset === 'grid-paper'
      );
    }
  };

  const setTheme = (themeId: string, persist = true) => {
    const valid: CueDeckThemeId = CUEDECK_THEMES.some((t) => t.id === themeId)
      ? (themeId as CueDeckThemeId)
      : 'clinical-sage';
    state.theme = valid;
    if (valid === 'clinical-sage') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', valid);

    const selTop = $<HTMLSelectElement>('cd-themeSelect');
    const selHome = $<HTMLSelectElement>('cd-homeThemeSelect');
    if (selTop) selTop.value = valid;
    if (selHome) selHome.value = valid;

    const meta = CUEDECK_THEMES.find((t) => t.id === valid);
    const lbl = $('cd-activeThemeLabel');
    if (lbl && meta) lbl.textContent = meta.name.toUpperCase();
    renderThemeGrid();
    if (persist) {
      saveGlobalTheme(valid);
      saveSession();
    }
    if ($('cd-viewStudio')?.classList.contains('active') && state.data) {
      syncFxControls(state.data.slides[state.currentIndex]);
    }
  };

  /* -------------------------------------------------------------------------
     3. VIEW & ORIENTATION SWITCHING
  ------------------------------------------------------------------------- */
  const enableAppTabs = (enabled: boolean) => {
    const tabMedia = $<HTMLButtonElement>('cd-tabMedia');
    const tabStudio = $<HTMLButtonElement>('cd-tabStudio');
    const dlTop = $('cd-btnDownloadTop');
    if (tabMedia) tabMedia.disabled = !enabled;
    if (tabStudio) tabStudio.disabled = !enabled;
    if (dlTop) dlTop.style.display = enabled ? 'inline-flex' : 'none';
  };

  const setOrientation = (orient: CueDeckOrientation, persist = true) => {
    state.orientation = orient === 'portrait' ? 'portrait' : 'landscape';
    if (state.data) state.data.project.orientation = state.orientation;
    const frame = $('cd-stageFrame');
    if (frame) {
      frame.classList.toggle('orient-landscape', state.orientation === 'landscape');
      frame.classList.toggle('orient-portrait', state.orientation === 'portrait');
    }
    $('cd-btnOrientLand')?.classList.toggle('btn-active', state.orientation === 'landscape');
    $('cd-btnOrientPort')?.classList.toggle('btn-active', state.orientation === 'portrait');
    const dockOrient = $('cd-dockOrientBtn');
    if (dockOrient) {
      dockOrient.textContent = state.orientation === 'portrait' ? '9:16 Short' : '16:9 Video';
    }
    if (persist) saveSession();
    requestAnimationFrame(() => {
      annotCtrl.resizeAnnotCanvas();
      annotCtrl.redrawAnnotations();
    });
  };

  const switchView = (name: CueDeckView, persist = true) => {
    state.currentView = name;
    root.querySelectorAll('.cd-view').forEach((v) => v.classList.remove('active'));
    root.querySelectorAll('.nav-tab').forEach((t) => t.classList.remove('active'));

    const hdr = $('cd-appHeader');
    hdr?.classList.toggle('hidden', name === 'setup');

    if (name === 'setup') {
      $('cd-viewSetup')?.classList.add('active');
      $('cd-tabSetup')?.classList.add('active');
    } else if (name === 'media') {
      $('cd-viewMedia')?.classList.add('active');
      $('cd-tabMedia')?.classList.add('active');
      renderMediaManager();
    } else if (name === 'studio') {
      $('cd-viewStudio')?.classList.add('active');
      $('cd-tabStudio')?.classList.add('active');
      renderStudioAll();
      requestAnimationFrame(() => annotCtrl.resizeAnnotCanvas());
    }
    if (persist) saveSession();
    backGuard.sync();
  };

  /* -------------------------------------------------------------------------
     4. PROMPT KIT & JSON PARSER
  ------------------------------------------------------------------------- */
  const togglePromptPreview = (forceOpen?: boolean) => {
    const el = $('cd-promptPreview');
    if (!el) return;
    el.textContent = CUEDECK_GENERATOR_PROMPT;
    if (forceOpen === true) el.classList.add('open');
    else el.classList.toggle('open');
  };

  const copyGeneratorPrompt = () => {
    navigator.clipboard
      .writeText(CUEDECK_GENERATOR_PROMPT)
      .then(() => {
        showToast('Generator Prompt copied! Paste it into Gemini with up to 10 YouTube links.');
      })
      .catch(() => {
        togglePromptPreview(true);
        showToast('Prompt opened below — select and copy.');
      });
  };

  const downloadGeneratorPrompt = () => {
    downloadTextFile('cuedeck-youtube-generator-prompt.txt', CUEDECK_GENERATOR_PROMPT);
    showToast('Downloaded cuedeck-youtube-generator-prompt.txt');
  };

  const renderProjectSummary = () => {
    if (!state.data) return;
    const slides = state.data.slides;
    const totalWords = slides.reduce((sum, s) => sum + countWords(s.script), 0);
    const avgWords = Math.round(totalWords / slides.length);
    const estSec = Math.round((totalWords / state.wpm) * 60);
    const imgSlots = slides.filter((s) => s.mode === 'image' || s.mode === 'hybrid').length;
    const pacingNote =
      avgWords <= 38 && avgWords >= 12
        ? 'YouTube sweet spot (18–35w)'
        : avgWords > 38
          ? 'Consider splitting long beats'
          : 'Fast Shorts pacing';

    const box = $('cd-projectMetrics');
    if (!box) return;
    box.classList.add('show');
    box.innerHTML = `
      <div class="metric-cell">
        <div class="micro-label">Total Slides</div>
        <div class="metric-val">${slides.length}</div>
        <div class="metric-sub">${imgSlots} custom image slot${imgSlots === 1 ? '' : 's'}</div>
      </div>
      <div class="metric-cell">
        <div class="micro-label">Est. Runtime</div>
        <div class="metric-val">${formatTime(estSec)}</div>
        <div class="metric-sub">${totalWords} words @ ${state.wpm} WPM</div>
      </div>
      <div class="metric-cell">
        <div class="micro-label">Avg Cut Pacing</div>
        <div class="metric-val">${avgWords} words</div>
        <div class="metric-sub">${pacingNote}</div>
      </div>
      <div class="metric-cell">
        <div class="micro-label">Orientation</div>
        <div class="metric-val">${state.orientation === 'portrait' ? '9:16 Short' : '16:9 Video'}</div>
        <div class="metric-sub">Switchable anytime in Studio</div>
      </div>
    `;
  };

  const parseAndLoadJson = async () => {
    const inputEl = $<HTMLTextAreaElement>('cd-jsonInput');
    const status = $('cd-jsonStatus');
    const pill = $('cd-jsonStatusPill');
    const launchBar = $('cd-launchBar');
    if (!inputEl || !status) return;

    try {
      const normalized = sanitizeAndParseCueDeckJson(inputEl.value, state.theme);
      state.data = { project: normalized.project, slides: normalized.slides };
      state.currentIndex = 0;
      state.visited = { 0: true };

      if (normalized.annotations) state.annotations = normalized.annotations;
      if (normalized.embeddedImages) {
        for (const [sid, dataUrl] of Object.entries(normalized.embeddedImages)) {
          state.slideImages[sid] = dataUrl;
          await dbPut('slideImages', sid, dataUrl);
        }
      }

      if (normalized.project.targetWpm) {
        state.wpm = Math.min(260, Math.max(80, Number(normalized.project.targetWpm) || 150));
        const slider = $<HTMLInputElement>('cd-speedSlider');
        const speedLbl = $('cd-speedLabel');
        if (slider) slider.value = String(state.wpm);
        if (speedLbl) speedLbl.textContent = `${state.wpm} wpm`;
      }
      if (normalized.project.defaultTheme) {
        setTheme(normalized.project.defaultTheme, false);
      }
      setOrientation(normalized.project.orientation, false);

      saveSession();
      renderProjectSummary();
      enableAppTabs(true);

      if (pill) pill.textContent = `VALIDATED · ${normalized.slides.length} SLIDES`;
      status.className = 'status-banner show ok';
      status.innerHTML = `
        <div><strong>Validated "${escapeHtml(normalized.project.title)}"</strong> — ${
          normalized.slides.length
        } slides ready (${state.orientation === 'portrait' ? '9:16 Shorts' : '16:9 Video'}).</div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-sm btn-paper" data-cd-action="switch-view" data-view="media">Visuals &amp; Memes</button>
          <button type="button" class="btn btn-sm btn-primary" data-cd-action="switch-view" data-view="studio">Enter Studio →</button>
        </div>
      `;
      if (launchBar) launchBar.style.display = 'flex';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid JSON';
      if (pill) pill.textContent = 'VALIDATION ERROR';
      status.className = 'status-banner show err';
      status.innerHTML = `<div><strong>Could not parse JSON:</strong> ${escapeHtml(message)}</div>`;
    }
  };

  const loadSampleVideo = () => {
    const inputEl = $<HTMLTextAreaElement>('cd-jsonInput');
    if (inputEl) inputEl.value = JSON.stringify(CUEDECK_SAMPLE_VIDEO, null, 2);
    void parseAndLoadJson();
    showToast('Loaded sample YouTube storyboard!');
  };

  /* -------------------------------------------------------------------------
     5. VISUALS & MEMES MANAGER
  ------------------------------------------------------------------------- */
  const renderMediaManager = () => {
    if (!state.data) return;
    const list = $('cd-mediaList');
    if (!list) return;

    list.innerHTML = state.data.slides
      .map((s, idx) => {
        const uploaded = state.slideImages[s.id];
        let thumbHtml = `<div style="padding:8px;"><strong>${s.mode.toUpperCase()}</strong><br/>No image attached</div>`;
        if (uploaded) {
          thumbHtml = `<img src="${uploaded}" alt="Slide ${idx + 1}" />`;
        } else if (s.mode === 'meme' || s.visual.memeId) {
          thumbHtml = getMemeSvgById(s.visual.memeId || 'stonks');
        } else if (
          s.mode.startsWith('kinetic') ||
          s.mode === 'stat' ||
          s.mode === 'quote' ||
          s.mode === 'compare'
        ) {
          thumbHtml = `<div style="padding:10px; color:var(--accent-green);"><strong>${s.mode.toUpperCase()}</strong><br/><span style="font-size:11px; color:var(--ink-muted);">Zero image required</span></div>`;
        }
        const q = encodeURIComponent(s.visual.description || s.keywords[0] || s.section);
        const annotCount = (state.annotations[s.id] || []).length;
        return `
          <div class="upload-slot ${uploaded ? 'uploaded' : ''}">
            <div class="slot-head">
              <div>
                <span class="micro-label">SLIDE ${String(idx + 1).padStart(2, '0')} · ${escapeHtml(
                  s.section
                )}</span>
                <div style="font-size:13px; color:var(--ink-primary); margin-top:3px;">${escapeHtml(
                  s.script.replace(/\*/g, '')
                )}</div>
              </div>
              <span class="slot-badge">${s.mode}${annotCount ? ` · ✏${annotCount}` : ''}</span>
            </div>
            <div class="slot-thumb-wide">${thumbHtml}</div>
            ${
              s.visual.description
                ? `<div style="font-size:12px; color:var(--ink-secondary);"><strong>Visual Note:</strong> ${escapeHtml(
                    s.visual.description
                  )}</div>`
                : ''
            }
            ${
              s.visual.imagePrompt
                ? `
              <div class="slot-prompt-box">
                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                  s.visual.imagePrompt
                )}</span>
                <button type="button" class="btn btn-sm btn-paper" data-cd-action="copy-image-prompt" data-slide-idx="${idx}">Copy</button>
              </div>`
                : ''
            }
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:auto;">
              <button type="button" class="btn btn-sm btn-primary" data-cd-action="upload-slide-img" data-slide-idx="${idx}">Upload Image</button>
              <button type="button" class="btn btn-sm btn-paper" data-cd-action="open-meme-modal" data-slide-idx="${idx}">Pick Meme</button>
              <button type="button" class="btn btn-sm btn-secondary" data-cd-action="quick-kinetic" data-slide-idx="${idx}">Use Kinetic Keys</button>
              ${
                uploaded
                  ? `<button type="button" class="btn btn-sm btn-danger" data-cd-action="remove-slide-img" data-slide-id="${escapeHtml(
                      s.id
                    )}">Remove</button>`
                  : ''
              }
            </div>
            <div style="font-size:11.5px; display:flex; gap:10px;">
              <a href="https://unsplash.com/s/photos/${q}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-green);">Unsplash ↗</a>
              <a href="https://imgflip.com/memesearch?q=${q}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-green);">Imgflip Memes ↗</a>
            </div>
          </div>
        `;
      })
      .join('');
  };

  const quickSwitchSlideMode = (idx: number, mode: CueDeckSlideMode) => {
    if (!state.data?.slides[idx]) return;
    state.data.slides[idx].mode = mode;
    saveSession();
    renderMediaManager();
    showToast(`Slide #${idx + 1} switched to ${mode}`);
  };

  const convertMissingToKinetic = (mode: 'kinetic-keywords' | 'kinetic-full') => {
    if (!state.data) return;
    let changed = 0;
    state.data.slides.forEach((s) => {
      if (
        (s.mode === 'image' || s.mode === 'hybrid') &&
        !state.slideImages[s.id] &&
        !s.visual.memeId
      ) {
        s.mode = mode;
        changed++;
      }
    });
    saveSession();
    renderMediaManager();
    showToast(
      changed
        ? `Converted ${changed} empty image slot(s) to ${mode}`
        : 'No empty image slots to convert.'
    );
  };

  const triggerSlideImageUpload = (idx: number) => {
    state.pendingImageSlideIdx = idx;
    const inp = $<HTMLInputElement>('cd-slideImgInput');
    if (inp) {
      inp.value = '';
      inp.click();
    }
  };

  const removeSlideImage = async (slideId: string) => {
    delete state.slideImages[slideId];
    try {
      await dbDelete('slideImages', slideId);
    } catch {
      // Ignore IDB deletion errors
    }
    renderMediaManager();
    if ($('cd-viewStudio')?.classList.contains('active')) renderCurrentSlide();
    showToast('Removed uploaded image.');
  };

  /* -------------------------------------------------------------------------
     6. MEME & STICK-FIGURE LIBRARY MODAL
  ------------------------------------------------------------------------- */
  const renderBuiltinMemeGrid = () => {
    const cat = state.memeFilter || 'all';
    (['All', 'Classic', 'Sketch'] as const).forEach((label) => {
      const el = $(`cd-memeFilter${label}`);
      if (el) el.classList.toggle('btn-active', label.toLowerCase() === cat);
    });
    const items = BUILTIN_MEMES.filter((m) => {
      const mCat = m.category || 'classic';
      return cat === 'all' || mCat === cat;
    });
    const grid = $('cd-builtinMemeGrid');
    if (!grid) return;
    grid.innerHTML = items
      .map(
        (m) => `
      <button type="button" class="meme-tile" data-cd-action="select-builtin-meme" data-meme-id="${m.id}">
        <div class="meme-tile-preview">${m.svg()}</div>
        <div class="meme-tile-label"><span>${escapeHtml(m.name)}</span></div>
      </button>
    `
      )
      .join('');
  };

  const setMemeFilter = (cat: CueDeckMemeFilter) => {
    state.memeFilter = cat;
    renderBuiltinMemeGrid();
  };

  const openMemeLibraryModal = (targetIdx: number | null) => {
    state.memeTargetSlideIdx = targetIdx;
    renderBuiltinMemeGrid();

    const customSec = $('cd-customLibrarySection');
    const customGrid = $('cd-customMemeGrid');
    if (customSec && customGrid) {
      if (state.customMemes.length) {
        customSec.style.display = 'block';
        customGrid.innerHTML = state.customMemes
          .map(
            (cm) => `
          <div class="meme-tile" data-cd-action="select-custom-meme" data-custom-id="${escapeHtml(
            cm.id
          )}">
            <div class="meme-tile-preview"><img src="${cm.dataUrl}" alt="${escapeHtml(
              cm.name
            )}"/></div>
            <div class="meme-tile-label">
              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                cm.name
              )}</span>
              <span style="color:var(--accent-terracotta); padding:0 4px;" data-cd-action="delete-custom-meme" data-custom-id="${escapeHtml(
                cm.id
              )}">✕</span>
            </div>
          </div>
        `
          )
          .join('');
      } else {
        customSec.style.display = 'none';
      }
    }
    $('cd-memeModal')?.classList.add('open');
  };

  const selectBuiltinMeme = (memeId: string) => {
    const m = BUILTIN_MEMES.find((x) => x.id === memeId);
    if (!m) return;
    if (state.memeTargetSlideIdx === null || !state.data) {
      showToast(`Previewed "${m.name}". Load a JSON video to assign it to a slide.`);
      return;
    }
    const s = state.data.slides[state.memeTargetSlideIdx];
    if (!s) return;
    s.visual.memeId = memeId;
    if (!s.visual.topText) s.visual.topText = m.defaultTop;
    if (!s.visual.bottomText) s.visual.bottomText = m.defaultBottom;
    s.mode = 'meme';
    saveSession();
    closeModal('cd-memeModal');
    if ($('cd-viewMedia')?.classList.contains('active')) renderMediaManager();
    if ($('cd-viewStudio')?.classList.contains('active')) renderStudioAll();
    showToast(`Assigned "${m.name}" to Slide #${state.memeTargetSlideIdx + 1}`);
  };

  const selectCustomMeme = async (customId: string) => {
    const cm = state.customMemes.find((x) => x.id === customId);
    if (!cm || state.memeTargetSlideIdx === null || !state.data) return;
    const s = state.data.slides[state.memeTargetSlideIdx];
    if (!s) return;
    state.slideImages[s.id] = cm.dataUrl;
    await dbPut('slideImages', s.id, cm.dataUrl);
    s.mode = 'image';
    saveSession();
    closeModal('cd-memeModal');
    if ($('cd-viewMedia')?.classList.contains('active')) renderMediaManager();
    if ($('cd-viewStudio')?.classList.contains('active')) renderStudioAll();
    showToast(`Assigned "${cm.name}" to Slide #${state.memeTargetSlideIdx + 1}`);
  };

  const deleteCustomMeme = async (customId: string) => {
    state.customMemes = state.customMemes.filter((x) => x.id !== customId);
    try {
      await dbDelete('customMemes', customId);
    } catch {
      // Ignore
    }
    openMemeLibraryModal(state.memeTargetSlideIdx);
    showToast('Removed from saved meme library.');
  };

  /* -------------------------------------------------------------------------
     7. RECORDING STUDIO, REVEAL ENGINE & LIVE MODE INSPECTOR
  ------------------------------------------------------------------------- */
  const renderSlideRail = () => {
    const rail = $('cd-slideRail');
    if (!rail || !state.data) return;
    rail.innerHTML = state.data.slides
      .map((s, idx) => {
        const w = countWords(s.script);
        const isActive = idx === state.currentIndex;
        const isDone = Boolean(state.visited[idx]) && !isActive;
        const shortMode =
          s.mode === 'kinetic-full'
            ? 'TEXT'
            : s.mode === 'kinetic-keywords'
              ? 'KEYS'
              : s.mode.toUpperCase();
        const hasAnnot = (state.annotations[s.id] || []).length > 0;
        return `
        <button type="button" class="rail-item ${isActive ? 'active' : ''} ${
          isDone ? 'done' : ''
        }" data-cd-action="go-slide" data-slide-idx="${idx}">
          <div class="rail-top">
            <strong>#${idx + 1} ${escapeHtml(s.section)}</strong>
            <span>${hasAnnot ? '✏ ' : ''}${isDone ? '✓ ' : ''}${shortMode} · ${w}w</span>
          </div>
          <div class="rail-text">${escapeHtml(s.script.replace(/\*/g, ''))}</div>
        </button>
      `;
      })
      .join('');
  };

  const refreshStageLiveOnly = () => {
    if (!state.data) return;
    const slide = state.data.slides[state.currentIndex];
    const stageInner = $('cd-stageInner');
    if (stageInner) {
      stageInner.innerHTML = buildStageHtml(slide, state.slideImages[slide.id]);
      stageInner
        .querySelectorAll('.reveal-token, .reveal-line')
        .forEach((n) => n.classList.add('revealed'));
    }
    const tpScript = $('cd-tpScript');
    if (tpScript) tpScript.innerHTML = formatHighlights(slide.script, slide.keywords);
    const words = countWords(slide.script);
    const estSec = Math.max(2, Math.round((words / state.wpm) * 60));
    const tpWordCount = $('cd-tpWordCount');
    if (tpWordCount) {
      tpWordCount.innerHTML = `${words} words · ~${estSec}s ${
        words > 42 ? '<span class="slot-badge" style="margin-left:4px; color:var(--accent-terracotta);">Long</span>' : ''
      }`;
    }
    syncFxControls(slide);
    saveSession();
  };

  const renderModeEditor = (slide: CueDeckSlide) => {
    const body = $('cd-modeEditorBody');
    const lbl = $('cd-modeEditorLabel');
    if (!body || !slide) return;
    if (lbl) lbl.textContent = MODE_LABELS[slide.mode] || slide.mode.toUpperCase();

    const v = slide.visual;
    const badgeField = `
      <div class="field">
        <label>Corner Badge (leave blank to hide)</label>
        <input type="text" value="${escapeHtml(v.badge || '')}" placeholder="e.g. STEP 1 or KEY TAKEAWAY" data-cd-field="visual.badge" />
      </div>`;

    if (slide.mode === 'stat') {
      const st = slide.stat;
      body.innerHTML = `
        <div class="field">
          <label>Big Stat Number / Headline</label>
          <input type="text" value="${escapeHtml(st.value || '')}" placeholder="e.g. $0, 87%, 10x" data-cd-field="stat.value" />
        </div>
        <div class="field">
          <label>Stat Label</label>
          <input type="text" value="${escapeHtml(st.label || '')}" placeholder="e.g. Monthly Software Cost" data-cd-field="stat.label" />
        </div>
        <div class="field">
          <label>Sub-Label / Supporting Note</label>
          <input type="text" value="${escapeHtml(st.sublabel || '')}" placeholder="Optional subtitle under the stat" data-cd-field="stat.sublabel" />
        </div>
        ${badgeField}`;
      return;
    }

    if (slide.mode === 'quote') {
      const q = slide.quote;
      body.innerHTML = `
        <div class="field">
          <label>Quote Text</label>
          <textarea rows="3" data-cd-field="quote.text">${escapeHtml(q.text || '')}</textarea>
        </div>
        <div class="field">
          <label>Author / Attribution</label>
          <input type="text" value="${escapeHtml(q.author || '')}" placeholder="e.g. The Consistency Rule" data-cd-field="quote.author" />
        </div>
        ${badgeField}`;
      return;
    }

    if (slide.mode === 'compare') {
      const c = slide.compare;
      body.innerHTML = `
        <div class="sb-ctrl-grid">
          <div class="field">
            <label>Left Column Title</label>
            <input type="text" value="${escapeHtml(c.leftTitle || '')}" data-cd-field="compare.leftTitle" />
          </div>
          <div class="field">
            <label>Right Column Title</label>
            <input type="text" value="${escapeHtml(c.rightTitle || '')}" data-cd-field="compare.rightTitle" />
          </div>
        </div>
        <div class="field">
          <label>Left Bullets (one item per line)</label>
          <textarea rows="3" data-cd-field="compare.leftItems">${escapeHtml((c.leftItems || []).join('\n'))}</textarea>
        </div>
        <div class="field">
          <label>Right Bullets (one item per line)</label>
          <textarea rows="3" data-cd-field="compare.rightItems">${escapeHtml((c.rightItems || []).join('\n'))}</textarea>
        </div>
        ${badgeField}`;
      return;
    }

    if (slide.mode === 'meme') {
      const opts = BUILTIN_MEMES.map(
        (m) =>
          `<option value="${m.id}" ${(v.memeId || 'stonks') === m.id ? 'selected' : ''}>${escapeHtml(
            m.name
          )}</option>`
      ).join('');
      body.innerHTML = `
        <div class="field">
          <label>Offline Meme Template</label>
          <div style="display:flex; gap:6px;">
            <select class="select-pill" style="flex:1;" data-cd-field="visual.memeId">${opts}</select>
            <button type="button" class="btn btn-sm btn-paper" data-cd-action="open-meme-current">Gallery</button>
          </div>
        </div>
        <div class="field">
          <label>Top Meme Caption</label>
          <input type="text" value="${escapeHtml(v.topText || '')}" placeholder="TOP TEXT" data-cd-field="visual.topText" />
        </div>
        <div class="field">
          <label>Bottom Meme Caption</label>
          <input type="text" value="${escapeHtml(v.bottomText || '')}" placeholder="BOTTOM TEXT" data-cd-field="visual.bottomText" />
        </div>
        ${badgeField}`;
      return;
    }

    if (slide.mode === 'image' || slide.mode === 'hybrid') {
      const hasImg = Boolean(state.slideImages[slide.id]);
      body.innerHTML = `
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-primary" data-cd-action="upload-current-slide">${
            hasImg ? 'Replace Image' : 'Upload Image'
          }</button>
          <button type="button" class="btn btn-sm btn-paper" data-cd-action="open-meme-current">Pick Meme</button>
          ${
            hasImg
              ? `<button type="button" class="btn btn-sm btn-danger" data-cd-action="remove-slide-img" data-slide-id="${escapeHtml(
                  slide.id
                )}">Remove Img</button>`
              : ''
          }
        </div>
        ${
          slide.mode === 'hybrid'
            ? `
          <div class="field">
            <label>Overlay Keywords (one per line or comma-separated)</label>
            <textarea rows="2" data-cd-field="keywords.comma">${escapeHtml(
              (slide.keywords || []).join('\n')
            )}</textarea>
          </div>`
            : `
          <div class="field">
            <label>Top Caption (optional)</label>
            <input type="text" value="${escapeHtml(v.topText || '')}" placeholder="Optional top overlay" data-cd-field="visual.topText" />
          </div>
          <div class="field">
            <label>Bottom Caption (optional)</label>
            <input type="text" value="${escapeHtml(v.bottomText || '')}" placeholder="Optional bottom overlay" data-cd-field="visual.bottomText" />
          </div>`
        }
        ${badgeField}`;
      return;
    }

    if (slide.mode === 'kinetic-keywords') {
      body.innerHTML = `
        <div class="field">
          <label>Animated Keywords / Punchlines (one per line)</label>
          <textarea rows="4" data-cd-field="keywords.lines">${escapeHtml(
            (slide.keywords || []).join('\n')
          )}</textarea>
        </div>
        ${badgeField}`;
      return;
    }

    body.innerHTML = `
      <div class="field">
        <label>Spoken Words on Stage (wrap *words* in asterisks to highlight)</label>
        <textarea rows="4" data-cd-field="script">${escapeHtml(slide.script || '')}</textarea>
      </div>
      ${badgeField}`;
  };

  const scheduleRemainingReveals = (stepMs: number, initialDelayMs = 0) => {
    state.revealTimers.forEach((t) => clearTimeout(t));
    state.revealTimers = [];
    const startCursor = state.revealCursor;
    for (let i = startCursor; i < state.revealElements.length; i++) {
      const t = setTimeout(() => {
        if (state.revealPaused) return;
        if (state.revealElements[i]) state.revealElements[i].classList.add('revealed');
        state.revealCursor = i + 1;
      }, initialDelayMs + (i - startCursor) * stepMs);
      state.revealTimers.push(t);
    }
  };

  const startRevealEngine = (slide: CueDeckSlide, words: number, initialDelayMs = 0) => {
    const items = Array.from(
      root.querySelectorAll<HTMLElement>('#cd-stageInner .reveal-token, #cd-stageInner .reveal-line')
    );
    state.revealElements = items;
    state.revealCursor = 0;

    const totalMs = Math.max(1200, (words / state.wpm) * 60 * 1000);
    state.progressStart = performance.now() + initialDelayMs;
    state.progressDuration = totalMs;

    const fill = $('cd-tpProgressFill');
    if (fill) fill.style.width = '0%';
    state.progressInterval = setInterval(() => {
      if (state.revealPaused) return;
      const elapsed = Math.max(0, performance.now() - state.progressStart);
      const pct = Math.min(100, (elapsed / state.progressDuration) * 100);
      if (fill) fill.style.width = `${pct}%`;
      if (pct >= 100 && state.progressInterval) {
        clearInterval(state.progressInterval);
        state.progressInterval = null;
      }
    }, 80);

    if (!items.length) return;
    if (slide.revealStyle === 'instant') {
      items.forEach((el) => el.classList.add('revealed'));
      state.revealCursor = items.length;
      return;
    }

    const effectiveSpan = items.length > 6 ? totalMs * 0.88 : totalMs * 0.65;
    scheduleRemainingReveals(Math.max(90, effectiveSpan / items.length), initialDelayMs);
  };

  const renderCurrentSlide = (opts?: {
    animateTransition?: boolean;
    outgoingHtml?: string;
    outgoingLight?: boolean;
    outgoingForcePaper?: boolean;
  }) => {
    if (!state.data) return;
    clearRevealTimers();
    const slide = state.data.slides[state.currentIndex];
    if (!slide) return;
    state.visited[state.currentIndex] = true;

    const modeSel = $<HTMLSelectElement>('cd-slideModeSelect');
    const revSel = $<HTMLSelectElement>('cd-revealStyleSelect');
    if (modeSel) modeSel.value = slide.mode;
    if (revSel) revSel.value = slide.revealStyle;

    const counter = $('cd-stageSlideCounter');
    if (counter) {
      counter.textContent = `SLIDE ${state.currentIndex + 1} / ${state.data.slides.length}`;
    }
    const dockCounter = $('cd-dockCounter');
    if (dockCounter) {
      dockCounter.textContent = `${String(state.currentIndex + 1).padStart(2, '0')} / ${String(
        state.data.slides.length
      ).padStart(2, '0')}`;
    }
    const stageInner = $('cd-stageInner');
    if (stageInner) {
      stageInner.innerHTML = buildStageHtml(slide, state.slideImages[slide.id]);
    }
    syncFxControls(slide);
    renderModeEditor(slide);

    let revealDelayMs = 0;
    if (opts?.animateTransition && opts.outgoingHtml) {
      const tr: CueDeckTransition = slide.visual.transition || 'fade';
      const durMs = playSlideTransition(
        tr,
        opts.outgoingHtml,
        Boolean(opts.outgoingLight),
        Boolean(opts.outgoingForcePaper)
      );
      if (durMs > 0) {
        revealDelayMs = Math.round(durMs * 0.35);
      }
    } else {
      clearActiveTransition();
    }

    const words = countWords(slide.script);
    const estSec = Math.max(2, Math.round((words / state.wpm) * 60));
    const badgeEl = $('cd-tpSectionBadge');
    if (badgeEl) badgeEl.textContent = `#${state.currentIndex + 1} · ${slide.section}`;
    const wcEl = $('cd-tpWordCount');
    if (wcEl) {
      wcEl.innerHTML = `${words} words · ~${estSec}s ${
        words > 42
          ? '<span class="slot-badge" style="margin-left:4px; color:var(--accent-terracotta);">Long</span>'
          : ''
      }`;
    }
    const cueEl = $('cd-tpCue');
    if (cueEl) cueEl.textContent = slide.deliveryCue ? `Cue: ${slide.deliveryCue}` : '';
    const scriptEl = $('cd-tpScript');
    if (scriptEl) scriptEl.innerHTML = formatHighlights(slide.script, slide.keywords);

    const nextObj = state.data.slides[state.currentIndex + 1];
    const peekEl = $('cd-tpNextPeek');
    if (peekEl) {
      peekEl.innerHTML = nextObj
        ? `<strong>Next (#${state.currentIndex + 2} · ${escapeHtml(
            nextObj.section
          )}):</strong> ${escapeHtml(nextObj.script.replace(/\*/g, '').slice(0, 88))}…`
        : `<strong>End of script</strong> — wrap up &amp; stop your screen recording.`;
    }

    root.querySelectorAll('.rail-item').forEach((el, i) => {
      el.classList.toggle('active', i === state.currentIndex);
      el.classList.toggle('done', Boolean(state.visited[i]) && i !== state.currentIndex);
    });

    annotCtrl.resizeAnnotCanvas();
    annotCtrl.redrawAnnotations();
    startRevealEngine(slide, words, revealDelayMs);
  };

  const renderStudioAll = () => {
    if (!state.data) return;
    const titleEl = $('cd-stageProjectTitle');
    if (titleEl) titleEl.textContent = state.data.project.title;
    const avgWords = Math.round(
      state.data.slides.reduce((a, s) => a + countWords(s.script), 0) / state.data.slides.length
    );
    const summaryEl = $('cd-tpPacingSummary');
    if (summaryEl) summaryEl.textContent = `Avg ${avgWords} words/slide · Target 18–35w`;
    setOrientation(state.orientation, false);
    renderSlideRail();
    renderCurrentSlide();
  };

  const goToSlide = (idx: number) => {
    if (!state.data) return;
    const clamped = Math.max(0, Math.min(state.data.slides.length - 1, idx));
    if (clamped === state.currentIndex) return;

    const stageInner = $('cd-stageInner');
    const frame = $('cd-stageFrame');
    const outgoingHtml = stageInner ? stageInner.innerHTML : '';
    const outgoingLight = Boolean(frame?.classList.contains('light-slide-bg'));
    const outgoingForcePaper = Boolean(frame?.classList.contains('force-paper-ink'));

    state.currentIndex = clamped;
    saveSession();
    renderCurrentSlide({
      animateTransition: true,
      outgoingHtml,
      outgoingLight,
      outgoingForcePaper,
    });
  };

  const nextSlide = () => goToSlide(state.currentIndex + 1);
  const prevSlide = () => goToSlide(state.currentIndex - 1);

  const replayAnimation = () => {
    renderCurrentSlide();
    showToast('Replayed slide animation.');
  };

  const togglePauseReveal = () => {
    state.revealPaused = !state.revealPaused;
    const btn = $('cd-btnPauseReveal');
    if (btn) btn.textContent = state.revealPaused ? 'Resume' : 'Pause';
    if (!state.revealPaused && state.data && state.revealCursor < state.revealElements.length) {
      const slide = state.data.slides[state.currentIndex];
      const totalMs = Math.max(1200, (countWords(slide.script) / state.wpm) * 60 * 1000);
      scheduleRemainingReveals(
        Math.max(90, (totalMs * 0.8) / Math.max(1, state.revealElements.length))
      );
    }
  };

  const stepRevealManual = () => {
    state.revealPaused = true;
    const btn = $('cd-btnPauseReveal');
    if (btn) btn.textContent = 'Resume';
    state.revealTimers.forEach((t) => clearTimeout(t));
    state.revealTimers = [];
    if (state.revealCursor < state.revealElements.length) {
      state.revealElements[state.revealCursor]?.classList.add('revealed');
      state.revealCursor++;
    }
  };

  const toggleFxBar = (forceState?: boolean) => {
    const bar = $<HTMLDetailsElement>('cd-fxBar');
    if (!bar) return;
    const open = typeof forceState === 'boolean' ? forceState : !bar.open;
    bar.open = open;
    if (open) bar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const toggleZenMode = () => {
    state.zenMode = !state.zenMode;
    $('cd-studioLayout')?.classList.toggle('zen-mode', state.zenMode);
    requestAnimationFrame(() => annotCtrl.resizeAnnotCanvas());
  };

  const toggleStageFullscreen = () => {
    const stage = $('cd-stageFrame');
    if (!document.fullscreenElement) stage?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const updateRevealSpeed = (val: number) => {
    state.wpm = val;
    const lbl = $('cd-speedLabel');
    if (lbl) lbl.textContent = `${state.wpm} wpm`;
    saveSession();
    if ($('cd-viewStudio')?.classList.contains('active')) renderCurrentSlide();
  };

  /* -------------------------------------------------------------------------
     8. TIMER, SLIDE EDITOR & EXPORTS
  ------------------------------------------------------------------------- */
  const toggleRecTimer = () => {
    const btn = $('cd-btnTimerToggle');
    const disp = $('cd-recTimerDisplay');
    if (state.recTimerRunning) {
      if (state.recTimerInterval) clearInterval(state.recTimerInterval);
      state.recTimerInterval = null;
      state.recTimerRunning = false;
      if (btn) btn.textContent = 'Resume Timer';
    } else {
      state.recTimerRunning = true;
      if (btn) btn.textContent = 'Pause Timer';
      state.recTimerInterval = setInterval(() => {
        state.recTimerSec++;
        if (disp) disp.textContent = formatTime(state.recTimerSec);
      }, 1000);
    }
  };

  const resetRecTimer = () => {
    if (state.recTimerInterval) clearInterval(state.recTimerInterval);
    state.recTimerInterval = null;
    state.recTimerRunning = false;
    state.recTimerSec = 0;
    const disp = $('cd-recTimerDisplay');
    const btn = $('cd-btnTimerToggle');
    if (disp) disp.textContent = '00:00';
    if (btn) btn.textContent = 'Start Timer';
  };

  const openEditSlideModal = () => {
    if (!state.data) return;
    const s = state.data.slides[state.currentIndex];
    const setVal = (id: string, val: string) => {
      const el = $<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(id);
      if (el) el.value = val;
    };
    setVal('cd-editSection', s.section || '');
    setVal('cd-editScript', s.script || '');
    setVal('cd-editCue', s.deliveryCue || '');
    setVal('cd-editKeywords', (s.keywords || []).join(', '));
    setVal('cd-editTopText', s.visual.topText || '');
    setVal('cd-editBottomText', s.visual.bottomText || '');
    setVal('cd-editBadge', s.visual.badge || '');
    setVal('cd-editMotion', s.visual.motion || 'zoom-in');
    $('cd-editSlideModal')?.classList.add('open');
  };

  const saveSlideEdits = () => {
    if (!state.data) return;
    const s = state.data.slides[state.currentIndex];
    const getVal = (id: string) =>
      $<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(id)?.value ?? '';

    s.section = getVal('cd-editSection').trim() || s.section;
    s.script = getVal('cd-editScript').trim() || s.script;
    s.deliveryCue = getVal('cd-editCue').trim();
    s.keywords = getVal('cd-editKeywords')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    s.visual.topText = getVal('cd-editTopText').trim();
    s.visual.bottomText = getVal('cd-editBottomText').trim();
    s.visual.badge = getVal('cd-editBadge').trim();
    s.visual.motion = (getVal('cd-editMotion') as CueDeckMotion) || 'zoom-in';
    saveSession();
    closeModal('cd-editSlideModal');
    renderStudioAll();
    showToast('Slide updated.');
  };

  const exportFullBundleJson = () => {
    if (!state.data) return;
    const { filename, content } = buildCueDeckBundleJson(
      state.data,
      state.orientation,
      state.theme,
      state.wpm,
      state.annotations,
      state.slideImages
    );
    downloadTextFile(filename, content);
    showToast('Downloaded complete project bundle (script + annotations + images).');
  };

  const exportScriptMarkdown = () => {
    if (!state.data) return;
    const md = buildCueDeckMarkdown(state.data, state.orientation, state.wpm, state.annotations);
    downloadTextFile('cuedeck-script-shotlist.md', md);
    showToast('Exported Markdown script & shot list.');
  };

  const clearSavedSession = async () => {
    clearCueDeckSessionStorage();
    try {
      await dbClear('slideImages');
    } catch {
      // Ignore
    }
    state.data = null;
    state.slideImages = {};
    state.annotations = {};
    state.currentView = 'setup';
    const inp = $<HTMLTextAreaElement>('cd-jsonInput');
    if (inp) inp.value = '';
    const status = $('cd-jsonStatus');
    if (status) status.className = 'status-banner';
    const pill = $('cd-jsonStatusPill');
    if (pill) pill.textContent = 'AWAITING INPUT';
    $('cd-projectMetrics')?.classList.remove('show');
    const launchBar = $('cd-launchBar');
    if (launchBar) launchBar.style.display = 'none';
    enableAppTabs(false);
    switchView('setup', false);
    showToast('Session cleared.');
  };

  /* -------------------------------------------------------------------------
     9. DELEGATED CLICK & INPUT HANDLERS (ZERO INLINE ONCLICK / ONINPUT)
  ------------------------------------------------------------------------- */
  root.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Clicking modal backdrop closes modal
      if (target.classList.contains('cd-modal-backdrop')) {
        target.classList.remove('open');
        return;
      }

      const actionEl = target.closest<HTMLElement>('[data-cd-action]');
      if (!actionEl) return;

      const action = actionEl.getAttribute('data-cd-action');
      switch (action) {
        case 'switch-view': {
          const v = actionEl.getAttribute('data-view') as CueDeckView | null;
          if (v) switchView(v);
          break;
        }
        case 'set-theme': {
          const tid = actionEl.getAttribute('data-theme-id');
          if (tid) setTheme(tid);
          break;
        }
        case 'copy-prompt':
          copyGeneratorPrompt();
          break;
        case 'download-prompt':
          downloadGeneratorPrompt();
          break;
        case 'toggle-prompt-preview':
          togglePromptPreview();
          break;
        case 'load-sample':
          loadSampleVideo();
          break;
        case 'parse-json':
          void parseAndLoadJson();
          break;
        case 'clear-session':
          void clearSavedSession();
          break;
        case 'open-meme-modal': {
          const rawIdx = actionEl.getAttribute('data-slide-idx');
          const idx = rawIdx !== null && rawIdx !== '' ? Number(rawIdx) : null;
          openMemeLibraryModal(idx);
          break;
        }
        case 'open-meme-current':
          openMemeLibraryModal(state.currentIndex);
          break;
        case 'open-help':
          openHelpModal();
          break;
        case 'close-modal': {
          const mid = actionEl.getAttribute('data-modal-id');
          if (mid) closeModal(mid);
          break;
        }
        case 'convert-missing': {
          const m = actionEl.getAttribute('data-mode') as 'kinetic-keywords' | 'kinetic-full';
          if (m) convertMissingToKinetic(m);
          break;
        }
        case 'export-md':
          exportScriptMarkdown();
          break;
        case 'export-json':
          exportFullBundleJson();
          break;
        case 'copy-image-prompt': {
          const idx = Number(actionEl.getAttribute('data-slide-idx'));
          const prompt = state.data?.slides[idx]?.visual.imagePrompt;
          if (prompt) {
            navigator.clipboard.writeText(prompt).then(() => showToast('Copied to clipboard!'));
          }
          break;
        }
        case 'upload-slide-img': {
          const idx = Number(actionEl.getAttribute('data-slide-idx'));
          if (!Number.isNaN(idx)) triggerSlideImageUpload(idx);
          break;
        }
        case 'upload-current-slide':
          triggerSlideImageUpload(state.currentIndex);
          break;
        case 'quick-kinetic': {
          const idx = Number(actionEl.getAttribute('data-slide-idx'));
          if (!Number.isNaN(idx)) quickSwitchSlideMode(idx, 'kinetic-keywords');
          break;
        }
        case 'remove-slide-img': {
          const sid = actionEl.getAttribute('data-slide-id');
          if (sid) void removeSlideImage(sid);
          break;
        }
        case 'set-meme-filter': {
          const cat = actionEl.getAttribute('data-cat') as CueDeckMemeFilter | null;
          if (cat) setMemeFilter(cat);
          break;
        }
        case 'trigger-library-upload':
          $<HTMLInputElement>('cd-libraryImgUpload')?.click();
          break;
        case 'select-builtin-meme': {
          const mid = actionEl.getAttribute('data-meme-id');
          if (mid) selectBuiltinMeme(mid);
          break;
        }
        case 'delete-custom-meme': {
          e.stopPropagation();
          const cid = actionEl.getAttribute('data-custom-id');
          if (cid) void deleteCustomMeme(cid);
          break;
        }
        case 'select-custom-meme': {
          const cid = actionEl.getAttribute('data-custom-id');
          if (cid) void selectCustomMeme(cid);
          break;
        }
        case 'tp-font': {
          const delta = Number(actionEl.getAttribute('data-delta') || 0);
          state.tpFontSize = Math.min(30, Math.max(14, state.tpFontSize + delta));
          $('cd-tpScript')?.style.setProperty('--tp-font-size', `${state.tpFontSize}px`);
          break;
        }
        case 'open-edit-slide':
          openEditSlideModal();
          break;
        case 'save-slide-edits':
          saveSlideEdits();
          break;
        case 'prev-slide':
          prevSlide();
          break;
        case 'next-slide':
          nextSlide();
          break;
        case 'go-slide': {
          const idx = Number(actionEl.getAttribute('data-slide-idx'));
          if (!Number.isNaN(idx)) goToSlide(idx);
          break;
        }
        case 'set-orient': {
          const orient = actionEl.getAttribute('data-orient') as CueDeckOrientation | null;
          if (orient) setOrientation(orient);
          break;
        }
        case 'toggle-orient':
          setOrientation(state.orientation === 'landscape' ? 'portrait' : 'landscape');
          break;
        case 'replay':
          replayAnimation();
          break;
        case 'pause-reveal':
          togglePauseReveal();
          break;
        case 'step-reveal':
          stepRevealManual();
          break;
        case 'rec-guide':
          state.recGuide = !state.recGuide;
          $('cd-stageFrame')?.classList.toggle('rec-guide', state.recGuide);
          break;
        case 'zen-mode':
          toggleZenMode();
          break;
        case 'fullscreen':
          toggleStageFullscreen();
          break;
        case 'toggle-clean-visual': {
          if (!state.data) break;
          const s = state.data.slides[state.currentIndex];
          s.visual.hideOverlays = !s.visual.hideOverlays;
          if (s.visual.hideOverlays && !['image', 'meme'].includes(s.mode)) {
            s.mode = 'image';
          }
          saveSession();
          renderSlideRail();
          renderCurrentSlide();
          showToast(
            s.visual.hideOverlays
              ? 'Hid badge & stage text — ready for clean image.'
              : 'Restored badge & text overlays.'
          );
          break;
        }
        case 'set-bg': {
          if (!state.data) break;
          const preset = actionEl.getAttribute('data-bg') as CueDeckBgPreset | null;
          if (preset) {
            state.data.slides[state.currentIndex].visual.bgPreset = preset;
            saveSession();
            renderCurrentSlide();
          }
          break;
        }
        case 'apply-bg-all': {
          if (!state.data) break;
          const cur = state.data.slides[state.currentIndex].visual;
          state.data.slides.forEach((s) => {
            s.visual.bgPreset = cur.bgPreset || 'theme-paper';
            s.visual.customBg = cur.customBg || '';
            s.visual.gridOverlay = Boolean(cur.gridOverlay);
            s.visual.gridColor = cur.gridColor || '#66b8ff';
          });
          saveSession();
          renderCurrentSlide();
          showToast('Applied background & grid settings to all slides.');
          break;
        }
        case 'toggle-grid': {
          if (!state.data) break;
          const v = state.data.slides[state.currentIndex].visual;
          v.gridOverlay = !v.gridOverlay;
          saveSession();
          renderCurrentSlide();
          break;
        }
        case 'toggle-vignette': {
          if (!state.data) break;
          const v = state.data.slides[state.currentIndex].visual;
          v.vignette = !v.vignette;
          saveSession();
          renderCurrentSlide();
          break;
        }
        case 'preview-transition': {
          if (!state.data) break;
          const prevIdx =
            state.currentIndex > 0 ? state.currentIndex - 1 : state.data.slides.length - 1;
          const prevSlide = state.data.slides[prevIdx];
          const curSlide = state.data.slides[state.currentIndex];
          const tr: CueDeckTransition = curSlide.visual.transition || 'fade';
          const outHtml = prevSlide
            ? buildStageHtml(prevSlide, state.slideImages[prevSlide.id])
            : '';
          const outLight = isLightBgSlide(prevSlide, state.theme);
          const outPaper =
            prevSlide?.visual.bgPreset === 'paper' || prevSlide?.visual.bgPreset === 'grid-paper';
          renderCurrentSlide({
            animateTransition: true,
            outgoingHtml: outHtml,
            outgoingLight: outLight,
            outgoingForcePaper: outPaper,
          });
          showToast(
            tr === 'none' ? 'Hard Cut (instant).' : `Previewing transition: ${tr}`
          );
          break;
        }
        case 'apply-transition-all': {
          if (!state.data) break;
          const tr: CueDeckTransition =
            state.data.slides[state.currentIndex].visual.transition || 'fade';
          state.data.slides.forEach((s) => {
            s.visual.transition = tr;
          });
          saveSession();
          showToast(`Applied "${tr}" transition to all ${state.data.slides.length} slides.`);
          break;
        }
        case 'randomize-transitions': {
          if (!state.data) break;
          state.data.slides.forEach((s, i) => {
            s.visual.transition = CURATED_TRANSITION_MIX[i % CURATED_TRANSITION_MIX.length];
          });
          saveSession();
          syncFxControls(state.data.slides[state.currentIndex]);
          showToast('Applied curated cinematic transition mix across all slides.');
          break;
        }
        case 'toggle-annot':
          annotCtrl.toggleAnnotMode();
          break;
        case 'undo-annot':
          annotCtrl.undoAnnotation();
          break;
        case 'clear-annot':
          annotCtrl.clearSlideAnnotations();
          break;
        case 'set-annot-tool': {
          const tool = actionEl.getAttribute('data-tool') as CueDeckAnnotTool | null;
          if (tool) annotCtrl.setAnnotTool(tool);
          break;
        }
        case 'set-annot-color': {
          const color = actionEl.getAttribute('data-color');
          if (color) annotCtrl.setAnnotColor(color, actionEl);
          break;
        }
        case 'toggle-timer':
          toggleRecTimer();
          break;
        case 'reset-timer':
          resetRecTimer();
          break;
      }
    },
    { signal }
  );

  // Mode Content Live Inspector delegated input/change listener
  const modeEditorBody = $('cd-modeEditorBody');
  const handleModeFieldUpdate = (e: Event) => {
    if (!state.data) return;
    const el = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
    const field = el?.getAttribute('data-cd-field');
    if (!el || !field) return;
    const slide = state.data.slides[state.currentIndex];
    if (!slide) return;

    const val = el.value;
    switch (field) {
      case 'visual.badge':
        slide.visual.badge = val;
        break;
      case 'visual.memeId':
        slide.visual.memeId = val;
        break;
      case 'visual.topText':
        slide.visual.topText = val;
        break;
      case 'visual.bottomText':
        slide.visual.bottomText = val;
        break;
      case 'stat.value':
        slide.stat.value = val;
        break;
      case 'stat.label':
        slide.stat.label = val;
        break;
      case 'stat.sublabel':
        slide.stat.sublabel = val;
        break;
      case 'quote.text':
        slide.quote.text = val;
        break;
      case 'quote.author':
        slide.quote.author = val;
        break;
      case 'compare.leftTitle':
        slide.compare.leftTitle = val;
        break;
      case 'compare.rightTitle':
        slide.compare.rightTitle = val;
        break;
      case 'compare.leftItems':
        slide.compare.leftItems = val
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        break;
      case 'compare.rightItems':
        slide.compare.rightItems = val
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        break;
      case 'keywords.comma':
        slide.keywords = val
          .split(/[\n,]+/)
          .map((x) => x.trim())
          .filter(Boolean);
        break;
      case 'keywords.lines':
        slide.keywords = val
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        break;
      case 'script':
        slide.script = val;
        break;
    }
    refreshStageLiveOnly();
  };
  modeEditorBody?.addEventListener('input', handleModeFieldUpdate, { signal });
  modeEditorBody?.addEventListener('change', handleModeFieldUpdate, { signal });

  // Theme dropdowns
  $<HTMLSelectElement>('cd-themeSelect')?.addEventListener(
    'change',
    (e) => setTheme((e.target as HTMLSelectElement).value),
    { signal }
  );
  $<HTMLSelectElement>('cd-homeThemeSelect')?.addEventListener(
    'change',
    (e) => setTheme((e.target as HTMLSelectElement).value),
    { signal }
  );

  // Studio selects & sliders
  $<HTMLSelectElement>('cd-slideModeSelect')?.addEventListener(
    'change',
    (e) => {
      if (!state.data) return;
      state.data.slides[state.currentIndex].mode = (e.target as HTMLSelectElement)
        .value as CueDeckSlideMode;
      const details = $<HTMLDetailsElement>('cd-modeEditorDetails');
      if (details) details.open = true;
      saveSession();
      renderSlideRail();
      renderCurrentSlide();
    },
    { signal }
  );

  $<HTMLSelectElement>('cd-revealStyleSelect')?.addEventListener(
    'change',
    (e) => {
      if (!state.data) return;
      state.data.slides[state.currentIndex].revealStyle = (e.target as HTMLSelectElement)
        .value as CueDeckRevealStyle;
      saveSession();
      renderCurrentSlide();
    },
    { signal }
  );

  $<HTMLInputElement>('cd-speedSlider')?.addEventListener(
    'input',
    (e) => updateRevealSpeed(Number((e.target as HTMLInputElement).value)),
    { signal }
  );

  $<HTMLInputElement>('cd-customBgColor')?.addEventListener(
    'input',
    (e) => {
      if (!state.data) return;
      const v = state.data.slides[state.currentIndex].visual;
      v.bgPreset = 'custom';
      v.customBg = (e.target as HTMLInputElement).value;
      saveSession();
      renderCurrentSlide();
    },
    { signal }
  );

  $<HTMLInputElement>('cd-gridColorPicker')?.addEventListener(
    'input',
    (e) => {
      if (!state.data) return;
      const v = state.data.slides[state.currentIndex].visual;
      v.gridColor = (e.target as HTMLInputElement).value;
      v.gridOverlay = true;
      saveSession();
      renderCurrentSlide();
    },
    { signal }
  );

  $<HTMLSelectElement>('cd-slideFilterSelect')?.addEventListener(
    'change',
    (e) => {
      if (!state.data) return;
      state.data.slides[state.currentIndex].visual.filter = (e.target as HTMLSelectElement)
        .value as CueDeckImageFilter;
      saveSession();
      renderCurrentSlide();
    },
    { signal }
  );

  $<HTMLSelectElement>('cd-slideMotionSelect')?.addEventListener(
    'change',
    (e) => {
      if (!state.data) return;
      state.data.slides[state.currentIndex].visual.motion = (e.target as HTMLSelectElement)
        .value as CueDeckMotion;
      saveSession();
      renderCurrentSlide();
    },
    { signal }
  );

  $<HTMLSelectElement>('cd-slideTransitionSelect')?.addEventListener(
    'change',
    (e) => {
      if (!state.data) return;
      const tr = (e.target as HTMLSelectElement).value as CueDeckTransition;
      state.data.slides[state.currentIndex].visual.transition = tr;
      saveSession();
      const prevIdx =
        state.currentIndex > 0 ? state.currentIndex - 1 : state.data.slides.length - 1;
      const prevSlide = state.data.slides[prevIdx];
      const outHtml = prevSlide ? buildStageHtml(prevSlide, state.slideImages[prevSlide.id]) : '';
      renderCurrentSlide({
        animateTransition: tr !== 'none',
        outgoingHtml: outHtml,
        outgoingLight: isLightBgSlide(prevSlide, state.theme),
        outgoingForcePaper:
          prevSlide?.visual.bgPreset === 'paper' || prevSlide?.visual.bgPreset === 'grid-paper',
      });
      showToast(`Slide transition set to: ${tr}`);
    },
    { signal }
  );

  $<HTMLSelectElement>('cd-transitionSpeedSelect')?.addEventListener(
    'change',
    (e) => {
      const spd = (e.target as HTMLSelectElement).value as CueDeckTransitionSpeed;
      state.transitionSpeed = spd === 'fast' || spd === 'slow' ? spd : 'normal';
      saveSession();
      showToast(`Transition speed: ${state.transitionSpeed}`);
    },
    { signal }
  );

  $<HTMLInputElement>('cd-annotWidthSlider')?.addEventListener(
    'input',
    (e) => {
      state.annot.width = Number((e.target as HTMLInputElement).value);
    },
    { signal }
  );

  // File Inputs & Drag-and-Drop
  $<HTMLInputElement>('cd-jsonFileInput')?.addEventListener(
    'change',
    (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const inp = $<HTMLTextAreaElement>('cd-jsonInput');
        if (inp) inp.value = String(reader.result || '');
        void parseAndLoadJson();
      };
      reader.readAsText(file);
    },
    { signal }
  );

  const jsonBox = $<HTMLTextAreaElement>('cd-jsonInput');
  if (jsonBox) {
    (['dragenter', 'dragover'] as const).forEach((ev) =>
      jsonBox.addEventListener(
        ev,
        (e) => {
          e.preventDefault();
          jsonBox.classList.add('dragover');
        },
        { signal }
      )
    );
    (['dragleave', 'drop'] as const).forEach((ev) =>
      jsonBox.addEventListener(
        ev,
        (e) => {
          e.preventDefault();
          jsonBox.classList.remove('dragover');
        },
        { signal }
      )
    );
    jsonBox.addEventListener(
      'drop',
      (e) => {
        const file = e.dataTransfer?.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          jsonBox.value = String(reader.result || '');
          void parseAndLoadJson();
        };
        reader.readAsText(file);
      },
      { signal }
    );
  }

  $<HTMLInputElement>('cd-slideImgInput')?.addEventListener(
    'change',
    (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file || state.pendingImageSlideIdx === null || !state.data) return;
      const targetIdx = state.pendingImageSlideIdx;
      const reader = new FileReader();
      reader.onload = async () => {
        if (!state.data?.slides[targetIdx]) return;
        const slide = state.data.slides[targetIdx];
        const dataUrl = String(reader.result || '');
        state.slideImages[slide.id] = dataUrl;
        await dbPut('slideImages', slide.id, dataUrl);
        if (slide.mode !== 'hybrid') slide.mode = 'image';
        saveSession();
        if ($('cd-viewMedia')?.classList.contains('active')) renderMediaManager();
        if ($('cd-viewStudio')?.classList.contains('active')) renderStudioAll();
        showToast(`Uploaded image for Slide #${targetIdx + 1}`);
      };
      reader.readAsDataURL(file);
    },
    { signal }
  );

  $<HTMLInputElement>('cd-libraryImgUpload')?.addEventListener(
    'change',
    (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        const entry = {
          id: 'cm_' + Date.now(),
          name: file.name.replace(/\.[^.]+$/, ''),
          dataUrl: String(reader.result || ''),
        };
        state.customMemes.unshift(entry);
        await dbPut('customMemes', null, entry);
        openMemeLibraryModal(state.memeTargetSlideIdx);
        showToast(`Saved "${entry.name}" to your meme library.`);
      };
      reader.readAsDataURL(file);
    },
    { signal }
  );

  // Global Studio Keyboard Shortcuts
  window.addEventListener(
    'keydown',
    (e) => {
      if (root.querySelector('.cd-modal-backdrop.open')) {
        if (e.key === 'Escape') {
          root.querySelectorAll('.cd-modal-backdrop.open').forEach((m) => m.classList.remove('open'));
        }
        return;
      }
      if (!$('cd-viewStudio')?.classList.contains('active')) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        annotCtrl.undoAnnotation();
        return;
      }
      if (e.key === 'Escape' && state.zenMode) {
        e.preventDefault();
        toggleZenMode();
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        stepRevealManual();
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        annotCtrl.toggleAnnotMode();
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        toggleFxBar();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        replayAnimation();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePauseReveal();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleZenMode();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleStageFullscreen();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        const next = Math.max(80, state.wpm - 10);
        const slider = $<HTMLInputElement>('cd-speedSlider');
        if (slider) slider.value = String(next);
        updateRevealSpeed(next);
      } else if (e.key === '=' || e.key === '+') {
        e.preventDefault();
        const next = Math.min(260, state.wpm + 10);
        const slider = $<HTMLInputElement>('cd-speedSlider');
        if (slider) slider.value = String(next);
        updateRevealSpeed(next);
      }
    },
    { signal }
  );

  /* -------------------------------------------------------------------------
     10. HYDRATE SESSION ON MOUNT
  ------------------------------------------------------------------------- */
  const restoreSession = async () => {
    renderThemeGrid();
    try {
      const [imgs, memes] = await Promise.all([
        dbGetAllMap('slideImages'),
        dbGetAllList('customMemes'),
      ]);
      if (signal.aborted) return;
      state.slideImages = imgs;
      state.customMemes = memes;
    } catch {
      // IndexedDB unavailable
    }

    const saved = loadCueDeckSession();
    if (signal.aborted) return;

    const resolvedTheme = loadGlobalTheme(saved?.theme || state.theme);
    setTheme(resolvedTheme, false);

    if (saved?.orientation) setOrientation(saved.orientation, false);
    else setOrientation('landscape', false);

    if (saved?.wpm) {
      state.wpm = saved.wpm;
      const slider = $<HTMLInputElement>('cd-speedSlider');
      const lbl = $('cd-speedLabel');
      if (slider) slider.value = String(state.wpm);
      if (lbl) lbl.textContent = `${state.wpm} wpm`;
    }
    if (
      saved?.transitionSpeed === 'fast' ||
      saved?.transitionSpeed === 'normal' ||
      saved?.transitionSpeed === 'slow'
    ) {
      state.transitionSpeed = saved.transitionSpeed;
      const speedSel = $<HTMLSelectElement>('cd-transitionSpeedSelect');
      if (speedSel) speedSel.value = state.transitionSpeed;
    }
    if (saved?.annotations) state.annotations = saved.annotations;

    // Auto-load & validate if navigated from 📚 Demo Library (?library=<slug>)
    try {
      const libLoaded = await consumeLibraryQueryParam('cuedeck');
      if (signal.aborted) return;
      if (libLoaded) {
        const inp = $<HTMLTextAreaElement>('cd-jsonInput');
        if (inp) inp.value = libLoaded.rawJson;
        await parseAndLoadJson();
        switchView('setup', false);
        showToast(`Loaded "${libLoaded.item.title}" from Library — ready to enter Studio!`);
        return;
      }
    } catch {
      if (!signal.aborted) showToast('Could not load CueDeck demo from Library.');
    }

    if (saved?.data && saved.data.slides?.length) {
      state.data = saved.data;
      state.currentIndex = Math.min(saved.currentIndex || 0, state.data.slides.length - 1);
      const inp = $<HTMLTextAreaElement>('cd-jsonInput');
      const pill = $('cd-jsonStatusPill');
      const launchBar = $('cd-launchBar');
      if (inp) inp.value = JSON.stringify(state.data, null, 2);
      if (pill) pill.textContent = `RESTORED · ${state.data.slides.length} SLIDES`;
      enableAppTabs(true);
      renderProjectSummary();
      if (launchBar) launchBar.style.display = 'flex';
      if (saved.currentView === 'studio' || saved.currentView === 'media') {
        switchView(saved.currentView, false);
      }
    }
  };

  void restoreSession();

  return () => {
    backGuard.destroy();
    ac.abort();
    clearRevealTimers();
    clearActiveTransition();
    if (state.recTimerInterval) {
      clearInterval(state.recTimerInterval);
      state.recTimerInterval = null;
    }
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  };
}
