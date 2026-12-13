'use client';

import Link from 'next/link';
import { BrandWordmark } from '@/components/BrandWordmark';
import { THEMES } from '@/lib/themeManager';

export function HomeScreen() {
  return (
    <main id="screen-home" className="home-shell">
      <header className="home-topbar">
        <BrandWordmark />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Link href="/career-path" className="btn btn-paper btn-sm">
            🧭 Career Path
          </Link>
          <Link href="/social-media" className="btn btn-paper btn-sm">
            💬 Social Media
          </Link>
          <Link href="/cuedeck" className="btn btn-paper btn-sm">
            🎬 CueDeck
          </Link>
          <Link href="/slides" className="btn btn-paper btn-sm">
            📊 Slide Studio
          </Link>
          <Link href="/library" className="btn btn-paper btn-sm">
            📚 Library
          </Link>
          <select
            id="home-theme-select"
            className="theme-select-compact"
            aria-label="Color theme"
            defaultValue="clinical-sage"
          >
            {THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <section className="home-hero">
        <span className="serif-italic home-kicker">🔎 A supervised case investigation</span>
        <h1 className="serif-title home-headline">
          Every record
          <em>keeps a reason.</em>
        </h1>
        <p className="home-lead">
          Paste any AI-generated case dictionary to hydrate a full clinical-style investigation workspace—across medicine, law, psychology, repair diagnostics, business, PR, or any analytical discipline. Nothing is saved permanently to the server.
        </p>
        <div style={{ marginBottom: '16px' }}>
          <button className="btn btn-paper btn-sm" id="btn-open-guide">
            How to investigate
          </button>
        </div>
        <div className="home-links">
          <span>5-Slide Presentation + Check</span>
          <span>·</span>
          <span>Dynamic 5- or 10-record mastery gating</span>
          <span>·</span>
          <span>Evidence Drawer visual exhibits</span>
          <span>·</span>
          <span>Screen-share tutor ready</span>
        </div>
      </section>

      <section className="archive-grid">
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">ENGINEERED PROMPT KIT</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>Step 0 — Generate your dictionary &amp; tutor companion</strong>
            </div>
            <span className="micro-label">STANDALONE · STATELESS</span>
          </div>
          <div className="card-body">
            <div className="prompt-kit-grid">
              <div className="prompt-box">
                <div>
                  <span className="micro-label">PROMPT 01 · CASE AUTHORING</span>
                  <h3>Case Dictionary Generator Prompt</h3>
                  <p>Instructs any AI to interview you first (domain, desired length/depth, code/math/chart tools, and image count), build a seamlessly interconnected dossier with varied modular layouts, and generate letter-free challenging MCQs.</p>
                </div>
                <div className="prompt-actions">
                  <button className="btn btn-primary btn-sm" id="btn-copy-dict-prompt">Copy prompt</button>
                  <button className="btn btn-paper btn-sm" id="btn-dl-dict-prompt">Download .txt</button>
                  <button className="btn btn-secondary btn-sm" id="btn-preview-dict-prompt">Preview</button>
                </div>
              </div>
              <div className="prompt-box">
                <div>
                  <span className="micro-label">PROMPT 02 · LIVE COMPANION</span>
                  <h3>Gemini Tutor Screen-Share Prompt</h3>
                  <p>Engineered for screen-sharing sessions. Guides the AI tutor to observe your screen—tables, charts, code snippets, math proofs, and images—ask Socratic questions, and never spoil quiz answers.</p>
                </div>
                <div className="prompt-actions">
                  <button className="btn btn-primary btn-sm" id="btn-copy-tutor-prompt">Copy prompt</button>
                  <button className="btn btn-paper btn-sm" id="btn-dl-tutor-prompt">Download .txt</button>
                  <button className="btn btn-secondary btn-sm" id="btn-preview-tutor-prompt">Preview</button>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">PROTOCOL INPUT · JSON DICTIONARY</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>Step 1 — Paste your case study dictionary</strong>
            </div>
            <span className="micro-label" id="dict-status-pill">AWAITING INPUT</span>
          </div>
          <div className="card-body">
            <textarea
              id="json-input"
              className="json-textarea"
              spellCheck={false}
              placeholder={'Paste the raw JSON dictionary generated by your AI here, or drag & drop a .json file directly onto this box...\n\n{\n  "archive_meta": { "domain": "...", "case_code": "..." },\n  "case_briefing": { "title": "...", ... },\n  "clipboard": { ... },\n  "presentation": { "slides": [ ...5 slides... ], "quiz": { ...1 MCQ... } },\n  "image_requests": [ ...optional Evidence Drawer visual exhibits... ],\n  "records": [ ...5 records (Brief/Normal) or 10 records (Very/Extremely Long)... ],\n  "atlas": { ...with 2 or 5 MCQs... },\n  "journal": { ... },\n  "final_quiz": { ...10 synthesis MCQs... }\n}'}
            />
            <div className="setup-toolbar">
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="btn btn-primary" id="btn-parse-json">Load &amp; Validate Dictionary</button>
                <label className="btn btn-paper" style={{ cursor: 'pointer' }}>
                  <input type="file" id="json-file-input" accept=".json,application/json,.txt" className="sr-only" />
                  Load .json file
                </label>
                <button className="btn btn-secondary" id="btn-clear-json">Clear</button>
              </div>
              <span className="micro-label">AUTO-SANITIZES AI JSON · IN-MEMORY ONLY</span>
            </div>
            <div id="parse-feedback" className="status-banner hidden" />
            <div id="parsed-summary" className="summary-metrics hidden" />
          </div>
        </article>

        <article id="image-upload-card" className="paper-card hidden">
          <div className="card-band">
            <div>
              <span className="micro-label">ORDERED VISUAL ARTIFACTS · PNG / JPG / JPEG / WEBP</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>Step 2 — Upload Evidence Drawer visual exhibits in order</strong>
            </div>
            <label className="toggle-row">
              <input type="checkbox" id="toggle-skip-images" className="sr-only" />
              <span className="toggle-switch" aria-hidden="true" />
              <span>Deactivate image requirement (launch without all images)</span>
            </label>
          </div>
          <div className="card-body">
            <p id="image-req-note" style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--ink-secondary)' }} />
            <div id="upload-slot-list" className="upload-slot-list" />

            <div className="theme-picker-section">
              <details
                className="career-theme-drawer"
                style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}
              >
                <summary className="career-theme-summary">
                  <span className="micro-label">
                    STEP 2B · VISUAL THEME: <span id="active-theme-label">CLINICAL SAGE</span>
                  </span>
                  <span className="micro-label">CHOOSE THEME ▾</span>
                </summary>
                <div id="theme-grid" className="theme-grid" style={{ marginTop: '12px' }} />
              </details>
            </div>

            <div className="setup-toolbar" style={{ marginTop: '22px', paddingTop: '18px', borderTop: '1px solid var(--border-hairline)' }}>
              <div id="launch-readiness-text" className="micro-label">UPLOAD ALL REQUESTED IMAGES OR DEACTIVATE REQUIREMENT TO LAUNCH</div>
              <button className="btn btn-primary" id="btn-launch-case" disabled>Enter the case briefing →</button>
            </div>
          </div>
        </article>
      </section>

      <footer className="home-footer">
        <span className="micro-label">CASE ARCHIVE · GENERAL LEARNER EDITION</span>
        <span className="micro-label">OBSERVE · QUESTION · TEST · REVISE</span>
      </footer>
    </main>
  );
}