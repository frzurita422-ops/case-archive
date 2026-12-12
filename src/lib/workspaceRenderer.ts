import type { CaseDictionary } from '@/types/case';
import { renderMathInElement } from '@/lib/mathRenderer';

export interface WorkspaceRendererContext {
  getElementById: (id: string) => HTMLElement | null;
  getCaseData: () => CaseDictionary | null;
  getLabels: () => {
    clipboard_title: string;
    clipboard_badge: string;
    records_heading: string;
    record_modal_kicker: string;
    practitioner_note_title: string;
    atlas_title: string;
    forum_title: string;
    evidence_drawer_title: string;
    journal_title: string;
    final_quiz_title: string;
  };
  getCompletedCount: () => number;
  getTotalSections: () => number;
  getCompletedRecordIds: () => Set<string>;
  isClipboardInspected: () => boolean;
  isAtlasCompleted: () => boolean;
  isForumCompleted: () => boolean;
  isEvidenceDrawerCompleted: () => boolean;
  getNudgesRevealed: () => number;
  getTotalAttempts: () => number;
  getTotalCorrectAttempts: () => number;
  renderPlateCard: (containerEl: HTMLElement | null, mode?: 'preview' | 'interactive') => void;
  openRecordModal: (recordId: string, opts?: { preserveScroll?: boolean }) => void;
  showScreen: (name: 'home' | 'briefing' | 'workspace') => void;
  esc: (str: unknown) => string;
}

export function updateHeaderStats(ctx: WorkspaceRendererContext): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;

  const meta = caseData.archive_meta || {};
  const labels = ctx.getLabels();
  const comp = ctx.getCompletedCount();
  const totalSections = ctx.getTotalSections();
  const atlasQuizLen = caseData.atlas?.quiz?.length || 2;
  const totalAttempts = ctx.getTotalAttempts();
  const totalCorrectAttempts = ctx.getTotalCorrectAttempts();
  const atlasCompleted = ctx.isAtlasCompleted();

  const brandTitleEl = ctx.getElementById('hdr-brand-title');
  if (brandTitleEl) brandTitleEl.textContent = meta.brand_title || 'CASE ARCHIVE';

  const brandSubEl = ctx.getElementById('hdr-brand-sub');
  if (brandSubEl) brandSubEl.textContent = meta.brand_subtitle || 'MODULAR INVESTIGATION';

  const crumbEl = ctx.getElementById('hdr-case-crumb');
  if (crumbEl) {
    crumbEl.innerHTML = `<strong>${ctx.esc(meta.domain || 'Case Study')}</strong> · ${ctx.esc(caseData.case_briefing.title)} (${ctx.esc(meta.case_code || '01')})`;
  }

  const progressEl = ctx.getElementById('hdr-progress-count');
  if (progressEl) progressEl.textContent = `${comp}/${totalSections}`;

  const accuracyEl = ctx.getElementById('hdr-accuracy');
  if (accuracyEl) {
    accuracyEl.textContent = totalAttempts > 0 ? `${Math.round((totalCorrectAttempts / totalAttempts) * 100)}%` : '—';
  }

  const atlasLabelEl = ctx.getElementById('dock-atlas-label');
  if (atlasLabelEl) atlasLabelEl.textContent = labels.atlas_title || 'Atlas';

  const atlasBadge = ctx.getElementById('badge-atlas');
  if (atlasBadge) {
    atlasBadge.textContent = atlasCompleted ? `✓ ${atlasQuizLen}/${atlasQuizLen}` : `0/${atlasQuizLen}`;
    atlasBadge.classList.toggle('done', atlasCompleted);
  }

  const hasForum = Boolean(caseData.forum?.quiz && caseData.forum.comments?.length);
  const forumBtn = ctx.getElementById('dock-forum');
  if (forumBtn) {
    forumBtn.classList.toggle('hidden', !hasForum);
  }
  const forumLabelEl = ctx.getElementById('dock-forum-label');
  if (forumLabelEl) forumLabelEl.textContent = labels.forum_title || 'Forum Discussion';

  const forumBadge = ctx.getElementById('badge-forum');
  if (forumBadge) {
    const forumCompleted = ctx.isForumCompleted();
    forumBadge.textContent = forumCompleted ? '✓ 1/1' : '0/1';
    forumBadge.classList.toggle('done', forumCompleted);
  }

  const hasDrawer = Boolean(caseData.image_requests && caseData.image_requests.length > 0);
  const drawerBtn = ctx.getElementById('dock-evidence-drawer');
  if (drawerBtn) {
    drawerBtn.classList.toggle('hidden', !hasDrawer);
  }
  const drawerLabelEl = ctx.getElementById('dock-evidence-drawer-label');
  if (drawerLabelEl) {
    drawerLabelEl.textContent = labels.evidence_drawer_title || 'Evidence Drawer';
  }
  const drawerBadge = ctx.getElementById('badge-evidence-drawer');
  if (drawerBadge) {
    const drawerDone = ctx.isEvidenceDrawerCompleted();
    const drawerQuizLen = caseData.evidence_drawer?.quiz?.length || 0;
    drawerBadge.textContent =
      drawerQuizLen > 0
        ? drawerDone
          ? `✓ ${drawerQuizLen}/${drawerQuizLen}`
          : `0/${drawerQuizLen}`
        : drawerDone
          ? '✓ Inspected'
          : 'Open';
    drawerBadge.classList.toggle('done', drawerDone);
  }

  const quizProgressEl = ctx.getElementById('dock-quiz-progress');
  if (quizProgressEl) quizProgressEl.textContent = `${comp}/${totalSections}`;

  const quizBtn = ctx.getElementById('dock-final-quiz') as HTMLButtonElement | null;
  if (quizBtn) {
    const unlocked = comp >= totalSections;
    quizBtn.disabled = !unlocked;
    quizBtn.classList.toggle('quiz-ready', unlocked);
    const quizSub = ctx.getElementById('dock-quiz-sub');
    if (quizSub) {
      quizSub.textContent = unlocked
        ? 'Unlocked — ready for final assessment'
        : 'Complete all sections to unlock';
    }
  }
}

