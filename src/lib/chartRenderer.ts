import type { ChartBlock } from '@/types/case';
import { esc } from '@/lib/formatters';

const CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--border-olive)',
  'var(--accent-terracotta)',
  'var(--accent-green)',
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
 * Pure data-driven SVG chart renderer supporting all 11 chart types:
 *   1. bubble          (Colored Bubble Chart grouped by category)
 *   2. violin          (Violin Distribution Plot with KDE/IQR/Median)
 *   3. bullet          (Stephen Few Bullet Graph with target & bands)
 *   4. radar           (Multi-Axis Skill / Competency Spider Chart)
 *   5. donut           (Proportional Donut / Ring Breakdown Chart)
 *   6. heatmap         (2D Matrix / Correlation / Intensity Heatmap)
 *   7. funnel          (Staged Attrition / Conversion Funnel Chart)
 *   8. bar_horizontal  (Horizontal Bar Chart)
 *   9. bar / bar_vertical (Vertical Bar Chart)
 *  10. line            (Single or Multi-Line Chart — 1, 2, 3+ series)
 *  11. bar_line        (Combo Bar + Line Chart with optional dual Y-axis)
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

  /* ---- 4. RADAR / SKILL PROFILE CHART ---- */
  if (mode === 'radar') {
    const axes = Array.isArray(blk.labels) ? blk.labels : [];
    const rSeries = Array.isArray(blk.series) ? blk.series : [];
    if (axes.length < 3 || rSeries.length === 0) return '';

    const W = 640;
    const H = 346;
    const cx = W / 2;
    const cy = H / 2 + 4;
    const R = 104;
    const n = axes.length;

    const allVals = rSeries.flatMap((s) => (Array.isArray(s.values) ? s.values.map(Number) : [])).filter(Number.isFinite);
    const computedMax = allVals.length ? Math.max(...allVals) : 100;
    const maxVal =
      Number.isFinite(Number(blk.max_value)) && Number(blk.max_value) > 0
        ? Number(blk.max_value)
        : computedMax <= 10
          ? 10
          : computedMax <= 100
            ? 100
            : Math.ceil(computedMax * 1.15);

    const angleFor = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const ptAt = (i: number, frac: number) => {
      const a = angleFor(i);
      return {
        x: cx + Math.cos(a) * R * frac,
        y: cy + Math.sin(a) * R * frac,
      };
    };

    let gridSvg = '';
    const rings = [0.25, 0.5, 0.75, 1];
    rings.forEach((frac) => {
      const pts = axes
        .map((_, i) => {
          const p = ptAt(i, frac);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ');
      gridSvg += `<polygon points="${pts}" fill="none" stroke="var(--chart-grid)" stroke-width="${frac === 1 ? '1.3' : '1'}" />`;
      const lblPt = ptAt(0, frac);
      gridSvg += `<text x="${(lblPt.x + 10).toFixed(1)}" y="${(lblPt.y + 3).toFixed(1)}" font-size="9.5" font-family="var(--font-mono)" fill="var(--ink-muted)" paint-order="stroke" stroke="var(--surface-card-inner)" stroke-width="3">${fmtNum(maxVal * frac)}</text>`;
    });

    let spokesSvg = '';
    axes.forEach((axisLabel, i) => {
      const outer = ptAt(i, 1);
      spokesSvg += `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1" />`;
      const lblPos = ptAt(i, 1.22);
      const cosA = Math.cos(angleFor(i));
      const sinA = Math.sin(angleFor(i));
      const anchor = Math.abs(cosA) < 0.18 ? 'middle' : cosA > 0 ? 'start' : 'end';
      const dy = Math.abs(sinA) < 0.18 ? 4 : sinA > 0 ? 12 : -4;
      const shortLbl = axisLabel.length > 22 ? axisLabel.slice(0, 21) + '…' : axisLabel;
      spokesSvg += `<text x="${lblPos.x.toFixed(1)}" y="${(lblPos.y + dy).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="600" fill="var(--ink-primary)"><title>${esc(axisLabel)}</title>${esc(shortLbl)}</text>`;
    });

    const polygonsSvg = rSeries
      .map((s, sIdx) => {
        const col = CHART_COLORS[sIdx % CHART_COLORS.length];
        const vals = (Array.isArray(s.values) ? s.values : []).map(Number);
        const pts = axes.map((lbl, i) => {
          const raw = Number.isFinite(vals[i]) ? vals[i] : 0;
          const frac = Math.max(0, Math.min(1, raw / (maxVal || 1)));
          const p = ptAt(i, frac);
          return { x: p.x, y: p.y, raw, lbl };
        });
        const polyStr = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        const dash = sIdx === 1 ? ' stroke-dasharray="5,3"' : '';
        const dots = pts
          .map(
            (p) =>
              `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--surface-card-inner)" stroke="${col}" stroke-width="2"><title>${esc(s.name)} · ${esc(p.lbl)}: ${p.raw} / ${maxVal}</title></circle>`
          )
          .join('');
        return `<polygon points="${polyStr}" fill="${col}" fill-opacity="${sIdx === 0 ? '0.26' : '0.16'}" stroke="${col}" stroke-width="2.2"${dash} />${dots}`;
      })
      .join('');

    const legend = rSeries
      .map(
        (s, idx) =>
          `<span class="chart-legend-item"><span class="chart-dot" style="background:${CHART_COLORS[idx % CHART_COLORS.length]};"></span><span>${esc(s.name)}</span></span>`
      )
      .join('');

    return wrapCard(
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Radar Chart')}">${gridSvg}${spokesSvg}${polygonsSvg}</svg>`,
      legend
    );
  }

  /* ---- 5. PROPORTIONAL DONUT / RING CHART ---- */
  if (mode === 'donut') {
    const segs =
      Array.isArray(blk.segments) && blk.segments.length > 0
        ? blk.segments.map((s) => ({ label: String(s.label || 'Slice'), value: Math.max(0, Number(s.value) || 0) }))
        : Array.isArray(blk.labels) && Array.isArray(blk.series) && blk.series[0]?.values
          ? blk.labels.map((lbl, i) => ({
              label: String(lbl),
              value: Math.max(0, Number(blk.series![0].values[i]) || 0),
            }))
          : [];
    const total = segs.reduce((acc, s) => acc + s.value, 0);
    if (segs.length === 0 || total <= 0) return '';

    const W = 640;
    const H = Math.max(250, 44 + segs.length * 34);
    const cx = 152;
    const cy = H / 2;
    const outerR = 94;
    const innerR = 56;

    let cumAngle = -Math.PI / 2;
    const slicesSvg = segs
      .map((s, idx) => {
        const frac = s.value / total;
        const sweep = frac * Math.PI * 2;
        const startA = cumAngle;
        const endA = cumAngle + sweep;
        cumAngle = endA;
        const col = CHART_COLORS[idx % CHART_COLORS.length];
        const pct = Math.round(frac * 1000) / 10;

        // Handle full 100% single slice gracefully
        if (frac >= 0.999) {
          return `<circle cx="${cx}" cy="${cy}" r="${(outerR + innerR) / 2}" fill="none" stroke="${col}" stroke-width="${outerR - innerR}"><title>${esc(s.label)}: ${s.value} (${pct}%)</title></circle>`;
        }

        const x1 = cx + outerR * Math.cos(startA);
        const y1 = cy + outerR * Math.sin(startA);
        const x2 = cx + outerR * Math.cos(endA);
        const y2 = cy + outerR * Math.sin(endA);
        const x3 = cx + innerR * Math.cos(endA);
        const y3 = cy + innerR * Math.sin(endA);
        const x4 = cx + innerR * Math.cos(startA);
        const y4 = cy + innerR * Math.sin(startA);
        const largeArc = sweep > Math.PI ? 1 : 0;
        const d = `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
        return `<path d="${d}" fill="${col}" stroke="var(--surface-card-inner)" stroke-width="2"><title>${esc(s.label)}: ${s.value} (${pct}%)</title></path>`;
      })
      .join('');

    const centerVal = blk.center_value || String(fmtNum(total));
    const centerLbl = blk.center_label || 'TOTAL';
    const centerTextSvg = `
      <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="22" font-weight="600" font-family="var(--font-serif)" fill="var(--ink-primary)">${esc(centerVal)}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="1.2" font-family="var(--font-mono)" fill="var(--ink-muted)">${esc(centerLbl.toUpperCase())}</text>
    `;

    const rowStartY = Math.max(28, (H - segs.length * 32) / 2 + 12);
    const listX = 290;
    const barMaxW = 130;
    const rowsSvg = segs
      .map((s, idx) => {
        const y = rowStartY + idx * 32;
        const col = CHART_COLORS[idx % CHART_COLORS.length];
        const frac = s.value / total;
        const pct = Math.round(frac * 1000) / 10;
        const shortLbl = s.label.length > 22 ? s.label.slice(0, 21) + '…' : s.label;
        const barW = Math.max(3, frac * barMaxW);
        return `
          <g>
            <rect x="${listX}" y="${(y - 10).toFixed(1)}" width="11" height="11" fill="${col}" />
            <text x="${listX + 18}" y="${y.toFixed(1)}" font-size="11.5" font-weight="600" fill="var(--ink-primary)"><title>${esc(s.label)}</title>${esc(shortLbl)}</text>
            <rect x="${listX + 168}" y="${(y - 9).toFixed(1)}" width="${barMaxW}" height="8" fill="var(--chart-grid)" opacity="0.55" />
            <rect x="${listX + 168}" y="${(y - 9).toFixed(1)}" width="${barW.toFixed(1)}" height="8" fill="${col}" />
            <text x="${W - 14}" y="${y.toFixed(1)}" text-anchor="end" font-size="11" font-weight="600" font-family="var(--font-mono)" fill="var(--ink-secondary)">${pct}%</text>
          </g>
        `;
      })
      .join('');

    return wrapCard(
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Donut Breakdown Chart')}">${slicesSvg}${centerTextSvg}${rowsSvg}</svg>`
    );
  }

  /* ---- 6. 2D MATRIX HEATMAP ---- */
  if (mode === 'heatmap') {
    const rows = Array.isArray(blk.rows) ? blk.rows : [];
    const cols = Array.isArray(blk.cols) ? blk.cols : [];
    const matrix = Array.isArray(blk.matrix) ? blk.matrix : [];
    if (rows.length === 0 || cols.length === 0 || matrix.length === 0) return '';

    const flatVals = matrix.flat().map(Number).filter(Number.isFinite);
    if (flatVals.length === 0) return '';
    const minV = Math.min(...flatVals);
    const maxV = Math.max(...flatVals);
    const isDiverging = minV < 0 && maxV > 0;
    const maxAbs = Math.max(Math.abs(minV), Math.abs(maxV)) || 1;
    const span = maxV - minV || 1;
    const unit = blk.value_unit || '';

    const W = 640;
    const padL = 136;
    const padR = 20;
    const padT = 38;
    const padB = 18;
    const cellH = 38;
    const H = padT + rows.length * cellH + padB;
    const plotW = W - padL - padR;
    const cellW = plotW / cols.length;

    const colHeaders = cols
      .map((c, cIdx) => {
        const cx = padL + cIdx * cellW + cellW / 2;
        const short = c.length > 14 ? c.slice(0, 13) + '…' : c;
        return `<text x="${cx.toFixed(1)}" y="${padT - 12}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink-secondary)"><title>${esc(c)}</title>${esc(short)}</text>`;
      })
      .join('');

    let cellsSvg = '';
    rows.forEach((rLbl, rIdx) => {
      const y = padT + rIdx * cellH;
      const shortRow = rLbl.length > 18 ? rLbl.slice(0, 17) + '…' : rLbl;
      cellsSvg += `<text x="${padL - 10}" y="${(y + cellH / 2 + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="600" fill="var(--ink-primary)"><title>${esc(rLbl)}</title>${esc(shortRow)}</text>`;
      cols.forEach((cLbl, cIdx) => {
        const raw = Number(matrix[rIdx]?.[cIdx]);
        const x = padL + cIdx * cellW;
        if (!Number.isFinite(raw)) {
          cellsSvg += `<rect x="${(x + 1.5).toFixed(1)}" y="${(y + 1.5).toFixed(1)}" width="${(cellW - 3).toFixed(1)}" height="${(cellH - 3).toFixed(1)}" fill="var(--surface-paper-warm)" stroke="var(--border-hairline)" />`;
          return;
        }
        let fillCol = 'var(--chart-1)';
        let opacity = 0.14;
        if (isDiverging) {
          fillCol = raw >= 0 ? 'var(--chart-1)' : 'var(--accent-terracotta)';
          opacity = 0.12 + (Math.abs(raw) / maxAbs) * 0.76;
        } else {
          opacity = 0.12 + ((raw - minV) / span) * 0.76;
        }
        const txtCol = opacity >= 0.56 ? '#ffffff' : 'var(--ink-primary)';
        cellsSvg += `
          <g>
            <rect x="${(x + 1.5).toFixed(1)}" y="${(y + 1.5).toFixed(1)}" width="${(cellW - 3).toFixed(1)}" height="${(cellH - 3).toFixed(1)}" fill="${fillCol}" fill-opacity="${opacity.toFixed(2)}" stroke="var(--surface-card-inner)" stroke-width="1">
              <title>${esc(rLbl)} × ${esc(cLbl)}: ${fmtNum(raw)}${esc(unit)}</title>
            </rect>
            <text x="${(x + cellW / 2).toFixed(1)}" y="${(y + cellH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" font-family="var(--font-mono)" fill="${txtCol}">${fmtNum(raw)}${esc(unit)}</text>
          </g>
        `;
      });
    });

    const legend = isDiverging
      ? `<span class="chart-legend-item"><span class="chart-dot" style="background:var(--accent-terracotta); opacity:0.8;"></span><span>Negative (${fmtNum(minV)}${esc(unit)})</span></span><span class="chart-legend-item"><span class="chart-dot" style="background:var(--chart-1); opacity:0.8;"></span><span>Positive (+${fmtNum(maxV)}${esc(unit)})</span></span>`
      : `<span class="chart-legend-item"><span class="chart-dot" style="background:var(--chart-1); opacity:0.18;"></span><span>Low (${fmtNum(minV)}${esc(unit)})</span></span><span class="chart-legend-item"><span class="chart-dot" style="background:var(--chart-1); opacity:0.85;"></span><span>High (${fmtNum(maxV)}${esc(unit)})</span></span>`;

    return wrapCard(
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Heatmap Matrix')}">${colHeaders}${cellsSvg}</svg>`,
      legend
    );
  }

  /* ---- 7. STAGED CONVERSION / ATTRITION FUNNEL CHART ---- */
  if (mode === 'funnel') {
    const stages =
      Array.isArray(blk.stages) && blk.stages.length > 0
        ? blk.stages.map((st) => ({
            label: String(st.label || 'Stage'),
            value: Math.max(0, Number(st.value) || 0),
            note: st.note ? String(st.note) : '',
          }))
        : Array.isArray(blk.labels) && Array.isArray(blk.series) && blk.series[0]?.values
          ? blk.labels.map((lbl, i) => ({
              label: String(lbl),
              value: Math.max(0, Number(blk.series![0].values[i]) || 0),
              note: '',
            }))
          : [];
    if (stages.length === 0) return '';

    const maxVal = Math.max(...stages.map((s) => s.value), 1);
    const firstVal = stages[0].value || maxVal;
    const W = 640;
    const rowH = 50;
    const padT = 14;
    const padB = 14;
    const H = padT + stages.length * rowH + padB;
    const funnelLeft = 178;
    const funnelMaxW = 300;
    const funnelCenter = funnelLeft + funnelMaxW / 2;

    const stagesSvg = stages
      .map((st, idx) => {
        const y0 = padT + idx * rowH;
        const y1 = y0 + rowH - 6;
        const topFrac = Math.max(0.14, st.value / maxVal);
        const nextSt = stages[idx + 1];
        const botFrac = nextSt ? Math.max(0.14, nextSt.value / maxVal) : Math.max(0.12, topFrac * 0.86);
        const topW = funnelMaxW * topFrac;
        const botW = funnelMaxW * botFrac;

        const pts = [
          `${(funnelCenter - topW / 2).toFixed(1)},${y0.toFixed(1)}`,
          `${(funnelCenter + topW / 2).toFixed(1)},${y0.toFixed(1)}`,
          `${(funnelCenter + botW / 2).toFixed(1)},${y1.toFixed(1)}`,
          `${(funnelCenter - botW / 2).toFixed(1)},${y1.toFixed(1)}`,
        ].join(' ');

        const opacity = Math.max(0.42, 0.94 - idx * 0.11);
        const pctOfFirst = Math.round((st.value / firstVal) * 1000) / 10;
        const stepDrop =
          idx > 0 && stages[idx - 1].value > 0
            ? Math.round(((st.value - stages[idx - 1].value) / stages[idx - 1].value) * 100)
            : null;
        const shortLbl = st.label.length > 21 ? st.label.slice(0, 20) + '…' : st.label;

        return `
          <g>
            <text x="${funnelLeft - 12}" y="${(y0 + 19).toFixed(1)}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--ink-primary)"><title>${esc(st.label)}</title>${esc(shortLbl)}</text>
            ${st.note ? `<text x="${funnelLeft - 12}" y="${(y0 + 33).toFixed(1)}" text-anchor="end" font-size="9.8" fill="var(--ink-muted)">${esc(st.note.length > 24 ? st.note.slice(0, 23) + '…' : st.note)}</text>` : ''}
            <polygon points="${pts}" fill="var(--chart-1)" fill-opacity="${opacity.toFixed(2)}" stroke="var(--surface-card-inner)" stroke-width="1.2">
              <title>${esc(st.label)}: ${fmtNum(st.value)} (${pctOfFirst}% of initial)</title>
            </polygon>
            <text x="${funnelCenter.toFixed(1)}" y="${(y0 + 26).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="#ffffff">${fmtNum(st.value)}</text>
            <text x="${funnelLeft + funnelMaxW + 14}" y="${(y0 + 19).toFixed(1)}" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="var(--ink-primary)">${pctOfFirst}%</text>
            ${
              stepDrop !== null
                ? `<text x="${funnelLeft + funnelMaxW + 14}" y="${(y0 + 34).toFixed(1)}" font-size="10" font-family="var(--font-mono)" fill="${stepDrop < 0 ? 'var(--accent-terracotta)' : 'var(--accent-green)'}">${stepDrop >= 0 ? `+${stepDrop}%` : `${stepDrop}%`} vs prev</text>`
                : `<text x="${funnelLeft + funnelMaxW + 14}" y="${(y0 + 34).toFixed(1)}" font-size="10" font-family="var(--font-mono)" fill="var(--ink-muted)">Baseline</text>`
            }
          </g>
        `;
      })
      .join('');

    return wrapCard(
      `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="${esc(blk.title || 'Funnel Chart')}">${stagesSvg}</svg>`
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
