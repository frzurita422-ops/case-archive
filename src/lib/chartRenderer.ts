import type { ChartBlock } from '@/types/case';
import { esc } from '@/lib/formatters';

const CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--border-olive)',
];

function fmtNum(n: number): number {
  return Math.abs(n) >= 100 ? Math.round(n) : Number(Number(n).toFixed(1));
}

function makeScale(vals: number[], includeZero: boolean): { min: number; max: number } {
  const finite = vals.filter((v) => Number.isFinite(v));
  if (finite.length === 0) return { min: 0, max: 10 };
  let min = includeZero ? Math.min(0, ...finite) : Math.min(...finite);
  let max = Math.max(...finite);
  if (min === max) {
    min = min === 0 ? 0 : min * 0.8;
    max = max === 0 ? 10 : max * 1.2;
  } else {
    const span = max - min;
    if (!includeZero) min = Math.max(0, min - span * 0.12);
    max = max + span * 0.12;
  }
  return { min, max };
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] !== undefined
    ? sorted[base] + rest * (sorted[base + 1] - sorted[base])
    : sorted[base];
}

/**
 * Pure data-driven SVG chart renderer supporting all 7 chart types:
 *   1. bubble          (Colored Bubble Chart grouped by category)
 *   2. violin          (Violin Distribution Plot with KDE/IQR/Median)
 *   3. bullet          (Stephen Few Bullet Graph with target & bands)
 *   4. bar_horizontal  (Horizontal Bar Chart)
 *   5. bar / bar_vertical (Vertical Bar Chart)
 *   6. line            (Single or Multi-Line Chart — 1, 2, 3+ series)
 *   7. bar_line        (Combo Bar + Line Chart with optional dual Y-axis)
 */
