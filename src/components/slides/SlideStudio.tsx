'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import '@/components/slides/slides.css';
import type { ThemeId } from '@/types/case';
import type {
  SlideDeckDictionary,
  SlideDecorationId,
  SlideFontScale,
  SlideItem,
  SlideLayoutType,
  SlideOrientation,
  SlideStudioViewMode,
} from '@/types/slides';
import { BrandWordmark } from '@/components/BrandWordmark';
import { SlideCanvas } from '@/components/slides/SlideCanvas';
import { SlideEditorPanel } from '@/components/slides/SlideEditorPanel';
import { SlideSetupView } from '@/components/slides/SlideSetupView';
import { SLIDE_DECORATIONS } from '@/lib/slideDecorations';
import {
  createAnswerReplicaSlide,
  createBlankSlide,
  getDefaultAnswerBadgeForLanguage,
  getLayoutMeta,
  normalizeSlideDeck,
  sanitizeAndParseSlideJson,
  SLIDE_LAYOUTS,
  validateSlideDeck,
} from '@/lib/slideParser';
import {
  SAMPLE_PORTRAIT_SLIDE_DECK,
  SAMPLE_SLIDE_DECK,
  SLIDE_DECK_GENERATOR_PROMPT,
} from '@/lib/slidePrompts';
import {
  clearAllSlideImages,
  clearSlideStudioState,
  deleteSlideImage,
  loadAllSlideImages,
  loadSavedSlideStudioState,
  saveSlideImage,
  saveSlideStudioState,
} from '@/lib/slideStorage';
import { loadGlobalTheme, saveGlobalTheme } from '@/lib/globalTheme';
import { consumeLibraryQueryParam } from '@/lib/libraryLoader';
import { useDoubleBackExitGuard } from '@/lib/backGuard';
import { isValidThemeId, THEMES } from '@/lib/themeManager';
import { copyText, downloadText } from '@/lib/formatters';

