'use client';

import { useRef } from 'react';
import Link from 'next/link';
import type { ThemeId } from '@/types/case';
import type {
  SlideDeckDictionary,
  SlideDecorationId,
  SlideOrientation,
} from '@/types/slides';
import { BrandWordmark } from '@/components/BrandWordmark';
import { SLIDE_DECORATIONS } from '@/lib/slideDecorations';
import { SLIDE_DECK_GENERATOR_PROMPT } from '@/lib/slidePrompts';
import { THEMES, isValidThemeId } from '@/lib/themeManager';
import { copyText, downloadText } from '@/lib/formatters';

interface SlideSetupViewProps {
  theme: ThemeId;
  onSelectTheme: (t: ThemeId) => void;
  rawJson: string;
  onRawJsonChange: (val: string) => void;
  deck: SlideDeckDictionary | null;
  imagesByKey: Record<string, string>;
  skipImages: boolean;
  onToggleSkipImages: (next: boolean) => void;
  globalDecoration: SlideDecorationId;
  onSelectDecoration: (d: SlideDecorationId) => void;
  orientation: SlideOrientation;
  feedback: { kind: 'success' | 'error'; title: string; details?: string[] } | null;
  dragOver: boolean;
  onDragOver: (over: boolean) => void;
  onParseJson: (text: string) => void;
  onLoadLandscapeSample: () => void;
  onLoadPortraitSample: () => void;
  onClear: () => void;
  onUploadSlotImage: (slotId: string, file: File) => void;
  onRemoveSlotImage: (slotId: string) => void;
  onLaunchStudio: () => void;
  onOpenPromptPreview: () => void;
  onToast: (msg: string) => void;
}

