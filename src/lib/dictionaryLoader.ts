import type { CaseDictionary } from '@/types/case';

export interface DictionaryLoaderContext {
  getElementById: (id: string) => HTMLElement | null;
  getCaseData: () => CaseDictionary | null;
  setCaseData: (data: CaseDictionary | null) => void;
  setAtlasAnswers: (answers: (number | null)[]) => void;
  setFinalAnswers: (answers: (number | null)[]) => void;
  resetProgressState: () => void;
  renderImageUploadPanel: () => void;
  sanitizeAndParseAiJson: (raw: string) => { parsed: CaseDictionary; repaired: boolean; notes: string[] };
  validateDictionary: (parsed: CaseDictionary) => string[];
  shuffleAllCaseQuizzes: (parsed: CaseDictionary) => void;
  esc: (str: unknown) => string;
  showToast: (msg: string) => void;
}

export function handleParseDictionary(ctx: DictionaryLoaderContext): void {
  const raw = (ctx.getElementById('json-input') as HTMLTextAreaElement | null)?.value || '';
  const feedback = ctx.getElementById('parse-feedback');
  const summary = ctx.getElementById('parsed-summary');
  const uploadCard = ctx.getElementById('image-upload-card');
  const pill = ctx.getElementById('dict-status-pill');
  if (!feedback || !summary || !uploadCard || !pill) return;

  if (!raw.trim()) {
    feedback.className = 'status-banner error';
    feedback.textContent = 'Please paste a JSON dictionary first.';
    feedback.classList.remove('hidden', 'success');
    summary.classList.add('hidden');
    uploadCard.classList.add('hidden');
    return;
  }

  let parsed: CaseDictionary;
  let repairInfo: string | null = null;
  try {
    const res = ctx.sanitizeAndParseAiJson(raw);
    parsed = res.parsed;
    if (res.repaired && res.notes.length > 0) {
      repairInfo = `Auto-sanitized AI formatting (${res.notes.join('; ')}).`;
    }
  } catch (err) {
    feedback.className = 'status-banner error';
    feedback.textContent = `JSON syntax error: ${err instanceof Error ? err.message : String(err)}`;
    feedback.classList.remove('hidden');
    summary.classList.add('hidden');
    uploadCard.classList.add('hidden');
    pill.textContent = 'SYNTAX ERROR';
    return;
  }

  const errors = ctx.validateDictionary(parsed);
  if (errors.length > 0) {
    feedback.className = 'status-banner error';
    feedback.innerHTML = `<strong>Schema validation failed:</strong><ul style="margin:6px 0 0; padding-left:18px;">${errors.map((e) => `<li>${ctx.esc(e)}</li>`).join('')}</ul>`;
    feedback.classList.remove('hidden');
    summary.classList.add('hidden');
    uploadCard.classList.add('hidden');
    pill.textContent = 'INVALID SCHEMA';
    return;
  }

  parsed.records = parsed.records.map((r, i) => ({
    ...r,
    id: r.id || `record_${i + 1}`,
    number: r.number || String(i + 1).padStart(2, '0'),
  }));
  parsed.image_requests = (parsed.image_requests || []).map((req, idx) => {
    let target = String(req.target || 'record_1').trim();
    if (target.toLowerCase() === 'plate') target = 'record_1';
    const recMatch = target.match(/^record_0?(\d+)$/i);
    if (recMatch) target = `record_${Number(recMatch[1])}`;
    return { ...req, id: req.id || `img_${idx + 1}`, target };
  });

  ctx.shuffleAllCaseQuizzes(parsed);
  ctx.resetProgressState();
  ctx.setCaseData(parsed);
  ctx.setAtlasAnswers(new Array(parsed.atlas.quiz.length).fill(null));
  ctx.setFinalAnswers(new Array(parsed.final_quiz.questions.length).fill(null));

  const recordMcqTotal = parsed.records.reduce((sum, r) => sum + (r.quiz?.length || 0), 0);
  const presMcqTotal = parsed.presentation?.quiz ? 1 : 0;
  const forumMcqTotal = parsed.forum?.quiz ? 1 : 0;
  const drawerMcqTotal = parsed.evidence_drawer?.quiz?.length || 0;
  const totalMcqs =
    recordMcqTotal +
    presMcqTotal +
    forumMcqTotal +
    drawerMcqTotal +
    parsed.atlas.quiz.length +
    parsed.final_quiz.questions.length;

  pill.textContent = 'DICTIONARY VALIDATED';
  feedback.className = 'status-banner success';
  feedback.innerHTML = `Loaded <strong>${ctx.esc(parsed.case_briefing.title)}</strong> (${ctx.esc(parsed.archive_meta?.domain || 'General Study')}). Proceed to Step 2 below.${repairInfo ? `<div style="margin-top:4px; font-size:12px; color:var(--accent-green);">${ctx.esc(repairInfo)}</div>` : ''}`;
  feedback.classList.remove('hidden');

  summary.innerHTML = `
    <div class="metric-cell"><span class="micro-label">DOMAIN</span><div class="metric-val">${ctx.esc(parsed.archive_meta?.domain || 'General')}</div></div>
    <div class="metric-cell"><span class="micro-label">RECORDS</span><div class="metric-val">${parsed.records.length}</div></div>
    <div class="metric-cell"><span class="micro-label">TOTAL MCQS</span><div class="metric-val">${totalMcqs}</div></div>
    <div class="metric-cell"><span class="micro-label">IMAGES REQUESTED</span><div class="metric-val">${parsed.image_requests.length}</div></div>
  `;
  summary.classList.remove('hidden');
  ctx.renderImageUploadPanel();
  uploadCard.classList.remove('hidden');
  uploadCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

export function loadJsonFile(file: File, ctx: DictionaryLoaderContext): void {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const ta = ctx.getElementById('json-input') as HTMLTextAreaElement | null;
    if (ta) ta.value = String(reader.result || '');
    handleParseDictionary(ctx);
  };
  reader.onerror = () => ctx.showToast('Could not read that file.');
  reader.readAsText(file);
}