export function renderBriefingScreen(ctx: WorkspaceRendererContext): void {
  const caseData = ctx.getCaseData();
  if (!caseData) return;

  const meta = caseData.archive_meta || {};
  const b = caseData.case_briefing;
  const tags = [...(b.tags || []), meta.difficulty, meta.estimated_time].filter(Boolean) as string[];

  const domainLineEl = ctx.getElementById('brief-domain-line');
  if (domainLineEl) {
    domainLineEl.textContent = `${meta.rotation_label || 'MODULE 01'} · ${meta.domain || 'CASE STUDY'} · ${meta.case_code || '01'}`;
  }

  const titleEl = ctx.getElementById('brief-title');
  if (titleEl) titleEl.textContent = b.title;

  const subtitleEl = ctx.getElementById('brief-subtitle');
  if (subtitleEl) subtitleEl.textContent = b.subtitle || '';

  const vignetteEl = ctx.getElementById('brief-vignette');
  if (vignetteEl) vignetteEl.textContent = b.vignette || '';

  const objectiveEl = ctx.getElementById('brief-objective');
  if (objectiveEl) objectiveEl.textContent = b.objective || '';

  const whyEl = ctx.getElementById('brief-why');
  if (whyEl) whyEl.textContent = b.why_this_matters || '';

  const clipNameEl = ctx.getElementById('brief-clipboard-name');
  if (clipNameEl) clipNameEl.textContent = ctx.getLabels().clipboard_title;

  const briefProtocolEl = ctx.getElementById('brief-protocol-text');
  if (briefProtocolEl) {
    const recCount = caseData.records.length;
    const totalSections = ctx.getTotalSections();
    const quizCounts = [...new Set(caseData.records.map((r) => r.quiz?.length || 2))];
    const qDesc = quizCounts.length === 1 ? `${quizCounts[0]}-question ` : '';
    const finalCount = caseData.final_quiz?.questions?.length || 10;
    const presNote = caseData.presentation?.quiz
      ? `, complete the <strong>${caseData.presentation.slides.length}-Slide Presentation + Check</strong>`
      : '';
    const forumNote = caseData.forum?.quiz ? `, the <strong>Forum Discussion</strong>` : '';
    const drawerNote =
      (caseData.image_requests?.length || 0) > 0 ? `, and the <strong>Evidence Drawer</strong>` : '';
    briefProtocolEl.innerHTML = `Inspect the <strong>${ctx.esc(ctx.getLabels().clipboard_title)}</strong>${presNote}, pass the ${qDesc}mastery checks inside all <strong>${recCount} Records</strong>, the <strong>Reference Atlas</strong>${forumNote}${drawerNote} (${totalSections}/${totalSections} sections total) to unlock the <strong>Final Quiz</strong> (${finalCount} questions).`;
  }

  const tagsEl = ctx.getElementById('brief-tags');
  if (tagsEl) tagsEl.innerHTML = tags.map((t) => `<span class="tag-chip">${ctx.esc(t)}</span>`).join('');

  ctx.renderPlateCard(ctx.getElementById('brief-plate-preview'), 'preview');
  renderMathInElement(ctx.getElementById('screen-briefing'));
  updateHeaderStats(ctx);
  ctx.showScreen('briefing');
}