function applyDocumentTheme(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  if (themeId === 'clinical-sage') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', themeId);
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

const LOCKED_FONT_SCALE: SlideFontScale = 'large';

export function SlideStudio() {
  const [deck, setDeck] = useState<SlideDeckDictionary | null>(null);
  const [rawJson, setRawJson] = useState('');
  const [viewMode, setViewMode] = useState<SlideStudioViewMode>('setup');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [orientation, setOrientation] = useState<SlideOrientation>('landscape');
  const fontScale: SlideFontScale = LOCKED_FONT_SCALE;
  const [globalDecoration, setGlobalDecoration] = useState<SlideDecorationId>('botanical-sage');
  const [stageDisplayMode, setStageDisplayMode] = useState<'single' | 'grid'>('single');
  const [skipImages, setSkipImages] = useState(false);
  const [theme, setTheme] = useState<ThemeId>('clinical-sage');
  const [imagesByKey, setImagesByKey] = useState<Record<string, string>>({});
  const [addLayoutType, setAddLayoutType] = useState<SlideLayoutType>('reading_passage');

  const [dragOver, setDragOver] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    title: string;
    details?: string[];
  } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string, durationMs = 2600) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), durationMs);
  }, []);

  useDoubleBackExitGuard(viewMode === 'studio' && Boolean(deck), showToast);

  // Hydrate saved studio session + IndexedDB images + shared global theme
  useEffect(() => {
    const saved = loadSavedSlideStudioState();
    const initialTheme = loadGlobalTheme(saved.theme);
    applyDocumentTheme(initialTheme);

    let cancelled = false;
    loadAllSlideImages().then((imgs) => {
      if (cancelled) return;
      setImagesByKey(imgs);
    });

    const timer = window.setTimeout(() => {
      setTheme(initialTheme);
      const hasLibParam =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).has('library');

      if (hasLibParam) {
        void consumeLibraryQueryParam('slide-studio')
          .then((loaded) => {
            if (cancelled || !loaded) return;
            const parsed = sanitizeAndParseSlideJson(loaded.rawJson);
            if (parsed.error) {
              setFeedback({ kind: 'error', title: parsed.error });
              return;
            }
            const normalized = normalizeSlideDeck(parsed.data, { shuffleChoices: true });
            const check = validateSlideDeck(normalized);
            if (!check.valid) {
              setFeedback({
                kind: 'error',
                title: 'Library presentation validation failed',
                details: check.errors,
              });
              return;
            }
            setDeck(normalized);
            setRawJson(JSON.stringify(normalized, null, 2));
            setViewMode('setup');
            setActiveSlideIndex(0);
            if (normalized.deck_meta.default_decoration) {
              setGlobalDecoration(normalized.deck_meta.default_decoration);
            }
            setOrientation(
              normalized.deck_meta.orientation ||
                normalized.deck_meta.default_orientation ||
                'landscape'
            );
            setFeedback({
              kind: 'success',
              title: `Loaded "${normalized.deck_meta.title}" from Library — ${normalized.slides.length} slides validated and ready. Click "Enter Slide Studio →" to launch!`,
            });
            showToast(`Loaded "${loaded.item.title}" from Library`);
          })
          .catch(() => {
            if (!cancelled) showToast('Could not load presentation demo from Library.');
          })
          .finally(() => {
            if (!cancelled) setHydrated(true);
          });
        return;
      }

      if (saved.deck) {
        const normalized = normalizeSlideDeck(saved.deck);
        setDeck(normalized);
        setRawJson(saved.rawJson || JSON.stringify(normalized, null, 2));
        setViewMode(saved.viewMode);
        setActiveSlideIndex(
          Math.min(saved.activeSlideIndex, Math.max(0, normalized.slides.length - 1))
        );
        setOrientation(
          normalized.deck_meta.orientation ||
            normalized.deck_meta.default_orientation ||
            'landscape'
        );
        setGlobalDecoration(saved.globalDecoration);
        setStageDisplayMode(saved.stageDisplayMode);
        setSkipImages(saved.skipImages);
      } else if (saved.rawJson) {
        setRawJson(saved.rawJson);
      }
      setHydrated(true);
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [showToast]);

  // Persist session changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    saveSlideStudioState({
      deck,
      rawJson,
      viewMode,
      activeSlideIndex,
      orientation,
      fontScale,
      globalDecoration,
      stageDisplayMode,
      skipImages,
      theme,
    });
  }, [
    hydrated,
    deck,
    rawJson,
    viewMode,
    activeSlideIndex,
    orientation,
    fontScale,
    globalDecoration,
    stageDisplayMode,
    skipImages,
    theme,
  ]);

  // Keep dynamic @page full-bleed orientation rule synced for Print-to-PDF (0mm margins edge-to-edge)
  useEffect(() => {
    const styleId = 'slide-studio-dynamic-page-rule';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    const pageSize = orientation === 'portrait' ? '8.5in 11in' : '11in 8.5in';
    styleEl.textContent = `@page { size: ${pageSize}; margin: 0 !important; }`;
    return () => {
      const existing = document.getElementById(styleId);
      if (existing) existing.remove();
    };
  }, [orientation]);

  // Keyboard shortcuts (← / → in studio mode, Esc closes modal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && previewOpen) {
        setPreviewOpen(false);
        return;
      }
      if (viewMode !== 'studio' || !deck) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveSlideIndex((i) => Math.min(deck.slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveSlideIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, deck, previewOpen]);

  const handleSelectTheme = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    applyDocumentTheme(nextTheme);
    saveGlobalTheme(nextTheme);
  };

  const handleParseJson = (text: string) => {
    const parsed = sanitizeAndParseSlideJson(text);
    if (parsed.error) {
      setFeedback({ kind: 'error', title: parsed.error });
      return;
    }
    const normalized = normalizeSlideDeck(parsed.data, { shuffleChoices: true });
    const check = validateSlideDeck(normalized);
    if (!check.valid) {
      setFeedback({
        kind: 'error',
        title: 'Presentation JSON validation failed',
        details: check.errors,
      });
      return;
    }

    setDeck(normalized);
    setRawJson(JSON.stringify(normalized, null, 2));
    setActiveSlideIndex(0);
    if (normalized.deck_meta.default_decoration) {
      setGlobalDecoration(normalized.deck_meta.default_decoration);
    }
    setOrientation(
      normalized.deck_meta.orientation ||
        normalized.deck_meta.default_orientation ||
        'landscape'
    );
    setFeedback({
      kind: 'success',
      title: `Loaded "${normalized.deck_meta.title}" — ${normalized.slides.length} slides ready.`,
      details: check.warnings.length > 0 ? check.warnings : undefined,
    });
    showToast(`Validated ${normalized.slides.length} slides`);
  };

  const handleLoadSampleDeck = (sample: SlideDeckDictionary, label: string) => {
    const normalized = normalizeSlideDeck(JSON.parse(JSON.stringify(sample)), {
      shuffleChoices: true,
    });
    const jsonStr = JSON.stringify(normalized, null, 2);
    setDeck(normalized);
    setRawJson(jsonStr);
    setActiveSlideIndex(0);
    setGlobalDecoration(normalized.deck_meta.default_decoration || 'botanical-sage');
    setOrientation(
      normalized.deck_meta.orientation ||
        normalized.deck_meta.default_orientation ||
        'landscape'
    );
    setFeedback({
      kind: 'success',
      title: `Loaded ${label} (${normalized.slides.length} slides with Exact-Replica Answer Slides): "${normalized.deck_meta.title}"`,
    });
    showToast(`${label} loaded (${normalized.slides.length} slides) — click Enter Slide Studio!`);
  };

  const handleClear = () => {
    setDeck(null);
    setRawJson('');
    setViewMode('setup');
    setActiveSlideIndex(0);
    setSkipImages(false);
    setFeedback(null);
    setImagesByKey({});
    clearSlideStudioState();
    void clearAllSlideImages();
    showToast('Cleared Slide Studio session');
  };

  const handleUploadImageForKey = async (key: string, file: File) => {
    try {
      const dataUrl = await readFileAsDataUrl(file);
      await saveSlideImage(key, dataUrl);
      setImagesByKey((prev) => ({ ...prev, [key]: dataUrl }));
      showToast(`Attached image (${file.name})`);
    } catch {
      showToast('Could not read image file');
    }
  };

  const handleRemoveImageForKey = async (key: string) => {
    await deleteSlideImage(key);
    setImagesByKey((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    showToast('Image removed');
  };

  const updateDeckSlides = (updater: (slides: SlideItem[]) => SlideItem[]) => {
    setDeck((prev) => {
      if (!prev) return prev;
      const nextSlides = updater(prev.slides);
      const nextDeck: SlideDeckDictionary = { ...prev, slides: nextSlides };
      setRawJson(JSON.stringify(nextDeck, null, 2));
      return nextDeck;
    });
  };

  const handleUpdateActiveSlide = (updated: SlideItem) => {
    updateDeckSlides((slides) =>
      slides.map((s, idx) => (idx === activeSlideIndex ? updated : s))
    );
  };

  const handleMoveSlide = (idx: number, delta: -1 | 1) => {
    if (!deck) return;
    const target = idx + delta;
    if (target < 0 || target >= deck.slides.length) return;
    updateDeckSlides((slides) => {
      const copy = [...slides];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
    if (activeSlideIndex === idx) setActiveSlideIndex(target);
    else if (activeSlideIndex === target) setActiveSlideIndex(idx);
  };

  const handleDuplicateSlide = (idx: number) => {
    if (!deck) return;
    const source = deck.slides[idx];
    const clone: SlideItem = {
      ...JSON.parse(JSON.stringify(source)),
      id: `${source.id}-copy-${Date.now().toString(36)}`,
      title: `${source.title} (Copy)`,
    };
    updateDeckSlides((slides) => {
      const copy = [...slides];
      copy.splice(idx + 1, 0, clone);
      return copy;
    });
    setActiveSlideIndex(idx + 1);
    showToast('Slide duplicated');
  };

  const handleCloneAsAnswerReplica = (idx: number) => {
    if (!deck) return;
    const source = deck.slides[idx];
    const badge =
      deck.deck_meta.answer_badge_label ||
      getDefaultAnswerBadgeForLanguage(deck.deck_meta.language);
    const replica = createAnswerReplicaSlide(source, badge);
    replica.id = `${source.id}-answers-${Date.now().toString(36)}`;
    updateDeckSlides((slides) => {
      const copy = [...slides];
      copy.splice(idx + 1, 0, replica);
      return copy;
    });
    setActiveSlideIndex(idx + 1);
    showToast('Inserted Exact-Replica Answer Slide next');
  };

  const handleDeleteSlide = (idx: number) => {
    if (!deck || deck.slides.length <= 1) {
      showToast('A deck must keep at least 1 slide');
      return;
    }
    updateDeckSlides((slides) => slides.filter((_, i) => i !== idx));
    setActiveSlideIndex((cur) => Math.max(0, Math.min(cur, deck.slides.length - 2)));
    showToast('Slide deleted');
  };

  const handleAddSlide = () => {
    if (!deck) return;
    const newSlide = createBlankSlide(addLayoutType, deck.slides.length);
    const insertAt = Math.min(deck.slides.length, activeSlideIndex + 1);
    updateDeckSlides((slides) => {
      const copy = [...slides];
      copy.splice(insertAt, 0, newSlide);
      return copy;
    });
    setActiveSlideIndex(insertAt);
    showToast(`Added ${getLayoutMeta(addLayoutType).label} slide`);
  };

  const handleExportJson = () => {
    if (!deck) return;
    const slug = (deck.deck_meta.title || 'study-deck')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    downloadText(`${slug || 'study-deck'}-slides.json`, JSON.stringify(deck, null, 2));
    showToast('Downloaded updated presentation .json');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const activeSlide = deck?.slides[activeSlideIndex] || deck?.slides[0] || null;

  return (
    <div className="slides-root">
      {toastMessage && (
        <div className={`toast no-print ${toastMessage.startsWith('⚠') ? 'toast-warn' : ''}`}>
          {toastMessage}
        </div>
      )}

      {/* Prompt Preview Modal */}
      {previewOpen && (
        <div
          className="modal-backdrop open no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Slide Studio Generator Prompt Preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
        >
          <div className="modal-shell" style={{ maxWidth: '860px' }}>
            <div className="modal-head">
              <div>
                <span className="micro-label">ENGINEERED PROMPT · SLIDE STUDIO</span>
                <h2 className="serif-title modal-title">
                  Study Presentation Deck Generator Prompt
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    void copyText(
                      SLIDE_DECK_GENERATOR_PROMPT,
                      'Slide Deck Generator Prompt',
                      showToast
                    )
                  }
                >
                  Copy prompt
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPreviewOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
            <div className="modal-body">
              <pre
                style={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  lineHeight: 1.55,
                  margin: 0,
                  background: 'var(--surface-card-inner)',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                {SLIDE_DECK_GENERATOR_PROMPT}
              </pre>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'setup' || !deck ? (
        <SlideSetupView
          theme={theme}
          onSelectTheme={handleSelectTheme}
          rawJson={rawJson}
          onRawJsonChange={setRawJson}
          deck={deck}
          imagesByKey={imagesByKey}
          skipImages={skipImages}
          onToggleSkipImages={setSkipImages}
          globalDecoration={globalDecoration}
          onSelectDecoration={setGlobalDecoration}
          orientation={orientation}
          feedback={feedback}
          dragOver={dragOver}
          onDragOver={setDragOver}
          onParseJson={handleParseJson}
          onLoadLandscapeSample={() =>
            handleLoadSampleDeck(SAMPLE_SLIDE_DECK, 'Landscape 16:9 Demo')
          }
          onLoadPortraitSample={() =>
            handleLoadSampleDeck(SAMPLE_PORTRAIT_SLIDE_DECK, 'Portrait 3:4 Demo')
          }
          onClear={handleClear}
          onUploadSlotImage={(slotId, file) => void handleUploadImageForKey(slotId, file)}
          onRemoveSlotImage={(slotId) => void handleRemoveImageForKey(slotId)}
          onLaunchStudio={() => {
            setViewMode('studio');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenPromptPreview={() => setPreviewOpen(true)}
          onToast={showToast}
        />
      ) : (
        <>
          {/* Sticky Studio Top Header */}
          <header className="slides-studio-header no-print">
            <div className="slides-studio-header-left">
              <button
                type="button"
                className="wordmark wordmark-btn"
                onClick={() => setViewMode('setup')}
                title="Return to Slide Studio setup & prompt screen"
              >
                <BrandWordmark title="CASE ARCHIVE" subtitle="SLIDE STUDIO" />
              </button>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '16px',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '300px',
                  }}
                >
                  {deck.deck_meta.title}
                </div>
                <div className="micro-label">
                  {deck.slides.length} SLIDES · {orientation.toUpperCase()}
                </div>
              </div>
            </div>

            <div className="slides-studio-header-right">
              <button
                type="button"
                className="btn btn-paper btn-sm"
                onClick={() =>
                  setStageDisplayMode((m) => (m === 'single' ? 'grid' : 'single'))
                }
              >
                {stageDisplayMode === 'single' ? '▦ Inspect All Slides' : '▣ Focused Slide'}
              </button>
              <button
                type="button"
                className="btn btn-paper btn-sm"
                onClick={handleExportJson}
              >
                Save .json
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handlePrintPdf}
              >
                🖨 Export PDF
              </button>
              <select
                className="theme-select-compact"
                aria-label="Color theme"
                value={theme}
                onChange={(e) => {
                  if (isValidThemeId(e.target.value)) handleSelectTheme(e.target.value);
                }}
              >
                {THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setViewMode('setup')}
              >
                ← Back to Slide Studio
              </button>
            </div>
          </header>

          {/* Studio Workspace: Left Control Sidebar + Right Preview Stage */}
          <div className="slides-workspace no-print">
            <aside className="slides-sidebar">
              {/* Locked Deck Format Banner (Font Scale permanently locked to Large) */}
              <div className="slides-sb-block">
                <div className="micro-label" style={{ marginBottom: '6px' }}>
                  FIXED DECK FORMAT (LOCKED)
                </div>
                <div
                  style={{
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: 'var(--surface-teal)',
                    border: '1px solid var(--border-teal)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--accent-green)',
                  }}
                >
                  {orientation === 'portrait'
                    ? '🔒 ▮ PORTRAIT · FULL-BLEED LETTER'
                    : '🔒 ▬ LANDSCAPE · FULL-BLEED LETTER'}
                </div>
              </div>

              {/* 20 Reusable Slide Decorations */}
              <details className="slides-sb-details">
                <summary>
                  <span>
                    20 DECORATIONS ·{' '}
                    {SLIDE_DECORATIONS.find((d) => d.id === globalDecoration)?.name}
                  </span>
                  <span>▾</span>
                </summary>
                <div className="slides-sb-details-body">
                  <div className="slides-deco-grid">
                    {SLIDE_DECORATIONS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className={`slides-deco-btn ${globalDecoration === d.id ? 'active' : ''}`}
                        onClick={() => setGlobalDecoration(d.id)}
                        title={d.description}
                      >
                        <span
                          className="slides-deco-swatch"
                          style={{ background: d.bg, borderColor: d.border }}
                        >
                          <span
                            className="slides-deco-swatch-bar"
                            style={{ background: d.accent }}
                          />
                        </span>
                        <span
                          style={{
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {d.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </details>

              {/* Slide Navigator + Reorder + Add Slide */}
              <details className="slides-sb-details" open>
                <summary>
                  <span>SLIDE DECK ({deck.slides.length})</span>
                  <span>▾</span>
                </summary>
                <div className="slides-sb-details-body">
                  <div className="slides-nav-list">
                    {deck.slides.map((s, idx) => {
                      const meta = getLayoutMeta(s.layout);
                      return (
                        <div
                          key={s.id}
                          className={`slides-nav-row ${idx === activeSlideIndex ? 'active' : ''}`}
                        >
                          <button
                            type="button"
                            className="slides-nav-pick"
                            onClick={() => {
                              setActiveSlideIndex(idx);
                              setStageDisplayMode('single');
                            }}
                          >
                            <span className="slides-nav-num">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="slides-nav-info">
                              <span className="slides-nav-title">{s.title}</span>
                              <span className="slides-nav-type">
                                {s.is_answer_slide ? '✅ Answer Replica · ' : ''}
                                {meta.emoji} {meta.label}
                              </span>
                            </span>
                          </button>
                          <div className="slides-nav-mini-actions">
                            <button
                              type="button"
                              className="slides-icon-btn"
                              disabled={idx === 0}
                              onClick={() => handleMoveSlide(idx, -1)}
                              title="Move slide up"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              className="slides-icon-btn"
                              disabled={idx === deck.slides.length - 1}
                              onClick={() => handleMoveSlide(idx, 1)}
                              title="Move slide down"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              className="slides-icon-btn"
                              onClick={() => handleDuplicateSlide(idx)}
                              title="Duplicate slide"
                            >
                              ⧉
                            </button>
                            <button
                              type="button"
                              className="slides-icon-btn danger"
                              disabled={deck.slides.length <= 1}
                              onClick={() => handleDeleteSlide(idx)}
                              title="Delete slide"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add New Slide Bar */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '6px',
                      paddingTop: '8px',
                      borderTop: '1px solid var(--border-hairline)',
                    }}
                  >
                    <select
                      className="slides-select"
                      aria-label="New slide layout"
                      value={addLayoutType}
                      onChange={(e) => setAddLayoutType(e.target.value as SlideLayoutType)}
                    >
                      {SLIDE_LAYOUTS.map((l) => (
                        <option key={l.type} value={l.type}>
                          {l.emoji} {l.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ whiteSpace: 'nowrap' }}
                      onClick={handleAddSlide}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </details>

              {/* Live Slide Inspector / Editor */}
              {activeSlide && (
                <details className="slides-sb-details" open>
                  <summary>
                    <span>EDIT SLIDE {String(activeSlideIndex + 1).padStart(2, '0')}</span>
                    <span>▾</span>
                  </summary>
                  <div className="slides-sb-details-body">
                    <SlideEditorPanel
                      slide={activeSlide}
                      hasImage={Boolean(
                        (activeSlide.image_id && imagesByKey[activeSlide.image_id]) ||
                          imagesByKey[activeSlide.id]
                      )}
                      onChange={handleUpdateActiveSlide}
                      onCloneAsAnswerReplica={() => handleCloneAsAnswerReplica(activeSlideIndex)}
                      onUploadImage={(file) => {
                        const targetKey = activeSlide.image_id || activeSlide.id;
                        void handleUploadImageForKey(targetKey, file);
                      }}
                      onRemoveImage={() => {
                        const targetKey = activeSlide.image_id || activeSlide.id;
                        void handleRemoveImageForKey(targetKey);
                      }}
                      onToast={showToast}
                    />
                  </div>
                </details>
              )}
            </aside>

            {/* Right Live Preview / Inspection Stage */}
            <main className="slides-stage-pane">
              <div className="slides-stage-toolbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div className="slides-nav-fixed-cluster">
                    <button
                      type="button"
                      className="btn btn-paper btn-sm"
                      disabled={activeSlideIndex <= 0}
                      onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                    >
                      ← Prev
                    </button>
                    <span className="slides-nav-counter">
                      {String(activeSlideIndex + 1).padStart(2, '0')} /{' '}
                      {String(deck.slides.length).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={activeSlideIndex >= deck.slides.length - 1}
                      onClick={() =>
                        setActiveSlideIndex((i) => Math.min(deck.slides.length - 1, i + 1))
                      }
                    >
                      Next →
                    </button>
                  </div>
                  {activeSlide && (
                    <span className="micro-label" style={{ marginLeft: '4px' }}>
                      {getLayoutMeta(activeSlide.layout).emoji}{' '}
                      {getLayoutMeta(activeSlide.layout).label.toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="micro-label">
                  USE ← / → KEYS · LOCKED TO {orientation.toUpperCase()} FOR EXACT PDF FIT
                </span>
              </div>

              {stageDisplayMode === 'single' && activeSlide ? (
                <div className={`slides-single-wrap orient-${orientation}`}>
                  <SlideCanvas
                    slide={activeSlide}
                    slideNumber={activeSlideIndex + 1}
                    totalSlides={deck.slides.length}
                    deckTitle={deck.deck_meta.title}
                    orientation={orientation}
                    fontScale={fontScale}
                    globalDecoration={globalDecoration}
                    imagesByKey={imagesByKey}
                  />
                </div>
              ) : (
                <div className={`slides-all-grid orient-${orientation}`}>
                  {deck.slides.map((s, idx) => (
                    <div
                      key={s.id}
                      className={`slides-grid-card ${idx === activeSlideIndex ? 'active' : ''}`}
                      onClick={() => {
                        setActiveSlideIndex(idx);
                        setStageDisplayMode('single');
                      }}
                    >
                      <div className="slides-grid-card-meta">
                        <span>
                          {String(idx + 1).padStart(2, '0')} · {getLayoutMeta(s.layout).emoji}{' '}
                          {getLayoutMeta(s.layout).label}
                        </span>
                        <span>Click to edit</span>
                      </div>
                      <SlideCanvas
                        slide={s}
                        slideNumber={idx + 1}
                        totalSlides={deck.slides.length}
                        deckTitle={deck.deck_meta.title}
                        orientation={orientation}
                        fontScale={fontScale}
                        globalDecoration={globalDecoration}
                        imagesByKey={imagesByKey}
                        compactPreview
                      />
                    </div>
                  ))}
                </div>
              )}
            </main>
          </div>

          {/* Dedicated 1-Slide-Per-Page Print Container for Export PDF */}
          <div id="slide-print-deck" aria-hidden="true">
            {deck.slides.map((s, idx) => (
              <div key={`print-${s.id}`} className="slide-print-page">
                <SlideCanvas
                  slide={s}
                  slideNumber={idx + 1}
                  totalSlides={deck.slides.length}
                  deckTitle={deck.deck_meta.title}
                  orientation={orientation}
                  fontScale={fontScale}
                  globalDecoration={globalDecoration}
                  imagesByKey={imagesByKey}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
