import katex from 'katex';
import type {
  MagazineContent,
  MagazineImageSlot,
  MagazinePaperStock,
  MagazineSettings,
  MagazineTypeface,
} from '@/types/saas';

export const TYPEFACE_OPTIONS: {
  id: MagazineTypeface;
  label: string;
  css: string;
}[] = [
  {
    id: 'georgia',
    label: 'Georgia · Editorial serif',
    css: "Georgia, 'Times New Roman', serif",
  },
  {
    id: 'times',
    label: 'Times · Classic book',
    css: "'Times New Roman', Times, Georgia, serif",
  },
  {
    id: 'avenir',
    label: 'Avenir · Clean journal',
    css: "'Avenir Next', 'Segoe UI', 'Helvetica Neue', sans-serif",
  },
  {
    id: 'courier',
    label: 'Courier · Field typewriter',
    css: "'Courier New', Courier, ui-monospace, monospace",
  },
  {
    id: 'handwritten',
    label: 'Bradley Hand · Handwritten',
    css: "'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive",
  },
];

export const PAPER_STOCK_OPTIONS: {
  id: MagazinePaperStock;
  label: string;
  subtitle: string;
}[] = [
  { id: 'white', label: 'White fieldnotes', subtitle: 'Crisp cotton white' },
  { id: 'original', label: 'Fieldnotes original', subtitle: 'Warm parchment' },
  { id: 'squared', label: 'Squared notebook', subtitle: '7mm grid sheet' },
  { id: 'tinted', label: 'Custom color', subtitle: 'Solid background tint' },
  { id: 'custom', label: 'Your image', subtitle: 'Full-bleed paper art' },
];

export const BG_COLOR_SWATCHES: { label: string; color: string }[] = [
  { label: 'Warm Ivory', color: '#fbfaf6' },
  { label: 'Cream Parchment', color: '#f4ead5' },
  { label: 'Clinical Sage Tint', color: '#eef5f0' },
  { label: 'Mist Blue', color: '#edf3f8' },
  { label: 'Blush Paper', color: '#f7eff0' },
  { label: 'Soft Stone', color: '#eeece6' },
];

export const ACCENT_COLOR_SWATCHES: { label: string; color: string }[] = [
  { label: 'Editorial Terracotta', color: '#9d4f30' },
  { label: 'Clinical Sage', color: '#1f5c44' },
  { label: 'Oxford Navy', color: '#1e3a5f' },
  { label: 'Deep Espresso', color: '#3b2b23' },
  { label: 'Burgundy Ink', color: '#7c2d3e' },
];

export const DEFAULT_MAGAZINE_SETTINGS: MagazineSettings = {
  columns: 2,
  typeface: 'georgia',
  fontSizePt: 12,
  paperStock: 'white',
  backgroundColor: '#fbfaf6',
  accentColor: '#1f5c44',
  editionMark: 'Document',
  coverKicker: 'A Case Archive Edition',
};

export const SAMPLE_MAGAZINE_TITLE = 'Notes from the South Island';

export const SAMPLE_MAGAZINE_MANUSCRIPT = `# A field journal in motion

September 14, 2024

Kia Ora from Queenstown! My first day was amazing. The Remarkables mountains are incredible, so tall and snowy. The view of Lake Wakatipu was unforgettable, and every turn in the road felt like opening a new chapter.

The morning began quietly, with a flat white in a small café near the water. Low cloud moved across the lake and every few minutes the mountains appeared and disappeared again. I sat near the window longer than I had planned, watching boats make narrow white lines across the blue.

## The long road south

We left town before lunch and followed the road beside the lake. At every turn there seemed to be another place worth stopping for: a deserted jetty, a stand of pine trees, a wall of dark rock rising straight out of the water. The journey became a collection of small detours rather than a direct route.

> Travel is often described through its largest moments, but most of the day is made of ordinary details—a folded map, cooling coffee, and gravel under boots.

By mid-afternoon the light had softened. The hills on the far side of the water looked almost transparent, each ridge a little paler than the one before it. We pulled over, opened the doors, and let the cold air move through the car. Nobody spoke for a while.

## Measuring the descent

Even on a quiet drive, elevation and slope follow clean geometry. Along a steady mountain grade with horizontal run $\\Delta x$ and vertical drop $\\Delta y$, the road gradient and arc length are:

$$\\text{Grade} = \\frac{\\Delta y}{\\Delta x}, \\qquad L = \\int_{a}^{b} \\sqrt{1 + \\left(\\frac{dy}{dx}\\right)^2}\\,dx$$

## An interrupted afternoon

We reached the lodge as the sun dropped behind the ridge. Our room smelled faintly of wood smoke. From the balcony I could see the last light touching the tops of the mountains while the valley below had already fallen into shadow.

September 15, 2024

The next morning was clear and extraordinarily still. Frost covered the wooden steps and the lake reflected the mountains with only the smallest distortion. We walked without a destination, following the shoreline until the houses disappeared behind us.

## What the landscape keeps

A landscape changes when you stay long enough to notice its rhythms:

- Moss growing along the leeward side of a fallen branch
- The alternating calls of birds across the still inlet
- Cold meltwater moving steadily over smooth river stones

The best field notes do not try to preserve everything. They preserve a way of paying attention. Long after the exact order of events has faded, a sentence about frost on a wooden step or light on a distant ridge can return the whole morning.`;

export function getTypefaceCss(typeface: MagazineTypeface | undefined): string {
  return (
    TYPEFACE_OPTIONS.find((t) => t.id === typeface)?.css ??
    TYPEFACE_OPTIONS[0].css
  );
}

