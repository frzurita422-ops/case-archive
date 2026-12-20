import type {
  PdfBlock,
  PdfDocumentRow,
  PdfDocumentSettings,
  PdfFontFamily,
  PdfHeaderStyle,
  PdfImageSize,
  PdfTemplateId,
} from '@/types/saas';

export interface PdfTemplatePreset {
  id: PdfTemplateId;
  label: string;
  icon: string;
  description: string;
  category: string;
  defaultSettings: Required<PdfDocumentSettings>;
}

export const PDF_TEMPLATES: readonly PdfTemplatePreset[] = [
  {
    id: 'magazine',
    label: 'Editorial Magazine',
    icon: '📰',
    description: '2-column feature layout with drop-cap leads, pull quotes, and full-bleed visuals.',
    category: 'Magazine',
    defaultSettings: {
      columns: 2,
      orientation: 'portrait',
      pageSize: 'letter',
      headerStyle: 'centered',
      fontFamily: 'editorial-serif',
      fontSizePt: 11,
      accentColor: '#166534',
      showPageNumbers: true,
      showDate: true,
    },
  },
  {
    id: 'research',
    label: 'Academic Research Paper',
    icon: '🔬',
    description: 'Classic 2-column journal typography with abstract callout, tables, and references.',
    category: 'Research',
    defaultSettings: {
      columns: 2,
      orientation: 'portrait',
      pageSize: 'letter',
      headerStyle: 'academic',
      fontFamily: 'classic-times',
      fontSizePt: 10,
      accentColor: '#1e3a8a',
      showPageNumbers: true,
      showDate: true,
    },
  },
  {
    id: 'booklet',
    label: 'Visual Photo Booklet',
    icon: '🖼️',
    description: 'Edge-to-edge full-bleed photography spreads paired with crisp editorial captions.',
    category: 'Booklet',
    defaultSettings: {
      columns: 1,
      orientation: 'portrait',
      pageSize: 'letter',
      headerStyle: 'dark-banner',
      fontFamily: 'clean-sans',
      fontSizePt: 11,
      accentColor: '#0f172a',
      showPageNumbers: true,
      showDate: false,
    },
  },
  {
    id: 'cv',
    label: 'Executive CV / Resume',
    icon: '💼',
    description: 'Structured career profile with clean header, role entries, and sharp dividers.',
    category: 'CV / Resume',
    defaultSettings: {
      columns: 1,
      orientation: 'portrait',
      pageSize: 'letter',
      headerStyle: 'cv-clean',
      fontFamily: 'clean-sans',
      fontSizePt: 10,
      accentColor: '#0f766e',
      showPageNumbers: false,
      showDate: false,
    },
  },
  {
    id: 'whitepaper',
    label: 'Modern Whitepaper',
    icon: '📑',
    description: 'Executive briefing with accent stripe header, key callouts, and structured tables.',
    category: 'Whitepaper',
    defaultSettings: {
      columns: 1,
      orientation: 'portrait',
      pageSize: 'letter',
      headerStyle: 'accent-bar',
      fontFamily: 'humanist-sans',
      fontSizePt: 11,
      accentColor: '#9a3412',
      showPageNumbers: true,
      showDate: true,
    },
  },
  {
    id: 'monograph',
    label: 'Minimal Monograph',
    icon: '📖',
    description: 'Literary long-form essay with generous whitespace and refined serif pacing.',
    category: 'Monograph',
    defaultSettings: {
      columns: 1,
      orientation: 'portrait',
      pageSize: 'a4',
      headerStyle: 'editorial',
      fontFamily: 'editorial-serif',
      fontSizePt: 12,
      accentColor: '#4c1d95',
      showPageNumbers: true,
      showDate: true,
    },
  },
];

export const PDF_HEADER_STYLES: readonly { id: PdfHeaderStyle; label: string }[] = [
  { id: 'editorial', label: 'Classic Editorial' },
  { id: 'centered', label: 'Centered Magazine' },
  { id: 'accent-bar', label: 'Left Accent Stripe' },
  { id: 'dark-banner', label: 'Full-Bleed Dark Banner' },
  { id: 'academic', label: 'Academic Paper' },
  { id: 'cv-clean', label: 'Minimal CV Header' },
];

