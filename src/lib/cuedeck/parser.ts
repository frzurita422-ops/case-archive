import type {
  CueDeckBgPreset,
  CueDeckData,
  CueDeckImageFilter,
  CueDeckMotion,
  CueDeckOrientation,
  CueDeckParsedBundle,
  CueDeckProject,
  CueDeckRevealStyle,
  CueDeckSlide,
  CueDeckSlideMode,
  CueDeckSlideVisual,
  CueDeckStroke,
  CueDeckThemeId,
  CueDeckTransition,
} from '@/types/cuedeck';
import { CUEDECK_THEMES } from '@/lib/cuedeck/promptsAndSample';

const VALID_MODES: readonly CueDeckSlideMode[] = [
  'kinetic-full',
  'kinetic-keywords',
  'image',
  'meme',
  'hybrid',
  'stat',
  'quote',
  'compare',
];

const VALID_REVEAL_STYLES: readonly CueDeckRevealStyle[] = [
  'left-to-right',
  'line-by-line',
  'instant',
];

const VALID_MOTIONS: readonly CueDeckMotion[] = [
  'zoom-in',
  'zoom-out',
  'pan-left',
  'pan-right',
  'static',
];

const VALID_FILTERS: readonly CueDeckImageFilter[] = [
  'none',
  'cinematic',
  'noir',
  'vintage',
  'vibrant',
  'blur',
  'cyber',
];

const VALID_BG_PRESETS: readonly CueDeckBgPreset[] = [
  'theme-paper',
  'ocean',
  'emerald',
  'blueprint',
  'grid-sage',
  'grid-slate',
  'grid-paper',
  'spotlight',
  'paper',
  'custom',
];

const VALID_TRANSITIONS: readonly CueDeckTransition[] = [
  'none',
  'fade',
  'fade-black',
  'fade-white',
  'slide-left',
  'slide-right',
  'slide-up',
  'slide-down',
  'page-turn',
  'flip-3d',
  'zoom-in',
  'zoom-out',
  'blur-dissolve',
  'wipe-left',
  'iris-circle',
  'curtain-split',
];

