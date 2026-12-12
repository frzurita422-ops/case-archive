import type { CaseDictionary } from '@/types/case';
import { esc, sanitizeExplanation } from '@/lib/formatters';
import type { OpenModalPayload } from '@/lib/recordModal';

export interface FinalQuizReportContext {
  caseData: CaseDictionary;
  completedCount: number;
  totalSections: number;
  finalAnswers: (number | null)[];
  journalNotes: string;
  nudgesRevealed: number;
  totalAttempts: number;
  totalCorrectAttempts: number;
  clipboardTitle: string;
  getElementById: (id: string) => HTMLElement | null;
}

export interface FinalQuizModalContext {
  getElementById: (id: string) => HTMLElement | null;
  getLabels: () => Record<string, string>;
  getCompletedCount: () => number;
  getTotalSections: () => number;
  getAnswers: () => (number | null)[];
  setAnswer: (questionIndex: number, optionIndex: number) => void;
  isSubmitted: () => boolean;
  markSubmitted: (correctCount: number, totalCount: number) => void;
  getReportContext: () => FinalQuizReportContext | null;
  buildMarkdownReport: (ctx: FinalQuizReportContext) => string;
  printCaseReport: (ctx: FinalQuizReportContext) => void;
  downloadText: (filename: string, content: string, onToast: (msg: string) => void) => void;
  openModal: (payload: OpenModalPayload) => void;
  closeModal: () => void;
  openJournalModal: () => void;
  updateHeaderStats: () => void;
  showToast: (msg: string) => void;
}

