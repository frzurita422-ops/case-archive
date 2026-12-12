import { esc } from '@/lib/formatters';
import type { OpenModalPayload } from '@/lib/recordModal';

export interface GuideModalContext {
  tutorPrompt: string;
  copyText: (text: string, label: string, onToast: (msg: string) => void) => void;
  downloadText: (filename: string, content: string, onToast: (msg: string) => void) => void;
  openModal: (payload: OpenModalPayload) => void;
  closeModal: () => void;
  showToast: (msg: string) => void;
}

export function openMethodologyGuideModal(ctx: GuideModalContext): void {
  ctx.openModal({
    scopeKey: 'guide',
    kicker: 'METHODOLOGY & SCREEN-SHARING COMPANION',
    title: 'How to investigate',
    bodyHtml: `
      <div class="atlas-grid" style="margin-top:0;">
        <div class="atlas-card">
          <span class="micro-label">01</span>
          <h4>Observe before naming</h4>
          <p style="margin:0; font-size:13.5px; color:var(--ink-secondary);">Open the Clipboard and every Record's raw metrics, quotes, timelines, and visual artifacts before committing to a theory.</p>
        </div>
        <div class="atlas-card">
          <span class="micro-label">02</span>
          <h4>Master every section</h4>
          <p style="margin:0; font-size:13.5px; color:var(--ink-secondary);">Inspect the Clipboard, complete the 5-Slide Presentation + Check on the main chart, pass all Evidence Records (2 MCQs + 1 True/False each), the Reference Atlas, Forum Discussion, and Evidence Drawer (when images are attached) to unlock the 10-question Final Quiz.</p>
        </div>
        <div class="atlas-card">
          <span class="micro-label">03</span>
          <h4>Check absent features &amp; limits</h4>
          <p style="margin:0; font-size:13.5px; color:var(--ink-secondary);">Pay close attention to what is explicitly absent and each record's stated limitations—distractors weave real keywords from the reading to test true conceptual mastery.</p>
        </div>
        <div class="atlas-card">
          <span class="micro-label">04</span>
          <h4>Study with a live tutor</h4>
          <p style="margin:0; font-size:13.5px; color:var(--ink-secondary);">Share your screen with Gemini using the engineered tutor prompt below for Socratic questioning without spoilers.</p>
        </div>
      </div>
      <div class="callout-teal" style="background:var(--dock-bg); color:var(--dock-text); border-color:var(--dock-border); margin-top:20px;">
        <span class="micro-label" style="color:var(--accent-green);">OPTIONAL SCREEN-SHARING COMPANION</span>
        <h4 class="serif-title" style="color:#ffffff; font-size:21px; margin:6px 0 8px;">Gemini Screen-Share Tutor Instructions</h4>
        <p style="margin:0 0 14px; font-size:13.5px; color:var(--dock-text);">Paste or upload these instructions when starting a live screen-sharing session.</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-paper btn-sm" id="guide-copy-tutor">Copy tutor prompt</button>
          <button class="btn btn-paper btn-sm" id="guide-dl-tutor">Download tutor .txt</button>
        </div>
      </div>
    `,
    footerHtml: `
      <div class="detail-nav-group">
        <button class="btn btn-secondary btn-sm" id="modal-return-btn">← Back</button>
      </div>
    `,
  });

  document.getElementById('modal-return-btn')?.addEventListener('click', ctx.closeModal);
  document
    .getElementById('guide-copy-tutor')
    ?.addEventListener('click', () => ctx.copyText(ctx.tutorPrompt, 'Tutor prompt', ctx.showToast));
  document
    .getElementById('guide-dl-tutor')
    ?.addEventListener('click', () =>
      ctx.downloadText('gemini-screenshare-tutor-prompt.txt', ctx.tutorPrompt, ctx.showToast)
    );
}

export function openPromptPreviewModal(
  title: string,
  text: string,
  filename: string,
  ctx: Pick<GuideModalContext, 'copyText' | 'downloadText' | 'openModal' | 'closeModal' | 'showToast'>
): void {
  ctx.openModal({
    scopeKey: `prompt-${filename}`,
    kicker: 'ENGINEERED PROMPT PREVIEW',
    title,
    bodyHtml: `<pre style="white-space:pre-wrap; font-family:var(--font-mono); font-size:12px; line-height:1.5; background:var(--surface-card-inner); color:var(--ink-primary); border:1px solid var(--border-hairline); padding:16px; margin:0;">${esc(text)}</pre>`,
    footerHtml: `
      <div class="detail-nav-group">
        <button class="btn btn-secondary btn-sm" id="modal-return-btn">← Back</button>
        <button class="btn btn-primary btn-sm" id="prev-copy">Copy prompt</button>
        <button class="btn btn-paper btn-sm" id="prev-dl">Download .txt</button>
      </div>
    `,
  });

  document
    .getElementById('prev-copy')
    ?.addEventListener('click', () => ctx.copyText(text, title, ctx.showToast));
  document
    .getElementById('prev-dl')
    ?.addEventListener('click', () => ctx.downloadText(filename, text, ctx.showToast));
  document.getElementById('modal-return-btn')?.addEventListener('click', ctx.closeModal);
}