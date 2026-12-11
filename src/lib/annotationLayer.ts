import {
  getColorConfig,
  makeAnnotationId,
  type AnnotationColor,
  type AnnotationStroke,
  type StickyNote,
  type StrokePoint,
} from '@/lib/annotationStorage';

export type AnnotationTool = 'browse' | 'highlight' | 'pen' | 'note' | 'eraser';

export interface LayerCallbacks {
  getTool: () => AnnotationTool;
  getColor: () => AnnotationColor;
  getStrokeWidth: () => number;
  getStrokes: () => AnnotationStroke[];
  getNotes: () => StickyNote[];
  onAddStroke: (stroke: AnnotationStroke) => void;
  onEraseStroke: (strokeId: string) => void;
  onAddNote: (note: StickyNote) => void;
  onUpdateNote: (noteId: string, patch: Partial<StickyNote>) => void;
  onDeleteNote: (noteId: string) => void;
}

const LAYER_ATTR = 'data-case-annotation-layer';
const MAX_CANVAS_HEIGHT = 6000;

function distanceToSegment(px: number, py: number, a: StrokePoint, b: StrokePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - a.x, py - a.y);
  let t = ((px - a.x) * dx + (py - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
}

function drawSmoothStroke(ctx: CanvasRenderingContext2D, stroke: AnnotationStroke): void {
  if (stroke.points.length === 0) return;
  const colorHex = getColorConfig(stroke.color).strokeHex;
  ctx.save();
  ctx.strokeStyle = colorHex;
  ctx.fillStyle = colorHex;
  ctx.lineWidth = stroke.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.points.length === 1) {
    ctx.beginPath();
    ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length - 1; i++) {
    const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
    const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
    ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, midX, midY);
  }
  const last = stroke.points[stroke.points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

export class SurfaceAnnotationLayer {
  private container: HTMLElement;
  private cb: LayerCallbacks;
  private wrapper: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private notesRoot: HTMLDivElement;
  private activeStroke: AnnotationStroke | null = null;
  private isDrawing = false;
  private lastW = 0;
  private lastH = 0;
  private noteZCounter = 31;
  private resizeObserver: ResizeObserver | null = null;
  private controller = new AbortController();

  constructor(container: HTMLElement, callbacks: LayerCallbacks) {
    this.container = container;
    this.cb = callbacks;

    // Remove any stale layer left inside this container
    container.querySelectorAll(`[${LAYER_ATTR}]`).forEach((el) => el.remove());

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'annotation-surface-overlay annotation-layer-ignore';
    this.wrapper.setAttribute(LAYER_ATTR, 'true');

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'annotation-draw-canvas';
    this.wrapper.appendChild(this.canvas);

    this.notesRoot = document.createElement('div');
    this.notesRoot.className = 'annotation-notes-layer';
    this.wrapper.appendChild(this.notesRoot);

    this.container.appendChild(this.wrapper);

    this.syncSize();
    this.syncToolCursor();
    this.redrawCanvas();
    this.renderNotes();
    this.bindCanvasEvents();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.syncSize();
        this.redrawCanvas();
      });
      this.resizeObserver.observe(this.container);
    }
  }

  public isAttachedTo(container: HTMLElement): boolean {
    return this.container === container && this.container.contains(this.wrapper);
  }

  public syncSize(): void {
    // Collapse overlay before measuring so it can NEVER inflate container.scrollHeight
    // and cause a blank area below the footer or a ResizeObserver feedback loop.
    this.wrapper.style.display = 'none';
    const width = Math.max(this.container.clientWidth, 1);
    const measuredHeight =
      this.container.id === 'modal-body'
        ? Math.max(this.container.scrollHeight, this.container.clientHeight, 1)
        : Math.max(this.container.offsetHeight, 1);
    const height = Math.min(measuredHeight, MAX_CANVAS_HEIGHT);
    this.wrapper.style.display = '';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.wrapper.style.width = `${width}px`;
    this.wrapper.style.height = `${height}px`;

    if (width === this.lastW && height === this.lastH) return;
    this.lastW = width;
    this.lastH = height;

    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    this.canvas.width = targetW;
    this.canvas.height = targetH;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
  }

  public syncToolCursor(): void {
    const tool = this.cb.getTool();
    const interactive = tool === 'pen' || tool === 'eraser' || tool === 'note';
    this.canvas.style.pointerEvents = interactive ? 'auto' : 'none';
    if (tool === 'pen') {
      this.canvas.style.cursor = 'crosshair';
    } else if (tool === 'eraser') {
      this.canvas.style.cursor = 'not-allowed';
    } else if (tool === 'note') {
      this.canvas.style.cursor = 'copy';
    } else {
      this.canvas.style.cursor = 'default';
    }
  }

  public redrawCanvas(): void {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width / dpr, this.canvas.height / dpr);

    for (const stroke of this.cb.getStrokes()) {
      drawSmoothStroke(ctx, stroke);
    }
    if (this.activeStroke) {
      drawSmoothStroke(ctx, this.activeStroke);
    }
  }

  public renderNotes(): void {
    const notes = this.cb.getNotes();
    this.notesRoot.innerHTML = '';

    for (const note of notes) {
      const palette = getColorConfig(note.color);
      let curX = note.x;
      let curY = note.y;

      const card = document.createElement('div');
      card.className = 'annotation-sticky-note annotation-layer-ignore';
      card.style.left = `${curX}px`;
      card.style.top = `${curY}px`;
      card.style.background = palette.noteBg;
      card.style.borderColor = palette.noteBorder;

      const handle = document.createElement('div');
      handle.className = 'annotation-note-handle';
      handle.style.borderBottomColor = palette.noteBorder;
      handle.setAttribute('role', 'button');
      handle.setAttribute('aria-label', 'Drag sticky note');

      const label = document.createElement('span');
      label.className = 'annotation-note-label';
      label.textContent = '⋮⋮ NOTE · DRAG';
      handle.appendChild(label);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'annotation-note-del';
      delBtn.title = 'Delete note';
      delBtn.textContent = '×';
      delBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.cb.onDeleteNote(note.id);
      });
      handle.appendChild(delBtn);

      const textarea = document.createElement('textarea');
      textarea.className = 'annotation-note-input';
      textarea.placeholder = 'Write your note here...';
      textarea.value = note.text;
      textarea.rows = 3;
      textarea.addEventListener('input', () => {
        this.cb.onUpdateNote(note.id, { text: textarea.value });
      });
      textarea.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        card.style.zIndex = String(++this.noteZCounter);
      });

      // Prevent tablet Safari/Chrome from scrolling when grabbing the drag handle
      handle.addEventListener(
        'touchstart',
        (e) => {
          if ((e.target as HTMLElement).closest('.annotation-note-del')) return;
          if (e.touches.length === 1) e.preventDefault();
        },
        { passive: false }
      );

      // Smooth pointer-captured dragging anchored to container coordinates (desktop + tablet)
      handle.addEventListener('pointerdown', (e) => {
        if ((e.target as HTMLElement).closest('.annotation-note-del')) return;
        e.preventDefault();
        e.stopPropagation();

        card.style.zIndex = String(++this.noteZCounter);
        card.classList.add('is-dragging');
        try {
          handle.setPointerCapture(e.pointerId);
        } catch {
          // Pointer capture may fail on synthetic events
        }

        const startX = e.clientX;
        const startY = e.clientY;
        const origX = curX;
        const origY = curY;
        const cardW = card.offsetWidth || 215;
        const cardH = card.offsetHeight || 110;
        const maxW = Math.max(16, this.container.clientWidth - cardW - 8);
        const containerH = Math.max(
          this.container.scrollHeight,
          this.container.offsetHeight,
          this.lastH,
          cardH + 40
        );
        const maxH = Math.max(16, Math.min(containerH, MAX_CANVAS_HEIGHT) - cardH - 8);

        let latestX = origX;
        let latestY = origY;

        const updatePos = (clientX: number, clientY: number) => {
          latestX = Math.max(8, Math.min(maxW, origX + (clientX - startX)));
          latestY = Math.max(8, Math.min(maxH, origY + (clientY - startY)));
          card.style.left = `${latestX}px`;
          card.style.top = `${latestY}px`;
        };

        const onMove = (ev: PointerEvent) => {
          if (ev.pointerId !== e.pointerId) return;
          ev.preventDefault();
          updatePos(ev.clientX, ev.clientY);
        };

        const finishDrag = (ev: PointerEvent) => {
          if (ev.pointerId !== e.pointerId) return;
          updatePos(ev.clientX, ev.clientY);
          card.classList.remove('is-dragging');
          try {
            if (handle.hasPointerCapture(e.pointerId)) {
              handle.releasePointerCapture(e.pointerId);
            }
          } catch {
            // Ignore
          }
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', finishDrag);
          window.removeEventListener('pointercancel', finishDrag);
          curX = Math.round(latestX);
          curY = Math.round(latestY);
          card.style.left = `${curX}px`;
          card.style.top = `${curY}px`;
          this.cb.onUpdateNote(note.id, { x: curX, y: curY });
        };

        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', finishDrag);
        window.addEventListener('pointercancel', finishDrag);
      });

      card.appendChild(handle);
      card.appendChild(textarea);
      this.notesRoot.appendChild(card);
    }
  }

  private getCanvasPoint(e: PointerEvent): StrokePoint {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: Math.round((e.clientX - rect.left) * 10) / 10,
      y: Math.round((e.clientY - rect.top) * 10) / 10,
    };
  }

  private tryEraseAtPoint(pt: StrokePoint): void {
    const strokes = this.cb.getStrokes();
    const threshold = 12;
    for (let i = strokes.length - 1; i >= 0; i--) {
      const s = strokes[i];
      for (let j = 0; j < s.points.length; j++) {
        const p1 = s.points[j];
        const p2 = s.points[Math.min(j + 1, s.points.length - 1)];
        if (distanceToSegment(pt.x, pt.y, p1, p2) <= threshold + s.width / 2) {
          this.cb.onEraseStroke(s.id);
          return;
        }
      }
    }
  }

  private bindCanvasEvents(): void {
    const { signal } = this.controller;

    this.canvas.addEventListener(
      'pointerdown',
      (e) => {
        const tool = this.cb.getTool();
        const pt = this.getCanvasPoint(e);

        if (tool === 'note') {
          e.preventDefault();
          const maxX = Math.max(12, this.container.clientWidth - 225);
          const newNote: StickyNote = {
            id: makeAnnotationId('note'),
            x: Math.max(12, Math.min(maxX, Math.round(pt.x))),
            y: Math.max(12, Math.round(pt.y)),
            text: '',
            color: this.cb.getColor(),
          };
          this.cb.onAddNote(newNote);
          return;
        }

        if (tool === 'eraser') {
          e.preventDefault();
          this.isDrawing = true;
          this.canvas.setPointerCapture(e.pointerId);
          this.tryEraseAtPoint(pt);
          return;
        }

        if (tool !== 'pen') return;
        e.preventDefault();
        this.syncSize();
        this.isDrawing = true;
        this.canvas.setPointerCapture(e.pointerId);
        this.activeStroke = {
          id: makeAnnotationId('stroke'),
          color: this.cb.getColor(),
          width: this.cb.getStrokeWidth(),
          points: [pt],
        };
        this.redrawCanvas();
      },
      { signal }
    );

    this.canvas.addEventListener(
      'pointermove',
      (e) => {
        if (!this.isDrawing) return;
        const tool = this.cb.getTool();
        const pt = this.getCanvasPoint(e);

        if (tool === 'eraser') {
          this.tryEraseAtPoint(pt);
          return;
        }

        if (tool === 'pen' && this.activeStroke) {
          const pts = this.activeStroke.points;
          const prev = pts[pts.length - 1];
          if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 2.2) {
            pts.push(pt);
            this.redrawCanvas();
          }
        }
      },
      { signal }
    );

    const finishStroke = () => {
      if (!this.isDrawing) return;
      this.isDrawing = false;
      if (this.activeStroke && this.activeStroke.points.length > 0) {
        const completed = this.activeStroke;
        this.activeStroke = null;
        this.cb.onAddStroke(completed);
      } else {
        this.activeStroke = null;
      }
    };

    this.canvas.addEventListener('pointerup', finishStroke, { signal });
    this.canvas.addEventListener('pointercancel', finishStroke, { signal });
  }

  public destroy(): void {
    this.controller.abort();
    this.resizeObserver?.disconnect();
    this.wrapper.remove();
  }
}
