import type { CaseDictionary, ImageRequest, UploadedImageItem } from '@/types/case';
import { esc, targetDisplayName } from '@/lib/formatters';
import {
  bindMasteryQuizEvents,
  renderSectionMasteryHtml,
  type MasteryFeedback,
  type OpenModalPayload,
} from '@/lib/recordModal';

export interface EvidenceDrawerPageContext {
  getElementById: (id: string) => HTMLElement | null;
  getLabels: () => Record<string, string>;
  getAllImages: () => Array<ImageRequest & { file: UploadedImageItem | null }>;
  getAnswers: () => (number | null)[];
  setAnswers: (answers: (number | null)[]) => void;
  getFeedback: () => MasteryFeedback | null;
  setFeedback: (feedback: MasteryFeedback) => void;
  isCompleted: () => boolean;
  markCompleted: () => void;
  recordAttempt: (correctCount: number, totalCount: number) => void;
  openModal: (payload: OpenModalPayload) => void;
  closeModal: () => void;
  openJournalModal: () => void;
  refreshWorkspace: () => void;
  showToast: (msg: string) => void;
}

export function openEvidenceDrawerPage(
  caseData: CaseDictionary,
  ctx: EvidenceDrawerPageContext,
  { preserveScroll = false } = {}
): void {
  const labels = ctx.getLabels();
  const drawer = caseData.evidence_drawer;
  const allImages = ctx.getAllImages();
  const quiz = Array.isArray(drawer?.quiz) ? drawer.quiz : [];
  const hasQuiz = quiz.length > 0;

  // Legacy cases with image_requests but no evidence_drawer.quiz mark inspected on open
  if (!hasQuiz && !ctx.isCompleted()) {
    ctx.markCompleted();
    ctx.refreshWorkspace();
    ctx.showToast(`${labels.evidence_drawer_title || 'Evidence Drawer'} inspected.`);
  }

  const isDone = ctx.isCompleted();
  const existingAnswers = ctx.getAnswers();
  const answers =
    hasQuiz && existingAnswers.length === quiz.length
      ? existingAnswers
      : new Array<number | null>(quiz.length).fill(null);
  if (hasQuiz) ctx.setAnswers(answers);
  const feedback = ctx.getFeedback() || undefined;

  const uploadedCount = allImages.filter((item) => Boolean(item.file)).length;

  const cardsHtml =
    allImages.length === 0
      ? `<p style="color:var(--ink-muted); font-size:14px;">No visual artifacts were requested for this case.</p>`
      : `
        <div class="evidence-drawer-grid">
          ${allImages
            .map((img, idx) => {
              const targetLabel = targetDisplayName(img.target || 'evidence_drawer');
              return `
                <article class="evidence-drawer-card">
                  <div class="evidence-drawer-card-head">
                    <span class="micro-label">EXHIBIT ${String(idx + 1).padStart(2, '0')} OF ${String(allImages.length).padStart(2, '0')}</span>
                    <span class="slot-badge">${esc(targetLabel)}</span>
                  </div>
                  <h4 class="serif-title evidence-drawer-card-title">${esc(img.title || `Visual Exhibit ${idx + 1}`)}</h4>
                  ${
                    img.file
                      ? `
                        <figure class="evidence-drawer-figure">
                          <img src="${img.file.url}" alt="${esc(img.title || 'Visual Exhibit')}" class="zoomable-img" data-caption="${esc(img.caption || img.title || '')}" />
                        </figure>
                      `
                      : `
                        <div class="evidence-drawer-missing">
                          <span class="micro-label">IMAGE NOT UPLOADED</span>
                          <p style="margin:6px 0 0; font-size:12.5px; color:var(--ink-muted);">You launched with image upload deactivated for this slot. Read the visual exhibit description below to inspect its findings.</p>
                        </div>
                      `
                  }
                  ${
                    img.caption
                      ? `
                        <div class="evidence-drawer-caption">
                          <span class="micro-label">VISUAL FINDINGS &amp; INTERPRETATION</span>
                          <p style="margin:5px 0 0; font-size:13.8px; line-height:1.58; color:var(--ink-secondary);">${esc(img.caption)}</p>
                        </div>
                      `
                      : ''
                  }
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  const bodyHtml = `
    <div class="callout-warm" style="margin-top:0;">
      <span class="micro-label">VISUAL EVIDENCE REPOSITORY · ${uploadedCount}/${allImages.length} IMAGES ATTACHED</span>
      <p style="margin:6px 0 0; font-size:13.8px; color:var(--ink-secondary);">
        ${esc(
          drawer?.intro ||
            'Every visual artifact collected for this investigation is consolidated here with its exhibit explanation. Click any image to zoom full-screen, highlight key observations, and pass the verification check below.'
        )}
      </p>
    </div>

    ${cardsHtml}

    ${
      hasQuiz
        ? renderSectionMasteryHtml({
            quiz,
            answers,
            feedback,
            prefix: 'drawer',
            isDone,
          })
        : ''
    }
  `;

  ctx.openModal({
    scopeKey: 'evidence-drawer',
    kicker: drawer?.kicker || 'COLLECTED VISUAL ARTIFACTS',
    title: drawer?.title || labels.evidence_drawer_title || 'Evidence Drawer',
    provenanceLeft:
      drawer?.subtitle || `${allImages.length} visual exhibit${allImages.length === 1 ? '' : 's'} collected`,
    provenanceRight: hasQuiz
      ? isDone
        ? `Status: ✓ Completed (${quiz.length}/${quiz.length})`
        : `Status: Mastery check required (${quiz.length} questions)`
      : 'Status: ✓ Inspected',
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

  if (hasQuiz) {
    bindMasteryQuizEvents(
      ctx.getElementById('modal-body'),
      ctx.getElementById,
      'drawer',
      quiz,
      answers,
      (results, passed, correctCount, totalCount) => {
        ctx.recordAttempt(correctCount, totalCount);
        ctx.setFeedback({ submitted: true, passed, results });
        if (passed) {
          ctx.markCompleted();
          ctx.showToast(`${labels.evidence_drawer_title || 'Evidence Drawer'} completed!`);
        }
        ctx.refreshWorkspace();
        openEvidenceDrawerPage(caseData, ctx, { preserveScroll: true });
      }
    );
  }
}
