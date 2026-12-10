'use client';

export function BriefingScreen() {
  return (
    <section id="screen-briefing" className="briefing-wrap hidden">
      <div>
        <span className="micro-label" id="brief-domain-line" />
        <h1 className="serif-title briefing-title" id="brief-title" />
        <span className="serif-italic briefing-subtitle" id="brief-subtitle" />

        <blockquote className="vignette-box" id="brief-vignette" />

        <div>
          <span className="micro-label">YOUR OBJECTIVE</span>
          <p id="brief-objective" style={{ margin: '6px 0 0', color: 'var(--ink-secondary)' }} />
        </div>

        <div className="callout-teal">
          <span className="micro-label" style={{ color: 'var(--accent-green)' }}>WHY THIS MATTERS</span>
          <p id="brief-why" style={{ margin: '6px 0 0', fontSize: '14px', color: 'var(--ink-primary)' }} />
        </div>

        <div className="tag-row" id="brief-tags" />

        <button className="btn btn-primary" id="btn-enter-workspace">Enter the investigation record →</button>
      </div>

      <div>
        <div className="plate-card" id="brief-plate-preview" />
        <div className="callout-warm" style={{ marginTop: '16px' }}>
          <span className="micro-label">INVESTIGATION PROTOCOL</span>
          <p id="brief-protocol-text" style={{ margin: '6px 0 0', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
            Inspect the <strong id="brief-clipboard-name">Clipboard</strong>, pass the mastery checks inside all <strong>10 Records</strong> and the <strong>Reference Atlas</strong> (12/12 sections total) to unlock the <strong>Final Quiz</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}