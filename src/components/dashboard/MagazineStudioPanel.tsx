'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import 'katex/dist/katex.min.css';
import type {
  MagazineImageSlot,
  MagazinePaperStock,
  MagazineRow,
  MagazineSettings,
  MagazineTypeface,
} from '@/types/saas';
import {
  ACCENT_COLOR_SWATCHES,
  BG_COLOR_SWATCHES,
  DEFAULT_MAGAZINE_SETTINGS,
  MAGAZINE_SHEET_CSS,
  PAPER_STOCK_OPTIONS,
  SAMPLE_MAGAZINE_MANUSCRIPT,
  SAMPLE_MAGAZINE_TITLE,
  TYPEFACE_OPTIONS,
  buildMagazineAiPrompt,
  buildStandaloneMagazineHtml,
  composeMagazineSheets,
  countWords,
  getTypefaceCss,
  normalizeMagazineContent,
  normalizeMagazineSettings,
  parseMagazineJsonInput,
  renderSheetInnerHtml,
  slugifyTitle,
  type ComposedSheet,
} from '@/lib/magazineUtils';

interface MagazineStudioPanelProps {
  magazines: MagazineRow[];
  onRefresh: () => Promise<void>;
  onBanner: (b: { type: 'ok' | 'error'; text: string } | null) => void;
}

