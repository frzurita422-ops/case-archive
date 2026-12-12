'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ANNOTATION_COLORS,
  clearSurfaceAnnotations,
  createEmptySurfaceAnnotations,
  loadSurfaceAnnotations,
  makeAnnotationId,
  saveSurfaceAnnotations,
  type AnnotationColor,
  type AnnotationStroke,
  type StickyNote,
  type SurfaceAnnotations,
} from '@/lib/annotationStorage';
import {
  applyDraftHighlightRange,
  buildRangeFromCarets,
  clearDraftHighlights,
  clearHighlightsInDom,
  getCaretAtPoint,
  hasValidSelectionInRoot,
  highlightRangeInRoot,
  highlightSelectionInRoot,
  restoreHighlightsInDom,
  unwrapHighlightById,
  type CaretPoint,
} from '@/lib/annotationHighlighter';
import {
  SurfaceAnnotationLayer,
  type AnnotationTool,
} from '@/lib/annotationLayer';

interface ActiveSurfaceInfo {
  key: string;
  label: string;
  container: HTMLElement;
}

function slugifyScope(text: string): string {
  return (
    String(text || 'section')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'section'
  );
}

/**
 * Inspects the live DOM to determine whether the user is inside the Investigation
 * Workspace or inside a dedicated full-page section (Clipboard, Record, Evidence Drawer,
 * Reference Atlas, Forum Discussion, Working Journal, or Final Quiz).
 */
function detectActiveSurface(): ActiveSurfaceInfo | null {
  if (typeof document === 'undefined') return null;

  const crumbText =
    document.getElementById('hdr-case-crumb')?.textContent?.trim() ||
    document.getElementById('sb-case-title')?.textContent?.trim() ||
    'case';
  const caseKey = slugifyScope(crumbText);

  const detailScreen = document.getElementById('screen-detail');
  const detailArticle = document.getElementById('detail-article');
  const detailBody = document.getElementById('modal-body');
  if (detailScreen && !detailScreen.classList.contains('hidden') && detailArticle && detailBody) {
    const scopeKey = detailArticle.dataset.scopeKey || '';
    const appHeader = document.getElementById('app-header');
    // Hide annotation bubble on Home-launched guide / prompt previews when no case is active
    if (
      (scopeKey === 'guide' || scopeKey.startsWith('prompt-')) &&
      (!appHeader || appHeader.classList.contains('hidden'))
    ) {
      return null;
    }
    const pageTitle =
      document.getElementById('modal-title')?.textContent?.trim() || 'Active Section';
    return {
      key: `${caseKey}::page::${slugifyScope(scopeKey || pageTitle)}`,
      label: pageTitle,
      container: detailBody,
    };
  }

  const workspace = document.getElementById('screen-workspace');
  if (!workspace || workspace.classList.contains('hidden')) {
    return null;
  }

  return {
    key: `${caseKey}::workspace`,
    label: 'Investigation Workspace',
    container: workspace,
  };
}

function isInteractiveControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      '.annotation-layer-ignore, button, a, input, textarea, select, label, summary, [role="button"]'
    )
  );
}