export function normalizeMagazineSettings(raw?: Partial<MagazineSettings> | null): MagazineSettings {
  const columns: 1 | 2 = raw?.columns === 1 ? 1 : 2;
  const typeface: MagazineTypeface = TYPEFACE_OPTIONS.some((t) => t.id === raw?.typeface)
    ? (raw!.typeface as MagazineTypeface)
    : 'georgia';
  const fontSizePt = Math.min(24, Math.max(8, Number(raw?.fontSizePt) || 12));
  const paperStock: MagazinePaperStock = PAPER_STOCK_OPTIONS.some((p) => p.id === raw?.paperStock)
    ? (raw!.paperStock as MagazinePaperStock)
    : 'white';
  return {
    columns,
    typeface,
    fontSizePt,
    paperStock,
    backgroundColor: raw?.backgroundColor || '#fbfaf6',
    customPaperImage: raw?.customPaperImage || undefined,
    accentColor: raw?.accentColor || '#1f5c44',
    editionMark: raw?.editionMark || 'Magazine',
    coverKicker: raw?.coverKicker || 'A Case Archive Edition',
  };
}

export function normalizeMagazineContent(raw: unknown): MagazineContent {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    const manuscript = typeof obj.manuscript === 'string' ? obj.manuscript : '';
    const images: MagazineImageSlot[] = Array.isArray(obj.images)
      ? obj.images
          .map((item, idx) => {
            if (!item || typeof item !== 'object') return null;
            const rec = item as Record<string, unknown>;
            const id = Number(rec.id) || idx + 1;
            const placement =
              rec.placement === 'cover' || rec.placement === 'full-page' || rec.placement === 'inline'
                ? rec.placement
                : 'inline';
            return {
              id,
              filename: typeof rec.filename === 'string' && rec.filename ? rec.filename : `image-${id}.jpg`,
              dataUrl: typeof rec.dataUrl === 'string' ? rec.dataUrl : '',
              caption: typeof rec.caption === 'string' ? rec.caption : '',
              prompt: typeof rec.prompt === 'string' ? rec.prompt : '',
              placement,
            } as MagazineImageSlot;
          })
          .filter((x): x is MagazineImageSlot => x !== null)
      : [];
    return { manuscript, images };
  }
  return { manuscript: '', images: [] };
}