export function openFinalAssessmentModal(
  caseData: CaseDictionary,
  ctx: FinalQuizModalContext,
  { preserveScroll = false } = {}
): void {
  const totalSections = ctx.getTotalSections();
  const totalRecords = caseData.records.length;
  if (ctx.getCompletedCount() < totalSections) {
    const presLabel = caseData.presentation?.quiz ? ' + Concept Presentation' : '';
    const forumLabel = caseData.forum?.quiz ? ' + Forum Discussion' : '';
    const drawerLabel =
      (caseData.image_requests?.length || 0) > 0 ? ' + Evidence Drawer' : '';
    ctx.showToast(
      `Complete all ${totalSections} sections (Clipboard${presLabel} + ${totalRecords} Records + Atlas${forumLabel}${drawerLabel}) first.`
    );
    return;
  }

  const fq = caseData.final_quiz;
  const letters = ['A', 'B', 'C', 'D'];
  const answers = ctx.getAnswers();
  const submitted = ctx.isSubmitted();
  const answeredCount = answers.filter((a) => a !== null).length;
  const totalQ = fq.questions.length;
  const score = submitted
    ? fq.questions.reduce((acc, q, i) => acc + (answers[i] === q.correct_index ? 1 : 0), 0)
    : 0;

  const bodyHtml = `
    ${
      submitted
        ? `
          <div class="callout-teal" style="margin-top:0;">
            <span class="micro-label" style="color:var(--accent-green);">FINAL ASSESSMENT COMPLETE</span>
            <h3 class="serif-title" style="font-size:26px; margin-top:4px;">Score: ${score} / ${totalQ}</h3>
            <p style="margin:6px 0 12px; font-size:13.5px;">Review the detailed rationale below, or export your complete post-mortem study guide (master theoretical concepts index, slide deck, all records, atlas glossary, forum debate, working notes, and full quiz breakdown).</p>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" id="fq-download-md">Download Report (.md)</button>
              <button class="btn btn-paper btn-sm" id="fq-print-pdf">Print / Save PDF</button>
            </div>
          </div>
        `
        : `<p style="margin-top:0; color:var(--ink-secondary);">Synthesize evidence across the clipboard, all ${totalRecords} records, visual artifacts, and the reference atlas.</p>`
    }
    ${fq.questions
      .map((q, qIdx) => {
        const chosen = answers[qIdx];
        const isCorrect = chosen === q.correct_index;
        return `
          <div class="mcq-card">
            <span class="micro-label">QUESTION ${String(qIdx + 1).padStart(2, '0')}</span>
            <div class="mcq-question">${esc(q.question)}</div>
            <div class="mcq-options">
              ${q.options
                .map((opt, oIdx) => {
                  let cls = 'mcq-option';
                  if (chosen === oIdx) cls += ' selected';
                  if (submitted) {
                    if (oIdx === q.correct_index) cls += ' correct';
                    else if (chosen === oIdx && !isCorrect) cls += ' wrong';
                  }
                  return `<button type="button" class="${cls}" data-fq="${qIdx}" data-fo="${oIdx}" ${submitted ? 'disabled' : ''}><span class="opt-letter">${letters[oIdx]}</span><span>${esc(opt)}</span></button>`;
                })
                .join('')}
            </div>
            ${
              submitted
                ? `<div class="mcq-feedback ${isCorrect ? 'pass' : 'fail'}"><strong>${isCorrect ? 'Correct.' : 'Incorrect — see the highlighted correct answer above.'}</strong> ${esc(sanitizeExplanation(q.explanation || ''))}</div>`
                : ''
            }
          </div>
        `;
      })
      .join('')}
    ${
      !submitted
        ? `
          <div style="margin-top:20px; display:flex; justify-content:flex-end;">
            <button class="btn btn-primary" id="fq-submit" ${answeredCount < totalQ ? 'disabled' : ''}>
              Submit Final Quiz (${answeredCount}/${totalQ})
            </button>
          </div>
        `
        : ''
    }
  `;

  ctx.openModal({
    scopeKey: 'final-quiz',
    kicker: fq.subtitle || 'FINAL CASE ASSESSMENT',
    title: fq.title || ctx.getLabels().final_quiz_title,
    provenanceLeft: `${totalSections}/${totalSections} sections completed`,
    provenanceRight: submitted ? `Score: ${score} / ${totalQ}` : `${answeredCount} of ${totalQ} answered`,
    bodyHtml,
    preserveScroll,
    showJournalAction: true,
    footerHtml: `
      <div class="detail-nav-group">
        <button class="btn btn-secondary btn-sm" id="fq-close-done">← Back</button>
        <button class="btn btn-paper btn-sm" id="fq-review-journal">Open Journal</button>
      </div>
    `,
  });

  ctx.getElementById('fq-review-journal')?.addEventListener('click', ctx.openJournalModal);
  ctx.getElementById('fq-close-done')?.addEventListener('click', ctx.closeModal);

  ctx.getElementById('fq-download-md')?.addEventListener('click', () => {
    const reportCtx = ctx.getReportContext();
    if (!reportCtx) return;
    const code = (reportCtx.caseData.archive_meta?.case_code || 'case')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-');
    ctx.downloadText(
      `${code}-post-mortem-report.md`,
      ctx.buildMarkdownReport(reportCtx),
      ctx.showToast
    );
  });

  ctx.getElementById('fq-print-pdf')?.addEventListener('click', () => {
    const reportCtx = ctx.getReportContext();
    if (reportCtx) ctx.printCaseReport(reportCtx);
  });

  ctx
    .getElementById('modal-body')
    ?.querySelectorAll<HTMLElement>('.mcq-option[data-fq]')
    .forEach((btn) =>
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.dataset.fq);
        const oIdx = Number(btn.dataset.fo);
        ctx.setAnswer(qIdx, oIdx);
        btn
          .closest('.mcq-card')
          ?.querySelectorAll('.mcq-option')
          .forEach((sib) => sib.classList.remove('selected'));
        btn.classList.add('selected');

        const newAnswered = ctx.getAnswers().filter((a) => a !== null).length;
        const provRight = ctx.getElementById('modal-provenance')?.lastElementChild;
        if (provRight) provRight.textContent = `${newAnswered} of ${totalQ} answered`;
        const sub = ctx.getElementById('fq-submit') as HTMLButtonElement | null;
        if (sub) {
          sub.disabled = newAnswered < totalQ;
          sub.textContent = `Submit Final Quiz (${newAnswered}/${totalQ})`;
        }
      })
    );

  ctx.getElementById('fq-submit')?.addEventListener('click', () => {
    const latestAnswers = ctx.getAnswers();
    const correctCount = fq.questions.reduce(
      (acc, q, i) => acc + (latestAnswers[i] === q.correct_index ? 1 : 0),
      0
    );
    ctx.markSubmitted(correctCount, totalQ);
    ctx.updateHeaderStats();
    openFinalAssessmentModal(caseData, ctx, { preserveScroll: true });
  });
}