export function renderWorkspace(ctx: WorkspaceRendererContext): void {
  const d = ctx.getCaseData();
  if (!d) return;

  const labels = ctx.getLabels();
  const completedRecords = ctx.getCompletedRecordIds();
  const clipboardInspected = ctx.isClipboardInspected();
  const nudgesRevealed = ctx.getNudgesRevealed();

  const caseTitleEl = ctx.getElementById('sb-case-title');
  if (caseTitleEl) caseTitleEl.textContent = d.case_briefing.title;

  const recordsCountEl = ctx.getElementById('sb-records-count');
  if (recordsCountEl) recordsCountEl.textContent = `${completedRecords.size}/${d.records.length} RECORDS`;

  const mcqMetaEl = ctx.getElementById('sb-mcq-meta');
  if (mcqMetaEl) {
    const counts = [...new Set(d.records.map((r) => r.quiz?.length || 3))];
    mcqMetaEl.textContent = counts.length === 1 ? `${counts[0]} QUESTIONS EACH` : 'MASTERY CHECKS';
  }

  const clipLabelEl = ctx.getElementById('sb-clipboard-label');
  if (clipLabelEl) clipLabelEl.textContent = labels.clipboard_title;

  const recordsHeadingEl = ctx.getElementById('sb-records-heading');
  if (recordsHeadingEl) recordsHeadingEl.textContent = labels.records_heading;

  const objectiveEl = ctx.getElementById('sb-objective');
  if (objectiveEl) objectiveEl.textContent = d.case_briefing.objective || '';

  const clipBadge = ctx.getElementById('badge-clipboard');
  if (clipBadge) {
    clipBadge.textContent = clipboardInspected ? '✓ Inspected' : 'Open';
    clipBadge.classList.toggle('done', clipboardInspected);
  }

  const recListEl = ctx.getElementById('sb-record-list');
  if (recListEl) {
    recListEl.innerHTML = d.records
      .map((rec) => {
        const done = completedRecords.has(rec.id);
        const qLen = rec.quiz?.length || 2;
        return `<button class="record-row" data-record-id="${ctx.esc(rec.id)}"><span class="record-row-left"><span class="record-num">${ctx.esc(rec.number)}</span><span><span class="record-title">${ctx.esc(rec.title)}</span><span class="record-cat">${ctx.esc(rec.category || '')}</span></span></span><span class="check-badge ${done ? 'done' : ''}">${done ? `✓ ${qLen}/${qLen}` : 'Open'}</span></button>`;
      })
      .join('');
    recListEl.querySelectorAll<HTMLElement>('.record-row').forEach((btn) =>
      btn.addEventListener('click', () => btn.dataset.recordId && ctx.openRecordModal(btn.dataset.recordId))
    );
  }

  const nudges = d.journal?.nudges || [];
  const nudgeCountEl = ctx.getElementById('sb-nudge-count');
  if (nudgeCountEl) nudgeCountEl.textContent = `${nudgesRevealed}/${nudges.length}`;

  const latestNudgeEl = ctx.getElementById('sb-latest-nudge');
  if (latestNudgeEl) {
    if (nudgesRevealed > 0 && nudges[nudgesRevealed - 1]) {
      latestNudgeEl.innerHTML = `<strong>Nudge ${nudgesRevealed}:</strong> ${ctx.esc(nudges[nudgesRevealed - 1])}`;
      latestNudgeEl.classList.remove('hidden');
    } else {
      latestNudgeEl.classList.add('hidden');
    }
  }

  ctx.renderPlateCard(ctx.getElementById('stage-plate-card'), 'interactive');
  const plateCaptionEl = ctx.getElementById('stage-plate-caption');
  if (plateCaptionEl) {
    plateCaptionEl.textContent = d.presentation?.quiz
      ? `Step through all ${d.presentation.slides.length} slides and pass the Final Check to complete this required section.`
      : d.case_briefing.plate_caption || '';
  }

  updateHeaderStats(ctx);
  ctx.showScreen('workspace');
  renderMathInElement(ctx.getElementById('screen-workspace'));
}