export function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function countWords(text: unknown): number {
  return String(text ?? '')
    .replace(/\*/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function extractAutoKeywords(script: unknown): string[] {
  const starMatches = [...String(script ?? '').matchAll(/\*([^*]+)\*/g)].map((m) =>
    m[1].trim()
  );
  if (starMatches.length >= 2) return starMatches.slice(0, 4);
  const words = String(script ?? '')
    .replace(/[^a-zA-Z0-9\s$-]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 4);
  return words.slice(0, 3).length ? words.slice(0, 3) : ['Key Point'];
}

export function splitIntoPhrases(text: unknown): string[] {
  const clean = String(text ?? '').trim();
  const parts = clean.split(/(?<=[.!?—;:])\s+|\s+—\s+/).filter(Boolean);
  const out: string[] = [];
  parts.forEach((p) => {
    const words = p.split(/\s+/);
    if (words.length <= 10) out.push(p);
    else {
      for (let i = 0; i < words.length; i += 8) {
        out.push(words.slice(i, i + 8).join(' '));
      }
    }
  });
  return out.length ? out : [clean];
}

export function formatHighlights(str: unknown, keywords: string[] = []): string {
  let html = escapeHtml(str).replace(/\*([^*]+)\*/g, '<span class="hl-word">$1</span>');
  if (!String(str ?? '').includes('*') && keywords && keywords.length) {
    keywords.forEach((kw) => {
      const cleanKw = String(kw || '').trim();
      if (cleanKw.length < 3) return;
      const safe = escapeHtml(cleanKw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      html = html.replace(new RegExp(`\\b(${safe})\\b`, 'gi'), '<span class="hl-word">$1</span>');
    });
  }
  return html;
}

export function tokenizeWithHighlights(
  str: unknown,
  keywords: string[] = []
): Array<{ word: string; hl: boolean }> {
  const tokens: Array<{ word: string; hl: boolean }> = [];
  const raw = String(str ?? '');
  const hasStars = raw.includes('*');
  const kwWords = new Set<string>();
  if (!hasStars && keywords) {
    keywords.forEach((k) =>
      String(k)
        .toLowerCase()
        .split(/\s+/)
        .forEach((w) => {
          if (w.length > 3) kwWords.add(w.replace(/[^a-z0-9]/g, ''));
        })
    );
  }
  raw.split(/(\*[^*]+\*)/g).forEach((seg) => {
    if (!seg) return;
    const isHl = seg.startsWith('*') && seg.endsWith('*') && seg.length > 2;
    const body = isHl ? seg.slice(1, -1) : seg;
    body
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word) => {
        const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
        tokens.push({ word, hl: isHl || (!hasStars && kwWords.has(clean)) });
      });
  });
  return tokens;
}

export function hexToRgba(hex: string, alpha: number): string {
  const h = String(hex || '#66b8ff').replace('#', '');
  if (h.length !== 6) return `rgba(102, 184, 255, ${alpha})`;
  return `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(
    h.slice(4, 6),
    16
  )}, ${alpha})`;
}

type RawRecord = Record<string, unknown>;

export function sanitizeAndParseCueDeckJson(
  rawText: string,
  fallbackTheme: CueDeckThemeId
): CueDeckParsedBundle {
  let text = String(rawText || '').trim();
  if (!text) {
    throw new Error('JSON input is empty. Paste JSON or click "Load Sample Video Demo".');
  }

  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) text = fenceMatch[1].trim();

  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  const firstBracket = text.indexOf('[');
  const lastBracket = text.lastIndexOf(']');

  if (firstBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  } else if (firstBracket !== -1 && lastBracket > firstBracket) {
    text = text.slice(firstBracket, lastBracket + 1);
  } else {
    throw new Error('Could not find a JSON object ({ ... }).');
  }

  text = text
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/,\s*([}\]])/g, '$1');

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(text);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
    throw new Error('JSON syntax error: ' + message);
  }

  const parsedObj: RawRecord = Array.isArray(parsedRaw)
    ? { project: { title: 'Untitled Video' }, slides: parsedRaw }
    : (parsedRaw as RawRecord);

  const rawSlides = parsedObj.slides;
  if (!Array.isArray(rawSlides) || !rawSlides.length) {
    throw new Error(
      'Missing "slides" array. Your JSON needs at least one slide with a "script" field.'
    );
  }

  const rawProj = (parsedObj.project as RawRecord | undefined) || {};
  const rawTheme = String(rawProj.defaultTheme || fallbackTheme) as CueDeckThemeId;
  const resolvedTheme: CueDeckThemeId = CUEDECK_THEMES.some((t) => t.id === rawTheme)
    ? rawTheme
    : fallbackTheme;
  const rawOrient = String(rawProj.orientation || 'landscape');
  const resolvedOrient: CueDeckOrientation = rawOrient === 'portrait' ? 'portrait' : 'landscape';

  const project: CueDeckProject = {
    title: String(rawProj.title || 'Untitled YouTube Video'),
    hook: String(rawProj.hook || ''),
    niche: String(rawProj.niche || 'Creator Video'),
    orientation: resolvedOrient,
    targetWpm: Number(rawProj.targetWpm) || 150,
    defaultTheme: resolvedTheme,
    sourceLinks: Array.isArray(rawProj.sourceLinks) ? rawProj.sourceLinks.map(String) : [],
    thumbnailIdea: String(rawProj.thumbnailIdea || ''),
    altTitles: Array.isArray(rawProj.altTitles) ? rawProj.altTitles.map(String) : [],
  };

  const slides: CueDeckSlide[] = rawSlides.map((entry, idx) => {
    const s = (entry as RawRecord) || {};
    const script = String(s.script || s.text || s.narration || '').trim();
    const keywords =
      Array.isArray(s.keywords) && s.keywords.length
        ? s.keywords.map(String)
        : extractAutoKeywords(script);
    const modeCandidate = String(s.mode || 'kinetic-full') as CueDeckSlideMode;
    const mode: CueDeckSlideMode = VALID_MODES.includes(modeCandidate)
      ? modeCandidate
      : 'kinetic-full';

    const revealCandidate = String(s.revealStyle || 'left-to-right') as CueDeckRevealStyle;
    const revealStyle: CueDeckRevealStyle = VALID_REVEAL_STYLES.includes(revealCandidate)
      ? revealCandidate
      : 'left-to-right';

    const rv = (s.visual as RawRecord | undefined) || {};
    const bgRaw = String(rv.bgPreset || 'theme-paper');
    const normalizedBg = (bgRaw === 'default' ? 'theme-paper' : bgRaw) as CueDeckBgPreset;
    const bgPreset: CueDeckBgPreset = VALID_BG_PRESETS.includes(normalizedBg)
      ? normalizedBg
      : 'theme-paper';
    const motionRaw = String(rv.motion || 'zoom-in') as CueDeckMotion;
    const filterRaw = String(rv.filter || 'none') as CueDeckImageFilter;
    const transRaw = String(rv.transition || 'fade') as CueDeckTransition;

    const visual: CueDeckSlideVisual = {
      description: String(rv.description || ''),
      imagePrompt: String(rv.imagePrompt || ''),
      memeId: String(rv.memeId || ''),
      topText: String(rv.topText || ''),
      bottomText: String(rv.bottomText || ''),
      motion: VALID_MOTIONS.includes(motionRaw) ? motionRaw : 'zoom-in',
      badge: String(rv.badge || ''),
      bgPreset,
      customBg: String(rv.customBg || ''),
      gridOverlay: Boolean(rv.gridOverlay),
      gridColor: String(rv.gridColor || '#66b8ff'),
      hideOverlays: Boolean(rv.hideOverlays),
      filter: VALID_FILTERS.includes(filterRaw) ? filterRaw : 'none',
      vignette: Boolean(rv.vignette),
      transition: VALID_TRANSITIONS.includes(transRaw) ? transRaw : 'fade',
    };

    const rawStat = (s.stat as RawRecord | undefined) || {};
    const rawQuote = (s.quote as RawRecord | undefined) || {};
    const rawCompare = (s.compare as RawRecord | undefined) || {};

    return {
      id: String(s.id || `s${idx + 1}`),
      section: String(s.section || `Beat ${idx + 1}`),
      script: script || '(Empty script — click Edit to add lines)',
      deliveryCue: String(s.deliveryCue || ''),
      mode,
      revealStyle,
      keywords,
      visual,
      stat: {
        value: String(rawStat.value ?? '100%'),
        label: String(rawStat.label ?? keywords[0] ?? 'Key Metric'),
        sublabel: String(rawStat.sublabel ?? ''),
      },
      quote: {
        text: String(rawQuote.text ?? script.replace(/\*/g, '')),
        author: String(rawQuote.author ?? project.title),
      },
      compare: {
        leftTitle: String(rawCompare.leftTitle ?? 'Before'),
        leftItems: Array.isArray(rawCompare.leftItems)
          ? rawCompare.leftItems.map(String)
          : ['Slow manual process'],
        rightTitle: String(rawCompare.rightTitle ?? 'After'),
        rightItems: Array.isArray(rawCompare.rightItems)
          ? rawCompare.rightItems.map(String)
          : ['Fast streamlined workflow'],
      },
    };
  });

  const annotations =
    parsedObj.annotations && typeof parsedObj.annotations === 'object'
      ? (parsedObj.annotations as Record<string, CueDeckStroke[]>)
      : null;

  const embeddedImages =
    parsedObj.embeddedImages && typeof parsedObj.embeddedImages === 'object'
      ? (parsedObj.embeddedImages as Record<string, string>)
      : null;

  return { project, slides, annotations, embeddedImages };
}

