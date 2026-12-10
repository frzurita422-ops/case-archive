'use client';

export function WorkspaceScreen() {
  return (
    <section id="screen-workspace" className="workspace-shell hidden">
      <div className="workspace-layout">
        <aside className="sidebar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span className="micro-label">CURRENT INVESTIGATION</span>
            <span className="micro-label" id="sb-records-count">0/10 RECORDS</span>
          </div>
          <h2 className="serif-title" id="sb-case-title" style={{ fontSize: '26px', marginTop: '4px' }} />

          <button className="clipboard-toggle" id="btn-toggle-clipboard" aria-expanded="false">
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13.5px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="6" y="4" width="12" height="17" rx="1" />
                <path d="M9 4V2h6v2" />
              </svg>
              <span id="sb-clipboard-label">Case clipboard</span>
            </span>
            <span className="check-badge" id="badge-clipboard">Inspect</span>
          </button>

          <div id="clipboard-sheet" className="clipboard-sheet hidden">
            <div className="clipboard-clip" aria-hidden="true" />
            <span className="micro-label" id="clip-badge">SUBJECT PROFILE</span>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '19px', fontWeight: 500, marginTop: '2px' }} id="clip-header" />
            <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginBottom: '10px' }} id="clip-subheader" />
            <div style={{ borderTop: '2px solid var(--ink-primary)' }} />
            <div id="clip-rows" />
            <div id="clip-footer" style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid var(--border-hairline)', fontSize: '11.5px', color: 'var(--ink-muted)' }} />
          </div>

          <div style={{ marginTop: '16px' }}>
            <span className="micro-label">YOUR OBJECTIVE</span>
            <p id="sb-objective" style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--ink-secondary)' }} />
          </div>

          <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="micro-label" id="sb-records-heading">EVIDENCE RECORDS</span>
              <span className="micro-label" id="sb-mcq-meta">MASTERY MCQS</span>
            </div>
            <div className="record-list" id="sb-record-list" />
          </div>

          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-hairline)' }}>
            <button className="btn btn-paper btn-sm" id="btn-sidebar-nudge" style={{ width: '100%', justifyContent: 'space-between' }}>
              <span>Ask the journal for a nudge</span>
              <span className="micro-label" id="sb-nudge-count">0/3</span>
            </button>
            <div id="sb-latest-nudge" className="callout-teal hidden" style={{ marginTop: '10px', padding: '10px 12px', fontSize: '12.5px' }} />
          </div>

          <nav className="sidebar-tools-section" aria-label="Investigation tools">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span className="micro-label">SYNTHESIS &amp; ASSESSMENT</span>
              <span className="micro-label">WORKFLOW</span>
            </div>

            <div className="sidebar-tool-stack">
              <button className="sidebar-tool-card" id="dock-journal">
                <span className="sidebar-tool-main">
                  <span className="sidebar-tool-title">Journal</span>
                  <span className="sidebar-tool-sub">Observations &amp; working notes</span>
                </span>
                <span className="sidebar-tool-meta">
                  <span className="sidebar-kbd">J</span>
                </span>
              </button>

              <button className="sidebar-tool-card" id="dock-atlas">
                <span className="sidebar-tool-main">
                  <span className="sidebar-tool-title" id="dock-atlas-label">Atlas</span>
                  <span className="sidebar-tool-sub">Reference concepts &amp; mastery check</span>
                </span>
                <span className="sidebar-tool-meta">
                  <span className="check-badge" id="badge-atlas">0/2</span>
                  <span className="sidebar-kbd">G</span>
                </span>
              </button>

              <button className="sidebar-tool-card" id="dock-forum">
                <span className="sidebar-tool-main">
                  <span className="sidebar-tool-title" id="dock-forum-label">Forum Discussion</span>
                  <span className="sidebar-tool-sub">Peer debate thread &amp; comprehension check</span>
                </span>
                <span className="sidebar-tool-meta">
                  <span className="check-badge" id="badge-forum">0/1</span>
                  <span className="sidebar-kbd">F</span>
                </span>
              </button>

              <button className="sidebar-tool-card sidebar-final-quiz" id="dock-final-quiz" disabled>
                <span className="sidebar-tool-main">
                  <span className="sidebar-tool-title">Final quiz</span>
                  <span className="sidebar-tool-sub" id="dock-quiz-sub">Complete all sections to unlock</span>
                </span>
                <span className="sidebar-tool-meta">
                  <span className="check-badge" id="dock-quiz-progress" style={{ fontFamily: 'var(--font-mono)' }}>0/12</span>
                </span>
              </button>
            </div>
          </nav>
        </aside>

        <div className="stage">
          <div className="stage-plate-wrap">
            <div className="plate-card" id="stage-plate-card" />
            <p id="stage-plate-caption" style={{ margin: '12px 0 0', textAlign: 'center', fontSize: '12.5px', color: 'var(--ink-muted)' }} />

            <section className="paper-card workspace-guide-card" aria-label="How to use this workspace">
              <div className="card-band">
                <div>
                  <span className="micro-label">WORKSPACE FIELD GUIDE</span>
                  <strong style={{ display: 'block', fontSize: '15px' }}>How to investigate this case</strong>
                </div>
                <span className="micro-label">BUILT-IN REFERENCE</span>
              </div>

              <div className="card-body">
                <div className="workspace-guide-grid">
                  <div className="workspace-guide-step">
                    <span className="micro-label" style={{ color: 'var(--accent-green)' }}>STEP 01 · BASELINE &amp; SLIDES</span>
                    <h4 className="serif-title">Inspect Clipboard &amp; Slide Deck</h4>
                    <p>Expand the <strong>Clipboard</strong> in the left sidebar to review baseline parameters, then step through all <strong>5 Concept Slides</strong> above and pass the Final Check question.</p>
                  </div>

                  <div className="workspace-guide-step">
                    <span className="micro-label" style={{ color: 'var(--accent-green)' }}>STEP 02 · EVIDENCE AUDIT</span>
                    <h4 className="serif-title">Master Each Evidence Record</h4>
                    <p>Open every numbered record on the left to inspect prose, tables, charts, code, proofs, and limitations. Answer all mastery questions correctly to earn each record&apos;s green checkmark.</p>
                  </div>

                  <div className="workspace-guide-step">
                    <span className="micro-label" style={{ color: 'var(--accent-green)' }}>STEP 03 · SYNTHESIS</span>
                    <h4 className="serif-title">Journal, Atlas &amp; Forum</h4>
                    <p>Draft competing theories in the <strong>Journal</strong>, request up to 3 progressive <strong>Nudges</strong>, complete the <strong>Reference Atlas</strong>, and pass the <strong>Forum Discussion</strong> thread check.</p>
                  </div>

                  <div className="workspace-guide-step">
                    <span className="micro-label" style={{ color: 'var(--accent-green)' }}>STEP 04 · ASSESSMENT</span>
                    <h4 className="serif-title">Unlock Final Quiz &amp; Export</h4>
                    <p>Once all required sections are complete, <strong>Final quiz</strong> unlocks in the sidebar. Submit all 10 synthesis questions to review full rationales and export a <strong>.md</strong> or <strong>Print/PDF</strong> report.</p>
                  </div>
                </div>

                <div className="workspace-guide-tips">
                  <span><strong>Shortcuts:</strong> <kbd className="sidebar-kbd">J</kbd> Journal · <kbd className="sidebar-kbd">G</kbd> Atlas · <kbd className="sidebar-kbd">F</kbd> Forum · <kbd className="sidebar-kbd">Esc</kbd> Close dialog</span>
                  <span><strong>Tip:</strong> Switch among 5 themes in the top bar, or open <strong>Guide &amp; Tutor</strong> for the live screen-share prompt.</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      <footer className="workspace-footer">
        <span className="micro-label">CASE ARCHIVE · GENERAL LEARNER EDITION</span>
        <span className="micro-label">OBSERVE · QUESTION · TEST · REVISE</span>
      </footer>
    </section>
  );
}
