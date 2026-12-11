'use client';

export function CueDeckModals() {
  return (
    <>
      <input type="file" id="cd-slideImgInput" accept="image/*" style={{ display: 'none' }} />

      {/* MODAL: Built-In Meme & Image Library */}
      <div className="cd-modal-backdrop" id="cd-memeModal">
        <div className="cd-modal">
          <div className="cd-modal-head">
            <h3>Offline Meme Templates &amp; Saved Library</h3>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              data-cd-action="close-modal"
              data-modal-id="cd-memeModal"
            >
              Close
            </button>
          </div>
          <div className="cd-modal-body">
            <div
              style={{
                display: 'flex',
                gap: '10px',
                alignItems: 'center',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
              }}
            >
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' }}>
                Click any template to assign it to the slide (with customizable top/bottom
                captions), or save your own memes locally for future videos.
              </p>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                data-cd-action="trigger-library-upload"
              >
                + Save Meme to My Library
              </button>
              <input
                type="file"
                id="cd-libraryImgUpload"
                accept="image/*"
                style={{ display: 'none' }}
              />
            </div>

            <div id="cd-customLibrarySection" style={{ display: 'none' }}>
              <span
                className="micro-label"
                style={{ display: 'block', marginBottom: '8px', color: 'var(--accent-green)' }}
              >
                MY SAVED MEMES &amp; IMAGES (LOCAL STORAGE)
              </span>
              <div className="meme-grid" id="cd-customMemeGrid" />
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginBottom: '10px',
                }}
              >
                <span className="micro-label">BUILT-IN OFFLINE TEMPLATES (28 TOTAL)</span>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-active"
                    id="cd-memeFilterAll"
                    data-cd-action="set-meme-filter"
                    data-cat="all"
                  >
                    All (28)
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-paper"
                    id="cd-memeFilterClassic"
                    data-cd-action="set-meme-filter"
                    data-cat="classic"
                  >
                    Classic Memes (14)
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-paper"
                    id="cd-memeFilterSketch"
                    data-cd-action="set-meme-filter"
                    data-cat="sketch"
                  >
                    Stick-Figure Sketches (14)
                  </button>
                </div>
              </div>
              <div className="meme-grid" id="cd-builtinMemeGrid" />
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Quick Slide Editor */}
      <div className="cd-modal-backdrop" id="cd-editSlideModal">
        <div className="cd-modal" style={{ maxWidth: '640px' }}>
          <div className="cd-modal-head">
            <h3>Edit Current Slide</h3>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              data-cd-action="close-modal"
              data-modal-id="cd-editSlideModal"
            >
              Close
            </button>
          </div>
          <div className="cd-modal-body">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="cd-editSection">Section / Beat Label</label>
                <input id="cd-editSection" type="text" />
              </div>
              <div className="field">
                <label htmlFor="cd-editScript">
                  Spoken Script (wrap key words in *asterisks* to highlight them automatically)
                </label>
                <textarea id="cd-editScript" rows={4} />
              </div>
              <div className="field">
                <label htmlFor="cd-editCue">Delivery Cue (shown only on your teleprompter)</label>
                <input
                  id="cd-editCue"
                  type="text"
                  placeholder="e.g. Energetic, pause before punchline"
                />
              </div>
              <div className="field">
                <label htmlFor="cd-editKeywords">
                  Keywords (comma-separated — highlighted in full text &amp; shown in Kinetic
                  Keywords mode)
                </label>
                <input
                  id="cd-editKeywords"
                  type="text"
                  placeholder="Zero Cost, 10x Faster, One HTML File"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="field">
                  <label htmlFor="cd-editTopText">Meme / Overlay Top Caption</label>
                  <input id="cd-editTopText" type="text" placeholder="Optional top text" />
                </div>
                <div className="field">
                  <label htmlFor="cd-editBottomText">Meme / Overlay Bottom Caption</label>
                  <input id="cd-editBottomText" type="text" placeholder="Optional bottom text" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="field">
                  <label htmlFor="cd-editBadge">Corner Badge (optional)</label>
                  <input id="cd-editBadge" type="text" placeholder="e.g. STEP 1 or FACT CHECK" />
                </div>
                <div className="field">
                  <label htmlFor="cd-editMotion">Image Motion (Ken Burns)</label>
                  <select id="cd-editMotion">
                    <option value="zoom-in">Slow Zoom In</option>
                    <option value="zoom-out">Slow Zoom Out</option>
                    <option value="pan-left">Slow Pan Left</option>
                    <option value="pan-right">Slow Pan Right</option>
                    <option value="static">Static (No Motion)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div className="cd-modal-foot">
            <button
              type="button"
              className="btn btn-secondary"
              data-cd-action="close-modal"
              data-modal-id="cd-editSlideModal"
            >
              Cancel
            </button>
            <button type="button" className="btn btn-primary" data-cd-action="save-slide-edits">
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: Keyboard Shortcuts & Recording Guide */}
      <div className="cd-modal-backdrop" id="cd-helpModal">
        <div className="cd-modal" style={{ maxWidth: '580px' }}>
          <div className="cd-modal-head">
            <h3>Recording Shortcuts &amp; OBS Tip</h3>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              data-cd-action="close-modal"
              data-modal-id="cd-helpModal"
            >
              Close
            </button>
          </div>
          <div className="cd-modal-body" style={{ fontSize: '13.5px', lineHeight: 1.6 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: '8px 14px',
                alignItems: 'center',
              }}
            >
              <span className="kbd">→</span>{' '}
              <span>
                Next slide (or <span className="kbd">Space</span>)
              </span>
              <span className="kbd">←</span>{' '}
              <span>Previous slide (restores saved slide annotations)</span>
              <span className="kbd">B</span>{' '}
              <span>Toggle per-slide Background, Filter &amp; Motion presets</span>
              <span className="kbd">D</span> <span>Toggle per-slide Annotation drawing mode</span>
              <span className="kbd">Ctrl+Z</span>{' '}
              <span>Undo last annotation stroke on current slide</span>
              <span className="kbd">R</span>{' '}
              <span>Replay current slide&apos;s left-to-right text fade animation</span>
              <span className="kbd">P</span> <span>Pause / resume kinetic text reveal</span>
              <span className="kbd">↓</span> <span>Manually step reveal next phrase on beat</span>
              <span>
                <span className="kbd">-</span> / <span className="kbd">+</span>
              </span>{' '}
              <span>Decrease / increase reveal speed (WPM)</span>
              <span className="kbd">M</span> <span>Toggle Zen mode (hide teleprompter sidebar)</span>
              <span className="kbd">F</span> <span>Fullscreen the Stage</span>
            </div>
            <div
              style={{
                background: 'var(--surface-paper-warm)',
                border: '1px solid var(--border-hairline)',
                borderLeft: '3px solid var(--accent-green)',
                padding: '12px 14px',
                borderRadius: 'var(--radius)',
              }}
            >
              <strong>Clean Screen Recording Tip (16:9 YouTube &amp; 9:16 Shorts):</strong>
              <br />
              Crop your screen recorder (OBS / Game Bar) onto the right-side presentation stage
              while reading your teleprompter on the left—or press <span className="kbd">M</span>{' '}
              for <strong>Zen Mode</strong> / <span className="kbd">F</span> for{' '}
              <strong>Fullscreen</strong> for a 100% clean frame.
            </div>
          </div>
        </div>
      </div>

      <div className="cd-toast" id="cd-toast" />
    </>
  );
}
