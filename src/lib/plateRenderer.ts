import type { CaseDictionary } from '@/types/case';
import { sanitizeExplanation } from '@/lib/formatters';
import { renderMathInElement } from '@/lib/mathRenderer';

export interface PlateRendererContext {
  getCaseData: () => CaseDictionary | null;
  getSlideIndex: () => number;
  setSlideIndex: (index: number) => void;
  getPresentationAnswer: () => number | null;
  setPresentationAnswer: (optionIndex: number | null) => void;
  getPresentationFeedback: () => { submitted: boolean; passed: boolean } | null;
  setPresentationFeedback: (fb: { submitted: boolean; passed: boolean } | null) => void;
  isPresentationCompleted: () => boolean;
  markPresentationCompleted: () => void;
  recordAttempt: (correctCount: number, totalCount: number) => void;
  updateHeaderStats: () => void;
  showToast: (msg: string) => void;
  esc: (str: unknown) => string;
}

export function renderPlateCard(
  containerEl: HTMLElement | null,
  ctx: PlateRendererContext,
  mode: 'preview' | 'interactive' = 'interactive'
): void {
  const caseData = ctx.getCaseData();
  if (!containerEl || !caseData) return;

  const meta = caseData.archive_meta || {};
  const brief = caseData.case_briefing;
  const deck = caseData.presentation;

  // Fallback for legacy JSONs that do not define `presentation`
  if (!deck || !Array.isArray(deck.slides) || deck.slides.length === 0 || !deck.quiz) {
    containerEl.innerHTML = `
      <div class="plate-inner">
        <div class="plate-header">
          <span class="micro-label">CHART / ${ctx.esc(meta.case_code || 'CASE-01')}</span>
          <span class="micro-label">CONCEPT PLATE</span>
        </div>
        <div class="plate-stage-frame plate-slide-stage">
          <div class="slide-content">
            <span class="micro-label">CORE PRINCIPLE</span>
            <h3 class="serif-title slide-headline">${ctx.esc(brief.plate_title || brief.title)}</h3>
            ${brief.plate_subtitle ? `<div class="serif-italic slide-subtitle">${ctx.esc(brief.plate_subtitle)}</div>` : ''}
            ${brief.plate_caption ? `<p class="slide-body">${ctx.esc(brief.plate_caption)}</p>` : ''}
          </div>
        </div>
      </div>
    `;
    renderMathInElement(containerEl);
    return;
  }

  const slides = deck.slides;
  const totalSlides = slides.length;
  const quizStepIdx = totalSlides;
  const isDone = ctx.isPresentationCompleted();

  // Briefing preview card: show Slide 1 cleanly with presentation badge
  if (mode === 'preview') {
    const first = slides[0];
    containerEl.innerHTML = `
      <div class="plate-inner">
        <div class="plate-header">
          <span class="micro-label">CHART / ${ctx.esc(meta.case_code || 'CASE-01')}</span>
          <span class="slot-badge">${totalSlides} SLIDES + 1 CHECK</span>
        </div>
        <div class="plate-stage-frame plate-slide-stage">
          <div class="slide-content">
            <span class="micro-label">${ctx.esc(first.kicker || `SLIDE 01 OF 0${totalSlides}`)}</span>
            <h3 class="serif-title slide-headline">${ctx.esc(first.headline)}</h3>
            ${first.subtitle ? `<div class="serif-italic slide-subtitle">${ctx.esc(first.subtitle)}</div>` : ''}
            <p class="slide-body">${ctx.esc(first.body)}</p>
            ${first.takeaway ? `<div class="slide-takeaway">${ctx.esc(first.takeaway)}</div>` : ''}
          </div>
        </div>
        <div class="plate-footer" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <span class="micro-label">${ctx.esc(deck.title || 'INTERACTIVE CONCEPT PRESENTATION')}</span>
          <span class="micro-label" style="color:var(--accent-green);">COMPLETE IN WORKSPACE TO UNLOCK FINAL QUIZ</span>
        </div>
      </div>
    `;
    renderMathInElement(containerEl);
    return;
  }

  // Interactive workspace presentation (Slides 1..N + Final Check MCQ)
  const currentIdx = Math.max(0, Math.min(ctx.getSlideIndex(), quizStepIdx));
  const isQuizSlide = currentIdx === quizStepIdx;
  const letters = ['A', 'B', 'C', 'D'];

  let stageHtml = '';
  if (!isQuizSlide) {
    const slide = slides[currentIdx];
    stageHtml = `
      <div class="slide-content">
        <span class="micro-label">${ctx.esc(slide.kicker || `SLIDE ${String(currentIdx + 1).padStart(2, '0')} OF ${String(totalSlides).padStart(2, '0')}`)}</span>
        <h3 class="serif-title slide-headline">${ctx.esc(slide.headline)}</h3>
        ${slide.subtitle ? `<div class="serif-italic slide-subtitle">${ctx.esc(slide.subtitle)}</div>` : ''}
        <p class="slide-body">${ctx.esc(slide.body)}</p>
        ${slide.takeaway ? `<div class="slide-takeaway">${ctx.esc(slide.takeaway)}</div>` : ''}
      </div>
    `;
  } else {
    const q = deck.quiz;
    const chosen = ctx.getPresentationAnswer();
    const feedback = ctx.getPresentationFeedback();
    stageHtml = `
      <div class="slide-quiz-wrap">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <span class="micro-label">PRESENTATION MASTERY CHECK · REQUIRED SECTION</span>
          <span class="check-badge ${isDone ? 'done' : ''}">${isDone ? '✓ Completed (1/1)' : 'Pending 1/1'}</span>
        </div>
        <div class="mcq-question" style="margin-top:4px;">${ctx.esc(q.question)}</div>
        <div class="mcq-options">
          ${q.options
            .map((opt, oIdx) => {
              let cls = 'mcq-option';
              if (chosen === oIdx) cls += ' selected';
              if (feedback?.submitted) {
                if (isDone && oIdx === q.correct_index) cls += ' correct';
                else if (chosen === oIdx && !feedback.passed) cls += ' wrong';
              }
              return `
                <button type="button" class="${cls}" data-pres-opt="${oIdx}" ${isDone ? 'disabled' : ''}>
                  <span class="opt-letter">${letters[oIdx]}</span>
                  <span>${ctx.esc(opt)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        ${
          feedback?.submitted
            ? feedback.passed
              ? `<div class="mcq-feedback pass"><strong>Correct.</strong> ${ctx.esc(sanitizeExplanation(q.explanation || ''))}</div>`
              : `<div class="mcq-feedback fail"><strong>Not quite.</strong> Flip back through the ${totalSlides} slides above and try another answer.</div>`
            : ''
        }
        ${
          !isDone
            ? `
              <div style="margin-top:14px; display:flex; justify-content:flex-end;">
                <button type="button" class="btn btn-primary btn-sm" id="btn-submit-pres-quiz" ${chosen === null ? 'disabled' : ''}>
                  Check Answer
                </button>
              </div>
            `
            : ''
        }
      </div>
    `;
  }

  const stepDotsHtml = [
    ...slides.map(
      (_, idx) => `
        <button type="button" class="slide-step-pill ${currentIdx === idx ? 'active' : ''}" data-slide-goto="${idx}" aria-label="Slide ${idx + 1}">
          ${idx + 1}
        </button>
      `
    ),
    `<button type="button" class="slide-step-pill slide-step-check ${currentIdx === quizStepIdx ? 'active' : ''} ${isDone ? 'done' : ''}" data-slide-goto="${quizStepIdx}" aria-label="Mastery Check">
      ${isDone ? '✓ Check' : 'Check'}
    </button>`,
  ].join('');

  containerEl.innerHTML = `
    <div class="plate-inner">
      <div class="plate-header">
        <span class="micro-label">CHART / ${ctx.esc(meta.case_code || 'CASE-01')} · ${ctx.esc(deck.title || 'CONCEPT PRESENTATION')}</span>
        <span class="check-badge ${isDone ? 'done' : ''}">
          ${isDone ? '✓ Deck Completed' : isQuizSlide ? 'Final Check' : `Slide ${currentIdx + 1} of ${totalSlides}`}
        </span>
      </div>

      <div class="plate-stage-frame plate-slide-stage">
        ${stageHtml}
      </div>

      <div class="plate-footer slide-nav-bar">
        <button type="button" class="btn btn-paper btn-sm" id="btn-slide-prev" ${currentIdx === 0 ? 'disabled' : ''}>
          ← Previous
        </button>
        <div class="slide-steps" role="tablist" aria-label="Presentation slides">
          ${stepDotsHtml}
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-slide-next" ${isQuizSlide ? 'disabled' : ''}>
          ${currentIdx === totalSlides - 1 ? 'Final Check →' : 'Next →'}
        </button>
      </div>
    </div>
  `;

  renderMathInElement(containerEl);

  // Bind slide navigation
  containerEl.querySelector('#btn-slide-prev')?.addEventListener('click', () => {
    if (currentIdx > 0) {
      ctx.setSlideIndex(currentIdx - 1);
      renderPlateCard(containerEl, ctx, 'interactive');
    }
  });

  containerEl.querySelector('#btn-slide-next')?.addEventListener('click', () => {
    if (currentIdx < quizStepIdx) {
      ctx.setSlideIndex(currentIdx + 1);
      renderPlateCard(containerEl, ctx, 'interactive');
    }
  });

  containerEl.querySelectorAll<HTMLElement>('[data-slide-goto]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.slideGoto);
      if (Number.isFinite(target)) {
        ctx.setSlideIndex(target);
        renderPlateCard(containerEl, ctx, 'interactive');
      }
    });
  });

  // Bind presentation MCQ option & submit
  if (isQuizSlide && !isDone) {
    containerEl.querySelectorAll<HTMLElement>('[data-pres-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oIdx = Number(btn.dataset.presOpt);
        ctx.setPresentationAnswer(oIdx);
        containerEl.querySelectorAll('[data-pres-opt]').forEach((sib) => sib.classList.remove('selected'));
        btn.classList.add('selected');
        const sub = containerEl.querySelector<HTMLButtonElement>('#btn-submit-pres-quiz');
        if (sub) sub.disabled = false;
      });
    });

    containerEl.querySelector('#btn-submit-pres-quiz')?.addEventListener('click', () => {
      const chosen = ctx.getPresentationAnswer();
      if (chosen === null) return;
      const passed = chosen === deck.quiz.correct_index;
      ctx.recordAttempt(passed ? 1 : 0, 1);
      ctx.setPresentationFeedback({ submitted: true, passed });
      if (passed) {
        ctx.markPresentationCompleted();
        ctx.showToast('Concept presentation completed!');
      }
      ctx.updateHeaderStats();
      renderPlateCard(containerEl, ctx, 'interactive');
    });
  }
}
