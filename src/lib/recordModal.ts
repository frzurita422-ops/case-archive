import type { CaseRecord, QuizQuestion } from '@/types/case';
import { esc, sanitizeExplanation } from '@/lib/formatters';
import { isTrueFalseQuestion } from '@/lib/caseParser';
import {
  bindReadingGuideToggles,
  normalizeRecordToBlocks,
  renderRecordBlock,
  renderTablesHtml,
} from '@/lib/blockRenderer';

export { renderTablesHtml };

export interface MasteryFeedback {
  submitted: boolean;
  passed: boolean;
  results: boolean[];
}

export interface OpenModalPayload {
  scopeKey?: string;
  kicker: string;
  title: string;
  provenanceLeft?: string;
  provenanceRight?: string;
  bodyHtml: string;
  footerHtml?: string;
  showJournalAction?: boolean;
  preserveScroll?: boolean;
}

export interface RecordModalContext {
  getElementById: (id: string) => HTMLElement | null;
  getLabels: () => Record<string, string>;
  getImagesForTarget: (target: string) => Array<{
    id: string;
    title?: string;
    caption?: string;
    file: { url: string; name: string; type: string } | null;
  }>;
  getAnswers: (recordId: string) => (number | null)[];
  setAnswers: (recordId: string, answers: (number | null)[]) => void;
  getFeedback: (recordId: string) => MasteryFeedback | undefined;
  setFeedback: (recordId: string, feedback: MasteryFeedback) => void;
  isCompleted: (recordId: string) => boolean;
  markCompleted: (recordId: string) => void;
  recordAttempt: (correctCount: number, totalCount: number) => void;
  openModal: (payload: OpenModalPayload) => void;
  closeModal: () => void;
  openJournalModal: () => void;
  refreshWorkspace: () => void;
  showToast: (msg: string) => void;
}

export function renderSectionMasteryHtml({
  quiz,
  answers,
  feedback,
  prefix,
  isDone,
}: {
  quiz: QuizQuestion[];
  answers: (number | null)[];
  feedback?: MasteryFeedback;
  prefix: string;
  isDone: boolean;
}): string {
  const letters = ['A', 'B', 'C', 'D'];
  const qCount = quiz.length;
  const allAnswered = answers.length === qCount && answers.every((a) => a !== null);
  return `
    <div class="quiz-section">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <span class="micro-label">SECTION MASTERY CHECK · REQUIRED TO UNLOCK</span>
          <h3 class="serif-title" style="font-size:22px; margin-top:2px;">Answer all ${qCount} questions correctly (${qCount}/${qCount})</h3>
        </div>
        <span class="check-badge ${isDone ? 'done' : ''}">${isDone ? '✓ Section Completed' : `Pending ${qCount}/${qCount}`}</span>
      </div>

      ${quiz
        .map((q, qIdx) => {
          const chosen = answers[qIdx];
          const res = feedback?.results?.[qIdx];
          const isTF = isTrueFalseQuestion(q);
          return `
            <div class="mcq-card">
              <span class="micro-label">QUESTION ${String(qIdx + 1).padStart(2, '0')}${isTF ? ' · TRUE / FALSE' : ' · MULTIPLE CHOICE'}</span>
              <div class="mcq-question">${esc(q.question)}</div>
              <div class="mcq-options ${isTF ? 'mcq-options-tf' : ''}">
                ${q.options
                  .map((opt, oIdx) => {
                    let cls = 'mcq-option';
                    if (chosen === oIdx) cls += ' selected';
                    if (feedback?.submitted) {
                      if (isDone && oIdx === q.correct_index) cls += ' correct';
                      else if (!isDone && chosen === oIdx && res === true) cls += ' correct';
                      else if (chosen === oIdx && res === false) cls += ' wrong';
                    }
                    const badge = isTF ? (oIdx === 0 ? 'T' : 'F') : letters[oIdx] || String(oIdx + 1);
                    return `
                      <button type="button" class="${cls}" data-prefix="${prefix}" data-q="${qIdx}" data-o="${oIdx}" ${isDone ? 'disabled' : ''}>
                        <span class="opt-letter">${badge}</span>
                        <span>${esc(opt)}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
              ${
                feedback?.submitted
                  ? res
                    ? `<div class="mcq-feedback pass"><strong>Correct.</strong> ${esc(sanitizeExplanation(q.explanation || ''))}</div>`
                    : `<div class="mcq-feedback fail"><strong>Not quite.</strong> Re-examine the evidence, tables, charts, code, proofs, or limitations above and try another option.</div>`
                  : ''
              }
            </div>
          `;
        })
        .join('')}

      ${
        !isDone
          ? `
            <div style="margin-top:16px; display:flex; justify-content:flex-end;">
              <button class="btn btn-primary" id="btn-submit-${prefix}" ${!allAnswered ? 'disabled' : ''}>
                Submit Mastery Answers (${answers.filter((a) => a !== null).length}/${qCount})
              </button>
            </div>
          `
          : ''
      }
    </div>
  `;
}

export const renderTwoQuestionMasteryHtml = renderSectionMasteryHtml;

export function bindMasteryQuizEvents(
  bodyEl: HTMLElement | null,
  getElementById: (id: string) => HTMLElement | null,
  prefix: string,
  quiz: QuizQuestion[],
  answers: (number | null)[],
  onEvaluate: (results: boolean[], passed: boolean, correctCount: number, totalCount: number) => void
): void {
  if (!bodyEl) return;

  bodyEl.querySelectorAll<HTMLElement>(`.mcq-option[data-prefix="${prefix}"]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      const qIdx = Number(btn.dataset.q);
      const oIdx = Number(btn.dataset.o);
      answers[qIdx] = oIdx;

      const card = btn.closest('.mcq-card');
      card?.querySelectorAll('.mcq-option').forEach((sib) => sib.classList.remove('selected'));
      btn.classList.add('selected');

      const submitBtn = getElementById(`btn-submit-${prefix}`) as HTMLButtonElement | null;
      if (submitBtn) {
        const answeredCount = answers.filter((a) => a !== null).length;
        submitBtn.disabled = answeredCount < quiz.length;
        submitBtn.textContent = `Submit Mastery Answers (${answeredCount}/${quiz.length})`;
      }
    });
  });

  const submitBtn = getElementById(`btn-submit-${prefix}`);
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const results = quiz.map((q, idx) => answers[idx] === q.correct_index);
      const correctCount = results.filter(Boolean).length;
      const passed = results.every(Boolean);
      onEvaluate(results, passed, correctCount, quiz.length);
    });
  }
}

