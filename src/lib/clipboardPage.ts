import type { CaseDictionary } from '@/types/case';
import { esc } from '@/lib/formatters';
import type { OpenModalPayload } from '@/lib/recordModal';

export interface ClipboardPageContext {
  getElementById: (id: string) => HTMLElement | null;
  getLabels: () => Record<string, string>;
  getTotalSections: () => number;
  isClipboardInspected: () => boolean;
  markClipboardInspected: () => void;
  openModal: (payload: OpenModalPayload) => void;
  closeModal: () => void;
  openJournalModal: () => void;
  refreshWorkspace: () => void;
  showToast: (msg: string) => void;
}

export function openClipboardPage(
  caseData: CaseDictionary,
  ctx: ClipboardPageContext
): void {
  const labels = ctx.getLabels();
  const wasInspected = ctx.isClipboardInspected();
  if (!wasInspected) {
    ctx.markClipboardInspected();
    ctx.refreshWorkspace();
    ctx.showToast(`${labels.clipboard_title || 'Case clipboard'} inspected.`);
  }

  const rowsHtml = (caseData.clipboard?.rows || [])
    .map(
      (row) => `
        <div class="clipboard-row clipboard-page-row">
          <div class="clipboard-row-label">${esc(row.label)}</div>
          <div class="clipboard-row-value">${esc(row.value)}</div>
        </div>
      `
    )
    .join('');

  const bodyHtml = `
    <div class="clipboard-page-sheet">
      <div class="clipboard-clip" aria-hidden="true"></div>
      <span class="micro-label">${esc(labels.clipboard_badge || 'SUBJECT PROFILE')}</span>
      ${
        caseData.clipboard?.header
          ? `<h3 class="serif-title" style="font-size:24px; margin:4px 0 4px;">${esc(caseData.clipboard.header)}</h3>`
          : ''
      }
      ${
        caseData.clipboard?.subheader
          ? `<div style="font-size:13px; color:var(--ink-muted); margin-bottom:14px;">${esc(caseData.clipboard.subheader)}</div>`
          : ''
      }
      <div style="border-top:2px solid var(--ink-primary);"></div>
      <div class="clipboard-page-rows">${rowsHtml}</div>
      ${
        caseData.clipboard?.footer_note
          ? `<div style="margin-top:14px; padding-top:10px; border-top:1px solid var(--border-hairline); font-size:12.5px; color:var(--ink-muted);">${esc(caseData.clipboard.footer_note)}</div>`
          : ''
      }
    </div>

    ${
      caseData.case_briefing?.objective
        ? `
          <div class="callout-teal" style="margin-top:18px;">
            <span class="micro-label" style="color:var(--accent-green);">CASE OBJECTIVE</span>
            <p style="margin:6px 0 0; font-size:14px;">${esc(caseData.case_briefing.objective)}</p>
          </div>
        `
        : ''
    }
  `;

  ctx.openModal({
    scopeKey: 'clipboard',
    kicker: labels.clipboard_badge || 'BASELINE SUBJECT PROFILE',
    title: labels.clipboard_title || 'Case clipboard',
    provenanceLeft: `${caseData.archive_meta?.domain || 'Investigation'} · Baseline parameters`,
    provenanceRight: 'Status: ✓ Inspected (annotations & highlights saved)',
    bodyHtml,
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
}