export function countWords(text: string): number {
  const cleaned = text
    .replace(/\[Image\s+\d+(?::[^\]]+)?\]/gi, ' ')
    .replace(/\[Page\s+break\]/gi, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderInlineRichHtml(text: string): string {
  // 1. Protect inline math $...$ first
  const mathSlots: string[] = [];
  const withPlaceholders = text.replace(/\$([^$\n]+?)\$/g, (_, expr: string) => {
    let rendered = '';
    try {
      rendered = katex.renderToString(expr.trim(), {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
    } catch {
      rendered = `<code>${escapeHtml(expr)}</code>`;
    }
    const token = `@@MATH_SLOT_${mathSlots.length}@@`;
    mathSlots.push(rendered);
    return token;
  });

  // 2. Escape HTML and apply bold / italic / inline code
  let html = escapeHtml(withPlaceholders)
    .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+?)`/g, '<code class="inline-code">$1</code>');

  // 3. Restore KaTeX HTML
  html = html.replace(/@@MATH_SLOT_(\d+)@@/g, (_, idxStr: string) => {
    const idx = Number(idxStr);
    return mathSlots[idx] ?? '';
  });

  return html;
}

export function renderDisplayMathHtml(latex: string): string {
  try {
    return katex.renderToString(latex.trim(), {
      displayMode: true,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return `<code>${escapeHtml(latex)}</code>`;
  }
}

export type ManuscriptToken =
  | { kind: 'cover'; imageId: number }
  | { kind: 'full-page'; imageId: number; fit: 'cover' | 'contain' }
  | { kind: 'inline-image'; imageId: number }
  | { kind: 'page-break' }
  | { kind: 'h1'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'date'; text: string }
  | { kind: 'formula'; latex: string }
  | { kind: 'quote'; text: string }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'paragraph'; text: string };

const DATE_LINE_RE =
  /^(?:(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}|\d{4}-\d{2}-\d{2})$/i;

export function parseManuscript(manuscript: string): ManuscriptToken[] {
  const lines = manuscript.replace(/\r\n/g, '\n').split('\n');
  const tokens: ManuscriptToken[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Multi-line or single-line display math $$ ... $$
    if (trimmed.startsWith('$$')) {
      if (trimmed.length > 4 && trimmed.endsWith('$$')) {
        tokens.push({ kind: 'formula', latex: trimmed.slice(2, -2).trim() });
        i += 1;
        continue;
      }
      const mathLines: string[] = [];
      const afterOpen = trimmed.slice(2).trim();
      if (afterOpen) mathLines.push(afterOpen);
      i += 1;
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (cur.endsWith('$$')) {
          const beforeClose = cur.slice(0, -2).trim();
          if (beforeClose) mathLines.push(beforeClose);
          i += 1;
          break;
        }
        mathLines.push(lines[i]);
        i += 1;
      }
      tokens.push({ kind: 'formula', latex: mathLines.join('\n').trim() });
      continue;
    }

    // [Page break]
    if (/^\[page\s*break\]$/i.test(trimmed)) {
      tokens.push({ kind: 'page-break' });
      i += 1;
      continue;
    }

    // [Image N: cover] | [Image N: full page] | [Image N: full page contain] | [Image N]
    const imgMatch = trimmed.match(/^\[image\s+(\d+)(?:\s*:\s*([^\]]+))?\]$/i);
    if (imgMatch) {
      const imageId = Number(imgMatch[1]);
      const modifier = (imgMatch[2] || '').trim().toLowerCase();
      if (modifier === 'cover') {
        tokens.push({ kind: 'cover', imageId });
      } else if (modifier.includes('full')) {
        tokens.push({
          kind: 'full-page',
          imageId,
          fit: modifier.includes('contain') ? 'contain' : 'cover',
        });
      } else {
        tokens.push({ kind: 'inline-image', imageId });
      }
      i += 1;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      tokens.push({ kind: 'h3', text: trimmed.slice(4).trim() });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      tokens.push({ kind: 'h2', text: trimmed.slice(3).trim() });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      tokens.push({ kind: 'h1', text: trimmed.slice(2).trim() });
      i += 1;
      continue;
    }

    // Pull quote
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [trimmed.slice(2).trim()];
      i += 1;
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      tokens.push({ kind: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      tokens.push({ kind: 'bullets', items });
      continue;
    }

    // Standalone date line
    if (DATE_LINE_RE.test(trimmed)) {
      tokens.push({ kind: 'date', text: trimmed });
      i += 1;
      continue;
    }

    // Paragraph (join contiguous non-special lines)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith('#') ||
        next.startsWith('>') ||
        next.startsWith('$$') ||
        /^[-*•]\s+/.test(next) ||
        /^\[image\s+\d+/i.test(next) ||
        /^\[page\s*break\]$/i.test(next) ||
        DATE_LINE_RE.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    tokens.push({ kind: 'paragraph', text: paraLines.join(' ') });
  }

  return tokens;
}

export type ComposedSheet =
  | {
      kind: 'cover';
      imageId: number;
      image?: MagazineImageSlot;
      title: string;
      kicker: string;
    }
  | {
      kind: 'full-page';
      imageId: number;
      image?: MagazineImageSlot;
      fit: 'cover' | 'contain';
    }
  | {
      kind: 'text';
      columnsHtml: string[];
    };

function tokenToHtml(token: ManuscriptToken, imageMap: Map<number, MagazineImageSlot>): string {
  switch (token.kind) {
    case 'h1':
      return `<h1>${renderInlineRichHtml(token.text)}</h1>`;
    case 'h2':
      return `<h2>${renderInlineRichHtml(token.text)}</h2>`;
    case 'h3':
      return `<h3>${renderInlineRichHtml(token.text)}</h3>`;
    case 'date':
      return `<p class="doc-date">${escapeHtml(token.text)}</p>`;
    case 'formula':
      return `<div class="math-block">${renderDisplayMathHtml(token.latex)}</div>`;
    case 'quote':
      return `<blockquote class="pull-quote">${renderInlineRichHtml(token.text)}</blockquote>`;
    case 'bullets':
      return `<ul class="mag-list">${token.items
        .map((it) => `<li>${renderInlineRichHtml(it)}</li>`)
        .join('')}</ul>`;
    case 'inline-image': {
      const img = imageMap.get(token.imageId);
      if (img && img.dataUrl) {
        const cap = img.caption?.trim() || `Image ${img.id} · ${img.filename}`;
        return `<figure class="inline-figure" data-image-id="${img.id}"><img src="${escapeHtml(
          img.dataUrl
        )}" alt="${escapeHtml(cap)}" /><figcaption>${escapeHtml(cap)}</figcaption></figure>`;
      }
      const hint = img?.prompt || img?.caption || `Upload Image ${token.imageId} in the Images tab`;
      return `<div class="missing-image"><strong>[Image ${token.imageId}]</strong> — ${escapeHtml(
        hint
      )}</div>`;
    }
    case 'paragraph':
      return `<p>${renderInlineRichHtml(token.text)}</p>`;
    default:
      return '';
  }
}

