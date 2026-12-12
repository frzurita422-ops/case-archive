'use client';

import { useRef, useState } from 'react';
import type { SlideDecorationId, SlideItem, SlideLayoutType } from '@/types/slides';
import { SLIDE_DECORATIONS } from '@/lib/slideDecorations';
import { SLIDE_LAYOUTS } from '@/lib/slideParser';

interface SlideEditorPanelProps {
  slide: SlideItem;
  hasImage: boolean;
  onChange: (updated: SlideItem) => void;
  onCloneAsAnswerReplica: () => void;
  onUploadImage: (file: File) => void;
  onRemoveImage: () => void;
  onToast: (msg: string) => void;
}

export function SlideEditorPanel({
  slide,
  hasImage,
  onChange,
  onCloneAsAnswerReplica,
  onUploadImage,
  onRemoveImage,
  onToast,
}: SlideEditorPanelProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const passageRef = useRef<HTMLTextAreaElement | null>(null);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [rawSlideJson, setRawSlideJson] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  const patch = (partial: Partial<SlideItem>) => {
    onChange({ ...slide, ...partial });
  };

  const wrapPassageSelection = (before: string, after: string) => {
    const el = passageRef.current;
    const currentText = (slide.passage_paragraphs || []).join('\n\n');
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? start;
    const selected = currentText.slice(start, end) || 'key phrase';
    const next = currentText.slice(0, start) + before + selected + after + currentText.slice(end);
    patch({
      passage_paragraphs: next
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    });
  };

  const openJsonEditor = () => {
    setRawSlideJson(JSON.stringify(slide, null, 2));
    setJsonError(null);
    setJsonOpen(true);
  };

  const applySlideJson = () => {
    try {
      const parsed = JSON.parse(rawSlideJson) as SlideItem;
      if (!parsed || typeof parsed !== 'object' || typeof parsed.title !== 'string') {
        setJsonError('Slide JSON must be an object with at least a string "title".');
        return;
      }
      onChange({ ...parsed, id: slide.id });
      setJsonError(null);
      setJsonOpen(false);
      onToast('Slide updated from JSON');
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const showPassageField =
    slide.layout === 'reading_passage' || slide.layout === 'reading_comprehension';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div className="slides-field">
        <label htmlFor="sl-ed-layout">Slide Layout Template</label>
        <select
          id="sl-ed-layout"
          className="slides-select"
          value={slide.layout}
          onChange={(e) => patch({ layout: e.target.value as SlideLayoutType })}
        >
          {SLIDE_LAYOUTS.map((l) => (
            <option key={l.type} value={l.type}>
              {l.emoji} {l.label}
            </option>
          ))}
        </select>
      </div>

      <div className="slides-field">
        <label htmlFor="sl-ed-deco">Per-Slide Decoration Override</label>
        <select
          id="sl-ed-deco"
          className="slides-select"
          value={slide.decoration || ''}
          onChange={(e) =>
            patch({
              decoration: e.target.value ? (e.target.value as SlideDecorationId) : undefined,
            })
          }
        >
          <option value="">Use Deck Default</option>
          {SLIDE_DECORATIONS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} ({d.category})
            </option>
          ))}
        </select>
      </div>

      {/* Exact-Replica Answer Slide Controls */}
      <div
        style={{
          padding: '8px 10px',
          borderRadius: '6px',
          background: slide.is_answer_slide ? 'var(--surface-teal)' : 'var(--surface-paper-warm)',
          border: '1px solid var(--border-hairline)',
          display: 'flex',
          flexDirection: 'column',
          gap: '7px',
        }}
      >
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          <input
            type="checkbox"
            checked={Boolean(slide.is_answer_slide)}
            onChange={(e) => patch({ is_answer_slide: e.target.checked })}
          />
          <span>✅ Reveal Answers on This Slide (Exact Replica)</span>
        </label>
        {slide.is_answer_slide ? (
          <input
            className="slides-input"
            value={slide.answer_badge || ''}
            onChange={(e) => patch({ answer_badge: e.target.value })}
            placeholder="Badge (e.g. ✅ ANSWER KEY or ✅ CORRIGÉ)"
          />
        ) : (
          <button
            type="button"
            className="btn btn-paper btn-sm"
            style={{ width: '100%' }}
            onClick={onCloneAsAnswerReplica}
          >
            + Insert Exact-Replica Answer Slide Next
          </button>
        )}
      </div>

      <div className="slides-field">
        <label htmlFor="sl-ed-kicker">Kicker / Section Label</label>
        <input
          id="sl-ed-kicker"
          className="slides-input"
          value={slide.kicker || ''}
          onChange={(e) => patch({ kicker: e.target.value })}
          placeholder="e.g., CORE VOCABULARY"
        />
      </div>

      <div className="slides-field">
        <label htmlFor="sl-ed-title">Slide Title</label>
        <input
          id="sl-ed-title"
          className="slides-input"
          value={slide.title || ''}
          onChange={(e) => patch({ title: e.target.value })}
        />
      </div>

      <div className="slides-field">
        <label htmlFor="sl-ed-subtitle">Subtitle / Prompt Line</label>
        <input
          id="sl-ed-subtitle"
          className="slides-input"
          value={slide.subtitle || ''}
          onChange={(e) => patch({ subtitle: e.target.value })}
          placeholder="Supports **bold** and ==highlight=="
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <div className="slides-field">
          <label htmlFor="sl-ed-emoji">Hero Emoji</label>
          <input
            id="sl-ed-emoji"
            className="slides-input"
            value={slide.hero_emoji || ''}
            onChange={(e) => patch({ hero_emoji: e.target.value })}
            placeholder="⛩️"
          />
        </div>
        <div className="slides-field">
          <label htmlFor="sl-ed-badge">Top / Level Badge</label>
          <input
            id="sl-ed-badge"
            className="slides-input"
            value={slide.badge || ''}
            onChange={(e) => patch({ badge: e.target.value })}
            placeholder="B1 · 40 min"
          />
        </div>
      </div>

      {showPassageField && (
        <div className="slides-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="sl-ed-passage">Reading Paragraphs (blank line = new paragraph)</label>
          </div>
          <div className="slides-format-bar">
            <button
              type="button"
              className="btn btn-paper btn-sm"
              style={{ padding: '3px 8px', fontSize: '11px' }}
              onClick={() => wrapPassageSelection('**', '**')}
              title="Wrap selection in bold"
            >
              <strong>B</strong> Bold
            </button>
            <button
              type="button"
              className="btn btn-paper btn-sm"
              style={{ padding: '3px 8px', fontSize: '11px' }}
              onClick={() => wrapPassageSelection('==', '==')}
              title="Wrap selection in highlight"
            >
              🖍 Highlight
            </button>
            <button
              type="button"
              className="btn btn-paper btn-sm"
              style={{ padding: '3px 8px', fontSize: '11px' }}
              onClick={() => wrapPassageSelection('*', '*')}
              title="Wrap selection in italic"
            >
              <em>I</em> Italic
            </button>
          </div>
          <textarea
            ref={passageRef}
            id="sl-ed-passage"
            className="slides-textarea"
            style={{ minHeight: '110px' }}
            value={(slide.passage_paragraphs || []).join('\n\n')}
            onChange={(e) =>
              patch({
                passage_paragraphs: e.target.value
                  .split(/\n{2,}/)
                  .map((p) => p.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      )}

      {slide.layout === 'grammar_focus' && (
        <>
          <div className="slides-field">
            <label htmlFor="sl-ed-rule">Rule Summary</label>
            <textarea
              id="sl-ed-rule"
              className="slides-textarea"
              value={slide.rule_summary || ''}
              onChange={(e) => patch({ rule_summary: e.target.value })}
            />
          </div>
          <div className="slides-field">
            <label htmlFor="sl-ed-formula">Rule Formula</label>
            <input
              id="sl-ed-formula"
              className="slides-input"
              value={slide.rule_formula || ''}
              onChange={(e) => patch({ rule_formula: e.target.value })}
            />
          </div>
        </>
      )}

      {slide.layout === 'grammar_drill' && (
        <>
          <div className="slides-field">
            <label htmlFor="sl-ed-drill">
              Drill Passage (use [*correct / wrong] for green replica choices)
            </label>
            <textarea
              id="sl-ed-drill"
              className="slides-textarea"
              style={{ minHeight: '96px' }}
              value={slide.drill_passage || ''}
              onChange={(e) => patch({ drill_passage: e.target.value })}
            />
          </div>
          <div className="slides-field">
            <label htmlFor="sl-ed-dtip">Quick Study Tip / Cue</label>
            <input
              id="sl-ed-dtip"
              className="slides-input"
              value={slide.drill_tip || ''}
              onChange={(e) => patch({ drill_tip: e.target.value })}
              placeholder="Helpful hint shown beneath the drill"
            />
          </div>
        </>
      )}

      {slide.layout === 'quote_reflection' && (
        <>
          <div className="slides-field">
            <label htmlFor="sl-ed-quote">Quote / Proverb Text</label>
            <textarea
              id="sl-ed-quote"
              className="slides-textarea"
              value={slide.quote_text || ''}
              onChange={(e) => patch({ quote_text: e.target.value })}
            />
          </div>
          <div className="slides-field">
            <label htmlFor="sl-ed-qtrans">Translation / Meaning</label>
            <input
              id="sl-ed-qtrans"
              className="slides-input"
              value={slide.quote_translation || ''}
              onChange={(e) => patch({ quote_translation: e.target.value })}
            />
          </div>
        </>
      )}

      {/* Optional Per-Slide Image Attachment */}
      <div className="slides-field">
        <label>Slide Image (Optional)</label>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onUploadImage(f);
            e.target.value = '';
          }}
        />
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-paper btn-sm"
            onClick={() => fileRef.current?.click()}
          >
            {hasImage ? 'Replace Image' : 'Upload Image'}
          </button>
          {hasImage && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRemoveImage}>
              Remove Image
            </button>
          )}
        </div>
      </div>

      {/* Advanced Full Slide JSON Editor (edits vocab, questions, answers, charts, etc.) */}
      <div style={{ paddingTop: '6px', borderTop: '1px solid var(--border-hairline)' }}>
        {!jsonOpen ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={openJsonEditor}
          >
            Edit Full Slide Data (Cards / Quiz / Answers / Chart)
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ink-muted)' }}>
              RAW SLIDE JSON
            </label>
            <textarea
              className="slides-textarea"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', minHeight: '160px' }}
              spellCheck={false}
              value={rawSlideJson}
              onChange={(e) => setRawSlideJson(e.target.value)}
            />
            {jsonError && (
              <div style={{ fontSize: '11.5px', color: 'var(--accent-terracotta)' }}>{jsonError}</div>
            )}
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={applySlideJson}>
                Apply Changes
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setJsonOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
