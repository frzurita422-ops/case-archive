import type { CueDeckAnnotTool, CueDeckPoint, CueDeckState, CueDeckStroke } from '@/types/cuedeck';

export interface CueDeckAnnotationController {
  resizeAnnotCanvas: () => void;
  redrawAnnotations: () => void;
  toggleAnnotMode: (forceState?: boolean) => void;
  setAnnotTool: (tool: CueDeckAnnotTool) => void;
  setAnnotColor: (color: string, btnEl?: HTMLElement | null) => void;
  undoAnnotation: () => void;
  clearSlideAnnotations: () => void;
}

export function drawSingleStroke(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stroke: CueDeckStroke
): void {
  if (!stroke || !stroke.points || stroke.points.length < 1) return;
  ctx.save();
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const baseWidth = Math.max(2, (stroke.width || 5) * (w / 960));
  ctx.globalAlpha = stroke.tool === 'highlighter' ? 0.36 : 0.96;
  ctx.lineWidth = stroke.tool === 'highlighter' ? baseWidth * 3.2 : baseWidth;

  const pts = stroke.points;
  if (stroke.tool === 'arrow' && pts.length >= 2) {
    const x0 = pts[0].x * w;
    const y0 = pts[0].y * h;
    const x1 = pts[pts.length - 1].x * w;
    const y1 = pts[pts.length - 1].y * h;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    const angle = Math.atan2(y1 - y0, x1 - x0);
    const headLen = Math.max(14, baseWidth * 3.8);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(
      x1 - headLen * Math.cos(angle - Math.PI / 6),
      y1 - headLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      x1 - headLen * Math.cos(angle + Math.PI / 6),
      y1 - headLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
  } else if (stroke.tool === 'box' && pts.length >= 2) {
    ctx.strokeRect(
      pts[0].x * w,
      pts[0].y * h,
      (pts[pts.length - 1].x - pts[0].x) * w,
      (pts[pts.length - 1].y - pts[0].y) * h
    );
  } else if (stroke.tool === 'circle' && pts.length >= 2) {
    const x0 = pts[0].x * w;
    const y0 = pts[0].y * h;
    const x1 = pts[pts.length - 1].x * w;
    const y1 = pts[pts.length - 1].y * h;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const rx = Math.abs(x1 - x0) / 2;
    const ry = Math.abs(y1 - y0) / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(pts[0].x * w, pts[0].y * h);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x * w, pts[i].y * h);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function createCueDeckAnnotationController(
  root: HTMLElement,
  state: CueDeckState,
  signal: AbortSignal,
  callbacks: {
    saveSession: () => void;
    renderSlideRail: () => void;
    showToast: (msg: string) => void;
  }
): CueDeckAnnotationController {
  const annotCanvas = root.querySelector<HTMLCanvasElement>('#cd-annotCanvas');
  const annotCtx = annotCanvas?.getContext('2d') || null;

  const getCurrentSlideId = (): string | null =>
    state.data?.slides[state.currentIndex]?.id || null;

  const redrawAnnotations = () => {
    if (!annotCanvas || !annotCtx) return;
    const w = annotCanvas.width;
    const h = annotCanvas.height;
    annotCtx.clearRect(0, 0, w, h);
    const sid = getCurrentSlideId();
    if (!sid) return;
    (state.annotations[sid] || []).forEach((s) => drawSingleStroke(annotCtx, w, h, s));
    if (state.annot.draftStroke) drawSingleStroke(annotCtx, w, h, state.annot.draftStroke);
  };

  const resizeAnnotCanvas = () => {
    const frame = root.querySelector<HTMLElement>('#cd-stageFrame');
    if (!frame || !annotCanvas) return;
    const rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = window.devicePixelRatio || 1;
    annotCanvas.width = Math.round(rect.width * dpr);
    annotCanvas.height = Math.round(rect.height * dpr);
    redrawAnnotations();
  };

  const toggleAnnotMode = (forceState?: boolean) => {
    state.annot.active = typeof forceState === 'boolean' ? forceState : !state.annot.active;
    const details = root.querySelector<HTMLDetailsElement>('#cd-annotBar');
    if (state.annot.active && details) details.open = true;
    const btn = root.querySelector<HTMLElement>('#cd-btnAnnotToggle');
    if (btn) {
      btn.classList.toggle('btn-active', state.annot.active);
      btn.textContent = state.annot.active ? 'Drawing Active (Stop)' : 'Enable Drawing';
    }
    const dockBtn = root.querySelector<HTMLElement>('#cd-dockAnnotBtn');
    if (dockBtn) dockBtn.classList.toggle('active', state.annot.active);
    annotCanvas?.classList.toggle('drawing-active', state.annot.active);
    requestAnimationFrame(resizeAnnotCanvas);
  };

  const setAnnotTool = (tool: CueDeckAnnotTool) => {
    state.annot.tool = tool;
    (['Pen', 'Highlighter', 'Arrow', 'Box', 'Circle'] as const).forEach((label) => {
      const el = root.querySelector<HTMLElement>(`#cd-tool${label}`);
      if (el) el.classList.toggle('btn-active', label.toLowerCase() === tool);
    });
  };

  const setAnnotColor = (color: string, btnEl?: HTMLElement | null) => {
    state.annot.color = color;
    root.querySelectorAll('.color-dot').forEach((d) => d.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
  };

  const getNormalizedPoint = (e: PointerEvent): CueDeckPoint => {
    if (!annotCanvas) return { x: 0, y: 0 };
    const rect = annotCanvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const finishStroke = () => {
    if (!state.annot.isDrawing || !state.annot.draftStroke) return;
    const sid = getCurrentSlideId();
    if (sid && state.annot.draftStroke.points.length >= 2) {
      if (!state.annotations[sid]) state.annotations[sid] = [];
      state.annotations[sid].push(state.annot.draftStroke);
      callbacks.saveSession();
      callbacks.renderSlideRail();
    }
    state.annot.isDrawing = false;
    state.annot.draftStroke = null;
    redrawAnnotations();
  };

  if (annotCanvas) {
    annotCanvas.addEventListener(
      'pointerdown',
      (e) => {
        if (!state.annot.active || !getCurrentSlideId()) return;
        annotCanvas.setPointerCapture(e.pointerId);
        state.annot.isDrawing = true;
        state.annot.draftStroke = {
          tool: state.annot.tool,
          color: state.annot.color,
          width: state.annot.width,
          points: [getNormalizedPoint(e)],
        };
        redrawAnnotations();
      },
      { signal }
    );

    annotCanvas.addEventListener(
      'pointermove',
      (e) => {
        if (!state.annot.isDrawing || !state.annot.draftStroke) return;
        const pt = getNormalizedPoint(e);
        if (
          state.annot.tool === 'arrow' ||
          state.annot.tool === 'box' ||
          state.annot.tool === 'circle'
        ) {
          state.annot.draftStroke.points = [state.annot.draftStroke.points[0], pt];
        } else {
          state.annot.draftStroke.points.push(pt);
        }
        redrawAnnotations();
      },
      { signal }
    );

    annotCanvas.addEventListener('pointerup', finishStroke, { signal });
    annotCanvas.addEventListener('pointercancel', finishStroke, { signal });
  }

  window.addEventListener(
    'resize',
    () => {
      if (root.querySelector('#cd-viewStudio')?.classList.contains('active')) {
        resizeAnnotCanvas();
      }
    },
    { signal }
  );

  const undoAnnotation = () => {
    const sid = getCurrentSlideId();
    if (!sid || !state.annotations[sid]?.length) return;
    state.annotations[sid].pop();
    callbacks.saveSession();
    redrawAnnotations();
    callbacks.renderSlideRail();
  };

  const clearSlideAnnotations = () => {
    const sid = getCurrentSlideId();
    if (!sid) return;
    state.annotations[sid] = [];
    callbacks.saveSession();
    redrawAnnotations();
    callbacks.renderSlideRail();
    callbacks.showToast('Cleared annotations on this slide.');
  };

  return {
    resizeAnnotCanvas,
    redrawAnnotations,
    toggleAnnotMode,
    setAnnotTool,
    setAnnotColor,
    undoAnnotation,
    clearSlideAnnotations,
  };
}