export const MAGAZINE_SHEET_CSS = `
.sheet-page{position:relative;flex:none;width:210mm;height:297mm;overflow:hidden;background-color:var(--paper-bg,#fbfaf6);color:#28241f;font-family:var(--doc-font,Georgia,'Times New Roman',serif);font-size:var(--doc-size,12pt);line-height:1.55;box-shadow:0 12px 38px rgba(39,31,23,.14);container-type:inline-size}
.sheet-page *{box-sizing:border-box}
.sheet-page.paper-white{background-color:#fbfaf6;background-image:radial-gradient(rgba(80,63,42,.025) .55px,transparent .7px);background-size:5px 5px}
.sheet-page.paper-original{background-color:#f1dfae;background-image:radial-gradient(ellipse at 20% 10%,rgba(255,250,214,.72),transparent 45%),radial-gradient(ellipse at 80% 90%,rgba(177,126,47,.13),transparent 48%),radial-gradient(rgba(91,63,26,.045) .6px,transparent .8px);background-size:auto,auto,6px 6px}
.sheet-page.paper-squared{background-color:#f8f7f1;background-image:linear-gradient(rgba(92,121,124,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(92,121,124,.12) 1px,transparent 1px);background-size:7mm 7mm;background-position:4mm 4mm}
.sheet-page.paper-tinted{background-color:var(--paper-bg,#fbfaf6);background-image:none}
.sheet-page.paper-custom{background-color:var(--paper-bg,#f4f0e7);background-position:center;background-size:cover}
.page-header{position:absolute;left:18mm;right:18mm;top:9mm;height:8mm;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(53,45,36,.28);font-family:'Avenir Next','Segoe UI',sans-serif;font-size:7.5pt;line-height:1;text-transform:uppercase;letter-spacing:.16em;color:rgba(48,42,35,.68)}
.page-header .running-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:75%}
.page-header .edition-mark{color:var(--doc-accent,#1f5c44);font-weight:700}
.page-body{position:absolute;left:18mm;right:18mm;top:23mm;bottom:19mm;overflow:hidden}
.page-columns{display:grid;grid-template-columns:repeat(var(--doc-columns,1),minmax(0,1fr));column-gap:7mm;width:100%;height:100%}
.page-column{height:100%;min-width:0;overflow:hidden;overflow-wrap:break-word}
.page-column p{margin:0 0 .88em;text-align:justify;hyphens:auto;orphans:2;widows:2}
.page-column p.continued{margin-top:0}
.page-column h1,.page-column h2,.page-column h3{break-inside:avoid;break-after:avoid;color:var(--doc-accent,#1f5c44);font-weight:600;text-align:left}
.page-column h1{margin:0 0 .55em;font-size:2.05em;line-height:1.12;letter-spacing:-.025em}
.page-column h2{margin:1.05em 0 .46em;font-size:1.34em;line-height:1.2;letter-spacing:-.01em}
.page-column h3{margin:.95em 0 .38em;font-size:1.08em;line-height:1.25}
.page-column .doc-date{margin:0 0 .72em;padding-bottom:.42em;border-bottom:1px solid rgba(53,45,36,.32);color:var(--doc-accent,#1f5c44);font-family:'Avenir Next','Segoe UI',sans-serif;font-size:.82em;font-weight:700;letter-spacing:.035em;text-align:left}
.page-column .pull-quote{margin:.85em 0 .95em;padding:.55em 0 .55em .9em;border-left:2.5px solid var(--doc-accent,#1f5c44);font-style:italic;color:rgba(40,36,31,.86);text-align:left}
.page-column .mag-list{margin:0 0 .9em;padding-left:1.3em;text-align:left}
.page-column .mag-list li{margin-bottom:.36em}
.page-column .math-block{margin:.75em 0 .95em;padding:.55em .7em;border-radius:3px;background:rgba(40,36,31,.035);border-left:2px solid var(--doc-accent,#1f5c44);overflow-x:auto;text-align:center}
.page-column .math-block .katex-display{margin:0 !important}
.page-column .inline-code{font-family:'Courier New',monospace;font-size:.88em;padding:.05em .28em;border-radius:2px;background:rgba(40,36,31,.06)}
.page-column .missing-image{margin:.7em 0;padding:.85em;border:1px dashed var(--doc-accent,#1f5c44);background:rgba(255,250,240,.52);color:var(--doc-accent,#1f5c44);font-family:'Avenir Next','Segoe UI',sans-serif;font-size:.78em;text-align:left;border-radius:3px}
.inline-figure{float:right;width:46%;margin:0 0 4mm 4mm;break-inside:avoid}
.page-columns.two-columns .inline-figure{float:none;width:100%;margin:2.5mm 0 4mm 0}
.inline-figure img{display:block;width:100%;height:auto;max-height:91mm;object-fit:cover;border-radius:1px}
.inline-figure figcaption{margin-top:1.5mm;color:rgba(48,42,35,.67);font-family:'Avenir Next','Segoe UI',sans-serif;font-size:7pt;line-height:1.3;text-align:left}
.page-footer{position:absolute;left:18mm;right:18mm;bottom:8mm;display:flex;align-items:center;justify-content:space-between;font-family:'Avenir Next','Segoe UI',sans-serif;font-size:7pt;letter-spacing:.12em;text-transform:uppercase;color:rgba(48,42,35,.6)}
.page-footer .folio-rule{height:1px;flex:1;margin:0 5mm;background:rgba(53,45,36,.22)}
.full-sheet{padding:0;background:#221f1c !important;background-image:none !important}
.full-sheet>img{display:block;width:100%;height:100%;object-fit:cover}
.full-sheet.contain-image>img{object-fit:contain;padding:12mm}
.full-sheet-empty{position:absolute;inset:14mm;border:1.5px dashed rgba(255,250,240,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:rgba(255,250,240,.8);text-align:center;padding:24px;font-family:'Avenir Next','Segoe UI',sans-serif}
.cover-shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(20,16,12,.76),transparent 54%)}
.cover-title{position:absolute;left:17mm;right:17mm;bottom:19mm;color:#fffaf0;font-family:var(--doc-font,Georgia,'Times New Roman',serif);font-size:31pt;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}
.cover-kicker{margin-bottom:4mm;font-family:'Avenir Next','Segoe UI',sans-serif;font-size:8pt;font-weight:700;letter-spacing:.18em;text-transform:uppercase;opacity:.92}
.empty-sheet-note{position:absolute;left:18mm;right:18mm;top:45%;color:rgba(48,42,35,.46);font-size:11pt;text-align:center}
@media print{@page{size:A4 portrait;margin:0}.sheet-page{box-shadow:none;break-after:page;page-break-after:always}.sheet-page:last-child{break-after:auto;page-break-after:auto}}
`;

/**
 * Composes continuous manuscript into exact non-overflowing A4 sheets using
 * live offscreen DOM measurement matching the exact physical 210x297mm geometry.
 */