const TABLE_PAGE_SIZE = 10;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function MagazineStudioPanel({
  magazines,
  onRefresh,
  onBanner,
}: MagazineStudioPanelProps) {
  // Directory state
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [dirPage, setDirPage] = useState(1);
  const [showImportJson, setShowImportJson] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Active Magazine Studio state
  const [activeMag, setActiveMag] = useState<MagazineRow | null>(null);
  const [editorTab, setEditorTab] = useState<'write' | 'images' | 'page'>('write');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('Editorial');
  const [manuscript, setManuscript] = useState('');
  const [images, setImages] = useState<MagazineImageSlot[]>([]);
  const [settings, setSettings] = useState<MagazineSettings>(DEFAULT_MAGAZINE_SETTINGS);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Preview state
  const [sheets, setSheets] = useState<ComposedSheet[]>([
    { kind: 'text', columnsHtml: ['', ''] },
  ]);
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [zoomPct, setZoomPct] = useState(65);
  const [dragOver, setDragOver] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const paperUploadRef = useRef<HTMLInputElement | null>(null);

  // Compose A4 sheets whenever manuscript, images, settings, or title changes
  useEffect(() => {
    if (!activeMag) return;
    const timer = window.setTimeout(() => {
      const composed = composeMagazineSheets(manuscript, images, settings, title);
      setSheets(composed);
      setCurrentPageIdx((prev) => Math.min(prev, Math.max(0, composed.length - 1)));
    }, 60);
    return () => window.clearTimeout(timer);
  }, [activeMag, manuscript, images, settings, title]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All Categories']);
    magazines.forEach((m) => {
      if (m.category) set.add(m.category);
    });
    return Array.from(set);
  }, [magazines]);

  const filteredMagazines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return magazines.filter((m) => {
      if (categoryFilter !== 'All Categories' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        (m.subtitle || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q)
      );
    });
  }, [magazines, search, categoryFilter]);

  const totalDirPages = Math.max(1, Math.ceil(filteredMagazines.length / TABLE_PAGE_SIZE));
  const safeDirPage = Math.min(dirPage, totalDirPages);
  const pagedMagazines = filteredMagazines.slice(
    (safeDirPage - 1) * TABLE_PAGE_SIZE,
    safeDirPage * TABLE_PAGE_SIZE
  );

  const openMagazine = (mag: MagazineRow) => {
    const normSettings = normalizeMagazineSettings(mag.doc_settings);
    const normContent = normalizeMagazineContent(mag.blocks);
    setActiveMag(mag);
    setTitle(mag.title);
    setSubtitle(mag.subtitle || '');
    setCategory(mag.category || 'Editorial');
    setSettings(normSettings);
    setManuscript(normContent.manuscript);
    setImages(normContent.images);
    setCurrentPageIdx(0);
    setEditorTab('write');
    setDirty(false);
  };

  const handleDownloadPrompt = () => {
    const promptText = buildMagazineAiPrompt(
      activeMag ? title : SAMPLE_MAGAZINE_TITLE,
      activeMag ? settings : DEFAULT_MAGAZINE_SETTINGS
    );
    const blob = new Blob([promptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document-studio-ai-prompt.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onBanner({ type: 'ok', text: 'Downloaded document-studio-ai-prompt.txt.' });
  };

  const handleCreateNew = async () => {
    setBusy(true);
    onBanner(null);
    try {
      const res = await fetch('/api/magazines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Untitled Document',
          subtitle: 'Continuous A4 Edition',
          category: 'Editorial',
          doc_settings: DEFAULT_MAGAZINE_SETTINGS,
          blocks: {
            manuscript: SAMPLE_MAGAZINE_MANUSCRIPT,
            images: [],
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.item) {
        onBanner({ type: 'error', text: json.error || 'Could not create document.' });
        return;
      }
      await onRefresh();
      openMagazine(json.item as MagazineRow);
      onBanner({ type: 'ok', text: 'Created new document draft.' });
    } finally {
      setBusy(false);
    }
  };

  const handleImportJson = async () => {
    if (!jsonInput.trim()) {
      onBanner({ type: 'error', text: 'Paste a document JSON object first.' });
      return;
    }
    setBusy(true);
    onBanner(null);
    try {
      const parsed = parseMagazineJsonInput(jsonInput);
      const res = await fetch('/api/magazines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: parsed.title,
          subtitle: parsed.subtitle,
          category: parsed.category,
          doc_settings: parsed.settings,
          blocks: parsed.content,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.item) {
        onBanner({ type: 'error', text: json.error || 'Could not save imported document.' });
        return;
      }
      setJsonInput('');
      setShowImportJson(false);
      await onRefresh();
      openMagazine(json.item as MagazineRow);
      onBanner({
        type: 'ok',
        text: `Imported "${parsed.title}" (${countWords(parsed.content.manuscript)} words, ${parsed.content.images.length} image slots).`,
      });
    } catch (err) {
      onBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Invalid magazine JSON.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMagazine = async (mag: MagazineRow) => {
    if (!window.confirm(`Delete "${mag.title}" permanently?`)) return;
    setBusyId(mag.id);
    onBanner(null);
    try {
      const res = await fetch(`/api/magazines?id=${encodeURIComponent(mag.id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) {
        onBanner({ type: 'error', text: json.error || 'Could not delete magazine.' });
        return;
      }
      await onRefresh();
      onBanner({ type: 'ok', text: `Deleted "${mag.title}".` });
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveActive = async () => {
    if (!activeMag) return;
    setSaving(true);
    onBanner(null);
    try {
      const res = await fetch('/api/magazines', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeMag.id,
          title,
          subtitle,
          category,
          doc_settings: settings,
          blocks: { manuscript, images },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.item) {
        onBanner({ type: 'error', text: json.error || 'Could not save document.' });
        return;
      }
      setActiveMag(json.item as MagazineRow);
      setDirty(false);
      await onRefresh();
      onBanner({ type: 'ok', text: 'Document saved to your private workspace.' });
    } finally {
      setSaving(false);
    }
  };

  const insertAtCursor = (snippet: string, prependTop = false) => {
    if (prependTop) {
      const stripped = manuscript.replace(/^\[Image\s+\d+\s*:\s*cover\]\s*\n*/i, '');
      setManuscript(`${snippet}\n\n${stripped}`);
      setDirty(true);
      setCurrentPageIdx(0);
      return;
    }
    const ta = textareaRef.current;
    if (ta) {
      const start = ta.selectionStart ?? manuscript.length;
      const end = ta.selectionEnd ?? manuscript.length;
      const before = manuscript.slice(0, start);
      const after = manuscript.slice(end);
      const prefix = before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : '';
      const suffix = after && !after.startsWith('\n') ? '\n\n' : '';
      const next = `${before}${prefix}${snippet}${suffix}${after}`;
      setManuscript(next);
      setDirty(true);
      window.setTimeout(() => {
        ta.focus();
        const pos = start + prefix.length + snippet.length;
        ta.setSelectionRange(pos, pos);
      }, 20);
    } else {
      setManuscript((prev) => `${prev.trimEnd()}\n\n${snippet}\n\n`);
      setDirty(true);
    }
  };

  const handleUploadImages = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;
    const maxId = images.reduce((acc, im) => Math.max(acc, im.id), 0);
    const added: MagazineImageSlot[] = [];
    for (let idx = 0; idx < files.length; idx += 1) {
      const file = files[idx];
      const dataUrl = await readFileAsDataUrl(file);
      added.push({
        id: maxId + idx + 1,
        filename: file.name,
        dataUrl,
        caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        placement: 'inline',
      });
    }
    setImages((prev) => [...prev, ...added]);
    setDirty(true);
    onBanner({
      type: 'ok',
      text: `Added ${added.length} image${added.length > 1 ? 's' : ''} to your library.`,
    });
  };

  const handleReplaceSlotImage = async (slotId: number, file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const dataUrl = await readFileAsDataUrl(file);
    setImages((prev) =>
      prev.map((im) =>
        im.id === slotId
          ? { ...im, filename: file.name, dataUrl }
          : im
      )
    );
    setDirty(true);
    onBanner({ type: 'ok', text: `Uploaded photo into Image ${slotId}.` });
  };

  const handleUploadCustomPaper = async (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const dataUrl = await readFileAsDataUrl(file);
    setSettings((prev) => ({
      ...prev,
      paperStock: 'custom',
      customPaperImage: dataUrl,
    }));
    setDirty(true);
    onBanner({ type: 'ok', text: 'Custom A4 paper stock applied.' });
  };

  const handleDownloadHtml = () => {
    const composed = composeMagazineSheets(manuscript, images, settings, title);
    const html = buildStandaloneMagazineHtml(title, settings, composed, false);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyTitle(title)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onBanner({ type: 'ok', text: `Downloaded ${slugifyTitle(title)}.html.` });
  };

  const handleQuickDownloadPdf = (mag: MagazineRow) => {
    const s = normalizeMagazineSettings(mag.doc_settings);
    const c = normalizeMagazineContent(mag.blocks);
    const composed = composeMagazineSheets(c.manuscript, c.images, s, mag.title);
    const html = buildStandaloneMagazineHtml(mag.title, s, composed, true);
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      return;
    }
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handleOpenPrintPdf = () => {
    const composed = composeMagazineSheets(manuscript, images, settings, title);
    const html = buildStandaloneMagazineHtml(title, settings, composed, true);
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      return;
    }
    // Popup blocker fallback: open via Blob URL
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  // ===================== LIVE STUDIO VIEW =====================
  if (activeMag) {
    const safePageIdx = Math.min(currentPageIdx, Math.max(0, sheets.length - 1));
    const currentSheet = sheets[safePageIdx] ?? { kind: 'text', columnsHtml: [''] };
    const sheetInnerHtml = renderSheetInnerHtml(
      currentSheet,
      safePageIdx,
      sheets.length,
      title,
      settings
    );
    const fontCss = getTypefaceCss(settings.typeface);
    const numCols = settings.columns === 2 ? 2 : 1;
    const scale = zoomPct / 100;
    const scaledWidthPx = Math.round(794 * scale);
    const scaledHeightPx = Math.round(1123 * scale);

    const sheetClassName =
      currentSheet.kind === 'cover'
        ? 'sheet-page full-sheet cover-sheet'
        : currentSheet.kind === 'full-page'
          ? `sheet-page full-sheet ${currentSheet.fit === 'contain' ? 'contain-image' : ''}`
          : `sheet-page text-sheet paper-${settings.paperStock}`;

    const sheetStyle: React.CSSProperties = {
      ['--doc-font' as string]: fontCss,
      ['--doc-size' as string]: `${settings.fontSizePt}pt`,
      ['--doc-columns' as string]: String(numCols),
      ['--doc-accent' as string]: settings.accentColor || '#1f5c44',
      ['--paper-bg' as string]: settings.backgroundColor || '#fbfaf6',
      ...(currentSheet.kind === 'text' &&
      settings.paperStock === 'custom' &&
      settings.customPaperImage
        ? { backgroundImage: `url(${settings.customPaperImage})` }
        : {}),
    };

    return (
      <div className="mag-studio-root">
        <style>{MAGAZINE_SHEET_CSS}</style>

        {/* Studio Top Action Bar */}
        <article className="paper-card mag-studio-topbar">
          <div className="mag-studio-topbar-left">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (dirty && !window.confirm('Discard unsaved changes and return to directory?')) {
                  return;
                }
                setActiveMag(null);
              }}
            >
              ← Back
            </button>
            <input
              type="text"
              className="saas-input mag-title-input"
              aria-label="Document title"
              placeholder="Untitled document..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
            />
          </div>

          <div className="mag-studio-topbar-right">
            <span className="mag-save-indicator">
              {saving ? 'Saving…' : dirty ? 'Unsaved changes' : 'Saved'}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleDownloadPrompt}
              title="Download AI Generator Prompt"
            >
              ↓ Prompt
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={saving}
              onClick={() => void handleSaveActive()}
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleDownloadHtml}
            >
              Download HTML
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleOpenPrintPdf}
            >
              Download PDF
            </button>
          </div>
        </article>

        {/* Two-Pane Split Workspace */}
        <div className="mag-split-grid">
          {/* LEFT PANE: Editor Tabs (WRITE | IMAGES | PAGE) */}
          <section className="paper-card mag-editor-pane" aria-label="Magazine editor">
            <div className="mag-tab-bar" role="tablist" aria-label="Editor panels">
              <button
                type="button"
                role="tab"
                aria-selected={editorTab === 'write'}
                className={`mag-tab-btn ${editorTab === 'write' ? 'is-active' : ''}`}
                onClick={() => setEditorTab('write')}
              >
                Write
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editorTab === 'images'}
                className={`mag-tab-btn ${editorTab === 'images' ? 'is-active' : ''}`}
                onClick={() => setEditorTab('images')}
              >
                Images <span className="mag-tab-count">{images.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editorTab === 'page'}
                className={`mag-tab-btn ${editorTab === 'page' ? 'is-active' : ''}`}
                onClick={() => setEditorTab('page')}
              >
                Page
              </button>
            </div>

            <div className="mag-editor-body">
              {/* TAB 1: WRITE */}
              {editorTab === 'write' && (
                <div className="mag-write-pane">
                  <div className="mag-section-head">
                    <div>
                      <span className="micro-label">CONTINUOUS MANUSCRIPT</span>
                      <p className="saas-muted" style={{ margin: '2px 0 0', fontSize: '12px' }}>
                        Paste the whole story. Pages &amp; columns compose automatically with zero clipping.
                      </p>
                    </div>
                    <span className="mag-word-pill">{countWords(manuscript)} words</span>
                  </div>

                  <textarea
                    ref={textareaRef}
                    className="saas-textarea mag-manuscript-area"
                    aria-label="Continuous magazine manuscript"
                    placeholder={
                      'Begin writing here…\n# Main title\n## Section heading\nSeptember 14, 2024\n\nPaste as much text as you like. Use $E=mc^2$ for inline math or $$...$$ for display formulas.'
                    }
                    value={manuscript}
                    onChange={(e) => {
                      setManuscript(e.target.value);
                      setDirty(true);
                    }}
                  />

                  <div className="mag-markers-box">
                    <span className="micro-label">PAGE MARKERS &amp; MATH</span>
                    <div className="mag-markers-grid">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => insertAtCursor('## New section')}
                      >
                        ## Section
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => insertAtCursor('[Page break]')}
                      >
                        [ ] Page break
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          insertAtCursor(
                            '$$\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)$$'
                          )
                        }
                      >
                        ∑ Formula $$
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          insertAtCursor('> A memorable pull quote or key takeaway.')
                        }
                      >
                        &ldquo; Quote
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          insertAtCursor('- First key point\n- Second key point')
                        }
                      >
                        • Bullets
                      </button>
                    </div>
                    <p className="saas-muted" style={{ margin: '8px 0 0', fontSize: '11.5px' }}>
                      No overflow limit. Paragraphs split cleanly across columns and pages. Supports inline <code>$...$</code> and display <code>$$...$$</code> LaTeX formulas.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 2: IMAGES */}
              {editorTab === 'images' && (
                <div className="mag-images-pane">
                  <div>
                    <span className="micro-label">NUMBERED IMAGE LIBRARY</span>
                    <p className="saas-muted" style={{ margin: '2px 0 10px', fontSize: '12px' }}>
                      Upload once, then place any image inline, as a full-bleed A4 page, or as a magazine cover.
                    </p>
                  </div>

                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      void handleUploadImages(e.target.files);
                      e.target.value = '';
                    }}
                  />

                  <button
                    type="button"
                    className={`mag-dropzone ${dragOver ? 'is-dragover' : ''}`}
                    onClick={() => uploadInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      void handleUploadImages(e.dataTransfer.files);
                    }}
                  >
                    <strong>+ Add document images</strong>
                    <span>Click to browse or drag &amp; drop photos here</span>
                  </button>

                  {images.length === 0 ? (
                    <div className="mag-empty-hint">
                      Uploaded images receive sequential numbers (<code>[Image 1]</code>,{' '}
                      <code>[Image 2]</code>, …) with one-click <strong>Inline · right</strong>,{' '}
                      <strong>Full page (bleed)</strong>, and <strong>Cover</strong> placement.
                    </div>
                  ) : (
                    <div className="mag-image-list">
                      {images.map((img) => (
                        <article key={img.id} className="mag-image-card">
                          <div className="mag-image-card-top">
                            <div className="mag-image-thumb-wrap">
                              {img.dataUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={img.dataUrl}
                                  alt={img.caption || img.filename}
                                  className="mag-image-thumb"
                                />
                              ) : (
                                <label className="mag-image-placeholder-upload">
                                  <span>Upload</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    style={{ display: 'none' }}
                                    onChange={(e) => {
                                      void handleReplaceSlotImage(
                                        img.id,
                                        e.target.files?.[0] ?? null
                                      );
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                              )}
                              <span className="mag-image-num-badge">{img.id}</span>
                            </div>

                            <div className="mag-image-meta">
                              <div className="mag-image-meta-row">
                                <strong className="mag-image-name">{img.filename}</strong>
                                <button
                                  type="button"
                                  className="mag-image-remove"
                                  aria-label={`Remove image ${img.id}`}
                                  title="Remove image"
                                  onClick={() => {
                                    setImages((prev) => prev.filter((x) => x.id !== img.id));
                                    setDirty(true);
                                  }}
                                >
                                  ×
                                </button>
                              </div>
                              <code className="mag-token-hint">[Image {img.id}]</code>
                              <input
                                type="text"
                                className="saas-input mag-caption-input"
                                placeholder="Caption (printed under inline figure)..."
                                value={img.caption || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setImages((prev) =>
                                    prev.map((x) =>
                                      x.id === img.id ? { ...x, caption: val } : x
                                    )
                                  );
                                  setDirty(true);
                                }}
                              />
                              {img.prompt && !img.dataUrl && (
                                <p className="mag-image-brief">Brief: {img.prompt}</p>
                              )}
                            </div>
                          </div>

                          <div className="mag-image-actions">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                insertAtCursor(`[Image ${img.id}]`);
                                onBanner({ type: 'ok', text: `Inserted [Image ${img.id}] inline.` });
                              }}
                            >
                              Inline · right
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                insertAtCursor(`[Image ${img.id}: full page]`);
                                onBanner({
                                  type: 'ok',
                                  text: `Inserted [Image ${img.id}: full page] (full bleed).`,
                                });
                              }}
                            >
                              Full page
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                insertAtCursor(`[Image ${img.id}: cover]`, true);
                                onBanner({
                                  type: 'ok',
                                  text: `Set Image ${img.id} as full-bleed Cover.`,
                                });
                              }}
                            >
                              Cover
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: PAGE */}
              {editorTab === 'page' && (
                <div className="mag-page-pane">
                  {/* Text Layout */}
                  <div className="mag-ctrl-group">
                    <span className="micro-label">TEXT LAYOUT</span>
                    <div className="mag-layout-toggle-grid">
                      <button
                        type="button"
                        className={`mag-choice-card ${settings.columns === 1 ? 'is-active' : ''}`}
                        onClick={() => {
                          setSettings((p) => ({ ...p, columns: 1 }));
                          setDirty(true);
                        }}
                      >
                        <strong>Single column</strong>
                        <span>Classic journal page</span>
                      </button>
                      <button
                        type="button"
                        className={`mag-choice-card ${settings.columns === 2 ? 'is-active' : ''}`}
                        onClick={() => {
                          setSettings((p) => ({ ...p, columns: 2 }));
                          setDirty(true);
                        }}
                      >
                        <strong>Two columns</strong>
                        <span>Sequential magazine flow</span>
                      </button>
                    </div>
                  </div>

                  {/* Typeface */}
                  <div className="mag-ctrl-group">
                    <label className="micro-label" htmlFor="mag-typeface-select">
                      TYPEFACE
                    </label>
                    <select
                      id="mag-typeface-select"
                      className="saas-select"
                      value={settings.typeface}
                      onChange={(e) => {
                        setSettings((p) => ({
                          ...p,
                          typeface: e.target.value as MagazineTypeface,
                        }));
                        setDirty(true);
                      }}
                    >
                      {TYPEFACE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Text Size */}
                  <div className="mag-ctrl-group">
                    <div className="mag-ctrl-row-head">
                      <label className="micro-label" htmlFor="mag-fontsize-num">
                        TEXT SIZE (PT)
                      </label>
                      <input
                        id="mag-fontsize-num"
                        type="number"
                        min={8}
                        max={24}
                        step={0.5}
                        className="saas-input mag-size-num"
                        value={settings.fontSizePt}
                        onChange={(e) => {
                          const val = Math.min(24, Math.max(8, Number(e.target.value) || 12));
                          setSettings((p) => ({ ...p, fontSizePt: val }));
                          setDirty(true);
                        }}
                      />
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={24}
                      step={0.5}
                      value={settings.fontSizePt}
                      onChange={(e) => {
                        setSettings((p) => ({ ...p, fontSizePt: Number(e.target.value) }));
                        setDirty(true);
                      }}
                      style={{ width: '100%', accentColor: 'var(--accent, #1f5c44)' }}
                    />
                  </div>

                  {/* Paper Stock */}
                  <div className="mag-ctrl-group">
                    <span className="micro-label">PAPER STOCK</span>
                    <input
                      ref={paperUploadRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        void handleUploadCustomPaper(e.target.files?.[0] ?? null);
                        e.target.value = '';
                      }}
                    />
                    <div className="mag-paper-grid">
                      {PAPER_STOCK_OPTIONS.map((stock) => {
                        const isCustomUpload = stock.id === 'custom';
                        return (
                          <button
                            key={stock.id}
                            type="button"
                            className={`mag-paper-swatch swatch-${stock.id} ${
                              settings.paperStock === stock.id ? 'is-active' : ''
                            }`}
                            onClick={() => {
                              if (isCustomUpload) {
                                paperUploadRef.current?.click();
                              } else {
                                setSettings((p) => ({
                                  ...p,
                                  paperStock: stock.id as MagazinePaperStock,
                                }));
                                setDirty(true);
                              }
                            }}
                          >
                            <span
                              className={`mag-paper-preview preview-${stock.id}`}
                              style={
                                stock.id === 'tinted'
                                  ? { background: settings.backgroundColor || '#fbfaf6' }
                                  : stock.id === 'custom' && settings.customPaperImage
                                    ? {
                                        backgroundImage: `url(${settings.customPaperImage})`,
                                        backgroundSize: 'cover',
                                        backgroundPosition: 'center',
                                      }
                                    : undefined
                              }
                            >
                              {isCustomUpload && !settings.customPaperImage ? '+' : ''}
                            </span>
                            <strong>{stock.label}</strong>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Background Color & Accent Color */}
                  <div className="mag-ctrl-group">
                    <span className="micro-label">BACKGROUND COLOR</span>
                    <div className="mag-swatch-row">
                      {BG_COLOR_SWATCHES.map((sw) => (
                        <button
                          key={sw.color}
                          type="button"
                          title={sw.label}
                          aria-label={`Background ${sw.label}`}
                          className={`mag-color-dot ${
                            settings.paperStock === 'tinted' &&
                            settings.backgroundColor === sw.color
                              ? 'is-active'
                              : ''
                          }`}
                          style={{ background: sw.color }}
                          onClick={() => {
                            setSettings((p) => ({
                              ...p,
                              paperStock: 'tinted',
                              backgroundColor: sw.color,
                            }));
                            setDirty(true);
                          }}
                        />
                      ))}
                      <input
                        type="color"
                        aria-label="Custom background color"
                        title="Pick any background color"
                        value={settings.backgroundColor || '#fbfaf6'}
                        onChange={(e) => {
                          setSettings((p) => ({
                            ...p,
                            paperStock: 'tinted',
                            backgroundColor: e.target.value,
                          }));
                          setDirty(true);
                        }}
                        className="mag-color-picker"
                      />
                    </div>
                  </div>

                  <div className="mag-ctrl-group">
                    <span className="micro-label">HEADING &amp; ACCENT COLOR</span>
                    <div className="mag-swatch-row">
                      {ACCENT_COLOR_SWATCHES.map((sw) => (
                        <button
                          key={sw.color}
                          type="button"
                          title={sw.label}
                          aria-label={`Accent ${sw.label}`}
                          className={`mag-color-dot ${
                            settings.accentColor === sw.color ? 'is-active' : ''
                          }`}
                          style={{ background: sw.color }}
                          onClick={() => {
                            setSettings((p) => ({ ...p, accentColor: sw.color }));
                            setDirty(true);
                          }}
                        />
                      ))}
                      <input
                        type="color"
                        aria-label="Custom accent color"
                        title="Pick any accent color"
                        value={settings.accentColor || '#1f5c44'}
                        onChange={(e) => {
                          setSettings((p) => ({ ...p, accentColor: e.target.value }));
                          setDirty(true);
                        }}
                        className="mag-color-picker"
                      />
                    </div>
                  </div>

                  {/* Edition Mark & Cover Kicker */}
                  <div className="mag-ctrl-2col">
                    <label className="saas-field">
                      <span className="micro-label">EDITION MARK</span>
                      <input
                        type="text"
                        className="saas-input"
                        value={settings.editionMark || ''}
                        onChange={(e) => {
                          setSettings((p) => ({ ...p, editionMark: e.target.value }));
                          setDirty(true);
                        }}
                      />
                    </label>
                    <label className="saas-field">
                      <span className="micro-label">COVER KICKER</span>
                      <input
                        type="text"
                        className="saas-input"
                        value={settings.coverKicker || ''}
                        onChange={(e) => {
                          setSettings((p) => ({ ...p, coverKicker: e.target.value }));
                          setDirty(true);
                        }}
                      />
                    </label>
                  </div>

                  {/* Draft Management */}
                  <div className="mag-draft-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        if (!window.confirm('Replace current manuscript with the sample?')) return;
                        setTitle(SAMPLE_MAGAZINE_TITLE);
                        setManuscript(SAMPLE_MAGAZINE_MANUSCRIPT);
                        setDirty(true);
                      }}
                    >
                      Restore sample
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        if (!window.confirm('Clear all manuscript text in this magazine?')) return;
                        setManuscript('');
                        setDirty(true);
                      }}
                    >
                      Reset journal
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* RIGHT PANE: PRESS SHEET LIVE A4 PREVIEW */}
          <section className="paper-card mag-preview-pane" aria-label="Paginated magazine preview">
            <div className="mag-press-bar">
              <span className="micro-label">PRESS SHEET</span>

              <div className="mag-press-pager">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safePageIdx <= 0}
                  onClick={() => setCurrentPageIdx((p) => Math.max(0, p - 1))}
                  aria-label="Previous page"
                >
                  ‹
                </button>
                <span className="mag-press-page-label">
                  Page {safePageIdx + 1} / {sheets.length}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safePageIdx >= sheets.length - 1}
                  onClick={() => setCurrentPageIdx((p) => Math.min(sheets.length - 1, p + 1))}
                  aria-label="Next page"
                >
                  ›
                </button>
              </div>

              <div className="mag-press-zoom">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={zoomPct <= 40}
                  onClick={() => setZoomPct((z) => Math.max(40, z - 10))}
                  aria-label="Zoom out"
                >
                  −
                </button>
                <span className="mag-zoom-val">{zoomPct}%</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={zoomPct >= 140}
                  onClick={() => setZoomPct((z) => Math.min(140, z + 10))}
                  aria-label="Zoom in"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mag-press-canvas">
              <div
                className="mag-sheet-stage"
                style={{ width: `${scaledWidthPx}px`, height: `${scaledHeightPx}px` }}
              >
                <article
                  className={sheetClassName}
                  style={{
                    ...sheetStyle,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                  }}
                  dangerouslySetInnerHTML={{ __html: sheetInnerHtml }}
                />
              </div>
            </div>

            <div className="mag-press-status">
              <span>A4 · 210 × 297 MM</span>
              <span>
                {sheets.length} {sheets.length === 1 ? 'PAGE' : 'PAGES'} COMPOSED · NO TEXT CLIPPED
              </span>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ===================== DIRECTORY VIEW =====================
  return (
    <article className="paper-card">
      <div className="card-band">
        <div>
          <span className="micro-label">WORK · PDF DOCUMENT CREATOR</span>
          <strong style={{ display: 'block', fontSize: '15px' }}>
            My Documents ({magazines.length})
          </strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleDownloadPrompt}
          >
            ↓ Document Prompt
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowImportJson((v) => !v)}
          >
            {showImportJson ? '✕ Close Import' : '+ Import JSON'}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={busy}
            onClick={() => void handleCreateNew()}
          >
            + New Document
          </button>
        </div>
      </div>

      <div className="card-body">
        {showImportJson && (
          <div className="mag-import-box">
            <div style={{ marginBottom: '8px' }}>
              <span className="micro-label">IMPORT AI-GENERATED DOCUMENT JSON</span>
              <p className="saas-muted" style={{ margin: '2px 0 0', fontSize: '12.5px' }}>
                Download the Document Prompt above, run it in any AI, and paste the returned JSON below.
              </p>
            </div>
            <textarea
              className="saas-textarea"
              style={{ height: '160px', minHeight: '160px' }}
              placeholder='{"title": "My Document", "settings": {"columns": 2}, "manuscript": "# Heading\n\n...", "images": []}'
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setShowImportJson(false);
                  setJsonInput('');
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={busy}
                onClick={() => void handleImportJson()}
              >
                {busy ? 'Importing…' : 'Validate & Open Studio'}
              </button>
            </div>
          </div>
        )}

        {/* Side-by-side Search + Category Filter */}
        <div className="mag-dir-filter-row">
          <input
            type="search"
            className="saas-input mag-dir-search"
            placeholder="Search documents by title, subtitle, or category…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setDirPage(1);
            }}
          />
          <select
            className="saas-select mag-dir-select"
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setDirPage(1);
            }}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {pagedMagazines.length === 0 ? (
          <p className="saas-muted">
            No documents yet. Click <strong>+ New Document</strong> or <strong>+ Import JSON</strong> to start composing.
          </p>
        ) : (
          <div className="saas-table-wrap">
            <table className="saas-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Category</th>
                  <th>Layout &amp; Paper</th>
                  <th>Words</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedMagazines.map((mag) => {
                  const s = normalizeMagazineSettings(mag.doc_settings);
                  const c = normalizeMagazineContent(mag.blocks);
                  const words = countWords(c.manuscript);
                  return (
                    <tr key={mag.id}>
                      <td>
                        <strong style={{ display: 'block', color: 'var(--ink-primary)' }}>
                          {mag.title}
                        </strong>
                        {mag.subtitle && (
                          <span className="saas-muted" style={{ fontSize: '12px' }}>
                            {mag.subtitle}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="saas-chip">{mag.category || 'Editorial'}</span>
                      </td>
                      <td style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                        {s.columns === 2 ? '2-Col' : '1-Col'} · {s.paperStock} · {s.fontSizePt}pt
                      </td>
                      <td style={{ fontVariantNumeric: 'tabular-nums', fontSize: '13px' }}>
                        {words}
                      </td>
                      <td>
                        <div className="saas-actions-cell">
                          <button
                            type="button"
                            className="saas-icon-btn"
                            title="Open Document Studio"
                            aria-label={`Open ${mag.title}`}
                            onClick={() => openMagazine(mag)}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="saas-icon-btn"
                            title="Download PDF"
                            aria-label={`Download PDF for ${mag.title}`}
                            onClick={() => handleQuickDownloadPdf(mag)}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="saas-icon-btn is-danger"
                            title="Delete Document"
                            aria-label={`Delete ${mag.title}`}
                            disabled={busyId === mag.id}
                            onClick={() => void handleDeleteMagazine(mag)}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6" />
                              <path d="M14 11v6" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalDirPages > 1 && (
          <div className="mag-dir-pagination">
            <span className="micro-label">
              PAGE {safeDirPage} OF {totalDirPages}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeDirPage <= 1}
                onClick={() => setDirPage((p) => Math.max(1, p - 1))}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeDirPage >= totalDirPages}
                onClick={() => setDirPage((p) => Math.min(totalDirPages, p + 1))}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
