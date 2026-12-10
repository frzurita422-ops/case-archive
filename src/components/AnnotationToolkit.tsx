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
  clearHighlightsInDom,
  highlightSelectionInRoot,
  restoreHighlightsInDom,
  unwrapHighlightById,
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
 * Workspace or inside an open section modal (e.g. Record 01, Reference Atlas, Journal).
 */
function detectActiveSurface(): ActiveSurfaceInfo | null {
  if (typeof document === 'undefined') return null;
  const workspace = document.getElementById('screen-workspace');
  if (!workspace || workspace.classList.contains('hidden')) {
    return null;
  }

  const crumbText = document.getElementById('hdr-crumb')?.textContent?.trim() || 'case';
  const caseKey = slugifyScope(crumbText);

  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalBody = document.getElementById('modal-body');
  if (modalBackdrop && !modalBackdrop.classList.contains('hidden') && modalBody) {
    const modalTitle =
      document.getElementById('modal-title')?.textContent?.trim() || 'Active Section';
    return {
      key: `${caseKey}::modal::${slugifyScope(modalTitle)}`,
      label: modalTitle,
      container: modalBody,
    };
  }

  return {
    key: `${caseKey}::workspace`,
    label: 'Investigation Workspace',
    container: workspace,
  };
}

export function AnnotationToolkit() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [tool, setTool] = useState<AnnotationTool>('browse');
  const [color, setColor] = useState<AnnotationColor>('amber');
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [surfaceLabel, setSurfaceLabel] = useState('Investigation Workspace');
  const [markCount, setMarkCount] = useState(0);
  const [statusHint, setStatusHint] = useState<string | null>(null);

  const toolRef = useRef<AnnotationTool>(tool);
  const colorRef = useRef<AnnotationColor>(color);
  const widthRef = useRef<number>(strokeWidth);
  const surfaceRef = useRef<ActiveSurfaceInfo | null>(null);
  const dataRef = useRef<SurfaceAnnotations>(createEmptySurfaceAnnotations());
  const layerRef = useRef<SurfaceAnnotationLayer | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const flashHint = useCallback((msg: string) => {
    setStatusHint(msg);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setStatusHint(null), 2200);
  }, []);

  const persistCurrentData = useCallback(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const d = dataRef.current;
    saveSurfaceAnnotations(surface.key, d);
    setMarkCount(d.strokes.length + d.highlights.length + d.notes.length);
  }, []);

  // Keep refs synced with state and update canvas cursor
  useEffect(() => {
    toolRef.current = tool;
    layerRef.current?.syncToolCursor();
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
      layerRef.current?.destroy();
      layerRef.current = null;
      surfaceRef.current = null;
      setVisible(false);
      setTool('browse');
      return;
    }

    setVisible(true);
    const prevKey = surfaceRef.current?.key;
    const keyChanged = prevKey !== detected.key;
    surfaceRef.current = detected;

    if (keyChanged) {
      dataRef.current = loadSurfaceAnnotations(detected.key);
      setSurfaceLabel(detected.label);
      setMarkCount(
        dataRef.current.strokes.length +
          dataRef.current.highlights.length +
          dataRef.current.notes.length
      );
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
      document.getElementById('modal-backdrop'),
      document.getElementById('modal-body'),
      document.getElementById('modal-title'),
      document.getElementById('hdr-crumb'),
    ].filter((el): el is HTMLElement => Boolean(el));

    targets.forEach((el) => {
      observer.observe(el, {
        attributes: true,
        attributeFilter: ['class'],
        childList: true,
        subtree: el.id === 'modal-title' || el.id === 'hdr-crumb',
        characterData: el.id === 'modal-title' || el.id === 'hdr-crumb',
      });
    });

    return () => {
      window.clearTimeout(syncTimer);
      if (debounceTimer) window.clearTimeout(debounceTimer);
      observer.disconnect();
      layerRef.current?.destroy();
      layerRef.current = null;
    };
  }, [attachOrRefreshSurface]);

  // Highlight text automatically on mouseup in Highlight mode, or remove highlight on click in Eraser mode
  useEffect(() => {
    const onMouseUp = (e: MouseEvent) => {
      if (toolRef.current !== 'highlight') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.annotation-layer-ignore')) return;
      const surface = surfaceRef.current;
      if (!surface) return;

      const created = highlightSelectionInRoot(surface.container, colorRef.current);
      if (created) {
        dataRef.current = {
          ...dataRef.current,
          highlights: [...dataRef.current.highlights, created],
        };
        persistCurrentData();
        flashHint('Highlighted & saved.');
      }
    };

    const onClick = (e: MouseEvent) => {
      if (toolRef.current !== 'eraser' && toolRef.current !== 'highlight') return;
      const mark = (e.target as HTMLElement | null)?.closest<HTMLElement>('mark.case-highlight');
      if (!mark) return;
      const hlId = mark.dataset.hlId;
      const surface = surfaceRef.current;
      if (!hlId || !surface) return;

      // In highlight mode, only remove if user clicked without selecting new text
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

    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('click', onClick, true);
    };
  }, [flashHint, persistCurrentData]);

  const handleQuickAddNote = () => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const scrollTop =
      surface.container.id === 'modal-body'
        ? surface.container.scrollTop
        : window.scrollY;
    const maxX = Math.max(16, surface.container.clientWidth - 230);
    const note: StickyNote = {
      id: makeAnnotationId('note'),
      x: Math.min(maxX, Math.max(24, Math.round(surface.container.clientWidth * 0.56))),
      y: Math.max(20, Math.round(scrollTop + 48)),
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
    flashHint('Sticky note added to section.');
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
                flashHint('Select any words to highlight. Click a highlight to remove.');
              }}
              title="Highlight selected words (click a highlight to remove)"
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
                flashHint('Click ink strokes or highlights to erase.');
              }}
              title="Erase pen strokes or click highlighted words to remove"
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
                ? 'Drag over words to highlight · click a mark to remove.'
                : tool === 'pen'
                  ? 'Pen active · ink scrolls with this section.'
                  : tool === 'eraser'
                    ? 'Click any stroke or highlight to erase.'
                    : 'Saved per section across reloads.')}
          </div>
        </div>
      )}
    </aside>
  );
}