export function buildCueDeckBundleJson(
  data: CueDeckData,
  orientation: CueDeckOrientation,
  theme: CueDeckThemeId,
  wpm: number,
  annotations: Record<string, CueDeckStroke[]>,
  slideImages: Record<string, string>
): { filename: string; content: string } {
  const slug = (data.project.title || 'cuedeck-project')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 42);
  const bundle = {
    project: { ...data.project, orientation, defaultTheme: theme, targetWpm: wpm },
    slides: data.slides,
    annotations,
    embeddedImages: slideImages,
  };
  return {
    filename: `${slug}-cuedeck-bundle.json`,
    content: JSON.stringify(bundle, null, 2),
  };
}

export function buildCueDeckMarkdown(
  data: CueDeckData,
  orientation: CueDeckOrientation,
  wpm: number,
  annotations: Record<string, CueDeckStroke[]>
): string {
  const p = data.project;
  let md = `# ${p.title}\n\n**Format:** ${
    orientation === 'portrait' ? '9:16 YouTube Short' : '16:9 YouTube Video'
  } · **Target Pace:** ${wpm} WPM\n\n`;
  if (p.hook) md += `> **Hook:** ${p.hook}\n\n`;
  if (p.thumbnailIdea) md += `**Thumbnail Idea:** ${p.thumbnailIdea}\n\n`;
  md += `---\n\n`;
  data.slides.forEach((s, i) => {
    const annotCount = (annotations[s.id] || []).length;
    md += `## Slide ${i + 1}: ${s.section} (${s.mode})${
      annotCount ? ` · ${annotCount} annotation(s)` : ''
    }\n`;
    if (s.deliveryCue) md += `*Cue: ${s.deliveryCue}*\n\n`;
    md += `${s.script.replace(/\*/g, '**')}\n\n`;
    if (s.visual.description) md += `- **Visual:** ${s.visual.description}\n`;
    if (s.visual.imagePrompt) md += `- **Image Prompt:** \`${s.visual.imagePrompt}\`\n`;
    if (s.keywords?.length) md += `- **Keywords:** ${s.keywords.join(' · ')}\n`;
    md += `\n`;
  });
  return md;
}
