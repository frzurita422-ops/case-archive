import type { CaseDictionary } from '@/types/case';
import { esc } from '@/lib/formatters';
import { renderChartBlock } from '@/lib/chartRenderer';
import { renderTablesHtml } from '@/lib/blockRenderer';
import {
  bindMasteryQuizEvents,
  renderTwoQuestionMasteryHtml,
  type MasteryFeedback,
  type OpenModalPayload,
} from '@/lib/recordModal';

export interface AtlasModalContext {
  getElementById: (id: string) => HTMLElement | null;
  getLabels: () => Record<string, string>;
  getImagesForTarget: (target: string) => Array<{
    id: string;
    title?: string;
    caption?: string;
    file: { url: string; name: string; type: string } | null;
  }>;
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

export function openReferenceAtlasModal(
  caseData: CaseDictionary,
  ctx: AtlasModalContext,
  { preserveScroll = false } = {}
): void {
  const atlas = caseData.atlas;
  const labels = ctx.getLabels();
  const isDone = ctx.isCompleted();
  const qCount = atlas.quiz.length;
  const existingAnswers = ctx.getAnswers();
  const answers =
    existingAnswers.length === qCount ? existingAnswers : new Array<number | null>(qCount).fill(null);
  ctx.setAnswers(answers);
  const feedback = ctx.getFeedback() || undefined;

  const imgs = ctx.getImagesForTarget('atlas').filter((i) => i.file);
  const imgHtml =
    imgs.length > 0
      ? `
        <div class="section-block">
          <span class="micro-label">ATLAS VISUAL REFERENCES</span>
          <div class="artifact-gallery">
            ${imgs
              .map(
                (img) => `
              <figure class="artifact-figure">
                <img src="${img.file!.url}" alt="${esc(img.title || 'Atlas Reference')}" class="zoomable-img" data-caption="${esc(img.caption || img.title || '')}" />
                <figcaption><strong>${esc(img.title || 'Atlas Reference')}</strong>${img.caption ? ` — ${esc(img.caption)}` : ''}</figcaption>
              </figure>
            `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  const bodyHtml = `
    ${
      atlas.orientation
        ? `
          <div class="section-block">
            <span class="micro-label">ORIENTATION</span>
            <p style="margin:6px 0 0; color:var(--ink-secondary);">${esc(atlas.orientation)}</p>
          </div>
        `
        : ''
    }

    ${imgHtml}

    ${
      atlas.systems_and_structures?.length
        ? `
          <div class="section-block">
            <span class="micro-label">SYSTEMS &amp; STRUCTURES</span>
            <div class="atlas-grid">
              ${atlas.systems_and_structures
                .map(
                  (sys) => `
                <div class="atlas-card">
                  <h4>${esc(sys.title)}</h4>
                  <p style="margin:0 0 8px; font-size:13.5px; color:var(--ink-secondary);">${esc(sys.summary)}</p>
                  ${sys.key_points?.length ? `<ul class="bullet-list">${sys.key_points.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        `
        : ''
    }

    ${
      atlas.compare_and_discriminate?.length
        ? `
          <div class="section-block">
            <span class="micro-label">COMPARE &amp; DISCRIMINATE</span>
            <div class="atlas-grid">
              ${atlas.compare_and_discriminate
                .map(
                  (cd) => `
                <div class="atlas-card">
                  <h4>${esc(cd.title)}</h4>
                  <p style="margin:0; font-size:13.5px; color:var(--ink-secondary);">${esc(cd.summary)}</p>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        `
        : ''
    }

    ${atlas.charts?.length ? atlas.charts.map((ch) => renderChartBlock(ch)).join('') : ''}

    ${renderTablesHtml(atlas.comparison_guides)}

    ${
      atlas.safety_reminder
        ? `
          <div class="callout-warm" style="border-left:3px solid var(--accent-terracotta);">
            <span class="micro-label" style="color:var(--accent-terracotta);">ANALYTICAL &amp; SAFETY REMINDER</span>
            <p style="margin:6px 0 0; font-size:13.5px;">${esc(atlas.safety_reminder)}</p>
          </div>
        `
        : ''
    }

    ${
      atlas.core_vocabulary?.length
        ? `
          <div class="section-block">
            <span class="micro-label">CORE VOCABULARY</span>
            <div style="margin-top:8px; border-top:1px solid var(--border-hairline);">
              ${atlas.core_vocabulary
                .map(
                  (v) => `
                <div class="clipboard-row" style="grid-template-columns:160px 1fr;">
                  <div class="clipboard-row-label" style="color:var(--ink-primary);">${esc(v.term)}</div>
                  <div style="color:var(--ink-secondary);">${esc(v.definition)}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        `
        : ''
    }

    ${
      atlas.case_application
        ? `
          <div class="callout-teal">
            <span class="micro-label" style="color:var(--accent-green);">CASE APPLICATION</span>
            <p style="margin:6px 0 0; font-size:13.5px;">${esc(atlas.case_application)}</p>
          </div>
        `
        : ''
    }

    ${renderTwoQuestionMasteryHtml({
      quiz: atlas.quiz,
      answers,
      feedback,
      prefix: 'atlas',
      isDone,
    })}
  `;

  ctx.openModal({
    scopeKey: 'atlas',
    kicker: atlas.kicker || 'COMPREHENSIVE REFERENCE ATLAS',
    title: atlas.title || labels.atlas_title,
    provenanceLeft: `${caseData.archive_meta?.domain || 'Reference'} · Conceptual guide`,
    provenanceRight: isDone ? `Status: Completed (${qCount}/${qCount})` : 'Status: Mastery quiz required',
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

  bindMasteryQuizEvents(
    ctx.getElementById('modal-body'),
    ctx.getElementById,
    'atlas',
    atlas.quiz,
    answers,
    (results, passed, correctCount, totalCount) => {
      ctx.recordAttempt(correctCount, totalCount);
      ctx.setFeedback({ submitted: true, passed, results });
      if (passed) {
        ctx.markCompleted();
        ctx.showToast('Reference Atlas completed!');
      }
      ctx.refreshWorkspace();
      openReferenceAtlasModal(caseData, ctx, { preserveScroll: true });
    }
  );
}