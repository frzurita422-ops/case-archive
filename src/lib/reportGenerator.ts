import type { CaseDictionary } from '@/types/case';
import { esc, sanitizeExplanation } from '@/lib/formatters';

export interface ReportContext {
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

export function buildMarkdownReport(ctx: ReportContext): string {
  const {
    caseData: d,
    completedCount,
    totalSections,
    finalAnswers,
    journalNotes,
    nudgesRevealed,
    totalAttempts,
    totalCorrectAttempts,
    clipboardTitle,
  } = ctx;
  const meta = d.archive_meta || {};
  const fq = d.final_quiz;
  const letters = ['A', 'B', 'C', 'D'];
  const totalQ = fq.questions.length;
  const score = fq.questions.reduce(
    (acc, q, i) => acc + (finalAnswers[i] === q.correct_index ? 1 : 0),
    0
  );
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrectAttempts / totalAttempts) * 100) : 0;
  const nudgesTotal = d.journal?.nudges?.length || 0;

  const lines = [
    `# Case Post-Mortem Report: ${d.case_briefing.title}`,
    '',
    `- **Domain:** ${meta.domain || 'General Study'}`,
    `- **Case Code:** ${meta.case_code || 'CASE-01'}`,
    `- **Completed:** ${new Date().toLocaleString()}`,
    `- **Sections Completed:** ${completedCount} / ${totalSections}`,
    `- **Final Assessment Score:** ${score} / ${totalQ}`,
    `- **Overall Attempt Accuracy:** ${accuracy}% (${totalCorrectAttempts}/${totalAttempts})`,
    `- **Journal Nudges Used:** ${nudgesRevealed} / ${nudgesTotal}`,
    '',
    '## Objective',
    d.case_briefing.objective || '—',
    '',
    `## ${clipboardTitle}`,
    ...(d.clipboard?.rows || []).map((r) => `- **${r.label}:** ${r.value}`),
    '',
    '## Working Hypothesis Notes',
    journalNotes?.trim()
      ? journalNotes.trim()
      : '_No working hypothesis notes were recorded during this session._',
    '',
    '## Final Assessment Breakdown',
    '',
  ];

  fq.questions.forEach((q, idx) => {
    const chosen = finalAnswers[idx];
    const ok = chosen === q.correct_index;
    lines.push(`### Question ${String(idx + 1).padStart(2, '0')} — ${ok ? 'CORRECT' : 'INCORRECT'}`);
    lines.push(q.question);
    lines.push(
      `- **Your Answer:** ${chosen !== null ? `${letters[chosen]}. ${q.options[chosen]}` : 'None'}`
    );
    lines.push(
      `- **Correct Answer:** ${letters[q.correct_index]}. ${q.options[q.correct_index]}`
    );
    if (q.explanation) lines.push(`- **Rationale:** ${sanitizeExplanation(q.explanation)}`);
    lines.push('');
  });

  if (d.journal?.application_and_learning) {
    lines.push('## Application & Learning Takeaway');
    lines.push(d.journal.application_and_learning);
  }
  return lines.join('\n');
}

export function printCaseReport(ctx: ReportContext): void {
  const {
    caseData: d,
    completedCount,
    totalSections,
    finalAnswers,
    journalNotes,
    totalAttempts,
    totalCorrectAttempts,
    clipboardTitle,
    getElementById,
  } = ctx;
  const meta = d.archive_meta || {};
  const fq = d.final_quiz;
  const letters = ['A', 'B', 'C', 'D'];
  const totalQ = fq.questions.length;
  const score = fq.questions.reduce(
    (acc, q, i) => acc + (finalAnswers[i] === q.correct_index ? 1 : 0),
    0
  );
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrectAttempts / totalAttempts) * 100) : 0;

  const printEl = getElementById('print-report');
  if (!printEl) return;

  printEl.innerHTML = `
    <div style="border-bottom:2px solid #14261f; padding-bottom:10px; margin-bottom:16px;">
      <div class="micro-label">${esc(meta.brand_title || 'CASE ARCHIVE')} · ${esc(meta.domain || 'CASE STUDY')} · ${esc(meta.case_code || '01')}</div>
      <h1 class="print-heading">${esc(d.case_briefing.title)} — Session Post-Mortem</h1>
      <div style="font-size:12px; color:#5d6e66;">Generated ${esc(new Date().toLocaleString())} · Final Score: <strong>${score}/${totalQ}</strong> · Overall Accuracy: <strong>${accuracy}%</strong> · Sections: <strong>${completedCount}/${totalSections}</strong></div>
    </div>

    <div class="print-block">
      <div class="micro-label">OBJECTIVE</div>
      <p style="margin:4px 0 0;">${esc(d.case_briefing.objective || '')}</p>
    </div>

    <div class="print-block">
      <div class="micro-label">WORKING HYPOTHESIS NOTES</div>
      <p style="margin:6px 0 0; white-space:pre-wrap;">${esc(journalNotes?.trim() || 'No working hypothesis notes recorded.')}</p>
    </div>

    <div class="print-block">
      <div class="micro-label">${esc(clipboardTitle)}</div>
      ${(d.clipboard?.rows || []).map((r) => `<div style="margin-top:4px;"><strong>${esc(r.label)}:</strong> ${esc(r.value)}</div>`).join('')}
    </div>

    <div>
      <div class="micro-label" style="margin-bottom:8px;">FINAL ASSESSMENT BREAKDOWN</div>
      ${fq.questions.map((q, idx) => {
        const chosen = finalAnswers[idx];
        const ok = chosen === q.correct_index;
        return `
          <div class="print-block">
            <div class="micro-label">QUESTION ${String(idx + 1).padStart(2, '0')} · ${ok ? 'CORRECT' : 'INCORRECT'}</div>
            <div style="font-weight:600; margin:4px 0 6px;">${esc(q.question)}</div>
            <div><strong>Your answer:</strong> ${chosen !== null ? `${letters[chosen]}. ${esc(q.options[chosen])}` : 'None'}</div>
            <div><strong>Correct answer:</strong> ${letters[q.correct_index]}. ${esc(q.options[q.correct_index])}</div>
            ${q.explanation ? `<div style="margin-top:4px; color:#34473f;"><strong>Rationale:</strong> ${esc(sanitizeExplanation(q.explanation))}</div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
  window.print();
}