export const PDF_FONT_FAMILIES: readonly { id: PdfFontFamily; label: string; css: string }[] = [
  {
    id: 'editorial-serif',
    label: 'Editorial Serif (Georgia)',
    css: "Georgia, 'Iowan Old Style', 'Times New Roman', serif",
  },
  {
    id: 'clean-sans',
    label: 'Clean Sans (Inter / System)',
    css: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  {
    id: 'classic-times',
    label: 'Academic Times',
    css: "'Times New Roman', Times, Georgia, serif",
  },
  {
    id: 'humanist-sans',
    label: 'Modern Humanist',
    css: "'Trebuchet MS', 'Segoe UI', Roboto, Helvetica, sans-serif",
  },
  {
    id: 'mono-tech',
    label: 'Technical Mono',
    css: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  },
];

export const PDF_ACCENT_PALETTE: readonly { hex: string; label: string }[] = [
  { hex: '#166534', label: 'Forest Sage' },
  { hex: '#1e3a8a', label: 'Academic Navy' },
  { hex: '#0f172a', label: 'Obsidian Slate' },
  { hex: '#0f766e', label: 'Executive Teal' },
  { hex: '#9a3412', label: 'Editorial Terracotta' },
  { hex: '#4c1d95', label: 'Deep Plum' },
  { hex: '#9f1239', label: 'Crimson Ink' },
  { hex: '#92400e', label: 'Warm Ochre' },
];

export const PDF_IMAGE_SIZES: readonly { id: PdfImageSize; label: string; hint: string }[] = [
  { id: 'small', label: 'Small (Compact)', hint: '38% width — ideal for inline figures & thumbnails' },
  { id: 'medium', label: 'Medium (Balanced)', hint: '68% width — centered editorial visual' },
  { id: 'large', label: 'Large (Content Width)', hint: '100% inside page margins' },
  { id: 'full-bleed', label: 'Full Bleed (Edge-to-Edge)', hint: '0 margin — stretches edge-to-edge across the PDF' },
];

export function getPdfTemplate(id?: PdfTemplateId | string): PdfTemplatePreset {
  return PDF_TEMPLATES.find((t) => t.id === id) || PDF_TEMPLATES[0];
}

export function getPdfFontCss(id?: PdfFontFamily): string {
  return (PDF_FONT_FAMILIES.find((f) => f.id === id) || PDF_FONT_FAMILIES[0]).css;
}

export function resolvePdfSettings(
  template?: PdfTemplateId,
  overrides?: PdfDocumentSettings
): Required<PdfDocumentSettings> {
  const base = getPdfTemplate(template).defaultSettings;
  return {
    columns: overrides?.columns === 2 ? 2 : overrides?.columns === 1 ? 1 : base.columns,
    orientation: overrides?.orientation || base.orientation,
    pageSize: overrides?.pageSize || base.pageSize,
    headerStyle: overrides?.headerStyle || base.headerStyle,
    fontFamily: overrides?.fontFamily || base.fontFamily,
    fontSizePt: overrides?.fontSizePt ?? base.fontSizePt,
    accentColor: overrides?.accentColor || base.accentColor,
    showPageNumbers: overrides?.showPageNumbers ?? base.showPageNumbers,
    showDate: overrides?.showDate ?? base.showDate,
  };
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render safe inline formatting for **bold**, *italic*, __underline__, ==highlight==, and `code`.
 */
export function formatPdfInlineHtml(input: string): string {
  const safe = escapeHtml(input || '');
  return safe
    .replace(/`([^`]+)`/g, '<code class="pdf-inline-code">$1</code>')
    .replace(/==(.+?)==/g, '<mark class="pdf-inline-mark">$1</mark>')
    .replace(/__(.+?)__/g, '<u>$1</u>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}

/**
 * Compress an uploaded image File into a crisp JPEG/PNG data URL suitable for Supabase & PDF printing.
 */
export function compressPdfImageFile(
  file: File,
  maxDimension = 1600,
  quality = 0.86
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const src = String(reader.result || '');
      if (file.type === 'image/svg+xml') {
        resolve(src);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Engineered AI Generator Prompt for Case Archive PDF Creator Studio.
 */
export const PDF_CREATOR_GENERATOR_PROMPT = `You are an expert Editorial Art Director, Research Publication Designer, and Document Writer for the "Case Archive — PDF Creator Studio" web application.

======================================================================
HOW THIS WORKFLOW WORKS (CRITICAL — READ FIRST)
======================================================================
Your job is to create a publication-grade document (Magazine Feature, Photo Booklet, Academic Research Paper, Executive CV / Resume, Modern Whitepaper, or Minimal Monograph) formatted as ONE strictly valid **JSON file** so the user can import it directly into **Case Archive → PDF Creator → + Import JSON**, upload any requested photos right into the pre-built image slots (including Full-Bleed edge-to-edge photos!), edit live in the studio, and download a print-ready PDF.

======================================================================
STEP 1: MANDATORY ADAPTIVE INTERVIEW (DO NOT OUTPUT JSON YET!)
======================================================================
Before writing the JSON document, ask the user these concise calibration questions (tell them: "Reply with short answers/letters, or say 'use defaults' and I'll pick smart defaults automatically"):

1. Document Style & Template:
   - (A) Editorial Magazine Feature (2-column, drop-cap lead, pull quotes, rich photography) [Default]
   - (B) Academic Research Paper (2-column journal style, abstract callout, data tables, references)
   - (C) Visual Photo Booklet (1-column, full-bleed edge-to-edge hero & gallery spreads with captions)
   - (D) Executive CV / Resume (clean header, structured role entries, bullet achievements, skills)
   - (E) Modern Whitepaper / Business Report (left accent header, callouts, tables)
   - (F) Minimal Monograph / Long-Form Essay
2. Target Length & Depth:
   - (A) Short & Crisp (1–2 pages)
   - (B) Standard Feature (3–5 pages) [Default]
   - (C) Deep Dive / Full Issue (6–10 pages)
   - (D) Comprehensive Monograph (10+ pages)
3. Topic, Audience & Language:
   - What is the exact topic (or role/background for a CV), who is the reader, and what language should the document be written in? (Default: English)
4. Layout & Typography Preferences:
   - Columns: 1-Column or 2-Column? Orientation: Portrait [Default] or Landscape? Any preferred tone or accent color?
5. Photos & Visual Slots (IMPORTANT!):
   - Do you want to upload your own photos into this document?
   - If YES: How many photo slots should I include (e.g., 2–6), and should any be **Full Bleed** (edge-to-edge across the entire PDF page), **Large**, **Medium**, or **Small**?
   - If NO: Tell me "no photos" and I will focus purely on typography, callouts, pull quotes, tables, and crisp dividers.

======================================================================
STEP 2: EDITORIAL DESIGN & BLOCK RULES
======================================================================
- Use rich inline formatting inside text strings: \`**bold**\`, \`*italic*\`, \`__underline__\`, \`==highlight==\`, and \`\\\`code\\\`\`.
- Mix block types purposefully so the printed PDF looks genuinely typeset:
  - \`heading\` (\`level\`: 1 | 2 | 3)
  - \`paragraph\` (set \`"dropCap": true\` on the opening magazine paragraph!)
  - \`bullets\` / \`numbered\` (\`items\`: string[])
  - \`quote\` (\`text\`, \`subtitle\` for attribution)
  - \`callout\` (\`title\`, \`text\` — great for Abstracts, Key Takeaways, or Sidebars)
  - \`image\` (\`imageSize\`: \`"small"\` | \`"medium"\` | \`"large"\` | \`"full-bleed"\`, \`title\`, \`imageDescription\` telling the user what photo to upload, and \`caption\` printed under the image! Leave \`"imageUrl": ""\` so the PDF Creator Studio automatically shows an upload slot for the user!)
  - \`divider\` (\`dividerStyle\`: \`"solid"\` | \`"double"\` | \`"dotted"\` | \`"accent-short"\`)
  - \`cv-entry\` (\`title\` = Role/Degree, \`subtitle\` = Organization, \`meta\` = Dates/Location, \`text\` = Summary)
  - \`table\` (\`title\`, \`columns\`: string[], \`rows\`: string[][])
  - \`page-break\` (use sparingly when starting a fresh spread or cover transition)
- For 2-column layouts (\`columns: 2\`), set \`"spanFull": true\` on major section headings, full-width tables, or callouts you want spanning across both columns. \`"full-bleed"\` images automatically span edge-to-edge!

======================================================================
STEP 3: EXACT JSON OUTPUT SCHEMA (STRICT .JSON FILE)
======================================================================
Once the user answers your follow-up questions, output ONLY ONE strictly valid JSON object (downloadable .json file if supported, and/or inside one single \`\`\`json ... \`\`\` code block — double quotes, valid UTF-8, no comments, no trailing commas):

{
  "title": "Document Title",
  "subtitle": "Compelling deck or subtitle",
  "author": "Author or Organization Name",
  "category": "Magazine | Research | Booklet | CV / Resume | Whitepaper | Monograph",
  "template": "magazine",
  "doc_settings": {
    "columns": 2,
    "orientation": "portrait",
    "pageSize": "letter",
    "headerStyle": "centered",
    "fontFamily": "editorial-serif",
    "fontSizePt": 11,
    "accentColor": "#166534",
    "showPageNumbers": true,
    "showDate": true
  },
  "blocks": [
    {
      "id": "b1",
      "type": "image",
      "imageSize": "full-bleed",
      "title": "Opening Hero Spread",
      "imageDescription": "Wide architectural street view at golden hour with warm light and clean skyline",
      "caption": "Fig 1. Full-bleed opening spread establishing mood and scale.",
      "imageUrl": ""
    },
    {
      "id": "b2",
      "type": "paragraph",
      "dropCap": true,
      "text": "Opening lead paragraph with **bold emphasis** and *editorial inflection*."
    },
    {
      "id": "b3",
      "type": "heading",
      "level": 2,
      "text": "Section Heading"
    },
    {
      "id": "b4",
      "type": "quote",
      "text": "Great design removes friction until only the idea remains.",
      "subtitle": "Editorial Note"
    }
  ]
}

After the JSON block, add one brief line reminding the user to paste or upload the JSON into **Case Archive → PDF Creator → + Import JSON** to attach their photos and export the PDF.`;

function renderSingleBlockHtml(block: PdfBlock, accentColor: string): string {
  const align = block.align ? `text-align:${block.align};` : '';
  const sizeOverride = block.fontSizePt ? `font-size:${block.fontSizePt}pt;` : '';

  switch (block.type) {
    case 'heading': {
      const lvl = block.level || 2;
      const tag = lvl === 1 ? 'h1' : lvl === 3 ? 'h3' : 'h2';
      return `<${tag} class="pdf-h${lvl}" style="${align}${sizeOverride}">${formatPdfInlineHtml(block.text || '')}</${tag}>`;
    }
    case 'paragraph': {
      const cls = block.dropCap ? 'pdf-p pdf-dropcap' : 'pdf-p';
      return `<p class="${cls}" style="${align}${sizeOverride}">${formatPdfInlineHtml(block.text || '')}</p>`;
    }
    case 'bullets': {
      const items = (block.items || [])
        .map((it) => `<li>${formatPdfInlineHtml(it)}</li>`)
        .join('');
      return `<ul class="pdf-list" style="${align}${sizeOverride}">${items}</ul>`;
    }
    case 'numbered': {
      const items = (block.items || [])
        .map((it) => `<li>${formatPdfInlineHtml(it)}</li>`)
        .join('');
      return `<ol class="pdf-list" style="${align}${sizeOverride}">${items}</ol>`;
    }
    case 'quote': {
      return `
        <blockquote class="pdf-quote" style="${align}${sizeOverride}">
          <p>${formatPdfInlineHtml(block.text || '')}</p>
          ${block.subtitle ? `<cite>— ${escapeHtml(block.subtitle)}</cite>` : ''}
        </blockquote>`;
    }
    case 'callout': {
      return `
        <aside class="pdf-callout" style="border-left-color:${accentColor};${align}${sizeOverride}">
          ${block.title ? `<div class="pdf-callout-title">${escapeHtml(block.title)}</div>` : ''}
          <div class="pdf-callout-body">${formatPdfInlineHtml(block.text || '')}</div>
        </aside>`;
    }
    case 'divider': {
      const style = block.dividerStyle || 'solid';
      return `<hr class="pdf-divider pdf-divider-${style}" />`;
    }
    case 'cv-entry': {
      return `
        <div class="pdf-cv-entry">
          <div class="pdf-cv-top">
            <div>
              <div class="pdf-cv-role">${escapeHtml(block.title || '')}</div>
              ${block.subtitle ? `<div class="pdf-cv-org">${escapeHtml(block.subtitle)}</div>` : ''}
            </div>
            ${block.meta ? `<div class="pdf-cv-meta">${escapeHtml(block.meta)}</div>` : ''}
          </div>
          ${block.text ? `<p class="pdf-cv-desc">${formatPdfInlineHtml(block.text)}</p>` : ''}
        </div>`;
    }
    case 'table': {
      const cols = (block.columns || []).map((c) => `<th>${escapeHtml(c)}</th>`).join('');
      const rows = (block.rows || [])
        .map(
          (r) =>
            `<tr>${r.map((cell) => `<td>${formatPdfInlineHtml(cell)}</td>`).join('')}</tr>`
        )
        .join('');
      return `
        <div class="pdf-table-wrap">
          ${block.title ? `<div class="pdf-table-title">${escapeHtml(block.title)}</div>` : ''}
          <table class="pdf-table">
            ${cols ? `<thead><tr>${cols}</tr></thead>` : ''}
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    }
    case 'image': {
      const size = block.imageSize || 'large';
      const hasImg = Boolean(block.imageUrl && block.imageUrl.trim());
      const imgTag = hasImg
        ? `<img src="${escapeHtml(block.imageUrl!)}" alt="${escapeHtml(block.title || block.caption || 'Document visual')}" />`
        : `<div class="pdf-img-placeholder">
             <div class="pdf-img-ph-title">${escapeHtml(block.title || 'Photo Slot')}</div>
             <div class="pdf-img-ph-desc">${escapeHtml(block.imageDescription || 'Upload an image in PDF Creator Studio to fill this slot.')}</div>
           </div>`;
      return `
        <figure class="pdf-figure pdf-img-${size}" style="${align}">
          ${imgTag}
          ${block.caption ? `<figcaption class="pdf-figcaption">${formatPdfInlineHtml(block.caption)}</figcaption>` : ''}
        </figure>`;
    }
    case 'page-break':
      return `<div class="pdf-page-break"></div>`;
    default:
      return '';
  }
}

function renderDocumentHeaderHtml(
  doc: PdfDocumentRow,
  settings: Required<PdfDocumentSettings>
): string {
  const dateLabel = settings.showDate
    ? new Date(doc.updated_at || Date.now()).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';
  const metaBits = [doc.category, doc.author, dateLabel].filter(Boolean);
  const metaHtml = metaBits.length
    ? `<div class="pdf-header-meta">${metaBits.map((m) => `<span>${escapeHtml(m)}</span>`).join('<span class="pdf-dot">·</span>')}</div>`
    : '';

  if (settings.headerStyle === 'dark-banner') {
    return `
      <header class="pdf-header pdf-header-dark-banner" style="background:${settings.accentColor};">
        <div class="pdf-header-inner">
          ${metaHtml}
          <h1 class="pdf-doc-title">${escapeHtml(doc.title)}</h1>
          ${doc.subtitle ? `<p class="pdf-doc-subtitle">${escapeHtml(doc.subtitle)}</p>` : ''}
        </div>
      </header>`;
  }

  return `
    <div class="pdf-band">
      <header class="pdf-header pdf-header-${settings.headerStyle}">
        ${metaHtml}
        <h1 class="pdf-doc-title">${escapeHtml(doc.title)}</h1>
        ${doc.subtitle ? `<p class="pdf-doc-subtitle">${escapeHtml(doc.subtitle)}</p>` : ''}
      </header>
    </div>`;
}

/**
 * Open a print-ready full-bleed PDF view for the given PdfDocumentRow.
 */
export function openPdfDocumentPrint(doc: PdfDocumentRow): void {
  const win = window.open('', '_blank', 'width=1020,height=840');
  if (!win) {
    window.alert('Please allow pop-ups in your browser to export the PDF.');
    return;
  }

  const settings = resolvePdfSettings(doc.template, doc.doc_settings);
  const fontCss = getPdfFontCss(settings.fontFamily);
  const pageSpec = `${settings.pageSize === 'a4' ? 'A4' : 'letter'} ${settings.orientation}`;

  // Group consecutive normal blocks into flow bands so full-bleed images, spanFull blocks,
  // and explicit page-breaks render cleanly edge-to-edge even in 2-column layouts.
  const segmentsHtml: string[] = [];
  let flowBuffer: string[] = [];

  const flushFlow = () => {
    if (flowBuffer.length === 0) return;
    segmentsHtml.push(
      `<section class="pdf-band ${settings.columns === 2 ? 'pdf-two-col' : 'pdf-one-col'}">${flowBuffer.join('\n')}</section>`
    );
    flowBuffer = [];
  };

  for (const block of doc.blocks || []) {
    if (block.type === 'page-break') {
      flushFlow();
      segmentsHtml.push('<div class="pdf-page-break"></div>');
    } else if (block.type === 'image' && block.imageSize === 'full-bleed') {
      flushFlow();
      segmentsHtml.push(
        `<section class="pdf-full-bleed-band">${renderSingleBlockHtml(block, settings.accentColor)}</section>`
      );
    } else if (block.spanFull && settings.columns === 2) {
      flushFlow();
      segmentsHtml.push(
        `<section class="pdf-band pdf-one-col">${renderSingleBlockHtml(block, settings.accentColor)}</section>`
      );
    } else {
      flowBuffer.push(renderSingleBlockHtml(block, settings.accentColor));
    }
  }
  flushFlow();

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(doc.title)} — PDF Export</title>
  <style>
    @page {
      size: ${pageSpec};
      margin: 0;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #e5e7eb;
      color: #18181b;
      font-family: ${fontCss};
      font-size: ${settings.fontSizePt}pt;
      line-height: 1.58;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .pdf-toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: #18181b;
      color: #fafafa;
      padding: 10px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 13px;
    }
    .pdf-toolbar button {
      background: ${settings.accentColor};
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 7px 14px;
      font-weight: 700;
      cursor: pointer;
    }
    .pdf-sheet {
      max-width: ${settings.orientation === 'landscape' ? '11in' : '8.5in'};
      min-height: ${settings.orientation === 'landscape' ? '8.5in' : '11in'};
      margin: 22px auto 48px;
      background: #ffffff;
      box-shadow: 0 12px 36px rgba(0,0,0,0.16);
      padding-bottom: 0.55in;
    }
    .pdf-band {
      padding: 0.24in 0.65in;
    }
    .pdf-band:first-child {
      padding-top: 0.58in;
    }
    .pdf-two-col {
      column-count: 2;
      column-gap: 0.34in;
    }
    .pdf-full-bleed-band {
      width: 100%;
      margin: 0.14in 0;
      padding: 0;
      break-inside: avoid;
    }
    .pdf-page-break {
      page-break-before: always;
      break-before: page;
      height: 0.45in;
    }

    /* Header Styles */
    .pdf-header-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      align-items: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: ${settings.accentColor};
      margin-bottom: 8px;
    }
    .pdf-dot { opacity: 0.5; }
    .pdf-doc-title {
      margin: 0 0 8px;
      font-size: 26pt;
      line-height: 1.12;
      letter-spacing: -0.02em;
      color: #111827;
    }
    .pdf-doc-subtitle {
      margin: 0;
      font-size: 12pt;
      line-height: 1.45;
      color: #4b5563;
    }
    .pdf-header-editorial {
      border-bottom: 2px solid #18181b;
      padding-bottom: 16px;
    }
    .pdf-header-centered {
      text-align: center;
      border-top: 3px solid ${settings.accentColor};
      border-bottom: 1px solid #d4d4d8;
      padding: 16px 0 18px;
    }
    .pdf-header-centered .pdf-header-meta {
      justify-content: center;
    }
    .pdf-header-accent-bar {
      border-left: 6px solid ${settings.accentColor};
      padding-left: 16px;
    }
    .pdf-header-dark-banner {
      width: 100%;
      color: #ffffff;
      padding: 0.6in 0.65in 0.52in;
      margin-bottom: 0.12in;
    }
    .pdf-header-dark-banner .pdf-header-meta { color: rgba(255,255,255,0.82); }
    .pdf-header-dark-banner .pdf-doc-title { color: #ffffff; }
    .pdf-header-dark-banner .pdf-doc-subtitle { color: rgba(255,255,255,0.88); }
    .pdf-header-academic {
      text-align: center;
      border-bottom: 1.5px solid #18181b;
      padding-bottom: 14px;
    }
    .pdf-header-academic .pdf-header-meta { justify-content: center; color: #374151; }
    .pdf-header-academic .pdf-doc-title { font-size: 20pt; }
    .pdf-header-cv-clean {
      border-bottom: 2.5px solid ${settings.accentColor};
      padding-bottom: 12px;
    }
    .pdf-header-cv-clean .pdf-doc-title { font-size: 22pt; margin-bottom: 4px; }

    /* Blocks */
    .pdf-h1 {
      font-size: 18pt;
      line-height: 1.2;
      margin: 14px 0 7px;
      color: #111827;
      break-after: avoid;
    }
    .pdf-h2 {
      font-size: 13.5pt;
      line-height: 1.25;
      margin: 14px 0 6px;
      color: ${settings.accentColor};
      break-after: avoid;
    }
    .pdf-h3 {
      font-size: 11.5pt;
      line-height: 1.3;
      margin: 10px 0 4px;
      color: #1f2937;
      break-after: avoid;
    }
    .pdf-p {
      margin: 0 0 10px;
      orphans: 3;
      widows: 3;
    }
    .pdf-dropcap::first-letter {
      float: left;
      font-size: 3.4em;
      line-height: 0.82;
      padding-right: 8px;
      padding-top: 4px;
      font-weight: 700;
      color: ${settings.accentColor};
    }
    .pdf-list {
      margin: 0 0 10px;
      padding-left: 20px;
    }
    .pdf-list li {
      margin-bottom: 4px;
    }
    .pdf-quote {
      margin: 12px 0;
      padding: 10px 14px;
      border-left: 3.5px solid ${settings.accentColor};
      background: #f9fafb;
      font-style: italic;
      font-size: 1.08em;
      color: #1f2937;
      break-inside: avoid;
    }
    .pdf-quote p { margin: 0 0 4px; }
    .pdf-quote cite {
      display: block;
      font-style: normal;
      font-size: 0.82em;
      font-weight: 700;
      color: ${settings.accentColor};
    }
    .pdf-callout {
      margin: 12px 0;
      padding: 11px 14px;
      border-left: 4px solid ${settings.accentColor};
      background: #f8fafc;
      border-radius: 0 6px 6px 0;
      break-inside: avoid;
    }
    .pdf-callout-title {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 8.5pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: ${settings.accentColor};
      margin-bottom: 4px;
    }
    .pdf-divider {
      border: none;
      margin: 14px 0;
      break-inside: avoid;
    }
    .pdf-divider-solid { border-top: 1px solid #d4d4d8; }
    .pdf-divider-double { border-top: 3px double #a1a1aa; }
    .pdf-divider-dotted { border-top: 1.5px dotted #a1a1aa; }
    .pdf-divider-accent-short {
      border-top: 3px solid ${settings.accentColor};
      width: 64px;
      margin-left: 0;
    }
    .pdf-cv-entry {
      margin: 0 0 11px;
      break-inside: avoid;
    }
    .pdf-cv-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
    }
    .pdf-cv-role { font-weight: 700; color: #111827; font-size: 1.05em; }
    .pdf-cv-org { color: ${settings.accentColor}; font-weight: 600; font-size: 0.94em; }
    .pdf-cv-meta { font-size: 0.86em; color: #52525b; white-space: nowrap; }
    .pdf-cv-desc { margin: 4px 0 0; color: #27272a; }
    .pdf-table-wrap {
      margin: 12px 0;
      break-inside: avoid;
    }
    .pdf-table-title {
      font-size: 9pt;
      font-weight: 700;
      color: #374151;
      margin-bottom: 5px;
    }
    .pdf-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9em;
    }
    .pdf-table th {
      text-align: left;
      background: ${settings.accentColor};
      color: #fff;
      padding: 6px 8px;
      font-weight: 700;
    }
    .pdf-table td {
      padding: 6px 8px;
      border-bottom: 1px solid #e4e4e7;
    }
    .pdf-table tr:nth-child(even) td { background: #fafafa; }

    /* Images (Small, Medium, Large, Full-Bleed) */
    .pdf-figure {
      margin: 12px 0;
      break-inside: avoid;
    }
    .pdf-figure img {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 4px;
    }
    .pdf-img-small { width: 42%; margin-left: auto; margin-right: auto; }
    .pdf-img-medium { width: 72%; margin-left: auto; margin-right: auto; }
    .pdf-img-large { width: 100%; }
    .pdf-img-full-bleed {
      width: 100%;
      margin: 0;
    }
    .pdf-img-full-bleed img {
      width: 100%;
      border-radius: 0;
      max-height: 6.2in;
      object-fit: cover;
    }
    .pdf-img-full-bleed .pdf-figcaption {
      padding: 8px 0.65in 4px;
    }
    .pdf-figcaption {
      margin-top: 6px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 8.5pt;
      color: #52525b;
      line-height: 1.4;
    }
    .pdf-img-placeholder {
      border: 1.5px dashed #a1a1aa;
      background: #f4f4f5;
      padding: 28px 18px;
      text-align: center;
      border-radius: 6px;
    }
    .pdf-img-full-bleed .pdf-img-placeholder {
      border-radius: 0;
      border-left: none;
      border-right: none;
      padding: 46px 24px;
    }
    .pdf-img-ph-title { font-weight: 700; color: #27272a; margin-bottom: 4px; }
    .pdf-img-ph-desc { font-size: 9pt; color: #52525b; }
    .pdf-inline-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.9em;
      background: #f4f4f5;
      padding: 1px 4px;
      border-radius: 3px;
    }
    .pdf-inline-mark {
      background: #fef08a;
      color: #18181b;
      padding: 0 3px;
      border-radius: 2px;
    }
    @media print {
      html, body { background: #ffffff; }
      .pdf-toolbar { display: none !important; }
      .pdf-sheet {
        max-width: none;
        min-height: 0;
        margin: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="pdf-toolbar">
    <span><strong>${escapeHtml(doc.title)}</strong> · ${settings.columns}-Col · ${settings.orientation.toUpperCase()} · Full-Bleed Print Ready</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>
  <article class="pdf-sheet">
    ${renderDocumentHeaderHtml(doc, settings)}
    ${segmentsHtml.join('\n')}
  </article>
  <script>
    window.addEventListener('load', function() {
      setTimeout(function() { window.print(); }, 250);
    });
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