export function SlideSetupView({
  theme,
  onSelectTheme,
  rawJson,
  onRawJsonChange,
  deck,
  imagesByKey,
  skipImages,
  onToggleSkipImages,
  globalDecoration,
  onSelectDecoration,
  orientation,
  feedback,
  dragOver,
  onDragOver,
  onParseJson,
  onLoadLandscapeSample,
  onLoadPortraitSample,
  onClear,
  onUploadSlotImage,
  onRemoveSlotImage,
  onLaunchStudio,
  onOpenPromptPreview,
  onToast,
}: SlideSetupViewProps) {
  const jsonFileRef = useRef<HTMLInputElement | null>(null);

  const imageRequests = deck?.image_requests || [];
  const uploadedCount = imageRequests.filter((r) => Boolean(imagesByKey[r.id])).length;
  const allImagesSatisfied =
    imageRequests.length === 0 || skipImages || uploadedCount >= imageRequests.length;

  const answerKeyCount = deck
    ? deck.slides.filter((s) => s.is_answer_slide || s.layout === 'answer_key').length
    : 0;
  const chartCount = deck
    ? deck.slides.filter((s) => s.layout === 'chart_insight').length
    : 0;

  return (
    <main className="home-shell no-print">
      <header className="home-topbar">
        <Link href="/" className="wordmark-link" title="Return to Case Archive home">
          <BrandWordmark title="CASE ARCHIVE" subtitle="SLIDE STUDIO" />
        </Link>
        <div className="career-topbar-actions">
          <select
            className="theme-select-compact"
            aria-label="Color theme"
            value={theme}
            onChange={(e) => {
              if (isValidThemeId(e.target.value)) onSelectTheme(e.target.value);
            }}
          >
            {THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <Link href="/" className="btn btn-secondary btn-sm">
            ← Back to Case Studio
          </Link>
        </div>
      </header>

      <section className="home-hero">
        <span className="serif-italic home-kicker">
          📊 Modular self-study presentation &amp; PDF deck builder
        </span>
        <h1 className="serif-title home-headline">
          Design lessons
          <em>ready to print.</em>
        </h1>
        <p className="home-lead">
          Paste any AI-generated study deck JSON to build crisp, scaffolded presentations for
          languages, STEM, history, or any subject—complete with 17 modular activity layouts,
          paired self-study Answer Key slides, 20 vector decorations, Landscape &amp; Portrait
          modes, and clean 1-slide-per-page PDF export.
        </p>
        <div style={{ marginBottom: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={onLoadLandscapeSample}>
            ▬ Load Landscape Demo (Full-Bleed)
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onLoadPortraitSample}>
            ▮ Load Portrait Demo (Full-Bleed)
          </button>
          <button type="button" className="btn btn-paper btn-sm" onClick={onOpenPromptPreview}>
            Preview Generator Prompt
          </button>
        </div>
        <div className="home-links">
          <span>17 modular slide layouts</span>
          <span>·</span>
          <span>20 print-safe decorations</span>
          <span>·</span>
          <span>Landscape &amp; Portrait Full-Bleed PDF</span>
          <span>·</span>
          <span>Paired self-study Answer Keys</span>
        </div>
      </section>

      <section className="archive-grid">
        {/* Step 0: Generator Prompt Kit */}
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">ENGINEERED PRESENTATION PROMPT</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Step 0 — Copy or download the Study Presentation Generator Prompt
              </strong>
            </div>
            <span className="micro-label">INTERVIEW-DRIVEN · STATELESS</span>
          </div>
          <div className="card-body">
            <div className="prompt-box">
              <div>
                <span className="micro-label">PROMPT · STUDY DECK ARCHITECT</span>
                <h3>Study Presentation &amp; Self-Check Deck Generator Prompt</h3>
                <p>
                  Instructs any AI to interview you first (topic, strict 100% target language or
                  bilingual mode, level, slide count, activity mix, and optional image uploads),
                  enforce anti-overcrowding multi-part readings, pair every graded exercise with an
                  immediate <strong>Answer Key slide</strong>, and leverage emojis,{' '}
                  <code>**bold**</code>, <code>==highlights==</code>, KaTeX math, and vector SVG
                  charts.
                </p>
              </div>
              <div className="prompt-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    void copyText(
                      SLIDE_DECK_GENERATOR_PROMPT,
                      'Slide Deck Generator Prompt',
                      onToast
                    )
                  }
                >
                  Copy prompt
                </button>
                <button
                  type="button"
                  className="btn btn-paper btn-sm"
                  onClick={() => {
                    downloadText(
                      'slide-studio-generator-prompt.txt',
                      SLIDE_DECK_GENERATOR_PROMPT
                    );
                    onToast('Downloaded slide-studio-generator-prompt.txt');
                  }}
                >
                  Download .txt
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={onOpenPromptPreview}
                >
                  Preview
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Step 1: Paste / Upload JSON */}
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">PROTOCOL INPUT · SLIDE DECK JSON</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Step 1 — Paste or drop your presentation JSON
              </strong>
            </div>
            <span className="micro-label">
              {deck ? `${deck.slides.length} SLIDES STAGED` : 'AWAITING INPUT'}
            </span>
          </div>
          <div className="card-body">
            <textarea
              className={`json-textarea ${dragOver ? 'drag-over' : ''}`}
              spellCheck={false}
              value={rawJson}
              onChange={(e) => onRawJsonChange(e.target.value)}
              onDragOver={(e) => {
                e.preventDefault();
                onDragOver(true);
              }}
              onDragLeave={() => onDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                onDragOver(false);
                const f = e.dataTransfer.files?.[0];
                if (!f) return;
                f.text().then((txt) => {
                  onRawJsonChange(txt);
                  onParseJson(txt);
                });
              }}
              placeholder={
                'Paste the raw JSON presentation generated by your AI here, or drag & drop a .json file...\n\n{\n  "deck_meta": { "title": "...", "language": "Spanish", "level": "B1", "default_decoration": "botanical-sage" },\n  "image_requests": [],\n  "slides": [ ...cover, overview_map, warmup, vocab_grid, reading_passage, answer_key, recap, back_cover... ]\n}'
              }
            />
            <div className="setup-toolbar">
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onParseJson(rawJson)}
                >
                  Load &amp; Validate Deck
                </button>
                <label className="btn btn-paper" style={{ cursor: 'pointer' }}>
                  <input
                    ref={jsonFileRef}
                    type="file"
                    accept=".json,application/json,.txt"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      f.text().then((txt) => {
                        onRawJsonChange(txt);
                        onParseJson(txt);
                      });
                      e.target.value = '';
                    }}
                  />
                  Load .json file
                </label>
                <button type="button" className="btn btn-secondary" onClick={onClear}>
                  Clear
                </button>
              </div>
              <span className="micro-label">AUTO-SANITIZES AI JSON · SAVED LOCALLY</span>
            </div>

            {feedback && (
              <div className={`status-banner ${feedback.kind}`}>
                <strong>{feedback.title}</strong>
                {feedback.details && feedback.details.length > 0 && (
                  <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                    {feedback.details.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {deck && (
              <div className="summary-metrics">
                <div className="metric-chip">
                  <span className="micro-label">SLIDES</span>
                  <strong>{deck.slides.length}</strong>
                </div>
                <div className="metric-chip">
                  <span className="micro-label">ANSWER KEYS</span>
                  <strong>{answerKeyCount}</strong>
                </div>
                <div className="metric-chip">
                  <span className="micro-label">LANGUAGE</span>
                  <strong>{deck.deck_meta.language || 'General'}</strong>
                </div>
                <div className="metric-chip">
                  <span className="micro-label">CHARTS / IMAGES</span>
                  <strong>
                    {chartCount} charts · {imageRequests.length} imgs
                  </strong>
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Step 2: Optional Images, Orientation, Decoration & Launch */}
        {deck && (
          <article className="paper-card">
            <div className="card-band">
              <div>
                <span className="micro-label">
                  STEP 2 · OPTIONAL IMAGES, DECORATION &amp; LAUNCH
                </span>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  {deck.deck_meta.title}
                </strong>
              </div>
              {imageRequests.length > 0 && (
                <label className="toggle-row">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={skipImages}
                    onChange={(e) => onToggleSkipImages(e.target.checked)}
                  />
                  <span className="toggle-switch" aria-hidden="true" />
                  <span>Deactivate image requirement</span>
                </label>
              )}
            </div>
            <div className="card-body">
              {imageRequests.length > 0 ? (
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ margin: '0 0 10px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                    This deck requested <strong>{imageRequests.length}</strong> optional image
                    {imageRequests.length === 1 ? '' : 's'}. Upload them below—or flip{' '}
                    <strong>Deactivate image requirement</strong> to use expressive emoji fallbacks
                    instead.
                  </p>
                  <div className="upload-slot-list">
                    {imageRequests.map((slot, idx) => {
                      const imgUrl = imagesByKey[slot.id];
                      return (
                        <div key={slot.id} className="upload-slot">
                          <div className="upload-slot-head">
                            <div>
                              <span className="micro-label">
                                IMAGE {String(idx + 1).padStart(2, '0')} · {slot.id}
                              </span>
                              <strong style={{ display: 'block', fontSize: '14px' }}>
                                {slot.label}
                              </strong>
                            </div>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="btn btn-paper btn-sm"
                                onClick={() =>
                                  void copyText(
                                    slot.generation_prompt,
                                    `Prompt for ${slot.label}`,
                                    onToast
                                  )
                                }
                              >
                                Copy AI Prompt
                              </button>
                              <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp,image/gif"
                                  className="sr-only"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) onUploadSlotImage(slot.id, f);
                                    e.target.value = '';
                                  }}
                                />
                                {imgUrl ? 'Replace' : 'Upload'}
                              </label>
                              {imgUrl && (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => onRemoveSlotImage(slot.id)}
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>
                          <p
                            style={{
                              margin: '6px 0 0',
                              fontSize: '12.5px',
                              color: 'var(--ink-muted)',
                            }}
                          >
                            {slot.generation_prompt}
                          </p>
                          {imgUrl && (
                            <div style={{ marginTop: '8px' }}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={imgUrl}
                                alt={slot.label}
                                style={{
                                  maxHeight: '110px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--border-hairline)',
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p style={{ margin: '0 0 14px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                  Zero external images required — this deck uses rich emojis, inline formatting, and
                  vector visuals. You can still attach images to any slide inside the Studio!
                </p>
              )}

              {/* Locked Predetermined Orientation Readout */}
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  marginBottom: '12px',
                  padding: '9px 12px',
                  borderRadius: '7px',
                  background: 'var(--surface-paper-warm)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <span className="micro-label" style={{ color: 'var(--accent-green)' }}>
                  🔒 LOCKED DECK FORMAT:{' '}
                  {orientation === 'portrait'
                    ? '▮ PORTRAIT 3:4 (680 × 907 PX · LETTER PORTRAIT)'
                    : '▬ LANDSCAPE 16:9 (1020 × 574 PX · LETTER LANDSCAPE)'}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                  Predetermined in Step 1 interview for exact page density
                </span>
              </div>

              <details className="career-theme-drawer">
                <summary className="career-theme-summary">
                  <span className="micro-label">
                    SLIDE DECORATION PRESET (20 DESIGNS):{' '}
                    {SLIDE_DECORATIONS.find((d) => d.id === globalDecoration)?.name.toUpperCase()}
                  </span>
                  <span className="micro-label">CHOOSE DECORATION ▾</span>
                </summary>
                <div className="slides-deco-grid" style={{ marginTop: '12px', maxHeight: '220px' }}>
                  {SLIDE_DECORATIONS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`slides-deco-btn ${globalDecoration === d.id ? 'active' : ''}`}
                      onClick={() => onSelectDecoration(d.id)}
                      title={d.description}
                    >
                      <span
                        className="slides-deco-swatch"
                        style={{ background: d.bg, borderColor: d.border }}
                      >
                        <span
                          className="slides-deco-swatch-bar"
                          style={{ background: d.accent }}
                        />
                      </span>
                      <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {d.name}
                      </span>
                    </button>
                  ))}
                </div>
              </details>

              <div
                className="setup-toolbar"
                style={{
                  marginTop: '20px',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--border-hairline)',
                }}
              >
                <span className="micro-label">
                  {allImagesSatisfied
                    ? `READY · ${deck.slides.length} SLIDES · ${orientation.toUpperCase()}`
                    : `UPLOADED ${uploadedCount}/${imageRequests.length} IMAGES (OR DEACTIVATE REQUIREMENT)`}
                </span>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary" onClick={onClear}>
                    Clear
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!allImagesSatisfied}
                    onClick={onLaunchStudio}
                  >
                    Enter Slide Studio →
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}
      </section>

      <footer className="home-footer">
        <span className="micro-label">CASE ARCHIVE · SLIDE STUDIO</span>
        <span className="micro-label">SCAFFOLD · INSPECT · PRINT TO PDF</span>
      </footer>
    </main>
  );
}
