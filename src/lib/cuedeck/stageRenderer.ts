import type { CueDeckSlide, CueDeckSlideMode, CueDeckThemeId } from '@/types/cuedeck';
import { isDarkTheme } from '@/lib/themeManager';
import { getMemeSvgById } from '@/lib/cuedeck/memeLibrary';
import {
  escapeHtml,
  extractAutoKeywords,
  formatHighlights,
  hexToRgba,
  splitIntoPhrases,
  tokenizeWithHighlights,
} from '@/lib/cuedeck/parser';

export const MODE_LABELS: Record<CueDeckSlideMode, string> = {
  'kinetic-full': 'KINETIC WORDS',
  'kinetic-keywords': 'KINETIC KEYS',
  image: 'IMAGE + MOTION',
  meme: 'MEME TEMPLATE',
  hybrid: 'IMAGE + TEXT',
  stat: 'BIG STAT CARD',
  quote: 'QUOTE CARD',
  compare: 'SPLIT COMPARE',
};

export function isLightBgSlide(slide: CueDeckSlide | undefined, activeTheme: CueDeckThemeId): boolean {
  const v = slide?.visual;
  const bg = !v?.bgPreset ? 'theme-paper' : v.bgPreset;
  if (bg === 'paper' || bg === 'grid-paper') return true;
  if (bg === 'theme-paper') return !isDarkTheme(activeTheme);
  if (bg === 'custom' && v?.customBg) {
    const hex = v.customBg.replace('#', '');
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return 0.299 * r + 0.587 * g + 0.114 * b > 165;
    }
  }
  return false;
}