export function renderChartBlock(blk: ChartBlock): string {
  const mode = blk.chart_type || 'bar';

  const wrapCard = (svgHtml: string, legendHtml = '') => `
    <div class="chart-card">
      <div class="chart-head">
        <span class="micro-label">${esc(blk.title || 'DATA VISUALIZATION')}</span>
        ${blk.subtitle ? `<span style="font-size:12px; color:var(--ink-muted);">${esc(blk.subtitle)}</span>` : ''}
      </div>
      <div class="chart-svg-wrap">${svgHtml}</div>
      ${legendHtml ? `<div class="chart-legend">${legendHtml}</div>` : ''}
      ${blk.caption ? `<p style="margin:8px 0 0; font-size:12.5px; color:var(--ink-muted);">${esc(blk.caption)}</p>` : ''}
    </div>
  `;

  /* ---- 1. COLORED BUBBLE CHART ---- */
  if (mode === 'bubble') {
    const pts = Array.isArray(blk.points) ? blk.points : [];
    if (pts.length === 0) return '';
    const W = 640;
    const H = 290;
    const padL = 56;
    const padR = 24;
    const padT = 24;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xs = pts.map((p) => Number(p.x)).filter(Number.isFinite);
    const ys = pts.map((p) => Number(p.y)).filter(Number.isFinite);
    const rs = pts.map((p) => Math.max(0, Number(p.r) || 1));
    const xScale = makeScale(xs, false);
    const yScale = makeScale(ys, false);
    const rMin = Math.min(...rs);
    const rMax = Math.max(...rs);
    const mapX = (v: number) => padL + ((v - xScale.min) / (xScale.max - xScale.min || 1)) * plotW;
    const mapY = (v: number) => padT + plotH - ((v - yScale.min) / (yScale.max - yScale.min || 1)) * plotH;
    const mapR = (r: number) => (rMax === rMin ? 14 : 8 + ((r - rMin) / (rMax - rMin)) * 22);

    const groups = [...new Set(pts.map((p) => p.group || 'Observation'))];
    let grid = '';
    for (let t = 0; t <= 4; t++) {
      const f = t / 4;
      const y = padT + plotH - f * plotH;
      const x = padL + f * plotW;
      const yv = yScale.min + f * (yScale.max - yScale.min);
      const xv = xScale.min + f * (xScale.max - xScale.min);
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1" />`;
      grid += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT + plotH}" stroke="var(--chart-grid)" stroke-width="1" />`;
      grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--ink-muted)" font-family="var(--font-mono)">${fmtNum(yv)}</text>`;
      grid += `<text x="${x.toFixed(1)}" y="${H - 22}" text-anchor="middle" font-size="10.5" fill="var(--ink-muted)" font-family="var(--font-mono)">${fmtNum(xv)}</text>`;
    }

    const bubbles = pts
      .map((p) => {
        const cx = mapX(Number(p.x));
        const cy = mapY(Number(p.y));
        const rad = mapR(Number(p.r) || 1);
        const gIdx = groups.indexOf(p.group || 'Observation');
        const col = CHART_COLORS[gIdx % CHART_COLORS.length];
        return `
          <g>
            <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="${col}" fill-opacity="0.52" stroke="${col}" stroke-width="1.8">
              <title>${esc(p.label || '')} (${esc(p.group || '')}): X=${p.x}, Y=${p.y}, Size=${p.r ?? 1}</title>
            </circle>
            ${p.label ? `<text x="${cx.toFixed(1)}" y="${(cy - rad - 4).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink-secondary)">${esc(p.label)}</text>` : ''}
          </g>
        `;
      })
      .join('');

    const axisLbls = `
      ${blk.y_label ? `<text x="${padL}" y="13" font-size="10" font-weight="600" fill="var(--ink-muted)">${esc(blk.y_label)}</text>` : ''}
      ${blk.x_label ? `<text x="${W / 2}" y="${H - 4}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink-muted)">${esc(blk.x_label)}</text>` : ''}
    `;
    const legend = groups
      .map(
        (g, idx) =>
          `<span class="chart-legend-item"><span class="chart-dot" style="background:${CHART_COLORS[idx % CHART_COLORS.length]}; border-radius:50%;"></span><span>${esc(g)}</span></span>`
      )
      .join('');

    return wrapCard(
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Bubble Chart')}">${grid}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--border-strong)" /><line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" />${axisLbls}${bubbles}</svg>`,
      legend
    );
  }

  /* ---- 2. VIOLIN DISTRIBUTION PLOT ---- */
  if (mode === 'violin') {
    const rawGroups = Array.isArray(blk.groups)
      ? blk.groups
      : Array.isArray(blk.series)
        ? blk.series
        : [];
    if (rawGroups.length === 0) return '';

    const parsedGroups = rawGroups.map((g) => {
      const rawVals = Array.isArray(g.values)
        ? g.values.map(Number).filter(Number.isFinite).sort((a, b) => a - b)
        : [];
      if (rawVals.length >= 3) {
        return {
          name: g.name || 'Group',
          vals: rawVals as number[] | null,
          min: rawVals[0],
          q1: quantile(rawVals, 0.25),
          median: quantile(rawVals, 0.5),
          q3: quantile(rawVals, 0.75),
          max: rawVals[rawVals.length - 1],
        };
      }
      const statGroup = g as { min?: number; q1?: number; median?: number; q3?: number; max?: number; name?: string };
      return {
        name: statGroup.name || 'Group',
        vals: null as number[] | null,
        min: Number(statGroup.min) || 0,
        q1: Number(statGroup.q1) || 2,
        median: Number(statGroup.median) || 5,
        q3: Number(statGroup.q3) || 8,
        max: Number(statGroup.max) || 10,
      };
    });

    const allStats = parsedGroups.flatMap((g) => [g.min, g.max]);
    if (blk.threshold && Number.isFinite(Number(blk.threshold.value))) {
      allStats.push(Number(blk.threshold.value));
    }
    const yScale = makeScale(allStats, false);
    const W = 640;
    const H = 275;
    const padL = 54;
    const padR = 22;
    const padT = 22;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const mapY = (v: number) => padT + plotH - ((v - yScale.min) / (yScale.max - yScale.min || 1)) * plotH;

    let grid = '';
    for (let t = 0; t <= 4; t++) {
      const f = t / 4;
      const y = padT + plotH - f * plotH;
      const yv = yScale.min + f * (yScale.max - yScale.min);
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1" />`;
      grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--ink-muted)" font-family="var(--font-mono)">${fmtNum(yv)}</text>`;
    }

    const slotW = plotW / parsedGroups.length;
    const maxHalfW = Math.min(slotW * 0.36, 46);
    const violinsSvg = parsedGroups
      .map((g, idx) => {
        const cx = padL + slotW * (idx + 0.5);
        const col = CHART_COLORS[idx % CHART_COLORS.length];
        const steps = 20;
        const span = g.max - g.min || 1;
        const bw = span * 0.22;
        const samples: { val: number; dens: number }[] = [];
        for (let s = 0; s <= steps; s++) {
          const val = g.min + (s / steps) * span;
          let dens = 0;
          if (g.vals) {
            g.vals.forEach((v) => {
              const u = (val - v) / (bw || 1);
              dens += Math.exp(-0.5 * u * u);
            });
          } else {
            const u = (val - g.median) / Math.max((g.q3 - g.q1) * 0.65, span * 0.22);
            dens = Math.exp(-0.5 * u * u) * Math.sin((s / steps) * Math.PI);
          }
          samples.push({ val, dens });
        }
        const maxD = Math.max(...samples.map((s) => s.dens)) || 1;
        const rightPts = samples.map(
          (s) => `${(cx + (s.dens / maxD) * maxHalfW).toFixed(1)},${mapY(s.val).toFixed(1)}`
        );
        const leftPts = [...samples]
          .reverse()
          .map((s) => `${(cx - (s.dens / maxD) * maxHalfW).toFixed(1)},${mapY(s.val).toFixed(1)}`);
        const pathD = `M ${rightPts.join(' L ')} L ${leftPts.join(' L ')} Z`;
        const yMin = mapY(g.min);
        const yMax = mapY(g.max);
        const yQ1 = mapY(g.q1);
        const yQ3 = mapY(g.q3);
        const yMed = mapY(g.median);
        return `
          <g>
            <path d="${pathD}" fill="${col}" fill-opacity="0.28" stroke="${col}" stroke-width="1.6">
              <title>${esc(g.name)} · Min ${fmtNum(g.min)}, Q1 ${fmtNum(g.q1)}, Median ${fmtNum(g.median)}, Q3 ${fmtNum(g.q3)}, Max ${fmtNum(g.max)}</title>
            </path>
            <line x1="${cx.toFixed(1)}" y1="${yMax.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${yMin.toFixed(1)}" stroke="${col}" stroke-width="1.4" />
            <rect x="${(cx - 5).toFixed(1)}" y="${yQ3.toFixed(1)}" width="10" height="${Math.max(2, yQ1 - yQ3).toFixed(1)}" fill="${col}" />
            <circle cx="${cx.toFixed(1)}" cy="${yMed.toFixed(1)}" r="3.5" fill="var(--surface-card-inner)" stroke="${col}" stroke-width="1.8" />
            <text x="${cx.toFixed(1)}" y="${H - 18}" text-anchor="middle" font-size="10.5" fill="var(--ink-secondary)">${esc(g.name)}</text>
          </g>
        `;
      })
      .join('');

    let thresh = '';
    if (blk.threshold && Number.isFinite(Number(blk.threshold.value))) {
      const ty = mapY(Number(blk.threshold.value));
      thresh =
        `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="var(--accent-terracotta)" stroke-width="1.5" stroke-dasharray="6,4" />` +
        (blk.threshold.label
          ? `<text x="${W - padR - 4}" y="${(ty - 5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" fill="var(--accent-terracotta)">${esc(blk.threshold.label)}</text>`
          : '');
    }
    const yLbl = blk.y_label
      ? `<text x="${padL}" y="12" font-size="10" font-weight="600" fill="var(--ink-muted)">${esc(blk.y_label)}</text>`
      : '';
    const legend = parsedGroups
      .map(
        (g, i) =>
          `<span class="chart-legend-item"><span class="chart-dot" style="background:${CHART_COLORS[i % CHART_COLORS.length]};"></span><span>${esc(g.name)} (Median: ${fmtNum(g.median)})</span></span>`
      )
      .join('');

    return wrapCard(
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Violin Plot')}">${grid}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--border-strong)" /><line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" />${yLbl}${violinsSvg}${thresh}</svg>`,
      legend
    );
  }

  /* ---- 3. BULLET GRAPH ---- */
  if (mode === 'bullet') {
    const items = Array.isArray(blk.items) ? blk.items : [];
    if (items.length === 0) return '';
    const W = 640;
    const rowH = 56;
    const padL = 150;
    const padR = 70;
    const padT = 14;
    const padB = 18;
    const H = padT + items.length * rowH + padB;
    const plotW = W - padL - padR;

    const rowsSvg = items
      .map((it, idx) => {
        const y0 = padT + idx * rowH;
        const ranges =
          Array.isArray(it.ranges) && it.ranges.length
            ? it.ranges.map(Number).sort((a, b) => a - b)
            : [50, 75, 100];
        const maxR = Math.max(...ranges, Number(it.actual) || 0, Number(it.target) || 0) || 100;
        const mapX = (v: number | undefined) => padL + (Math.max(0, Number(v) || 0) / maxR) * plotW;
        const bands = ranges
          .slice()
          .reverse()
          .map((rVal, bIdx) => {
            const op = bIdx === 0 ? 0.12 : bIdx === 1 ? 0.22 : 0.34;
            return `<rect x="${padL}" y="${y0 + 10}" width="${(mapX(rVal) - padL).toFixed(1)}" height="24" fill="var(--ink-muted)" fill-opacity="${op}" />`;
          })
          .join('');
        const actW = Math.max(2, mapX(it.actual) - padL);
        const tgtX = mapX(it.target);
        return `
          <g>
            <text x="${padL - 10}" y="${y0 + 21}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--ink-primary)">${esc(it.name || '')}</text>
            ${it.subtitle ? `<text x="${padL - 10}" y="${y0 + 35}" text-anchor="end" font-size="10" fill="var(--ink-muted)">${esc(it.subtitle)}</text>` : ''}
            ${bands}
            <rect x="${padL}" y="${y0 + 16}" width="${actW.toFixed(1)}" height="12" fill="var(--chart-1)"><title>${esc(it.name)}: Actual ${it.actual}, Target ${it.target ?? '—'}</title></rect>
            ${Number.isFinite(Number(it.target)) ? `<line x1="${tgtX.toFixed(1)}" y1="${y0 + 7}" x2="${tgtX.toFixed(1)}" y2="${y0 + 37}" stroke="var(--accent-terracotta)" stroke-width="2.5" />` : ''}
            <text x="${W - padR + 8}" y="${y0 + 26}" font-size="11" font-family="var(--font-mono)" fill="var(--ink-secondary)">${it.actual}${Number.isFinite(Number(it.target)) ? ` / ${it.target}` : ''}</text>
          </g>
        `;
      })
      .join('');

    const legend =
      '<span class="chart-legend-item"><span class="chart-dot" style="background:var(--chart-1);"></span><span>Actual Value</span></span><span class="chart-legend-item"><span class="chart-dot" style="background:var(--accent-terracotta); width:3px; height:12px;"></span><span>Target Benchmark</span></span>';
    return wrapCard(
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Bullet Graph')}">${rowsSvg}</svg>`,
      legend
    );
  }

  /* ---- 4. HORIZONTAL BAR CHART ---- */
  const labels = Array.isArray(blk.labels) ? blk.labels : [];
  const series = Array.isArray(blk.series) ? blk.series : [];
  if (labels.length === 0 || series.length === 0) return '';

  if (mode === 'bar_horizontal') {
    const nCats = labels.length;
    const resolved = series.map((s, idx) => ({
      ...s,
      color: CHART_COLORS[idx % CHART_COLORS.length],
      values: (s.values || []).map(Number),
    }));
    const allVals = resolved.flatMap((s) => s.values);
    if (blk.threshold && Number.isFinite(Number(blk.threshold.value))) {
      allVals.push(Number(blk.threshold.value));
    }
    const xScale = makeScale(allVals, true);
    const rowH = Math.max(36, 16 + resolved.length * 16);
    const W = 640;
    const padL = 148;
    const padR = 28;
    const padT = 18;
    const padB = 34;
    const H = padT + nCats * rowH + padB;
    const plotW = W - padL - padR;
    const mapX = (v: number) => padL + ((v - xScale.min) / (xScale.max - xScale.min || 1)) * plotW;
    const zeroX = mapX(Math.max(xScale.min, Math.min(xScale.max, 0)));

    let grid = '';
    for (let t = 0; t <= 4; t++) {
      const f = t / 4;
      const x = padL + f * plotW;
      const xv = xScale.min + f * (xScale.max - xScale.min);
      grid += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${H - padB}" stroke="var(--chart-grid)" />`;
      grid += `<text x="${x.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--ink-muted)">${fmtNum(xv)}</text>`;
    }

    let hBars = '';
    labels.forEach((lbl, cIdx) => {
      const yTop = padT + cIdx * rowH;
      const short = lbl.length > 20 ? lbl.slice(0, 19) + '…' : lbl;
      hBars += `<text x="${padL - 8}" y="${(yTop + rowH / 2 + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--ink-secondary)"><title>${esc(lbl)}</title>${esc(short)}</text>`;
      const bH = Math.max(8, (rowH - 12 - (resolved.length - 1) * 3) / resolved.length);
      resolved.forEach((s, sIdx) => {
        const val = s.values[cIdx];
        if (!Number.isFinite(val)) return;
        const xVal = mapX(val);
        const xLeft = Math.min(zeroX, xVal);
        const w = Math.max(2, Math.abs(xVal - zeroX));
        const y = yTop + 6 + sIdx * (bH + 3);
        hBars += `<rect x="${xLeft.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${bH.toFixed(1)}" fill="${s.color}" opacity="0.88"><title>${esc(s.name)} · ${esc(lbl)}: ${val}</title></rect>`;
      });
    });

    let thresh = '';
    if (blk.threshold && Number.isFinite(Number(blk.threshold.value))) {
      const tx = mapX(Number(blk.threshold.value));
      thresh =
        `<line x1="${tx.toFixed(1)}" y1="${padT}" x2="${tx.toFixed(1)}" y2="${H - padB}" stroke="var(--accent-terracotta)" stroke-width="1.5" stroke-dasharray="6,4" />` +
        (blk.threshold.label
          ? `<text x="${(tx + 4).toFixed(1)}" y="${padT + 10}" font-size="10" font-weight="600" fill="var(--accent-terracotta)">${esc(blk.threshold.label)}</text>`
          : '');
    }
    const legend = resolved
      .map(
        (s) =>
          `<span class="chart-legend-item"><span class="chart-dot" style="background:${s.color};"></span><span>${esc(s.name)}</span></span>`
      )
      .join('');
    return wrapCard(
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Horizontal Bar Chart')}">${grid}<line x1="${zeroX.toFixed(1)}" y1="${padT}" x2="${zeroX.toFixed(1)}" y2="${H - padB}" stroke="var(--border-strong)" />${hBars}${thresh}</svg>`,
      legend
    );
  }

  /* ---- 5, 6, 7. VERTICAL BAR, LINE (1–3+), & BAR+LINE COMBO ---- */
  const W = 640;
  const H = 270;
  const resolvedSeries = series.map((s, idx) => ({
    ...s,
    color: CHART_COLORS[idx % CHART_COLORS.length],
    renderType:
      s.type ||
      (mode === 'line'
        ? 'line'
        : mode === 'bar' || mode === 'bar_vertical'
          ? 'bar'
          : idx === 0
            ? 'bar'
            : 'line'),
    axis: s.axis === 'right' ? 'right' : 'left',
    values: (Array.isArray(s.values) ? s.values : []).map((v) => Number(v)),
  }));

  const hasRightAxis = resolvedSeries.some((s) => s.axis === 'right');
  const padL = 54;
  const padR = hasRightAxis ? 54 : 20;
  const padT = 22;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const leftVals = resolvedSeries.filter((s) => s.axis === 'left').flatMap((s) => s.values);
  if (blk.threshold && Number.isFinite(Number(blk.threshold.value))) {
    leftVals.push(Number(blk.threshold.value));
  }
  const leftHasBars = resolvedSeries.some((s) => s.axis === 'left' && s.renderType === 'bar');
  const leftScale = makeScale(leftVals, leftHasBars);

  const rightVals = resolvedSeries.filter((s) => s.axis === 'right').flatMap((s) => s.values);
  const rightHasBars = resolvedSeries.some((s) => s.axis === 'right' && s.renderType === 'bar');
  const rightScale = hasRightAxis ? makeScale(rightVals, rightHasBars) : null;

  const mapY = (val: number, scale: { min: number; max: number }) =>
    padT + plotH - ((val - scale.min) / (scale.max - scale.min || 1)) * plotH;

  let gridSvg = '';
  for (let t = 0; t <= 4; t++) {
    const frac = t / 4;
    const y = padT + plotH - frac * plotH;
    const val = leftScale.min + frac * (leftScale.max - leftScale.min);
    gridSvg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1" />`;
    gridSvg += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--ink-muted)" font-family="var(--font-mono)">${fmtNum(val)}</text>`;
    if (hasRightAxis && rightScale) {
      const rVal = rightScale.min + frac * (rightScale.max - rightScale.min);
      gridSvg += `<text x="${W - padR + 8}" y="${(y + 4).toFixed(1)}" text-anchor="start" font-size="10.5" fill="var(--ink-muted)" font-family="var(--font-mono)">${fmtNum(rVal)}</text>`;
    }
  }

  let axesTextSvg = '';
  if (blk.y_label) {
    axesTextSvg += `<text x="${padL}" y="12" font-size="10" font-weight="600" fill="var(--ink-muted)">${esc(blk.y_label)}</text>`;
  }
  if (hasRightAxis && blk.y2_label) {
    axesTextSvg += `<text x="${W - padR}" y="12" text-anchor="end" font-size="10" font-weight="600" fill="var(--ink-muted)">${esc(blk.y2_label)}</text>`;
  }

  const nCats = labels.length;
  const slotW = plotW / nCats;
  const xLabelsSvg = labels
    .map((lbl, i) => {
      const cx = padL + slotW * (i + 0.5);
      const short = lbl.length > 14 ? lbl.slice(0, 13) + '…' : lbl;
      return `<text x="${cx.toFixed(1)}" y="${H - 18}" text-anchor="middle" font-size="10.5" fill="var(--ink-secondary)"><title>${esc(lbl)}</title>${esc(short)}</text>`;
    })
    .join('');

  const barSeries = resolvedSeries.filter((s) => s.renderType === 'bar');
  let barsSvg = '';
  if (barSeries.length > 0) {
    const groupW = Math.min(slotW * 0.68, 86);
    const barW = Math.max(6, (groupW - (barSeries.length - 1) * 4) / barSeries.length);
    barSeries.forEach((s, bIdx) => {
      const sc = s.axis === 'right' && rightScale ? rightScale : leftScale;
      const zeroY = mapY(Math.max(sc.min, Math.min(sc.max, 0)), sc);
      s.values.forEach((val, i) => {
        if (!Number.isFinite(val) || i >= nCats) return;
        const cx = padL + slotW * (i + 0.5);
        const startX = cx - groupW / 2 + bIdx * (barW + 4);
        const yVal = mapY(val, sc);
        const yTop = Math.min(yVal, zeroY);
        const h = Math.max(2, Math.abs(zeroY - yVal));
        barsSvg += `<rect x="${startX.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="${s.color}" opacity="0.86"><title>${esc(s.name)} · ${esc(labels[i])}: ${val}</title></rect>`;
      });
    });
  }

  const lineSeries = resolvedSeries.filter((s) => s.renderType === 'line');
  let linesSvg = '';
  lineSeries.forEach((s, lIdx) => {
    const sc = s.axis === 'right' && rightScale ? rightScale : leftScale;
    const pts: { x: number; y: number; val: number; lbl: string }[] = [];
    s.values.forEach((val, i) => {
      if (!Number.isFinite(val) || i >= nCats) return;
      pts.push({ x: padL + slotW * (i + 0.5), y: mapY(val, sc), val, lbl: labels[i] });
    });
    if (pts.length > 0) {
      const polyPts = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const dash = lIdx === 1 ? ' stroke-dasharray="5,3"' : lIdx === 2 ? ' stroke-dasharray="2,3"' : '';
      linesSvg += `<polyline fill="none" stroke="${s.color}" stroke-width="2.4"${dash} points="${polyPts}" />`;
      pts.forEach((p) => {
        linesSvg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--surface-card-inner)" stroke="${s.color}" stroke-width="2"><title>${esc(s.name)} · ${esc(p.lbl)}: ${p.val}</title></circle>`;
      });
    }
  });

  let threshSvg = '';
  if (blk.threshold && Number.isFinite(Number(blk.threshold.value))) {
    const ty = mapY(Number(blk.threshold.value), leftScale);
    threshSvg = `
      <line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="var(--accent-terracotta)" stroke-width="1.5" stroke-dasharray="6,4" />
      ${blk.threshold.label ? `<text x="${W - padR - 4}" y="${(ty - 5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" fill="var(--accent-terracotta)">${esc(blk.threshold.label)}</text>` : ''}
    `;
  }

  const legend = resolvedSeries
    .map(
      (s) => `
      <span class="chart-legend-item">
        <span class="chart-dot" style="background:${s.color}; ${s.renderType === 'line' ? 'border-radius:50%;' : ''}"></span>
        <span>${esc(s.name)}${s.axis === 'right' ? ' (right axis)' : ''}</span>
      </span>
    `
    )
    .join('');

  return wrapCard(
    `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Chart')}">${gridSvg}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" /><line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />${axesTextSvg}${barsSvg}${threshSvg}${linesSvg}${xLabelsSvg}</svg>`,
    legend
  );
}
