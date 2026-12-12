import type { CaseDictionary, ForumComment } from '@/types/case';
import { esc, sanitizeExplanation } from '@/lib/formatters';

export interface ForumModalContext {
  getElementById: (id: string) => HTMLElement | null;
  getLabels: () => {
    forum_title: string;
  };
  getAnswer: () => number | null;
  setAnswer: (optIdx: number) => void;
  getFeedback: () => { submitted: boolean; passed: boolean } | null;
  setFeedback: (fb: { submitted: boolean; passed: boolean }) => void;
  isCompleted: () => boolean;
  markCompleted: () => void;
  recordAttempt: (correctCount: number, totalCount: number) => void;
  openModal: (params: {
    scopeKey?: string;
    kicker: string;
    title: string;
    provenanceLeft?: string;
    provenanceRight?: string;
    bodyHtml: string;
    footerHtml?: string;
    showJournalAction?: boolean;
    preserveScroll?: boolean;
  }) => void;
  closeModal: () => void;
  openJournalModal: () => void;
  refreshWorkspace: () => void;
  showToast: (msg: string) => void;
}

function getInitials(name: string): string {
  const parts = String(name || 'U')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function countAllComments(comments: ForumComment[]): number {
  return comments.reduce(
    (sum, c) => sum + 1 + (Array.isArray(c.replies) ? countAllComments(c.replies) : 0),
    0
  );
}

function stanceBadgeHtml(stance?: string): string {
  if (!stance) return '';
  const s = String(stance).toLowerCase();
  let cls = 'forum-stance-pill';
  if (s.includes('challenge') || s.includes('counter') || s.includes('skeptic')) {
    cls += ' stance-challenge';
  } else if (s.includes('support') || s.includes('agree') || s.includes('confirm')) {
    cls += ' stance-support';
  } else if (s.includes('synthes') || s.includes('conclu')) {
    cls += ' stance-synth';
  } else {
    cls += ' stance-nuance';
  }
  return `<span class="${cls}">${esc(stance)}</span>`;
}

function renderCommentTree(comments: ForumComment[], depth = 0): string {
  return comments
    .map((c) => {
      const hasReplies = Array.isArray(c.replies) && c.replies.length > 0;
      return `
        <article class="forum-comment ${depth > 0 ? 'forum-reply' : ''}">
          <div class="forum-comment-head">
            <div class="forum-author-wrap">
              <span class="forum-avatar ${depth > 0 ? 'forum-avatar-sm' : ''}">${esc(getInitials(c.author))}</span>
              <div>
                <div class="forum-author-line">
                  <strong class="forum-author-name">${esc(c.author)}</strong>
                  ${c.handle ? `<span class="forum-handle">${esc(c.handle)}</span>` : ''}
                  ${c.role ? `<span class="forum-role-tag">${esc(c.role)}</span>` : ''}
                </div>
                <div class="forum-meta-line">
                  ${c.timestamp ? `<span>${esc(c.timestamp)}</span>` : ''}
                  ${typeof c.upvotes === 'number' ? `<span>· ▲ ${c.upvotes}</span>` : ''}
                </div>
              </div>
            </div>
            ${stanceBadgeHtml(c.stance)}
          </div>
          <div class="forum-comment-body">${esc(c.body)}</div>
          ${hasReplies ? `<div class="forum-replies-stack">${renderCommentTree(c.replies!, depth + 1)}</div>` : ''}
        </article>
      `;
    })
    .join('');
}

export function openForumDiscussionModal(
  data: CaseDictionary,
  ctx: ForumModalContext,
  { preserveScroll = false } = {}
): void {
  const forum = data.forum;
  if (!forum) {
    ctx.showToast('This case does not include a Forum Discussion thread.');
    return;
  }

  const letters = ['A', 'B', 'C', 'D'];
  const totalComments = countAllComments(forum.comments || []);
  const op = forum.op_post;
  const q = forum.quiz;
  const chosen = ctx.getAnswer();
  const feedback = ctx.getFeedback();
  const completed = ctx.isCompleted();

  const opHtml = `
    <article class="forum-op-card">
      <div class="forum-comment-head">
        <div class="forum-author-wrap">
          <span class="forum-avatar forum-avatar-op">${esc(getInitials(op.author))}</span>
          <div>
            <div class="forum-author-line">
              <strong class="forum-author-name">${esc(op.author)}</strong>
              ${op.handle ? `<span class="forum-handle">${esc(op.handle)}</span>` : ''}
              <span class="forum-role-tag forum-op-badge">${esc(op.role || 'ORIGINAL POST')}</span>
            </div>
            <div class="forum-meta-line">
              ${forum.channel ? `<span>${esc(forum.channel)}</span>` : ''}
              ${op.timestamp ? `<span>· ${esc(op.timestamp)}</span>` : ''}
              ${typeof op.upvotes === 'number' ? `<span>· ▲ ${op.upvotes}</span>` : ''}
              <span>· ${totalComments} ${totalComments === 1 ? 'reply' : 'replies'}</span>
            </div>
          </div>
        </div>
      </div>
      ${op.headline ? `<h3 class="serif-title forum-op-headline">${esc(op.headline)}</h3>` : ''}
      <div class="forum-op-body">${esc(op.body)}</div>
    </article>
  `;

  const threadHtml = `
    <div class="forum-thread-section">
      <div class="forum-thread-header">
        <span class="micro-label">DISCUSSION THREAD · ${totalComments} ${totalComments === 1 ? 'COMMENT' : 'COMMENTS'}</span>
        <span class="micro-label">TRACE CLAIMS, COUNTERARGUMENTS &amp; CONSENSUS</span>
      </div>
      <div class="forum-thread-list">
        ${renderCommentTree(forum.comments || [])}
      </div>
    </div>
  `;

  const fbBlock = feedback?.submitted
    ? feedback.passed
      ? `<div class="mcq-feedback pass"><strong>Correct.</strong> ${esc(sanitizeExplanation(q.explanation || 'Forum comprehension check passed.'))}</div>`
      : `<div class="mcq-feedback fail"><strong>Not quite.</strong> ${esc(sanitizeExplanation(q.explanation || 'Re-read how the thread resolved the central debate and try again.'))}</div>`
    : '';

  const quizHtml = `
    <section class="quiz-section">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <span class="micro-label">THREAD COMPREHENSION CHECK · 1/1 REQUIRED</span>
          <h3 class="serif-title" style="font-size:22px; margin-top:2px;">Forum Discussion Mastery Check</h3>
        </div>
        <span class="check-badge ${completed ? 'done' : ''}">${completed ? '✓ Completed' : 'Required to unlock Final Quiz'}</span>
      </div>
      <div class="mcq-card">
        <span class="micro-label">COMPREHENSION QUESTION</span>
        <div class="mcq-question">${esc(q.question)}</div>
        <div class="mcq-options">
          ${q.options
            .map((opt, oIdx) => {
              let cls = 'mcq-option';
              if (chosen === oIdx) cls += ' selected';
              if (feedback?.submitted && chosen === oIdx) {
                cls += feedback.passed ? ' correct' : ' wrong';
              }
              return `<button type="button" class="${cls}" data-forum-opt="${oIdx}" ${completed ? 'disabled' : ''}><span class="opt-letter">${letters[oIdx]}</span><span>${esc(opt)}</span></button>`;
            })
            .join('')}
        </div>
        ${fbBlock}
      </div>
      <div style="margin-top:16px; display:flex; justify-content:flex-end;">
        <button type="button" class="btn btn-primary" id="forum-quiz-submit" ${completed ? 'disabled' : ''}>
          ${completed ? 'Forum Discussion Completed ✓' : 'Submit Thread Check'}
        </button>
      </div>
    </section>
  `;

  ctx.openModal({
    scopeKey: 'forum',
    kicker: forum.kicker || 'PEER DISCUSSION THREAD',
    title: forum.title || ctx.getLabels().forum_title || 'Forum Discussion',
    provenanceLeft: forum.subtitle || `${totalComments} threaded replies`,
    provenanceRight: completed ? 'Completed (1/1)' : '1 comprehension question required',
    bodyHtml: `${opHtml}${threadHtml}${quizHtml}`,
    preserveScroll,
    showJournalAction: true,
    footerHtml: `
      <div class="detail-nav-group">
        <button class="btn btn-secondary btn-sm" id="modal-done-btn">← Back</button>
        <button class="btn btn-paper btn-sm" id="modal-open-journal-btn">Open Journal</button>
      </div>
      <span class="micro-label">WEIGH EACH ARGUMENT AGAINST THE EVIDENCE RECORDS</span>
    `,
  });

  ctx.getElementById('modal-done-btn')?.addEventListener('click', ctx.closeModal);
  ctx.getElementById('modal-open-journal-btn')?.addEventListener('click', ctx.openJournalModal);

  const bodyEl = ctx.getElementById('modal-body');
  if (bodyEl && !completed) {
    bodyEl.querySelectorAll<HTMLElement>('[data-forum-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.forumOpt);
        ctx.setAnswer(idx);
        bodyEl
          .querySelectorAll<HTMLElement>('[data-forum-opt]')
          .forEach((b) => b.classList.toggle('selected', Number(b.dataset.forumOpt) === idx));
      });
    });

    ctx.getElementById('forum-quiz-submit')?.addEventListener('click', () => {
      const currentAns = ctx.getAnswer();
      if (currentAns === null) {
        ctx.showToast('Select an answer to the forum comprehension question first.');
        return;
      }
      const passed = currentAns === q.correct_index;
      ctx.recordAttempt(passed ? 1 : 0, 1);
      ctx.setFeedback({ submitted: true, passed });
      if (passed) {
        ctx.markCompleted();
        ctx.refreshWorkspace();
        ctx.showToast('Forum Discussion completed!');
      }
      openForumDiscussionModal(data, ctx, { preserveScroll: true });
    });
  }
}