export function composeMagazineSheets(
  manuscript: string,
  images: MagazineImageSlot[],
  settings: MagazineSettings,
  title: string
): ComposedSheet[] {
  const tokens = parseManuscript(manuscript);
  const imageMap = new Map<number, MagazineImageSlot>(images.map((im) => [im.id, im]));
  const numCols = settings.columns === 2 ? 2 : 1;

  if (tokens.length === 0) {
    return [
      {
        kind: 'text',
        columnsHtml: Array.from({ length: numCols }, () => ''),
      },
    ];
  }

  // SSR fallback (non-browser)
  if (typeof document === 'undefined') {
    const html = tokens
      .filter((t) => t.kind !== 'cover' && t.kind !== 'full-page' && t.kind !== 'page-break')
      .map((t) => tokenToHtml(t, imageMap))
      .join('');
    return [{ kind: 'text', columnsHtml: [html, ...(numCols === 2 ? [''] : [])] }];
  }

  // Mount hidden offscreen A4 column measurer with exact physical dimensions
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-99999px';
  host.style.top = '0';
  host.style.visibility = 'hidden';
  host.style.pointerEvents = 'none';
  host.style.zIndex = '-1';

  const pageEl = document.createElement('article');
  pageEl.className = `sheet-page text-sheet paper-${settings.paperStock}`;
  pageEl.style.setProperty('--doc-font', getTypefaceCss(settings.typeface));
  pageEl.style.setProperty('--doc-size', `${settings.fontSizePt}pt`);
  pageEl.style.setProperty('--doc-columns', String(numCols));
  pageEl.style.setProperty('--doc-accent', settings.accentColor || '#1f5c44');
  pageEl.style.setProperty('--paper-bg', settings.backgroundColor || '#fbfaf6');

  const bodyEl = document.createElement('div');
  bodyEl.className = 'page-body';

  const colsEl = document.createElement('div');
  colsEl.className = `page-columns ${numCols === 2 ? 'two-columns' : ''}`;

  const measureCol = document.createElement('div');
  measureCol.className = 'page-column';
  colsEl.appendChild(measureCol);
  if (numCols === 2) {
    const dummyCol = document.createElement('div');
    dummyCol.className = 'page-column';
    colsEl.appendChild(dummyCol);
  }
  bodyEl.appendChild(colsEl);
  pageEl.appendChild(bodyEl);
  host.appendChild(pageEl);
  document.body.appendChild(host);

  const sheets: ComposedSheet[] = [];
  let currentCols: string[] = Array.from({ length: numCols }, () => '');
  let colIdx = 0;

  const hasContentInCurrentSheet = () => currentCols.some((c) => c.trim().length > 0);

  const flushTextSheet = () => {
    if (!hasContentInCurrentSheet()) return;
    sheets.push({ kind: 'text', columnsHtml: [...currentCols] });
    currentCols = Array.from({ length: numCols }, () => '');
    colIdx = 0;
    measureCol.innerHTML = '';
  };

  const advanceColumn = () => {
    if (colIdx + 1 < numCols) {
      colIdx += 1;
      measureCol.innerHTML = '';
    } else {
      flushTextSheet();
    }
  };

  const fitsInColumn = (htmlCandidate: string): boolean => {
    measureCol.innerHTML = htmlCandidate;
    // Allow 1px subpixel tolerance
    return measureCol.scrollHeight <= measureCol.clientHeight + 1;
  };

  const placeParagraph = (text: string, isContinuation: boolean) => {
    const makeP = (t: string, cont: boolean) =>
      `<p${cont ? ' class="continued"' : ''}>${renderInlineRichHtml(t)}</p>`;

    const base = currentCols[colIdx];
    const fullCandidate = base + makeP(text, isContinuation);
    if (fitsInColumn(fullCandidate)) {
      currentCols[colIdx] = fullCandidate;
      return;
    }

    // Binary search word split so we fill the current column cleanly
    const words = text.split(/\s+/);
    let lo = 1;
    let hi = words.length - 1;
    let best = 0;

    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const prefix = words.slice(0, mid).join(' ');
      if (fitsInColumn(base + makeP(prefix, isContinuation))) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    if (best > 0) {
      const prefix = words.slice(0, best).join(' ');
      const rest = words.slice(best).join(' ');
      currentCols[colIdx] = base + makeP(prefix, isContinuation);
      advanceColumn();
      if (rest.trim()) {
        placeParagraph(rest, true);
      }
    } else {
      // Nothing fits in remaining space of this column
      if (base.trim().length > 0) {
        advanceColumn();
        placeParagraph(text, isContinuation);
      } else {
        // Extremely long single word/token: place forcibly to prevent infinite loop
        currentCols[colIdx] = base + makeP(text, isContinuation);
        advanceColumn();
      }
    }
  };

  try {
    for (const token of tokens) {
      if (token.kind === 'page-break') {
        flushTextSheet();
        continue;
      }
      if (token.kind === 'cover') {
        flushTextSheet();
        sheets.push({
          kind: 'cover',
          imageId: token.imageId,
          image: imageMap.get(token.imageId),
          title: title || 'Untitled Magazine',
          kicker: settings.coverKicker || 'A Case Archive Edition',
        });
        continue;
      }
      if (token.kind === 'full-page') {
        flushTextSheet();
        sheets.push({
          kind: 'full-page',
          imageId: token.imageId,
          image: imageMap.get(token.imageId),
          fit: token.fit,
        });
        continue;
      }
      if (token.kind === 'paragraph') {
        placeParagraph(token.text, false);
        continue;
      }

      const snippet = tokenToHtml(token, imageMap);
      if (!snippet) continue;
      const base = currentCols[colIdx];
      if (fitsInColumn(base + snippet)) {
        currentCols[colIdx] = base + snippet;
      } else if (base.trim().length > 0) {
        advanceColumn();
        currentCols[colIdx] = snippet;
        measureCol.innerHTML = snippet;
      } else {
        currentCols[colIdx] = snippet;
        advanceColumn();
      }
    }

    flushTextSheet();
  } finally {
    document.body.removeChild(host);
  }

  if (sheets.length === 0) {
    sheets.push({
      kind: 'text',
      columnsHtml: Array.from({ length: numCols }, () => ''),
    });
  }

  return sheets;
}

