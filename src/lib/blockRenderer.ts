import type { ArchiveTable, CaseRecord, RecordBlock } from '@/types/case';
import { esc } from '@/lib/formatters';
import { renderChartBlock } from '@/lib/chartRenderer';

export interface BlockRenderTracker {
  count: number;
  imagePlaced: boolean;
}

export function renderTablesHtml(tables?: ArchiveTable[]): string {
  if (!Array.isArray(tables) || tables.length === 0) return '';
  return tables
    .map(
      (tbl) => `
        <div class="section-block">
          <div style="display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:8px;">
            <span class="micro-label">${esc(tbl.title || 'STRUCTURED VALUES')}</span>
            ${tbl.subtitle ? `<span style="font-size:12px; color:var(--ink-muted);">${esc(tbl.subtitle)}</span>` : ''}
          </div>
          <div class="table-wrap">
            <table class="archive-table">
              <thead>
                <tr>${(tbl.columns || []).map((c) => `<th>${esc(c)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${(tbl.rows || [])
                  .map((row) => {
                    const cells = Array.isArray(row) ? row : row.cells || [];
                    const flagged = !Array.isArray(row) && Boolean(row.flagged);
                    const flagLabel =
                      (!Array.isArray(row) && row.flag_label) || 'Outside expected range';
                    return `
                      <tr class="${flagged ? 'flagged-row' : ''}">
                        ${cells
                          .map(
                            (cell, cIdx) => `
                              <td>
                                ${esc(cell)}
                                ${flagged && cIdx === 1 ? `<div><span class="flag-pill">${esc(flagLabel)}</span></div>` : ''}
                              </td>
                            `
                          )
                          .join('')}
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
          ${
            Array.isArray(tbl.footnotes) && tbl.footnotes.length > 0
              ? `<ul class="table-footnotes">${tbl.footnotes.map((fn) => `<li>${esc(fn)}</li>`).join('')}</ul>`
              : ''
          }
          ${tbl.disclaimer ? `<p style="margin:6px 0 0; font-size:11.5px; color:var(--ink-muted);">${esc(tbl.disclaimer)}</p>` : ''}
        </div>
      `
    )
    .join('');
}

/**
 * Converts a CaseRecord into a uniform `RecordBlock[]` array.
 * - Modern dictionaries supply `record.blocks` directly in any custom order/length.
 * - Legacy flat-field dictionaries are upgraded automatically without breaking anything.
 */
export function normalizeRecordToBlocks(
  rec: CaseRecord,
  labels: Record<string, string>
): RecordBlock[] {
  if (Array.isArray(rec.blocks) && rec.blocks.length > 0) {
    return rec.blocks;
  }

  const blocks: RecordBlock[] = [];
  if (Array.isArray(rec.narrative) && rec.narrative.length > 0) {
    blocks.push({ type: 'prose', paragraphs: rec.narrative });
  }
  if (rec.primary_quote?.quote) {
    blocks.push({
      type: 'quote',
      speaker_label: rec.primary_quote.speaker_label,
      quote: rec.primary_quote.quote,
    });
  }
  if (Array.isArray(rec.absent_features) && rec.absent_features.length > 0) {
    blocks.push({
      type: 'bullets',
      title: 'RELEVANT ABSENT FEATURES',
      tone: 'absent',
      items: rec.absent_features,
    });
  }
  if (Array.isArray(rec.chronology) && rec.chronology.length > 0) {
    blocks.push({
      type: 'sequence',
      title: 'CHRONOLOGY & CHANGE TIMELINE',
      mode: 'timeline',
      items: rec.chronology.map((ev) => ({
        label: ev.time,
        title: ev.event,
        detail: ev.significance,
      })),
    });
  }
  if (Array.isArray(rec.tables)) {
    rec.tables.forEach((t) => blocks.push({ type: 'table', ...t }));
  }
  if (rec.practitioner_note) {
    blocks.push({
      type: 'callout',
      style: 'practitioner',
      title: labels.practitioner_note_title,
      body: rec.practitioner_note,
    });
  }
  if (rec.record_limitations) {
    blocks.push({
      type: 'callout',
      style: 'limitation',
      title: 'RECORD LIMITATIONS',
      body: rec.record_limitations,
    });
  }
  if (rec.reading_guide) {
    blocks.push({ type: 'reading_guide', ...rec.reading_guide });
  }
  return blocks;
}

/**
 * Renders any single modular block inside a Record Modal.
 */
export function renderRecordBlock(
  blk: RecordBlock,
  imgsHtml: string,
  tracker: BlockRenderTracker
): string {
  if (!blk || !blk.type) return '';

  switch (blk.type) {
    case 'prose': {
      const paras = Array.isArray(blk.paragraphs)
        ? blk.paragraphs
        : blk.body
          ? [blk.body]
          : [];
      if (paras.length === 0) return '';
      return `
        <div class="section-block">
          ${blk.heading ? `<h4 class="serif-title" style="font-size:18px; margin-bottom:8px;">${esc(blk.heading)}</h4>` : ''}
          ${paras.map((p) => `<p style="margin:0 0 12px; color:var(--ink-secondary);">${esc(p)}</p>`).join('')}
        </div>
      `;
    }

    case 'quote': {
      if (!blk.quote) return '';
      return `
        <div class="quote-block">
          <span class="micro-label" style="display:block; margin-bottom:6px; font-family:var(--font-sans);">${esc(blk.speaker_label || 'PRIMARY ACCOUNT')}</span>
          “${esc(blk.quote)}”
        </div>
      `;
    }

    case 'bullets': {
      const items = Array.isArray(blk.items) ? blk.items : [];
      if (items.length === 0) return '';
      const borderStyle =
        blk.tone === 'warning'
          ? 'border-left:3px solid var(--accent-terracotta); padding-left:14px;'
          : '';
      return `
        <div class="section-block" style="${borderStyle}">
          <span class="micro-label">${esc(blk.title || 'KEY POINTS')}</span>
          <ul class="bullet-list">
            ${items.map((item) => `<li>${esc(item)}</li>`).join('')}
          </ul>
        </div>
      `;
    }

    case 'sequence': {
      const items = Array.isArray(blk.items) ? blk.items : [];
      if (items.length === 0) return '';
      return `
        <div class="section-block">
          <span class="micro-label">${esc(blk.title || 'SEQUENCE & PROGRESSION')}</span>
          <div class="timeline">
            ${items
              .map(
                (ev) => `
              <div class="timeline-item">
                <div class="timeline-time">${esc(ev.label || ev.time || '')}${ev.badge ? ` · ${esc(ev.badge)}` : ''}</div>
                <div style="font-weight:600; font-size:14px;">${esc(ev.title || ev.event || '')}</div>
                ${ev.detail || ev.significance ? `<div style="font-size:13px; color:var(--ink-secondary);">${esc(ev.detail || ev.significance)}</div>` : ''}
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    case 'table':
      return renderTablesHtml([blk]);

    case 'chart':
      return renderChartBlock(blk);

    case 'comparison_split':
      return `
        <div class="section-block">
          ${blk.title ? `<span class="micro-label">${esc(blk.title)}</span>` : ''}
          <div class="comparison-split">
            <div class="comparison-col">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
                <strong style="font-family:var(--font-serif); font-size:18px;">${esc(blk.left_title || 'Side A')}</strong>
                ${blk.left_badge ? `<span class="slot-badge">${esc(blk.left_badge)}</span>` : ''}
              </div>
              <ul class="bullet-list" style="margin-top:0;">
                ${(blk.left_points || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}
              </ul>
            </div>
            <div class="comparison-col">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
                <strong style="font-family:var(--font-serif); font-size:18px;">${esc(blk.right_title || 'Side B')}</strong>
                ${blk.right_badge ? `<span class="slot-badge">${esc(blk.right_badge)}</span>` : ''}
              </div>
              <ul class="bullet-list" style="margin-top:0;">
                ${(blk.right_points || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      `;

    case 'key_values': {
      const items = Array.isArray(blk.items) ? blk.items : [];
      if (items.length === 0) return '';
      return `
        <div class="section-block">
          <span class="micro-label">${esc(blk.title || 'KEY SNAPSHOT')}</span>
          <div class="key-values-grid">
            ${items
              .map(
                (kv) => `
              <div class="kv-cell">
                <span class="micro-label">${esc(kv.label)}</span>
                <div style="font-size:13.5px; font-weight:600; margin-top:3px;">${esc(kv.value)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    case 'callout': {
      const st = blk.style || 'practitioner';
      const isTeal = st === 'practitioner' || st === 'why_matters';
      const cls = isTeal ? 'callout-teal' : 'callout-warm';
      const extra =
        st === 'limitation' || st === 'alert'
          ? 'border-left:3px solid var(--accent-terracotta);'
          : '';
      const titleColor = isTeal
        ? 'var(--accent-green)'
        : st === 'alert'
          ? 'var(--accent-terracotta)'
          : 'var(--ink-muted)';
      return `
        <div class="${cls}" style="${extra}">
          <span class="micro-label" style="color:${titleColor};">${esc(blk.title || 'NOTE')}</span>
          <p style="margin:6px 0 0; font-size:13.5px;">${esc(blk.body || '')}</p>
        </div>
      `;
    }

    case 'reading_guide': {
      const hasContent =
        (blk.bullets && blk.bullets.length > 0) ||
        blk.why_it_matters ||
        blk.establishes ||
        blk.does_not_establish ||
        blk.next_question;
      if (!hasContent) return '';
      tracker.count += 1;
      return `
        <div class="reading-guide-box">
          <button type="button" class="reading-guide-btn rg-toggle-btn">
            <span>${esc(blk.title || 'Reading this record · Educational guide')}</span>
            <span>+</span>
          </button>
          <div class="rg-panel hidden" style="padding:14px 16px; border-top:1px solid var(--border-hairline); font-size:13.5px;">
            ${blk.why_it_matters ? `<p style="margin:0 0 8px;"><strong>Why it matters:</strong> ${esc(blk.why_it_matters)}</p>` : ''}
            ${blk.establishes ? `<p style="margin:0 0 8px;"><strong>What it establishes:</strong> ${esc(blk.establishes)}</p>` : ''}
            ${blk.does_not_establish ? `<p style="margin:0 0 8px;"><strong>What it does not establish:</strong> ${esc(blk.does_not_establish)}</p>` : ''}
            ${blk.next_question ? `<p style="margin:0 0 8px;"><strong>Next discriminating question:</strong> ${esc(blk.next_question)}</p>` : ''}
            ${blk.bullets?.length ? `<ul class="bullet-list" style="margin:0;">${blk.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
            ${blk.concepts?.length ? `<div class="concept-pills">${blk.concepts.map((c) => `<span class="concept-pill">${esc(c)}</span>`).join('')}</div>` : ''}
          </div>
        </div>
      `;
    }

    case 'code': {
      const rawCode = String(blk.code || '');
      if (!rawCode.trim()) return '';
      const codeLines = rawCode.split(/\r?\n/);
      return `
        <div class="code-block-card">
          <div class="code-header">
            <div>
              <span class="micro-label">${esc(blk.title || 'CODE SNIPPET')}</span>
              ${blk.filename ? `<span style="margin-left:8px; font-family:var(--font-mono); font-size:11.5px; color:var(--ink-secondary);">${esc(blk.filename)}</span>` : ''}
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${blk.language ? `<span class="slot-badge">${esc(blk.language)}</span>` : ''}
              <button type="button" class="btn btn-paper btn-sm copy-code-btn" data-code="${esc(rawCode)}" style="padding:2px 8px; font-size:11px;">Copy</button>
            </div>
          </div>
          <pre class="code-pre">${codeLines.map((ln, i) => `<div class="code-line"><span class="code-ln">${i + 1}</span><span>${esc(ln)}</span></div>`).join('')}</pre>
          ${blk.caption ? `<div style="padding:10px 14px; border-top:1px solid var(--border-hairline); font-size:12.5px; color:var(--ink-secondary);">${esc(blk.caption)}</div>` : ''}
        </div>
      `;
    }

    case 'math_proof': {
      const steps = Array.isArray(blk.steps) ? blk.steps : [];
      if (steps.length === 0) return '';
      return `
        <div class="math-proof-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <span class="micro-label">${esc(blk.title || 'MATHEMATICAL PROOF & DERIVATION')}</span>
            ${blk.mode ? `<span class="slot-badge">${esc(blk.mode)}</span>` : ''}
          </div>
          ${steps
            .map(
              (st, idx) => `
            <div class="math-step">
              <span class="micro-label">${esc(st.label || `STEP ${idx + 1}`)}</span>
              ${st.explanation ? `<p style="margin:4px 0 0; font-size:13.5px; color:var(--ink-secondary);">${esc(st.explanation)}</p>` : ''}
              ${st.formula ? `<div class="math-formula-box">${esc(st.formula)}</div>` : ''}
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }

    case 'transition': {
      if (!blk.body) return '';
      return `
        <div class="transition-bridge">
          <span class="micro-label" style="display:block; margin-bottom:4px;">${esc(blk.label || 'INVESTIGATIVE BRIDGE')}</span>
          <div>${esc(blk.body)}</div>
        </div>
      `;
    }

    case 'image_slot':
      // Uploaded images live exclusively inside the Evidence Drawer (never inside Case Records).
      void imgsHtml;
      tracker.imagePlaced = true;
      return '';

    case 'infographic_cards': {
      const cards = Array.isArray(blk.cards) ? blk.cards : [];
      if (cards.length === 0) return '';
      return `
        <div class="section-block infographic-section">
          <div class="infographic-head">
            <span class="micro-label">${esc(blk.title || 'KEY METRICS & SIGNALS')}</span>
            ${blk.subtitle ? `<span style="font-size:12px; color:var(--ink-muted);">${esc(blk.subtitle)}</span>` : ''}
          </div>
          <div class="infographic-cards-grid">
            ${cards
              .map((c) => {
                const toneCls =
                  c.tone === 'positive'
                    ? 'tone-positive'
                    : c.tone === 'negative'
                      ? 'tone-negative'
                      : c.tone === 'warning'
                        ? 'tone-warning'
                        : 'tone-neutral';
                return `
                  <div class="infographic-stat-card ${toneCls}">
                    <div class="infographic-stat-top">
                      <span class="micro-label">${esc(c.label)}</span>
                      ${c.emoji ? `<span class="infographic-emoji" aria-hidden="true">${esc(c.emoji)}</span>` : ''}
                    </div>
                    <div class="infographic-stat-value">${esc(c.value)}</div>
                    ${c.delta ? `<div class="infographic-stat-delta ${toneCls}">${esc(c.delta)}</div>` : ''}
                    ${c.detail ? `<p class="infographic-stat-detail">${esc(c.detail)}</p>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    case 'process_flow': {
      const nodes = Array.isArray(blk.nodes) ? blk.nodes : [];
      if (nodes.length === 0) return '';
      const isVertical = blk.direction === 'vertical';
      return `
        <div class="section-block infographic-section">
          <div class="infographic-head">
            <span class="micro-label">${esc(blk.title || 'MECHANISM & PROCESS FLOW')}</span>
            ${blk.subtitle ? `<span style="font-size:12px; color:var(--ink-muted);">${esc(blk.subtitle)}</span>` : ''}
          </div>
          <div class="process-flow ${isVertical ? 'process-flow-vertical' : ''}">
            ${nodes
              .map(
                (n, idx) => `
              <div class="process-flow-node ${n.highlight ? 'is-highlight' : ''}">
                <div class="process-node-head">
                  <span class="process-step-num">${esc(n.step || String(idx + 1).padStart(2, '0'))}</span>
                  ${n.emoji ? `<span class="process-node-emoji" aria-hidden="true">${esc(n.emoji)}</span>` : ''}
                  ${n.badge ? `<span class="slot-badge">${esc(n.badge)}</span>` : ''}
                </div>
                <div class="process-node-title">${esc(n.title)}</div>
                ${n.detail ? `<p class="process-node-detail">${esc(n.detail)}</p>` : ''}
              </div>
              ${
                idx < nodes.length - 1
                  ? `<div class="process-flow-arrow" aria-hidden="true">${isVertical ? '↓' : '→'}</div>`
                  : ''
              }
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    case 'concept_matrix': {
      const quads = Array.isArray(blk.quadrants) ? blk.quadrants : [];
      if (quads.length === 0) return '';
      return `
        <div class="section-block infographic-section">
          <div class="infographic-head">
            <span class="micro-label">${esc(blk.title || 'ANALYTICAL 2×2 MATRIX')}</span>
            ${
              blk.x_axis || blk.y_axis
                ? `<span class="matrix-axes-pill">${blk.y_axis ? `Y: ${esc(blk.y_axis)}` : ''}${blk.x_axis && blk.y_axis ? ' · ' : ''}${blk.x_axis ? `X: ${esc(blk.x_axis)}` : ''}</span>`
                : ''
            }
          </div>
          <div class="concept-matrix-grid">
            ${quads
              .map((q) => {
                const toneCls =
                  q.tone === 'accent'
                    ? 'tone-accent'
                    : q.tone === 'warning'
                      ? 'tone-warning'
                      : 'tone-neutral';
                return `
                  <div class="matrix-quadrant ${toneCls}">
                    <div class="matrix-quad-head">
                      <div style="display:flex; align-items:center; gap:6px;">
                        ${q.emoji ? `<span aria-hidden="true">${esc(q.emoji)}</span>` : ''}
                        <strong class="matrix-quad-title">${esc(q.title)}</strong>
                      </div>
                      ${q.badge ? `<span class="slot-badge">${esc(q.badge)}</span>` : ''}
                    </div>
                    ${
                      Array.isArray(q.points) && q.points.length > 0
                        ? `<ul class="bullet-list" style="margin-top:8px;">${q.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    case 'spectrum_bar': {
      const pct = Math.max(2, Math.min(98, Number.isFinite(Number(blk.marker_percent)) ? Number(blk.marker_percent) : 50));
      const zones =
        Array.isArray(blk.zones) && blk.zones.length > 0
          ? blk.zones
          : [
              { label: 'Low / Safe', tone: 'safe' },
              { label: 'Borderline', tone: 'caution' },
              { label: 'High / Critical', tone: 'danger' },
            ];
      return `
        <div class="section-block spectrum-card">
          <div class="infographic-head">
            <span class="micro-label">${esc(blk.title || 'DIAGNOSTIC SPECTRUM')}</span>
            ${blk.marker_value ? `<span class="slot-badge">${esc(blk.marker_value)}</span>` : ''}
          </div>
          <div class="spectrum-stage">
            <div class="spectrum-pin-row">
              <div class="spectrum-pin" style="left:${pct}%;">
                <span class="spectrum-pin-pill">${esc(blk.marker_label || 'Observed')}${blk.marker_value ? ` · ${esc(blk.marker_value)}` : ''}</span>
                <span class="spectrum-pin-stem" aria-hidden="true"></span>
              </div>
            </div>
            <div class="spectrum-track">
              ${zones
                .map((z) => {
                  const zTone =
                    z.tone === 'safe'
                      ? 'zone-safe'
                      : z.tone === 'caution'
                        ? 'zone-caution'
                        : z.tone === 'danger'
                          ? 'zone-danger'
                          : 'zone-neutral';
                  return `<div class="spectrum-zone ${zTone}"></div>`;
                })
                .join('')}
              <div class="spectrum-needle" style="left:${pct}%;" aria-hidden="true"></div>
            </div>
            <div class="spectrum-zone-labels">
              ${zones
                .map((z) => {
                  const zTone =
                    z.tone === 'safe'
                      ? 'zone-safe'
                      : z.tone === 'caution'
                        ? 'zone-caution'
                        : z.tone === 'danger'
                          ? 'zone-danger'
                          : 'zone-neutral';
                  return `<span class="spectrum-zone-lbl ${zTone}">${esc(z.label)}</span>`;
                })
                .join('')}
            </div>
            <div class="spectrum-anchors">
              <span>← ${esc(blk.left_label || '')}</span>
              <span>${esc(blk.right_label || '')} →</span>
            </div>
          </div>
          ${blk.caption ? `<p style="margin:10px 0 0; font-size:12.5px; color:var(--ink-muted);">${esc(blk.caption)}</p>` : ''}
        </div>
      `;
    }

    default:
      return '';
  }
}

export function bindCodeCopyButtons(
  root: HTMLElement | null,
  copyText: (text: string, label: string, onToast: (msg: string) => void) => void,
  showToast: (msg: string) => void
): void {
  if (!root) return;
  root.querySelectorAll<HTMLElement>('.copy-code-btn').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.code || '', 'Code snippet', showToast));
  });
}

export function bindReadingGuideToggles(root: HTMLElement | null): void {
  if (!root) return;
  root.querySelectorAll<HTMLElement>('.rg-toggle-btn').forEach((rgBtn) => {
    rgBtn.addEventListener('click', () => {
      const panel = rgBtn.nextElementSibling;
      if (!panel) return;
      panel.classList.toggle('hidden');
      const sign = rgBtn.lastElementChild;
      if (sign) sign.textContent = panel.classList.contains('hidden') ? '+' : '−';
    });
  });
}
