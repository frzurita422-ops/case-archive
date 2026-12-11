'use client';

import { useEffect, useState } from 'react';
import {
  renderSocialPresetMemeSvg,
  SOCIAL_MEME_CATEGORIES,
  SOCIAL_PRESET_MEMES,
  type SocialMemeCategory,
} from '@/lib/socialMediaMemes';

interface SocialMemeLibraryModalProps {
  open: boolean;
  onClose: () => void;
  onCopyMemeId?: (memeId: string) => void;
}

export function SocialMemeLibraryModal({
  open,
  onClose,
  onCopyMemeId,
}: SocialMemeLibraryModalProps) {
  const [category, setCategory] = useState<'all' | SocialMemeCategory>('all');
  const [textMode, setTextMode] = useState<'sample' | 'clean' | 'custom'>('sample');
  const [customTop, setCustomTop] = useState('WHEN THE THEORY CLICKS');
  const [customBottom, setCustomBottom] = useState('FINALLY MAKES SENSE');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const visibleMemes = SOCIAL_PRESET_MEMES.filter(
    (m) => category === 'all' || m.category === category
  );

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog" style={{ maxWidth: '940px' }}>
        <div className="modal-header">
          <div>
            <span className="micro-label">BUILT-IN OFFLINE LIBRARY · 30 PRESET MEMES</span>
            <h2 className="serif-title modal-title">Social Media Preset Meme Library</h2>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close meme library"
          >
            ×
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
            When generating a Social Media feed JSON, the AI can reference any of these <strong>30 preset meme IDs</strong> instead of writing raw SVG code—saving tokens and rendering instantly. Memes support <strong>optional top &amp; bottom phrases</strong>, multi-panel labels, or <strong>clean image-only mode</strong> with zero text overlay.
          </p>

          {/* Category Filter + Text Preview Mode Controls */}
          <div className="social-meme-controls">
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {SOCIAL_MEME_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`btn btn-sm ${category === cat.id ? 'btn-primary' : 'btn-paper'}`}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="micro-label">PREVIEW MODE:</span>
              <button
                type="button"
                className={`btn btn-sm ${textMode === 'sample' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTextMode('sample')}
              >
                Sample Captions
              </button>
              <button
                type="button"
                className={`btn btn-sm ${textMode === 'clean' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTextMode('clean')}
              >
                Clean Image Only
              </button>
              <button
                type="button"
                className={`btn btn-sm ${textMode === 'custom' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTextMode('custom')}
              >
                Test Top / Bottom Text
              </button>
            </div>
          </div>

          {textMode === 'custom' && (
            <div className="social-meme-custom-inputs">
              <label>
                <span className="micro-label">TOP PHRASE (OPTIONAL)</span>
                <input
                  type="text"
                  value={customTop}
                  onChange={(e) => setCustomTop(e.target.value)}
                  placeholder="Leave blank for no top phrase..."
                />
              </label>
              <label>
                <span className="micro-label">BOTTOM PHRASE (OPTIONAL)</span>
                <input
                  type="text"
                  value={customBottom}
                  onChange={(e) => setCustomBottom(e.target.value)}
                  placeholder="Leave blank for no bottom phrase..."
                />
              </label>
            </div>
          )}

          {/* Meme Cards Grid */}
          <div className="social-meme-gallery-grid">
            {visibleMemes.map((m) => {
              const svgMarkup =
                textMode === 'sample'
                  ? renderSocialPresetMemeSvg({ meme_id: m.id }, true)
                  : textMode === 'clean'
                    ? renderSocialPresetMemeSvg({ meme_id: m.id }, false)
                    : renderSocialPresetMemeSvg(
                        {
                          meme_id: m.id,
                          top_text: customTop.trim() || undefined,
                          bottom_text: customBottom.trim() || undefined,
                        },
                        false
                      );

              return (
                <article key={m.id} className="social-meme-card">
                  <div
                    className="social-meme-preview"
                    dangerouslySetInnerHTML={{ __html: svgMarkup }}
                  />
                  <div className="social-meme-card-meta">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                      <strong style={{ fontSize: '13px', color: 'var(--ink-primary)' }}>{m.name}</strong>
                      <code className="social-meme-id-badge">{m.id}</code>
                    </div>
                    <p style={{ margin: '3px 0 0', fontSize: '11.5px', color: 'var(--ink-muted)', lineHeight: 1.35 }}>
                      {m.bestFor}
                    </p>
                    {onCopyMemeId && (
                      <button
                        type="button"
                        className="btn btn-paper btn-sm"
                        style={{ marginTop: '6px', width: '100%' }}
                        onClick={() => onCopyMemeId(m.id)}
                      >
                        Copy ID: {m.id}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <span className="micro-label">ZERO EXTERNAL ASSETS · WORKS 100% OFFLINE</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