export function openEvidenceRecordModal(
  rec: CaseRecord,
  ctx: RecordModalContext,
  { preserveScroll = false } = {}
): void {
  const labels = ctx.getLabels();
  const qCount = rec.quiz.length;
  const existingAnswers = ctx.getAnswers(rec.id);
  const answers =
    existingAnswers.length === qCount ? existingAnswers : new Array<number | null>(qCount).fill(null);
  ctx.setAnswers(rec.id, answers);

  const feedback = ctx.getFeedback(rec.id);
  const isDone = ctx.isCompleted(rec.id);

  const imgs = ctx.getImagesForTarget(rec.id).filter((i) => i.file);
  const imgGalleryHtml =
    imgs.length > 0
      ? `
        <div class="section-block">
          <span class="micro-label">UPLOADED VISUAL EVIDENCE</span>
          <div class="artifact-gallery">
            ${imgs
              .map(
                (img) => `
              <figure class="artifact-figure">
                <img src="${img.file!.url}" alt="${esc(img.title || 'Evidence')}" class="zoomable-img" data-caption="${esc(img.caption || img.title || '')}" />
                <figcaption><strong>${esc(img.title || 'Evidence')}</strong>${img.caption ? ` — ${esc(img.caption)}` : ''}</figcaption>
              </figure>
            `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  const blocks = normalizeRecordToBlocks(rec, labels);
  const tracker = { count: 0, imagePlaced: false };
  let renderedBlocksHtml = blocks.map((b) => renderRecordBlock(b, imgGalleryHtml, tracker)).join('');
  if (imgGalleryHtml && !tracker.imagePlaced) {
    renderedBlocksHtml = imgGalleryHtml + renderedBlocksHtml;
  }

  const bodyHtml = `
    ${rec.headline ? `<h3 class="serif-title" style="font-size:22px; margin-bottom:14px;">${esc(rec.headline)}</h3>` : ''}
    ${renderedBlocksHtml}
    ${renderTwoQuestionMasteryHtml({
      quiz: rec.quiz,
      answers,
      feedback,
      prefix: 'record',
      isDone,
    })}
  `;

  ctx.openModal({
    scopeKey: `record-${rec.id}`,
    kicker: `${labels.record_modal_kicker} · ${rec.number} · ${rec.category || 'EVIDENCE'}`,
    title: rec.title,
    provenanceLeft: rec.source_tag || 'Case Archive · Verified record',
    provenanceRight: isDone ? `Status: Completed (${qCount}/${qCount})` : 'Status: Mastery check required',
    bodyHtml,
    preserveScroll,
    showJournalAction: true,
    footerHtml: `
      <div class="detail-nav-group">
        <button class="btn btn-secondary btn-sm" id="modal-return-btn">← Back</button>
        <button class="btn btn-paper btn-sm" id="modal-open-journal-btn">Open Journal</button>
      </div>
    `,
  });

  ctx.getElementById('modal-return-btn')?.addEventListener('click', ctx.closeModal);
  ctx.getElementById('modal-open-journal-btn')?.addEventListener('click', ctx.openJournalModal);

  bindReadingGuideToggles(ctx.getElementById('modal-body'));

  bindMasteryQuizEvents(
    ctx.getElementById('modal-body'),
    ctx.getElementById,
    'record',
    rec.quiz,
    answers,
    (results, passed, correctCount, totalCount) => {
      ctx.recordAttempt(correctCount, totalCount);
      ctx.setFeedback(rec.id, { submitted: true, passed, results });
      if (passed) {
        ctx.markCompleted(rec.id);
        ctx.showToast(`Record ${rec.number} completed!`);
      }
      ctx.refreshWorkspace();
      openEvidenceRecordModal(rec, ctx, { preserveScroll: true });
    }
  );
}