export function renderSheetInnerHtml(
  sheet: ComposedSheet,
  pageIndex: number,
  totalPages: number,
  title: string,
  settings: MagazineSettings
): string {
  const numCols = settings.columns === 2 ? 2 : 1;
  const pageNum = pageIndex + 1;

  if (sheet.kind === 'cover') {
    const imgHtml = sheet.image?.dataUrl
      ? `<img src="${escapeHtml(sheet.image.dataUrl)}" alt="${escapeHtml(sheet.title)}" />`
      : `<div class="full-sheet-empty"><strong>[Image ${sheet.imageId}: cover]</strong><span>${escapeHtml(
          sheet.image?.prompt || 'Upload Cover Image in the Images tab'
        )}</span></div>`;
    return `${imgHtml}<div class="cover-shade"></div><div class="cover-title"><div class="cover-kicker">${escapeHtml(
      sheet.kicker
    )}</div>${escapeHtml(sheet.title)}</div>`;
  }

  if (sheet.kind === 'full-page') {
    if (sheet.image?.dataUrl) {
      return `<img src="${escapeHtml(sheet.image.dataUrl)}" alt="${escapeHtml(
        sheet.image.caption || sheet.image.filename
      )}" />`;
    }
    return `<div class="full-sheet-empty"><strong>[Image ${sheet.imageId}: full page]</strong><span>${escapeHtml(
      sheet.image?.prompt || sheet.image?.caption || 'Upload Full-Bleed Image in the Images tab'
    )}</span></div>`;
  }

  const colsMarkup = sheet.columnsHtml
    .map((html, i) => `<div class="page-column" data-column="${i + 1}">${html}</div>`)
    .join('');

  const isEmpty = sheet.columnsHtml.every((c) => !c.trim());

  return `<header class="page-header"><span class="running-title">${escapeHtml(
    title || 'Untitled Magazine'
  )}</span><span class="edition-mark">${escapeHtml(
    settings.editionMark || 'Magazine'
  )}</span></header><div class="page-body">${
    isEmpty
      ? '<p class="empty-sheet-note">Start typing in the Write tab or import a JSON magazine to compose pages automatically.</p>'
      : `<div class="page-columns ${numCols === 2 ? 'two-columns' : ''}">${colsMarkup}</div>`
  }</div><footer class="page-footer"><span>A4 · 210 × 297 mm</span><span class="folio-rule"></span><span class="page-number">${pageNum} / ${totalPages}</span></footer>`;
}

export function buildStandaloneMagazineHtml(
  title: string,
  settings: MagazineSettings,
  sheets: ComposedSheet[],
  autoPrint = false
): string {
  const numCols = settings.columns === 2 ? 2 : 1;
  const fontCss = getTypefaceCss(settings.typeface);
  const paperClass = `paper-${settings.paperStock}`;
  const customBgStyle =
    settings.paperStock === 'custom' && settings.customPaperImage
      ? ` style="background-image:url('${escapeHtml(settings.customPaperImage)}')"`
      : '';

  const articlesHtml = sheets
    .map((sheet, idx) => {
      const inner = renderSheetInnerHtml(sheet, idx, sheets.length, title, settings);
      if (sheet.kind === 'cover') {
        return `<article class="sheet-page full-sheet cover-sheet" data-page="${idx + 1}">${inner}</article>`;
      }
      if (sheet.kind === 'full-page') {
        return `<article class="sheet-page full-sheet ${
          sheet.fit === 'contain' ? 'contain-image' : ''
        }" data-page="${idx + 1}">${inner}</article>`;
      }
      return `<article class="sheet-page text-sheet ${paperClass}" data-page="${
        idx + 1
      }"${customBgStyle}>${inner}</article>`;
    })
    .join('\n');

  const safeTitle = escapeHtml(title || 'Untitled Magazine');
  const printScript = autoPrint
    ? `<script>window.addEventListener('load',function(){setTimeout(function(){window.print();},350);});</script>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeTitle}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<style>
html,body{margin:0;padding:0;background:#dedbd3}
body{min-height:100vh;font-family:'Avenir Next','Segoe UI',sans-serif}
.magazine-toolbar{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 20px;background:#f6f2e9;border-bottom:1px solid rgba(43,36,29,.16);color:#29241f}
.magazine-toolbar strong{font-size:12px;letter-spacing:.12em;text-transform:uppercase}
.magazine-toolbar button{min-height:40px;padding:0 16px;border:1px solid rgba(43,36,29,.24);border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.magazine-toolbar button.primary{border-color:${escapeHtml(settings.accentColor || '#1f5c44')};background:${escapeHtml(settings.accentColor || '#1f5c44')};color:#fff9ef}
.magazine-pages{display:flex;flex-direction:column;align-items:center;gap:28px;padding:32px 16px}
${MAGAZINE_SHEET_CSS}
@media(max-width:850px){.magazine-pages{align-items:flex-start;overflow-x:auto}.magazine-toolbar strong{max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
@media print{html,body{background:transparent}.magazine-toolbar{display:none}.magazine-pages{display:block;padding:0}.sheet-page{margin:0}}
</style>
</head>
<body style="--doc-font:${escapeHtml(fontCss)};--doc-size:${settings.fontSizePt}pt;--doc-columns:${numCols};--doc-accent:${escapeHtml(settings.accentColor || '#1f5c44')};--paper-bg:${escapeHtml(settings.backgroundColor || '#fbfaf6')}">
<nav class="magazine-toolbar" aria-label="Magazine actions"><strong>${safeTitle}</strong><span><button type="button" onclick="window.close()">Close</button> <button type="button" class="primary" onclick="window.print()">Print / Save PDF</button></span></nav>
<main class="magazine-pages">
${articlesHtml}
</main>
${printScript}
</body>
</html>`;
}

