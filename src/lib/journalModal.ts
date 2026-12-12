import type { CaseDictionary } from '@/types/case';
import { esc } from '@/lib/formatters';
import type { OpenModalPayload } from '@/lib/recordModal';

export type JournalTab = 'observations' | 'notes';

export interface JournalModalContext {
  getElementById: (id: string) => HTMLElement | null;
  getLabels: () => Record<string, string>;
  getCompletedCount: () => number;
  getTotalSections: () => number;
  getCompletedRecordIds: () => Set<string>;
  getActiveTab: () => JournalTab;
  setActiveTab: (tab: JournalTab) => void;
  getNotes: () => string;
  setNotes: (notes: string) => void;
  getNudgesRevealed: () => number;
  incrementNudgesRevealed: () => void;
  openModal: (payload: OpenModalPayload) => void;
  closeModal: () => void;
  refreshWorkspace: () => void;
}

export function openWorkingJournalModal(
  caseData: CaseDictionary,
  ctx: JournalModalContext
): void {
  const labels = ctx.getLabels();
  const activeTab = ctx.getActiveTab();
  const completedRecs = caseData.records.filter((r) => ctx.getCompletedRecordIds().has(r.id));
  const nudges = caseData.journal?.nudges || [];
  const nudgesRevealed = ctx.getNudgesRevealed();

  const totalRecords = caseData.records.length;
  const tabsHtml = `
    <div class="tab-bar">
      <button class="tab-btn ${activeTab === 'observations' ? 'active' : ''}" data-tab="observations">Observations [${completedRecs.length}/${totalRecords}]</button>
      <button class="tab-btn ${activeTab === 'notes' ? 'active' : ''}" data-tab="notes">Working notes</button>
    </div>
  `;

  let contentHtml = '';
  if (activeTab === 'observations') {
    contentHtml = `
      ${
        caseData.journal?.current_question
          ? `
            <div class="callout-teal" style="margin-top:0;">
              <span class="micro-label" style="color:var(--accent-green);">CURRENT QUESTION</span>
              <p style="margin:6px 0 0; font-weight:600;">${esc(caseData.journal.current_question)}</p>
            </div>
          `
          : ''
      }
      ${
        caseData.journal?.application_and_learning
          ? `
            <div class="callout-warm">
              <span class="micro-label">APPLICATION &amp; LEARNING</span>
              <p style="margin:6px 0 0; font-size:13.5px;">${esc(caseData.journal.application_and_learning)}</p>
            </div>
          `
          : ''
      }
      <div class="section-block">
        <span class="micro-label">COMPLETED RECORDS LOG</span>
        ${
          completedRecs.length === 0
            ? `<p style="color:var(--ink-muted); font-size:13.5px;">No records completed yet. Pass the mastery check inside each record to archive it here.</p>`
            : completedRecs
                .map((rec) => {
                  const blockNote = rec.blocks?.find(
                    (b) => b.type === 'callout' && b.style === 'practitioner'
                  );
                  const blockProse = rec.blocks?.find((b) => b.type === 'prose');
                  const summaryText =
                    rec.practitioner_note ||
                    (blockNote && blockNote.type === 'callout' ? blockNote.body : '') ||
                    rec.headline ||
                    rec.narrative?.[0] ||
                    (blockProse && blockProse.type === 'prose'
                      ? blockProse.paragraphs?.[0] || blockProse.body || ''
                      : '') ||
                    '';
                  return `
                  <div class="atlas-card" style="margin-top:10px;">
                    <span class="micro-label">${esc(rec.number)} · ${esc(rec.category || '')}</span>
                    <h4 style="margin-top:2px;">${esc(rec.title)}</h4>
                    <p style="margin:0; font-size:13.5px; color:var(--ink-secondary);">${esc(summaryText)}</p>
                  </div>
                `;
                })
                .join('')
        }
      </div>
    `;
  } else {
    contentHtml = `
      <span class="micro-label">FIRST-PERSON ANALYSIS · MY WORKING HYPOTHESIS</span>
      <textarea id="journal-notes-input" class="json-textarea" style="min-height:200px; margin-top:8px; font-family:var(--font-sans); font-size:14px;" placeholder="Draft your working hypothesis, competing explanations, and discrepancies across records...">${esc(ctx.getNotes())}</textarea>
      <div style="margin-top:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <button class="btn btn-paper btn-sm" id="btn-journal-nudge" ${nudgesRevealed >= nudges.length ? 'disabled' : ''}>
          Request the next nudge (${nudgesRevealed}/${nudges.length})
        </button>
        <span class="micro-label">KEPT IN SESSION MEMORY</span>
      </div>
      ${
        nudgesRevealed > 0
          ? `
            <div style="margin-top:14px; display:flex; flex-direction:column; gap:8px;">
              ${nudges
                .slice(0, nudgesRevealed)
                .map(
                  (n, i) => `
                <div class="callout-teal" style="margin:0; padding:10px 14px; font-size:13.5px;">
                  <strong>Nudge ${i + 1}:</strong> ${esc(n)}
                </div>
              `
                )
                .join('')}
            </div>
          `
          : ''
      }
    `;
  }

  ctx.openModal({
    scopeKey: 'journal',
    kicker: 'INVESTIGATION LOG',
    title: labels.journal_title,
    provenanceLeft: `${ctx.getCompletedCount()}/${ctx.getTotalSections()} sections completed`,
    provenanceRight: 'Session notes',
    bodyHtml: tabsHtml + contentHtml,
    footerHtml: `
      <div class="detail-nav-group">
        <button class="btn btn-secondary btn-sm" id="modal-return-btn">← Back</button>
      </div>
    `,
  });

  ctx.getElementById('modal-return-btn')?.addEventListener('click', ctx.closeModal);
  ctx
    .getElementById('modal-body')
    ?.querySelectorAll<HTMLElement>('.tab-btn')
    .forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        const nextTab = tabBtn.dataset.tab;
        if (nextTab === 'observations' || nextTab === 'notes') {
          ctx.setActiveTab(nextTab);
          openWorkingJournalModal(caseData, ctx);
        }
      });
    });

  const notesEl = ctx.getElementById('journal-notes-input') as HTMLTextAreaElement | null;
  if (notesEl) {
    notesEl.addEventListener('input', () => {
      ctx.setNotes(notesEl.value);
    });
  }

  const nudgeBtn = ctx.getElementById('btn-journal-nudge');
  if (nudgeBtn) {
    nudgeBtn.addEventListener('click', () => {
      if (ctx.getNudgesRevealed() < nudges.length) {
        ctx.incrementNudgesRevealed();
        ctx.refreshWorkspace();
        openWorkingJournalModal(caseData, ctx);
      }
    });
  }
}