export function AnnotationToolkit() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [tool, setTool] = useState<AnnotationTool>('browse');
  const [color, setColor] = useState<AnnotationColor>('amber');
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [surfaceLabel, setSurfaceLabel] = useState('Investigation Workspace');
  const [markCount, setMarkCount] = useState(0);
  const [hasSelection, setHasSelection] = useState(false);
  const [statusHint, setStatusHint] = useState<string | null>(null);

  const toolRef = useRef<AnnotationTool>(tool);
  const colorRef = useRef<AnnotationColor>(color);
  const widthRef = useRef<number>(strokeWidth);
  const surfaceRef = useRef<ActiveSurfaceInfo | null>(null);
  const dataRef = useRef<SurfaceAnnotations>(createEmptySurfaceAnnotations());
  const layerRef = useRef<SurfaceAnnotationLayer | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const lastHighlightCommitRef = useRef<number>(0);

  const flashHint = useCallback((msg: string) => {
    setStatusHint(msg);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setStatusHint(null), 2400);
  }, []);

  const persistCurrentData = useCallback(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const d = dataRef.current;
    saveSurfaceAnnotations(surface.key, d);
    setMarkCount(d.strokes.length + d.highlights.length + d.notes.length);
  }, []);

  // Keep refs synced with state and update canvas cursor & touch callout mode
  useEffect(() => {
    toolRef.current = tool;
    layerRef.current?.syncToolCursor();
    const container = surfaceRef.current?.container;
    if (container) {
      container.classList.toggle('annotation-highlight-touch-mode', tool === 'highlight');
    }
  }, [tool]);

  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    widthRef.current = strokeWidth;
  }, [strokeWidth]);

  const attachOrRefreshSurface = useCallback(() => {
    const detected = detectActiveSurface();
    if (!detected) {
      surfaceRef.current?.container.classList.remove('annotation-highlight-touch-mode');
      layerRef.current?.destroy();
      layerRef.current = null;
      surfaceRef.current = null;
      setVisible(false);
      setHasSelection(false);
      setTool('browse');
      return;
    }

    setVisible(true);
    const prevSurface = surfaceRef.current;
    const keyChanged = prevSurface?.key !== detected.key;
    if (prevSurface && prevSurface.container !== detected.container) {
      prevSurface.container.classList.remove('annotation-highlight-touch-mode');
      clearDraftHighlights(prevSurface.container);
    }
    surfaceRef.current = detected;
    detected.container.classList.toggle(
      'annotation-highlight-touch-mode',
      toolRef.current === 'highlight'
    );

    if (keyChanged) {
      dataRef.current = loadSurfaceAnnotations(detected.key);
      setSurfaceLabel(detected.label);
      setMarkCount(
        dataRef.current.strokes.length +
          dataRef.current.highlights.length +
          dataRef.current.notes.length
      );
      setHasSelection(false);
    }

    // Re-apply saved text highlights inside the active container (safe if already applied)
    restoreHighlightsInDom(detected.container, dataRef.current.highlights);

    // Ensure scroll-anchored canvas & sticky notes layer is attached to the active container
    if (!layerRef.current || !layerRef.current.isAttachedTo(detected.container)) {
      layerRef.current?.destroy();
      layerRef.current = new SurfaceAnnotationLayer(detected.container, {
        getTool: () => toolRef.current,
        getColor: () => colorRef.current,
        getStrokeWidth: () => widthRef.current,
        getStrokes: () => dataRef.current.strokes,
        getNotes: () => dataRef.current.notes,
        onAddStroke: (stroke: AnnotationStroke) => {
          dataRef.current = {
            ...dataRef.current,
            strokes: [...dataRef.current.strokes, stroke],
          };
          persistCurrentData();
          layerRef.current?.redrawCanvas();
        },
        onEraseStroke: (strokeId: string) => {
          dataRef.current = {
            ...dataRef.current,
            strokes: dataRef.current.strokes.filter((s) => s.id !== strokeId),
          };
          persistCurrentData();
          layerRef.current?.redrawCanvas();
        },
        onAddNote: (note: StickyNote) => {
          dataRef.current = {
            ...dataRef.current,
            notes: [...dataRef.current.notes, note],
          };
          persistCurrentData();
          layerRef.current?.renderNotes();
          setTool('browse');
          flashHint('Sticky note placed & saved.');
        },
        onUpdateNote: (noteId: string, patch: Partial<StickyNote>) => {
          dataRef.current = {
            ...dataRef.current,
            notes: dataRef.current.notes.map((n) =>
              n.id === noteId ? { ...n, ...patch } : n
            ),
          };
          persistCurrentData();
        },
        onDeleteNote: (noteId: string) => {
          dataRef.current = {
            ...dataRef.current,
            notes: dataRef.current.notes.filter((n) => n.id !== noteId),
          };
          persistCurrentData();
          layerRef.current?.renderNotes();
        },
      });
    } else {
      layerRef.current.syncSize();
      layerRef.current.redrawCanvas();
      layerRef.current.renderNotes();
    }
  }, [flashHint, persistCurrentData]);

  // Observe workspace & modal visibility/content changes so annotations follow each section
  useEffect(() => {
    const syncTimer = window.setTimeout(attachOrRefreshSurface, 0);

    let debounceTimer: number | null = null;
    const scheduleSync = () => {
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(attachOrRefreshSurface, 45);
    };

    const observer = new MutationObserver((mutations) => {
      const relevant = mutations.some((m) => {
        const targetEl =
          m.target instanceof HTMLElement ? m.target : m.target.parentElement;
        if (!targetEl) return false;
        if (targetEl.closest('.annotation-layer-ignore')) return false;
        return true;
      });
      if (relevant) scheduleSync();
    });

    const targets = [
      document.getElementById('screen-workspace'),
      document.getElementById('screen-detail'),
      document.getElementById('detail-article'),
      document.getElementById('modal-body'),
      document.getElementById('modal-title'),
      document.getElementById('hdr-case-crumb'),
    ].filter((el): el is HTMLElement => Boolean(el));

    targets.forEach((el) => {
      observer.observe(el, {
        attributes: true,
        attributeFilter: ['class', 'data-scope-key'],
        childList: true,
        subtree: el.id === 'modal-title' || el.id === 'hdr-case-crumb',
        characterData: el.id === 'modal-title' || el.id === 'hdr-case-crumb',
      });
    });

    return () => {
      window.clearTimeout(syncTimer);
      if (debounceTimer) window.clearTimeout(debounceTimer);
      observer.disconnect();
      surfaceRef.current?.container.classList.remove('annotation-highlight-touch-mode');
      layerRef.current?.destroy();
      layerRef.current = null;
    };
  }, [attachOrRefreshSurface]);

  // Desktop mouse highlighting + Tablet finger/stylus swipe-to-highlight + Native selectionchange pill
  useEffect(() => {
    let swipeAnchor: CaretPoint | null = null;
    let swipeFocus: CaretPoint | null = null;
    let swipePointerId: number | null = null;
    let swipeActive = false;

    const resetSwipe = () => {
      swipeAnchor = null;
      swipeFocus = null;
      swipePointerId = null;
      swipeActive = false;
      if (surfaceRef.current) {
        clearDraftHighlights(surfaceRef.current.container);
      }
    };

    const commitHighlightFromRange = (root: HTMLElement, range: Range) => {
      const created = highlightRangeInRoot(root, range, colorRef.current);
      if (created) {
        lastHighlightCommitRef.current = Date.now();
        dataRef.current = {
          ...dataRef.current,
          highlights: [...dataRef.current.highlights, created],
        };
        persistCurrentData();
        setHasSelection(false);
        flashHint('Highlighted & saved.');
      }
    };

    // 1. Track native text selections (for tablets using long-press handles or Browse mode)
    const onSelectionChange = () => {
      const surface = surfaceRef.current;
      if (!surface) {
        setHasSelection(false);
        return;
      }
      setHasSelection(hasValidSelectionInRoot(surface.container));
    };

    // 2. Direct finger swipe-to-highlight on tablets (touch events lock scroll ONLY when starting on text)
    const onTouchStart = (e: TouchEvent) => {
      if (toolRef.current !== 'highlight') return;
      if (swipeActive && swipePointerId !== null) return;
      if (e.touches.length !== 1) {
        resetSwipe();
        return;
      }
      if (isInteractiveControl(e.target)) return;
      if ((e.target as HTMLElement | null)?.closest('mark.case-highlight')) return;

      const surface = surfaceRef.current;
      if (!surface) return;
      const touch = e.touches[0];
      const caret = getCaretAtPoint(touch.clientX, touch.clientY, surface.container);
      if (!caret) return;

      e.preventDefault();
      swipeActive = true;
      swipeAnchor = caret;
      swipeFocus = caret;
      const draftRange = buildRangeFromCarets(swipeAnchor, swipeFocus, true);
      if (draftRange) {
        applyDraftHighlightRange(surface.container, draftRange, colorRef.current);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!swipeActive || !swipeAnchor) return;
      if (e.touches.length !== 1) {
        resetSwipe();
        return;
      }
      const surface = surfaceRef.current;
      if (!surface) {
        resetSwipe();
        return;
      }
      e.preventDefault();
      const touch = e.touches[0];
      const caret = getCaretAtPoint(touch.clientX, touch.clientY, surface.container);
      if (caret) {
        swipeFocus = caret;
        const draftRange = buildRangeFromCarets(swipeAnchor, swipeFocus, true);
        if (draftRange) {
          applyDraftHighlightRange(surface.container, draftRange, colorRef.current);
        }
      }
    };

    const onTouchEnd = () => {
      if (!swipeActive || !swipeAnchor) return;
      const surface = surfaceRef.current;
      const anchor = swipeAnchor;
      const focus = swipeFocus || swipeAnchor;
      resetSwipe();

      if (!surface) return;
      const finalRange = buildRangeFromCarets(anchor, focus, true);
      if (finalRange) {
        commitHighlightFromRange(surface.container, finalRange);
      }
    };

    // 3. Stylus (Apple Pencil / S-Pen) direct swipe-to-highlight + Desktop mouse instant highlight
    const onPointerDown = (e: PointerEvent) => {
      if (toolRef.current !== 'highlight') return;
      if (e.pointerType !== 'pen') return;
      if (swipeActive) return;
      if (isInteractiveControl(e.target)) return;
      if ((e.target as HTMLElement | null)?.closest('mark.case-highlight')) return;

      const surface = surfaceRef.current;
      if (!surface) return;
      const caret = getCaretAtPoint(e.clientX, e.clientY, surface.container);
      if (!caret) return;

      e.preventDefault();
      swipeActive = true;
      swipePointerId = e.pointerId;
      swipeAnchor = caret;
      swipeFocus = caret;
      const draftRange = buildRangeFromCarets(swipeAnchor, swipeFocus, true);
      if (draftRange) {
        applyDraftHighlightRange(surface.container, draftRange, colorRef.current);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!swipeActive || swipePointerId !== e.pointerId || !swipeAnchor) return;
      const surface = surfaceRef.current;
      if (!surface) {
        resetSwipe();
        return;
      }
      e.preventDefault();
      const caret = getCaretAtPoint(e.clientX, e.clientY, surface.container);
      if (caret) {
        swipeFocus = caret;
        const draftRange = buildRangeFromCarets(swipeAnchor, swipeFocus, true);
        if (draftRange) {
          applyDraftHighlightRange(surface.container, draftRange, colorRef.current);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      // Stylus swipe completion
      if (swipeActive && swipePointerId === e.pointerId && swipeAnchor) {
        const surface = surfaceRef.current;
        const anchor = swipeAnchor;
        const focus = swipeFocus || swipeAnchor;
        resetSwipe();
        if (surface) {
          const finalRange = buildRangeFromCarets(anchor, focus, true);
          if (finalRange) {
            commitHighlightFromRange(surface.container, finalRange);
          }
        }
        return;
      }

      // Desktop mouse highlight on selection drag release
      if (toolRef.current !== 'highlight') return;
      if (e.pointerType !== 'mouse') return;
      if ((e.target as HTMLElement | null)?.closest('.annotation-layer-ignore')) return;
      const surface = surfaceRef.current;
      if (!surface) return;

      const created = highlightSelectionInRoot(surface.container, colorRef.current);
      if (created) {
        lastHighlightCommitRef.current = Date.now();
        dataRef.current = {
          ...dataRef.current,
          highlights: [...dataRef.current.highlights, created],
        };
        persistCurrentData();
        setHasSelection(false);
        flashHint('Highlighted & saved.');
      }
    };

    // 4. Tap / Click existing highlight to remove in Highlight or Eraser mode
    const onClick = (e: MouseEvent) => {
      if (toolRef.current !== 'eraser' && toolRef.current !== 'highlight') return;
      if (Date.now() - lastHighlightCommitRef.current < 350) return;

      const mark = (e.target as HTMLElement | null)?.closest<HTMLElement>('mark.case-highlight');
      if (!mark) return;
      const hlId = mark.dataset.hlId;
      const surface = surfaceRef.current;
      if (!hlId || !surface) return;

      if (toolRef.current === 'highlight' && window.getSelection()?.toString().trim()) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      unwrapHighlightById(surface.container, hlId);
      dataRef.current = {
        ...dataRef.current,
        highlights: dataRef.current.highlights.filter((h) => h.id !== hlId),
      };
      persistCurrentData();
      flashHint('Highlight removed.');
    };

    document.addEventListener('selectionchange', onSelectionChange);
    document.addEventListener('touchstart', onTouchStart, { passive: false });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', onTouchEnd);
    document.addEventListener('touchcancel', resetSwipe);
    document.addEventListener('pointerdown', onPointerDown, { passive: false });
    document.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', resetSwipe);
    document.addEventListener('click', onClick, true);

    return () => {
      resetSwipe();
      document.removeEventListener('selectionchange', onSelectionChange);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('touchcancel', resetSwipe);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', resetSwipe);
      document.removeEventListener('click', onClick, true);
    };
  }, [flashHint, persistCurrentData]);

  const handleApplyNativeSelection = () => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const created = highlightSelectionInRoot(surface.container, colorRef.current);
    if (created) {
      lastHighlightCommitRef.current = Date.now();
      dataRef.current = {
        ...dataRef.current,
        highlights: [...dataRef.current.highlights, created],
      };
      persistCurrentData();
      setHasSelection(false);
      flashHint('Highlighted & saved.');
    } else {
      setHasSelection(false);
      flashHint('Select words inside this section first.');
    }
  };

  const handleQuickAddNote = () => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const rect = surface.container.getBoundingClientRect();
    const visibleTop = Math.max(20, Math.round(-rect.top + 88));
    const maxX = Math.max(12, surface.container.clientWidth - 230);
    const note: StickyNote = {
      id: makeAnnotationId('note'),
      x: Math.min(maxX, Math.max(16, Math.round(surface.container.clientWidth * 0.5))),
      y: visibleTop,
      text: '',
      color,
    };
    dataRef.current = {
      ...dataRef.current,
      notes: [...dataRef.current.notes, note],
    };
    persistCurrentData();
    layerRef.current?.renderNotes();
    setTool('browse');
    flashHint('Sticky note added — drag its header to move.');
  };

  const handleUndo = () => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const d = dataRef.current;
    if (d.strokes.length > 0) {
      dataRef.current = { ...d, strokes: d.strokes.slice(0, -1) };
      persistCurrentData();
      layerRef.current?.redrawCanvas();
      flashHint('Undid last ink stroke.');
      return;
    }
    if (d.highlights.length > 0) {
      const removed = d.highlights[d.highlights.length - 1];
      unwrapHighlightById(surface.container, removed.id);
      dataRef.current = { ...d, highlights: d.highlights.slice(0, -1) };
      persistCurrentData();
      flashHint('Undid last highlight.');
      return;
    }
    if (d.notes.length > 0) {
      dataRef.current = { ...d, notes: d.notes.slice(0, -1) };
      persistCurrentData();
      layerRef.current?.renderNotes();
      flashHint('Removed last note.');
    }
  };

  const handleClearCurrentSection = () => {
    const surface = surfaceRef.current;
    if (!surface) return;
    clearHighlightsInDom(surface.container);
    dataRef.current = createEmptySurfaceAnnotations();
    clearSurfaceAnnotations(surface.key);
    setMarkCount(0);
    setHasSelection(false);
    layerRef.current?.redrawCanvas();
    layerRef.current?.renderNotes();
    setTool('browse');
    flashHint('Cleared annotations in this section.');
  };

  if (!visible) return null;

  return (
    <aside
      className={`annotation-bubble-dock annotation-layer-ignore no-print ${expanded ? 'is-open' : ''}`}
      aria-label="Page annotation toolkit"
    >
      {hasSelection && (
        <button
          type="button"
          className="annotation-selection-pill"
          onPointerDown={(e) => e.preventDefault()}
          onClick={handleApplyNativeSelection}
          title="Highlight the currently selected text"
        >
          <span aria-hidden="true">🖍</span> Highlight selection
        </button>
      )}

      {!expanded ? (
        <button
          type="button"
          className={`annotation-fab ${tool !== 'browse' ? 'is-active-tool' : ''}`}
          onClick={() => setExpanded(true)}
          title="Annotate"
          aria-label="Annotate"
        >
          <span className="annotation-fab-icon" aria-hidden="true">
            ✎
          </span>
          {markCount > 0 && <span className="annotation-fab-badge">{markCount}</span>}
        </button>
      ) : (
        <div className="annotation-panel">
          <div className="annotation-panel-head">
            <div>
              <span className="micro-label" style={{ display: 'block', fontSize: '9.5px' }}>
                ANNOTATION TOOLS
              </span>
              <strong className="annotation-scope-name" title={surfaceLabel}>
                {surfaceLabel}
              </strong>
            </div>
            <button
              type="button"
              className="annotation-collapse-btn"
              onClick={() => setExpanded(false)}
              title="Minimize toolbar"
              aria-label="Minimize annotation toolbar"
            >
              —
            </button>
          </div>

          <div className="annotation-tool-grid">
            <button
              type="button"
              className={`annotation-tool-btn ${tool === 'browse' ? 'active' : ''}`}
              onClick={() => setTool('browse')}
              title="Normal browsing & clicking quizzes"
            >
              <span>↖</span> Browse
            </button>
            <button
              type="button"
              className={`annotation-tool-btn ${tool === 'highlight' ? 'active' : ''}`}
              onClick={() => {
                setTool('highlight');
                flashHint('Swipe over words to highlight · tap a highlight to remove.');
              }}
              title="Swipe or select words to highlight (works on tablets & desktop)"
            >
              <span>🖍</span> Highlight
            </button>
            <button
              type="button"
              className={`annotation-tool-btn ${tool === 'pen' ? 'active' : ''}`}
              onClick={() => {
                setTool('pen');
                flashHint('Draw directly on this section.');
              }}
              title="Freehand pen anchored to page content"
            >
              <span>✎</span> Pen
            </button>
            <button
              type="button"
              className={`annotation-tool-btn ${tool === 'note' ? 'active' : ''}`}
              onClick={handleQuickAddNote}
              title="Add a movable sticky note on this section"
            >
              <span>📝</span> + Note
            </button>
            <button
              type="button"
              className={`annotation-tool-btn ${tool === 'eraser' ? 'active' : ''}`}
              onClick={() => {
                setTool('eraser');
                flashHint('Tap ink strokes or highlights to erase.');
              }}
              title="Erase pen strokes or tap highlighted words to remove"
            >
              <span>⌫</span> Eraser
            </button>
          </div>

          <div className="annotation-controls-row">
            <div className="annotation-swatches" role="group" aria-label="Annotation color">
              {ANNOTATION_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`annotation-swatch ${color === c.id ? 'active' : ''}`}
                  style={{ background: c.strokeHex }}
                  title={c.label}
                  aria-label={c.label}
                  onClick={() => setColor(c.id)}
                />
              ))}
            </div>
            {tool === 'pen' && (
              <div className="annotation-width-row" aria-label="Pen size">
                {[2, 3.5, 6].map((w) => (
                  <button
                    key={w}
                    type="button"
                    className={`annotation-width-btn ${strokeWidth === w ? 'active' : ''}`}
                    onClick={() => setStrokeWidth(w)}
                    title={`Pen width ${w}px`}
                  >
                    <span
                      style={{
                        width: `${w + 3}px`,
                        height: `${w + 3}px`,
                        borderRadius: '50%',
                        background: 'currentColor',
                        display: 'block',
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="annotation-footer-actions">
            <button
              type="button"
              className="btn btn-paper btn-sm"
              onClick={handleUndo}
              disabled={markCount === 0}
            >
              Undo
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={handleClearCurrentSection}
              disabled={markCount === 0}
            >
              Clear ({markCount})
            </button>
          </div>

          <div className="annotation-status-line">
            {statusHint ||
              (tool === 'highlight'
                ? 'Swipe or select words to highlight · tap a mark to remove.'
                : tool === 'pen'
                  ? 'Pen active · ink scrolls with this section.'
                  : tool === 'eraser'
                    ? 'Tap any stroke or highlight to erase.'
                    : 'Saved per section across reloads.')}
          </div>
        </div>
      )}
    </aside>
  );
}