export function buildStageHtml(slide: CueDeckSlide, uploadedImg?: string): string {
  const v = slide.visual;
  const bgPreset = v.bgPreset || 'theme-paper';
  const bgStyle =
    bgPreset === 'custom' && v.customBg ? `style="background:${escapeHtml(v.customBg)};"` : '';
  let gridHtml = '';
  if (v.gridOverlay) {
    const gc = hexToRgba(v.gridColor || '#66b8ff', 0.22);
    gridHtml = `<div class="stage-grid-overlay" style="background-image: linear-gradient(${gc} 1px, transparent 1px), linear-gradient(90deg, ${gc} 1px, transparent 1px);"></div>`;
  }
  const bgLayer = `<div class="stage-bg-layer ${
    bgPreset !== 'custom' ? 'bg-' + bgPreset : ''
  }" ${bgStyle}></div>${gridHtml}`;
  const filterClass = v.filter && v.filter !== 'none' ? `fx-${v.filter}` : '';
  const vignetteHtml = v.vignette ? `<div class="stage-vignette"></div>` : '';
  const hideOv = Boolean(v.hideOverlays);
  const badge = !hideOv && v.badge ? `<div class="stage-badge">${escapeHtml(v.badge)}</div>` : '';
  const topCap =
    !hideOv && v.topText ? `<div class="meme-caption-top">${escapeHtml(v.topText)}</div>` : '';
  const botCap =
    !hideOv && v.bottomText
      ? `<div class="meme-caption-bottom">${escapeHtml(v.bottomText)}</div>`
      : '';
  const motionClass = v.motion && v.motion !== 'static' ? `kb-${v.motion}` : '';

  const renderKineticFull = () => {
    const raw = slide.script || '';
    if (slide.revealStyle === 'line-by-line') {
      return `<div class="kinetic-full">${splitIntoPhrases(raw)
        .map((c) => `<span class="reveal-line">${formatHighlights(c, slide.keywords)}</span>`)
        .join('')}</div>`;
    }
    return `<div class="kinetic-full">${tokenizeWithHighlights(raw, slide.keywords)
      .map((t) => `<span class="reveal-token ${t.hl ? 'hl-word' : ''}">${escapeHtml(t.word)}</span> `)
      .join('')}</div>`;
  };

  const renderKineticKeywords = () => {
    const kws =
      slide.keywords && slide.keywords.length ? slide.keywords : extractAutoKeywords(slide.script);
    return `<div class="kinetic-keywords">${kws
      .map(
        (k, i) =>
          `<span class="kw-pill reveal-token ${i === kws.length - 1 ? 'accent-hit' : ''}">${escapeHtml(
            k
          )}</span>`
      )
      .join('')}</div>`;
  };

  if (slide.mode === 'image') {
    if (uploadedImg) {
      return `${bgLayer}<div class="stage-layer-bg"><img class="stage-img ${motionClass} ${filterClass}" src="${uploadedImg}" alt="" /></div>${vignetteHtml}${badge}${topCap}${botCap}`;
    }
    if (hideOv) {
      return `${bgLayer}${vignetteHtml}<div class="stage-content"><button class="btn btn-paper" data-cd-action="upload-current-slide" style="cursor:pointer;">+ Upload Your Image for This Slide</button></div>`;
    }
    if (v.memeId) {
      return `${bgLayer}<div class="stage-layer-bg"><div class="stage-img ${motionClass} ${filterClass}">${getMemeSvgById(
        v.memeId
      )}</div></div>${vignetteHtml}${badge}${topCap}${botCap}`;
    }
    return `${bgLayer}${vignetteHtml}${badge}<div class="stage-content">${renderKineticKeywords()}<p style="margin:14px 0 0; color:var(--stage-muted); font-size:clamp(12px, min(2cqi, 2.8cqh), 17px); max-width:88%;">Visual Slot: ${escapeHtml(
      v.description || 'Upload an image or pick a meme'
    )}</p></div>`;
  }

  if (slide.mode === 'meme') {
    const memeVisual = uploadedImg
      ? `<img class="stage-img ${motionClass} ${filterClass}" src="${uploadedImg}" alt="" />`
      : `<div class="stage-img ${motionClass} ${filterClass}">${getMemeSvgById(
          v.memeId || 'stonks'
        )}</div>`;
    return `${bgLayer}<div class="stage-layer-bg">${memeVisual}</div>${vignetteHtml}${badge}${topCap}${botCap}`;
  }

  if (slide.mode === 'hybrid') {
    const bg = uploadedImg
      ? `<img class="stage-img ${motionClass} ${filterClass}" src="${uploadedImg}" alt="" />`
      : v.memeId
        ? `<div class="stage-img ${motionClass} ${filterClass}">${getMemeSvgById(v.memeId)}</div>`
        : '';
    return `${bgLayer}<div class="stage-layer-bg">${bg}<div class="stage-scrim"></div></div>${vignetteHtml}${badge}<div class="stage-content">${renderKineticKeywords()}</div>`;
  }

  if (slide.mode === 'stat') {
    const st = slide.stat || { value: '100%', label: slide.keywords[0] || '', sublabel: '' };
    return `${bgLayer}${vignetteHtml}${badge}<div class="stage-content stat-card">
      <div class="stat-value reveal-line">${escapeHtml(st.value)}</div>
      <div class="stat-label reveal-line">${escapeHtml(st.label)}</div>
      ${st.sublabel ? `<div class="stat-sub reveal-line">${escapeHtml(st.sublabel)}</div>` : ''}
    </div>`;
  }

  if (slide.mode === 'quote') {
    const q = slide.quote || { text: slide.script.replace(/\*/g, ''), author: '' };
    return `${bgLayer}${vignetteHtml}${badge}<div class="stage-content"><div class="quote-card">
      <div class="quote-text reveal-line">“${escapeHtml(q.text)}”</div>
      ${q.author ? `<div class="quote-author reveal-line">— ${escapeHtml(q.author)}</div>` : ''}
    </div></div>`;
  }

  if (slide.mode === 'compare') {
    const c = slide.compare || { leftTitle: 'Before', leftItems: [], rightTitle: 'After', rightItems: [] };
    return `${bgLayer}${vignetteHtml}${badge}<div class="stage-content"><div class="compare-grid">
      <div class="compare-col reveal-line"><h3>${escapeHtml(c.leftTitle)}</h3><ul>${(
        c.leftItems || []
      )
        .map((x) => `<li>${escapeHtml(x)}</li>`)
        .join('')}</ul></div>
      <div class="compare-col right-col reveal-line"><h3>${escapeHtml(c.rightTitle)}</h3><ul>${(
        c.rightItems || []
      )
        .map((x) => `<li>${escapeHtml(x)}</li>`)
        .join('')}</ul></div>
    </div></div>`;
  }

  if (slide.mode === 'kinetic-keywords') {
    return `${bgLayer}${vignetteHtml}${badge}<div class="stage-content">${renderKineticKeywords()}</div>`;
  }

  return `${bgLayer}${vignetteHtml}${badge}<div class="stage-content">${renderKineticFull()}</div>`;
}
