'use client';

import Link from 'next/link';

export function CueDeckSetupView() {
  return (
    <main id="cd-viewSetup" className="cd-view active">
      <div className="home-shell">
        <div className="home-topbar">
          <button
            type="button"
            className="wordmark"
            data-cd-action="switch-view"
            data-view="setup"
          >
            <svg
              className="wordmark-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2.5" y="4" width="19" height="16" rx="1" />
              <polygon points="10,9 15.5,12 10,15" fill="currentColor" stroke="none" />
            </svg>
            <span className="wordmark-text">
              <span className="wordmark-title">CueDeck Studio</span>
              <span className="wordmark-sub">Prompt-Driven Video Studio</span>
            </span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <select className="select-pill" id="cd-homeThemeSelect" aria-label="Visual Design Theme">
              <option value="clinical-sage">Clinical Sage</option>
              <option value="judicial-parchment">Judicial Parchment</option>
              <option value="studio-blueprint">Technical Blueprint</option>
              <option value="terracotta-press">Editorial Terracotta</option>
              <option value="midnight-archive">Midnight Archive</option>
            </select>
            <button type="button" className="btn btn-sm btn-paper" data-cd-action="open-help">
              Shortcuts &amp; OBS Guide
            </button>
            <Link href="/" className="btn btn-sm btn-secondary">
              ← Back to Case Studio
            </Link>
          </div>
        </div>

        <section className="home-hero">
          <span className="serif-italic home-kicker">
            🎬 Stateless YouTube &amp; Shorts Production Studio
          </span>
          <h1 className="serif-title home-headline">
            Script, stage &amp; record
            <em>without timeline burnout.</em>
          </h1>
          <p className="home-lead">
            Paste the engineered prompt into Gemini with up to{' '}
            <strong>10 YouTube links or transcripts</strong>. Drop the returned JSON below, choose
            your archival theme, preset per-slide backgrounds, filters, memes, or left-to-right
            kinetic text, and record cleanly in <strong>16:9</strong> or <strong>9:16</strong>.
          </p>
          <div className="home-links">
            <button type="button" className="btn btn-primary" data-cd-action="load-sample">
              Load Sample Video Demo
            </button>
            <button type="button" className="link-btn" data-cd-action="open-meme-modal">
              Browse 28 Offline Templates (Memes &amp; Stick-Figure Sketches)
            </button>
            <span>·</span>
            <button type="button" className="link-btn" data-cd-action="clear-session">
              Reset Saved Session
            </button>
          </div>
        </section>

        <section className="archive-grid">
          <article className="paper-card">
            <div className="card-band">
              <div>
                <span className="micro-label">ENGINEERED PROMPT KIT</span>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  Step 0 — Generate your video storyboard JSON
                </strong>
              </div>
              <span className="micro-label">STANDALONE · $0 API COST</span>
            </div>
            <div className="card-body">
              <div className="prompt-kit-grid">
                <div className="prompt-box">
                  <div>
                    <span className="micro-label">PROMPT 01 · 10-LINK RESEARCH &amp; SCRIPT</span>
                    <h3>YouTube Storyboard Generator Prompt</h3>
                    <p>
                      Interviews you first—asking for up to 10 YouTube video links (or transcripts),
                      format (16:9 Landscape vs. 9:16 Shorts), tone, and pacing—then outputs a
                      complete beat-by-beat CueDeck JSON script with visual cues and highlights.
                    </p>
                  </div>
                  <div className="prompt-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      data-cd-action="copy-prompt"
                    >
                      Copy prompt
                    </button>
                    <button
                      type="button"
                      className="btn btn-paper btn-sm"
                      data-cd-action="download-prompt"
                    >
                      Download .txt
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      data-cd-action="toggle-prompt-preview"
                    >
                      Preview
                    </button>
                  </div>
                </div>

                <div className="prompt-box">
                  <div>
                    <span className="micro-label">OFFLINE TOOLKIT · BUILT-IN ASSETS</span>
                    <h3>Instant Demo &amp; Offline Meme Library</h3>
                    <p>
                      Test the studio immediately with a pre-built 9-beat YouTube script, or inspect
                      28 offline visual templates—14 classic memes + 14 hand-sketched stick-figure
                      drawings—and save your own reusable images locally.
                    </p>
                  </div>
                  <div className="prompt-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      data-cd-action="load-sample"
                    >
                      Try sample video
                    </button>
                    <button
                      type="button"
                      className="btn btn-paper btn-sm"
                      data-cd-action="open-meme-modal"
                    >
                      Open meme library
                    </button>
                  </div>
                </div>
              </div>
              <pre className="prompt-preview" id="cd-promptPreview" />
            </div>
          </article>

          <article className="paper-card">
            <div className="card-band">
              <div>
                <span className="micro-label">PROTOCOL INPUT · JSON STORYBOARD</span>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  Step 1 — Paste or drop your video JSON
                </strong>
              </div>
              <span className="micro-label" id="cd-jsonStatusPill">
                AWAITING INPUT
              </span>
            </div>
            <div className="card-body">
              <textarea
                id="cd-jsonInput"
                className="json-textarea"
                spellCheck={false}
                placeholder="Paste the raw JSON generated by Gemini (or drop a .json / saved CueDeck bundle file directly onto this box)..."
              />
              <div className="setup-toolbar">
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="button" className="btn btn-primary" data-cd-action="parse-json">
                    Load &amp; Validate Storyboard
                  </button>
                  <label className="btn btn-paper" style={{ cursor: 'pointer' }}>
                    <input
                      type="file"
                      id="cd-jsonFileInput"
                      accept=".json,application/json,.txt"
                      className="sr-only"
                    />
                    Load .json file
                  </label>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    data-cd-action="clear-session"
                  >
                    Clear
                  </button>
                </div>
                <span className="micro-label">AUTO-SANITIZES AI JSON · PERSISTS LOCALLY</span>
              </div>

              <div id="cd-jsonStatus" className="status-banner" />
              <div id="cd-projectMetrics" className="summary-metrics" />

              <details className="theme-picker-section" id="cd-themePickerDetails">
                <summary className="theme-picker-summary">
                  <div>
                    <span className="micro-label">STEP 1B · VISUAL DESIGN THEME</span>
                    <strong style={{ display: 'block', fontSize: '14px' }}>
                      Choose the studio color scheme (matches Case Archive)
                    </strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="micro-label" id="cd-activeThemeLabel">
                      CLINICAL SAGE
                    </span>
                    <span className="theme-picker-chevron" aria-hidden="true">
                      ▸
                    </span>
                  </div>
                </summary>
                <div id="cd-themeGrid" className="theme-grid" />
              </details>

              <div
                className="setup-toolbar"
                id="cd-launchBar"
                style={{
                  marginTop: '22px',
                  paddingTop: '18px',
                  borderTop: '1px solid var(--border-hairline)',
                  display: 'none',
                }}
              >
                <div className="micro-label" id="cd-launchReadyText">
                  STORYBOARD READY — ATTACH VISUALS OR ENTER STUDIO DIRECTLY
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-paper"
                    data-cd-action="switch-view"
                    data-view="media"
                  >
                    Step 2: Visuals &amp; Memes →
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    data-cd-action="switch-view"
                    data-view="studio"
                  >
                    Enter Recording Studio →
                  </button>
                </div>
              </div>
            </div>
          </article>
        </section>

        <footer className="home-footer">
          <span className="micro-label">CUEDECK STUDIO · ARCHIVAL CREATOR EDITION</span>
          <span className="micro-label">SCRIPT · STYLE · ANNOTATE · RECORD</span>
        </footer>
      </div>
    </main>
  );
}