export function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'magazine-edition'
  );
}

export function buildMagazineAiPrompt(
  workingTitle: string,
  settings: MagazineSettings
): string {
  const layoutLabel =
    settings.columns === 2
      ? 'Two columns (sequential magazine flow)'
      : 'Single column (classic journal page)';
  return `You are an expert Editorial Magazine Director, Typesetter, and Research Monograph Author for the **Case Archive Magazine PDF Creator** (A4 portrait, 210 × 297 mm, automatic continuous pagination with zero text clipping).

CURRENT STUDIO DEFAULTS
- Working title: ${workingTitle || 'Untitled Edition'}
- Reading layout: ${layoutLabel}
- Typeface: ${settings.typeface}
- Body size: ${settings.fontSizePt} pt
- Paper stock: ${settings.paperStock}
- Accent color: ${settings.accentColor || '#1f5c44'}

========================================================================
PHASE 1 — ASK 5 BRIEF FOLLOW-UP QUESTIONS FIRST (DO NOT OUTPUT JSON YET)
========================================================================
Before generating the JSON, ask the user these 5 short questions to tailor the edition:
1. **Topic & Angle:** What is the core subject, story, or research theme?
2. **Publication Style & Tone:** Travel field journal, visual architecture/design magazine, academic math/science monograph, executive business dossier, or personal essay?
3. **Target Length:** Short (2–3 full pages), Standard Magazine (4–6 full pages), or Deep Monograph (7–10 full pages)?
4. **Visuals & Full-Bleed Pages:** Do you want a full-bleed Cover page, full-bleed photo spread interludes, and/or inline figures? (The studio will generate uploadable numbered slots for every image you include.)
5. **Math / Technical Content & Styling:** Should it include LaTeX equations ($...$ / $$...$$), pull quotes, bullet summaries, and do you prefer 1-column or 2-column flow and any paper stock (White, Warm Parchment, Squared Grid, or Custom Color)?

========================================================================
PHASE 2 — GENERATE ONE COMPLETE, VALID JSON OBJECT
========================================================================
Once the user answers, return ONLY a single valid JSON object matching this exact schema (you may wrap it in a single \`\`\`json ... \`\`\` block):

{
  "title": "Compelling Magazine Title",
  "subtitle": "Concise editorial deck or edition subtitle (1 sentence)",
  "category": "Travel | Mathematics | Architecture | Science | Business | Engineering | History | Culture | Design",
  "settings": {
    "columns": 2,
    "typeface": "georgia",
    "fontSizePt": 11.5,
    "paperStock": "white",
    "backgroundColor": "#fbfaf6",
    "accentColor": "#1f5c44",
    "editionMark": "Magazine",
    "coverKicker": "A Case Archive Edition"
  },
  "manuscript": "[Image 1: cover]\\n\\n# Main Feature Title\\n\\nOctober 18, 2026\\n\\nRich multi-page manuscript text...",
  "images": [
    {
      "id": 1,
      "filename": "cover-artwork.jpg",
      "placement": "cover",
      "caption": "Short caption describing the cover",
      "prompt": "Portrait A4 (2:3) high-resolution photography or illustration prompt for the full-bleed cover"
    },
    {
      "id": 2,
      "filename": "inline-figure.jpg",
      "placement": "inline",
      "caption": "Concise editorial caption printed directly beneath the floated inline figure",
      "prompt": "Detailed visual prompt for this inline photo or diagram"
    },
    {
      "id": 3,
      "filename": "full-bleed-interlude.jpg",
      "placement": "full-page",
      "caption": "Full-bleed visual interlude between chapters",
      "prompt": "Portrait A4 (2:3) edge-to-edge full-bleed photograph or diagram brief"
    }
  ]
}

========================================================================
COMPLETE STUDIO TOOLKIT & ALLOWED OPTIONS
========================================================================
1. SETTINGS OPTIONS:
   - "columns": 1 (Classic journal) or 2 (Sequential magazine flow)
   - "typeface":
       * "georgia"      -> Georgia · Editorial serif (best for magazines & essays)
       * "times"        -> Times · Classic book (best for math & academic papers)
       * "avenir"       -> Avenir · Clean journal (best for modern design & business)
       * "courier"      -> Courier · Field typewriter (best for field logs & dossiers)
       * "handwritten"  -> Bradley Hand · Handwritten (best for personal diaries)
   - "fontSizePt": number from 8 to 24 (recommended: 11–12 pt for dense magazines, 10.5–11.5 pt for 2-column math papers)
   - "paperStock":
       * "white"        -> Crisp cotton white paper with micro-grain
       * "original"     -> Warm vintage parchment paper
       * "squared"      -> 7mm × 7mm architectural grid notebook
       * "tinted"       -> Solid custom paper tint using "backgroundColor"
   - "backgroundColor": any hex color (e.g. "#fbfaf6", "#f4ead5", "#eef5f0", "#edf3f8")
   - "accentColor": any rich heading/rule hex color (e.g. "#1f5c44", "#9d4f30", "#1e3a5f", "#7c2d3e")
   - "editionMark": short right-aligned running header label (e.g. "Magazine", "Math Monograph", "Field Journal", "Visual Essay")
   - "coverKicker": uppercase kicker line shown above the title on a full-bleed cover page

2. MANUSCRIPT SYNTAX TOKENS (AUTOMATICALLY PARSED & PAGINATED):
   - Full-bleed Cover Page (optional, must be the very first line):
       [Image 1: cover]
   - Main Article Title:
       # Heading One
   - Major Section Heading:
       ## Heading Two
   - Subheading:
       ### Heading Three
   - Standalone Date Header (renders with editorial underline):
       September 14, 2024
   - Body Paragraphs:
       Separated by a blank line ("\\n\\n"). Paragraphs automatically flow across columns and split cleanly across A4 pages with zero clipping.
   - Inline Formatting:
       **bold**, *italic*, \`inline code\`
   - Inline LaTeX Math (KaTeX):
       $E = mc^2$, $\\vec{u} \\cdot \\vec{v} = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta$, $\\mathbb{R}^3$
   - Display LaTeX Formula Block (must be on its own line):
       $$\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)$$
   - Editorial Pull Quote (left accent bar, italic):
       > A memorable quote, theorem takeaway, or field observation.
   - Bullet List (each item on its own line):
       - First structured point
       - Second structured point
   - Inline Right-Floated Figure (text wraps cleanly beside it, prints caption underneath):
       [Image 2]
   - Full-Bleed A4 Photo Page (edge-to-edge full page, starts fresh text page after):
       [Image 3: full page]
   - Full-Page Fitted Diagram (keeps clean margins, ideal for technical charts):
       [Image 4: full page contain]
   - Manual Hard Page Break (optional; use sparingly so pages stay full):
       [Page break]

========================================================================
PAGE DENSITY & EDITORIAL QUALITY RULES (CRITICAL!)
========================================================================
- NEVER write thin, half-empty pages! Every text page should feel like a real published magazine:
    * 1-column A4 (12 pt) holds ~420–480 words per full page.
    * 2-column A4 (11–12 pt) holds ~520–620 words per full page.
    * For a 3-page text feature (+ Cover + 1 Full-Bleed spread = 5 pages total), write ~1,500–2,000 words of substantive prose, pull quotes, lists, and/or math derivations.
- Do NOT put [Page break] after short sections — let the continuous pagination engine pack both columns naturally from top to bottom. Only use [Image N: full page] between major chapters as a deliberate visual interlude.
- Every [Image N] marker in "manuscript" MUST have a matching object in the "images" array with the same numeric "id".
- Leave "dataUrl" omitted or "" in the JSON — the user uploads or replaces photos directly in the Studio's Images tab using your "prompt" brief.

========================================================================
STRICT JSON ESCAPING RULES
========================================================================
- Escape all LaTeX backslashes as DOUBLE backslashes inside JSON strings:
    "\\\\frac{a}{b}", "\\\\int_{0}^{\\\\infty}", "\\\\mathbb{R}^n", "\\\\vec{u}", "\\\\sqrt{x}"
- Use "\\n\\n" between paragraphs and blocks inside "manuscript".
- Never include unescaped double quotes inside JSON strings or trailing commas.
`;
}

export interface ParsedMagazineJson {
  title: string;
  subtitle: string;
  category: string;
  settings: MagazineSettings;
  content: MagazineContent;
}

export function parseMagazineJsonInput(rawText: string): ParsedMagazineJson {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('JSON must be an object with title, settings, and manuscript.');
  }

  const title =
    typeof parsed.title === 'string' && parsed.title.trim()
      ? parsed.title.trim()
      : 'Imported Magazine';
  const subtitle = typeof parsed.subtitle === 'string' ? parsed.subtitle.trim() : '';
  const category = typeof parsed.category === 'string' && parsed.category.trim()
    ? parsed.category.trim()
    : 'Editorial';

  const settings = normalizeMagazineSettings(
    (parsed.settings as Partial<MagazineSettings>) ||
      (parsed.doc_settings as Partial<MagazineSettings>) ||
      {}
  );

  const manuscript =
    typeof parsed.manuscript === 'string'
      ? parsed.manuscript
      : parsed.blocks && typeof (parsed.blocks as Record<string, unknown>).manuscript === 'string'
        ? String((parsed.blocks as Record<string, unknown>).manuscript)
        : '';

  if (!manuscript.trim()) {
    throw new Error('JSON must include a non-empty "manuscript" string.');
  }

  const rawImages = Array.isArray(parsed.images)
    ? parsed.images
    : parsed.blocks && Array.isArray((parsed.blocks as Record<string, unknown>).images)
      ? ((parsed.blocks as Record<string, unknown>).images as unknown[])
      : [];

  const content = normalizeMagazineContent({ manuscript, images: rawImages });

  return { title, subtitle, category, settings, content };
}
