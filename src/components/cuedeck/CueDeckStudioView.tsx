'use client';

export function CueDeckStudioView() {
  return (
    <main id="cd-viewStudio" className="cd-view">
      <div className="studio-layout" id="cd-studioLayout">
        {/* LEFT: Unified Scrollable Sidebar (Teleprompter + All Controls + Slide Deck List) */}
        <aside className="teleprompter-pane" id="cd-studioSidebar">
          <div
            className="sb-section warm"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div className="micro-label" style={{ color: 'var(--accent-green)' }}>
                TELEPROMPTER · OUTSIDE CROP
              </div>
              <div
                id="cd-stageProjectTitle"
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '18px',
                  fontWeight: 500,
                  marginTop: '2px',
                  lineHeight: 1.2,
                }}
              >
                Untitled Project
              </div>
              <div
                style={{ fontSize: '11.5px', color: 'var(--ink-muted)', marginTop: '2px' }}
                id="cd-tpPacingSummary"
              >
                Target: 18–35 words / slide
              </div>
            </div>
            <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
              <button
                type="button"
                className="btn btn-sm btn-paper"
                data-cd-action="tp-font"
                data-delta="-2"
                title="Smaller script text"
              >
                A-
              </button>
              <button
                type="button"
                className="btn btn-sm btn-paper"
                data-cd-action="tp-font"
                data-delta="2"
                title="Larger script text"
              >
                A+
              </button>
              <button
                type="button"
                className="btn btn-sm btn-paper"
                data-cd-action="open-edit-slide"
                title="Edit current slide"
              >
                Edit
              </button>
            </div>
          </div>

          <div className="sb-section inner">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                marginBottom: '8px',
                fontSize: '12px',
                color: 'var(--ink-muted)',
              }}
            >
              <span
                className="slot-badge"
                style={{
                  background: 'var(--surface-teal)',
                  borderColor: 'var(--border-teal)',
                  color: 'var(--accent-green)',
                }}
                id="cd-tpSectionBadge"
              >
                Section
              </span>
              <span id="cd-tpWordCount">0 words · ~0s</span>
            </div>
            <div
              style={{
                fontSize: '12px',
                color: 'var(--accent-green)',
                fontWeight: 600,
                marginBottom: '8px',
              }}
              id="cd-tpCue"
            />
            <div className="tp-script" id="cd-tpScript" />
            <div className="tp-progress-track">
              <div className="tp-progress-fill" id="cd-tpProgressFill" />
            </div>
            <div className="tp-next-peek" id="cd-tpNextPeek" />
          </div>

          <div className="tp-nav-controls">
            <button type="button" className="btn btn-paper" data-cd-action="prev-slide">
              ← Prev Slide
            </button>
            <button type="button" className="btn btn-primary" data-cd-action="next-slide">
              Next Slide →
            </button>
          </div>

          {/* Stage Format & Playback Controls */}
          <details className="sb-details" id="cd-controlsDetails" open>
            <summary>
              <span>STAGE FORMAT &amp; PLAYBACK CONTROLS</span>
              <span className="sb-chevron">▸</span>
            </summary>
            <div className="sb-details-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-btnOrientLand"
                  data-cd-action="set-orient"
                  data-orient="landscape"
                  title="16:9 Horizontal YouTube Video"
                >
                  ▬ 16:9 YouTube
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-btnOrientPort"
                  data-cd-action="set-orient"
                  data-orient="portrait"
                  title="9:16 Vertical YouTube Shorts"
                >
                  ▮ 9:16 Short
                </button>
              </div>

              <div className="sb-ctrl-grid">
                <select className="select-pill" id="cd-slideModeSelect" title="Current Slide Visual Mode">
                  <option value="kinetic-full">Mode: Kinetic Words</option>
                  <option value="kinetic-keywords">Mode: Kinetic Keys</option>
                  <option value="image">Mode: Image + Motion</option>
                  <option value="meme">Mode: Meme Template</option>
                  <option value="hybrid">Mode: Image + Text</option>
                  <option value="stat">Mode: Big Stat Card</option>
                  <option value="quote">Mode: Quote Card</option>
                  <option value="compare">Mode: Split Compare</option>
                </select>

                <select className="select-pill" id="cd-revealStyleSelect" title="Text Reveal Style">
                  <option value="left-to-right">Reveal: Left → Right</option>
                  <option value="line-by-line">Reveal: Line by Line</option>
                  <option value="instant">Reveal: Instant</option>
                </select>
              </div>

              <div className="speed-control" title="Calibrate text fade-in speed (Words Per Minute)">
                <span>Fade Pace</span>
                <input
                  type="range"
                  id="cd-speedSlider"
                  min={80}
                  max={260}
                  step={5}
                  defaultValue={150}
                />
                <span id="cd-speedLabel" style={{ minWidth: '52px', textAlign: 'right' }}>
                  150 wpm
                </span>
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  data-cd-action="replay"
                  title="Shortcut: R"
                >
                  Replay (R)
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-btnPauseReveal"
                  data-cd-action="pause-reveal"
                  title="Shortcut: P"
                >
                  Pause
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  data-cd-action="step-reveal"
                  title="Shortcut: Down Arrow"
                >
                  Step ↓
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  id="cd-btnRecGuide"
                  data-cd-action="rec-guide"
                >
                  Crop Guide
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  data-cd-action="zen-mode"
                  title="Shortcut: M"
                >
                  Zen (M)
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  data-cd-action="fullscreen"
                  title="Shortcut: F"
                >
                  Fullscreen
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '6px',
                  flexWrap: 'wrap',
                  paddingTop: '6px',
                  borderTop: '1px solid var(--border-hairline)',
                }}
              >
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  data-cd-action="upload-current-slide"
                >
                  Upload Image
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-btnCleanVisual"
                  data-cd-action="toggle-clean-visual"
                  title="Hide the corner badge and any text/caption overlays on this slide so only your image or clean stage shows"
                >
                  Hide Badge &amp; Text
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  data-cd-action="open-meme-current"
                >
                  Pick Meme
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  data-cd-action="export-md"
                >
                  Export .md
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  data-cd-action="export-json"
                >
                  Save .json
                </button>
              </div>
            </div>
          </details>

          {/* Mode-Specific Live Content Inspector */}
          <details className="sb-details" id="cd-modeEditorDetails">
            <summary>
              <span>
                MODE CONTENT ·{' '}
                <span id="cd-modeEditorLabel" style={{ color: 'var(--accent-green)' }}>
                  KINETIC WORDS
                </span>
              </span>
              <span className="sb-chevron">▸</span>
            </summary>
            <div className="sb-details-body" id="cd-modeEditorBody" />
          </details>

          {/* Per-Slide Background, Filter & Motion Presets */}
          <details className="sb-details" id="cd-fxBar">
            <summary>
              <span>SLIDE STYLE, BACKGROUNDS &amp; FILTERS (B)</span>
              <span className="sb-chevron">▸</span>
            </summary>
            <div className="sb-details-body">
              <div>
                <span className="micro-label" style={{ display: 'block', marginBottom: '6px' }}>
                  SLIDE BACKGROUND
                </span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="bg-swatch active"
                    data-cd-action="set-bg"
                    data-bg="theme-paper"
                    style={{ background: 'var(--surface-paper)' }}
                    title="Active Theme Paper (Light)"
                  />
                  <button
                    type="button"
                    className="bg-swatch"
                    data-cd-action="set-bg"
                    data-bg="ocean"
                    style={{ background: 'linear-gradient(135deg,#0369a1,#1e1b4b)' }}
                    title="Ocean Cyber"
                  />
                  <button
                    type="button"
                    className="bg-swatch"
                    data-cd-action="set-bg"
                    data-bg="emerald"
                    style={{ background: 'linear-gradient(135deg,#1d4d3c,#0c1f18)' }}
                    title="Forest Archival"
                  />
                  <button
                    type="button"
                    className="bg-swatch"
                    data-cd-action="set-bg"
                    data-bg="blueprint"
                    style={{ background: 'linear-gradient(135deg,#12243d,#1e508f)' }}
                    title="Blueprint Grid (Navy)"
                  />
                  <button
                    type="button"
                    className="bg-swatch"
                    data-cd-action="set-bg"
                    data-bg="grid-sage"
                    style={{ background: 'linear-gradient(135deg,#12241d,#2d624d)' }}
                    title="Archival Sage Grid"
                  />
                  <button
                    type="button"
                    className="bg-swatch"
                    data-cd-action="set-bg"
                    data-bg="grid-slate"
                    style={{ background: 'linear-gradient(135deg,#141a1e,#334048)' }}
                    title="Charcoal Slate Grid"
                  />
                  <button
                    type="button"
                    className="bg-swatch"
                    data-cd-action="set-bg"
                    data-bg="grid-paper"
                    style={{ background: 'linear-gradient(135deg,#f8f5ec,#d9e7dd)' }}
                    title="Engineering Graph Paper"
                  />
                  <button
                    type="button"
                    className="bg-swatch"
                    data-cd-action="set-bg"
                    data-bg="spotlight"
                    style={{ background: 'radial-gradient(circle,#2c373d,#0f1518)' }}
                    title="Studio Spotlight"
                  />
                  <button
                    type="button"
                    className="bg-swatch"
                    data-cd-action="set-bg"
                    data-bg="paper"
                    style={{ background: 'linear-gradient(135deg,#fcfaf4,#e8dfc9)' }}
                    title="Warm Parchment Paper"
                  />
                  <input
                    type="color"
                    id="cd-customBgColor"
                    defaultValue="#1d352b"
                    title="Custom background color"
                    style={{
                      width: '24px',
                      height: '22px',
                      border: '1px solid var(--border-strong)',
                      background: 'none',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-paper"
                    data-cd-action="apply-bg-all"
                  >
                    Apply All
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-btnGridOverlay"
                  data-cd-action="toggle-grid"
                  title="Overlay customizable blueprint grid lines on any background or custom color"
                >
                  Grid Overlay
                </button>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '11.5px',
                    color: 'var(--ink-muted)',
                  }}
                >
                  Grid Line:
                  <input
                    type="color"
                    id="cd-gridColorPicker"
                    defaultValue="#66b8ff"
                    title="Custom blueprint grid line color"
                    style={{
                      width: '22px',
                      height: '20px',
                      border: '1px solid var(--border-strong)',
                      background: 'none',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-btnVignetteToggle"
                  data-cd-action="toggle-vignette"
                >
                  Vignette
                </button>
              </div>

              <div className="sb-ctrl-grid">
                <select className="select-pill" id="cd-slideFilterSelect" title="Image / Meme Filter">
                  <option value="none">Filter: Original</option>
                  <option value="cinematic">Filter: Cinematic</option>
                  <option value="noir">Filter: Moody Noir</option>
                  <option value="vintage">Filter: Vintage Film</option>
                  <option value="vibrant">Filter: Vibrant Pop</option>
                  <option value="blur">Filter: Soft Blur</option>
                  <option value="cyber">Filter: Cool Cyber</option>
                </select>
                <select
                  className="select-pill"
                  id="cd-slideMotionSelect"
                  title="Image Ken Burns Motion"
                >
                  <option value="zoom-in">Motion: Zoom In</option>
                  <option value="zoom-out">Motion: Zoom Out</option>
                  <option value="pan-left">Motion: Pan Left</option>
                  <option value="pan-right">Motion: Pan Right</option>
                  <option value="static">Motion: Static</option>
                </select>
              </div>

              <div
                style={{
                  paddingTop: '8px',
                  borderTop: '1px solid var(--border-hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '7px',
                }}
              >
                <span className="micro-label">SLIDE-TO-SLIDE TRANSITION (16 EFFECTS)</span>
                <div className="sb-ctrl-grid">
                  <select
                    className="select-pill"
                    id="cd-slideTransitionSelect"
                    title="Transition into this slide"
                    defaultValue="fade"
                  >
                    <option value="none">Cut: Hard Cut (Instant)</option>
                    <option value="fade">Fade: Crossfade</option>
                    <option value="fade-black">Dark: Dip to Black</option>
                    <option value="fade-white">Flash: Dip to White</option>
                    <option value="slide-left">Slide: Push Left</option>
                    <option value="slide-right">Slide: Push Right</option>
                    <option value="slide-up">Slide: Swipe Up (Shorts)</option>
                    <option value="slide-down">Slide: Swipe Down</option>
                    <option value="page-turn">3D: Page Turn</option>
                    <option value="flip-3d">3D: Card Flip</option>
                    <option value="zoom-in">Zoom: Punch In</option>
                    <option value="zoom-out">Zoom: Pull Out</option>
                    <option value="blur-dissolve">Film: Blur Dissolve</option>
                    <option value="wipe-left">Wipe: Linear Editorial</option>
                    <option value="iris-circle">Iris: Circle Reveal</option>
                    <option value="curtain-split">Stage: Curtain Split</option>
                  </select>

                  <select
                    className="select-pill"
                    id="cd-transitionSpeedSelect"
                    title="Transition animation speed"
                    defaultValue="normal"
                  >
                    <option value="fast">Speed: Fast (0.35s)</option>
                    <option value="normal">Speed: Normal (0.56s)</option>
                    <option value="slow">Speed: Dramatic (0.85s)</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-paper"
                    data-cd-action="preview-transition"
                    title="Preview this slide's transition effect right now"
                  >
                    Preview Transition
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-paper"
                    data-cd-action="apply-transition-all"
                    title="Apply this transition to every slide in the deck"
                  >
                    Apply All
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    data-cd-action="randomize-transitions"
                    title="Assign a curated variety of smooth transitions across all slides"
                  >
                    Auto-Mix All
                  </button>
                </div>
              </div>
            </div>
          </details>

          {/* Per-Slide Annotation Drawing Tools */}
          <details className="sb-details" id="cd-annotBar">
            <summary>
              <span>PER-SLIDE ANNOTATIONS (D)</span>
              <span className="sb-chevron">▸</span>
            </summary>
            <div className="sb-details-body">
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-btnAnnotToggle"
                  data-cd-action="toggle-annot"
                >
                  Enable Drawing
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  data-cd-action="undo-annot"
                >
                  Undo
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  data-cd-action="clear-annot"
                >
                  Clear Slide
                </button>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-active"
                  id="cd-toolPen"
                  data-cd-action="set-annot-tool"
                  data-tool="pen"
                >
                  Pen
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-toolHighlighter"
                  data-cd-action="set-annot-tool"
                  data-tool="highlighter"
                >
                  Highlighter
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-toolArrow"
                  data-cd-action="set-annot-tool"
                  data-tool="arrow"
                >
                  Arrow ↗
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-toolBox"
                  data-cd-action="set-annot-tool"
                  data-tool="box"
                >
                  Box ▭
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-toolCircle"
                  data-cd-action="set-annot-tool"
                  data-tool="circle"
                >
                  Circle ○
                </button>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="color-dot active"
                  style={{ background: '#e4bf76' }}
                  data-cd-action="set-annot-color"
                  data-color="#e4bf76"
                  title="Gold"
                />
                <button
                  type="button"
                  className="color-dot"
                  style={{ background: '#e65f52' }}
                  data-cd-action="set-annot-color"
                  data-color="#e65f52"
                  title="Terracotta Red"
                />
                <button
                  type="button"
                  className="color-dot"
                  style={{ background: '#69b595' }}
                  data-cd-action="set-annot-color"
                  data-color="#69b595"
                  title="Sage"
                />
                <button
                  type="button"
                  className="color-dot"
                  style={{ background: '#38bdf8' }}
                  data-cd-action="set-annot-color"
                  data-color="#38bdf8"
                  title="Cobalt Cyan"
                />
                <button
                  type="button"
                  className="color-dot"
                  style={{ background: '#ffffff' }}
                  data-cd-action="set-annot-color"
                  data-color="#ffffff"
                  title="Chalk White"
                />
                <button
                  type="button"
                  className="color-dot"
                  style={{ background: '#14261f' }}
                  data-cd-action="set-annot-color"
                  data-color="#14261f"
                  title="Forest Ink"
                />
                <input
                  type="range"
                  id="cd-annotWidthSlider"
                  min={2}
                  max={16}
                  defaultValue={5}
                  style={{ width: '72px', accentColor: 'var(--accent-green)' }}
                  title="Stroke thickness"
                />
              </div>
              <span className="micro-label">
                INK LIVES ONLY ON THIS SLIDE · PERSISTS WHEN YOU GO BACK
              </span>
            </div>
          </details>

          {/* Recording Timer */}
          <details className="sb-details">
            <summary>
              <span>RECORDING TIMER</span>
              <span
                id="cd-recTimerDisplay"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              >
                00:00
              </span>
            </summary>
            <div className="sb-details-body">
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-paper"
                  id="cd-btnTimerToggle"
                  data-cd-action="toggle-timer"
                >
                  Start Timer
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  data-cd-action="reset-timer"
                >
                  Reset
                </button>
              </div>
            </div>
          </details>

          {/* Slide Deck Beats Rail */}
          <div
            className="sb-section warm"
            style={{
              padding: '10px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span className="micro-label">SLIDE DECK BEATS</span>
            <span className="micro-label" id="cd-stageSlideCounter">
              SLIDE 1 / 1
            </span>
          </div>
          <div className="slide-rail" id="cd-slideRail" />
        </aside>

        {/* RIGHT: Clean Full-Height Stage Deck (Exact 16:9 or 9:16) */}
        <section className="stage-pane">
          <button
            type="button"
            className="btn btn-sm btn-paper zen-exit-btn"
            data-cd-action="zen-mode"
            title="Return to sidebar & dock (Shortcut: M or Esc)"
          >
            Exit Zen (M)
          </button>
          <div className="stage-center">
            <div className="stage-frame orient-landscape" id="cd-stageFrame">
              <div id="cd-stageOutgoing" className="stage-outgoing-layer" aria-hidden="true" />
              <div
                id="cd-stageInner"
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              />
              <div id="cd-stageDipOverlay" className="stage-dip-overlay" aria-hidden="true" />
              <canvas className="annot-canvas" id="cd-annotCanvas" />
            </div>
          </div>

          <nav className="floating-dock" aria-label="Quick stage controls">
            <button
              type="button"
              className="dock-btn"
              data-cd-action="prev-slide"
              title="Previous slide (←)"
            >
              ← Prev
            </button>
            <span className="dock-counter" id="cd-dockCounter">
              01 / 01
            </span>
            <button
              type="button"
              className="dock-btn"
              data-cd-action="next-slide"
              title="Next slide (→ or Space)"
            >
              Next →
            </button>
            <span className="dock-sep" />
            <button
              type="button"
              className="dock-btn"
              id="cd-dockOrientBtn"
              data-cd-action="toggle-orient"
              title="Toggle 16:9 YouTube vs 9:16 Short"
            >
              16:9
            </button>
            <button
              type="button"
              className="dock-btn"
              data-cd-action="replay"
              title="Replay text fade-in (R)"
            >
              Replay
            </button>
            <button
              type="button"
              className="dock-btn"
              id="cd-dockAnnotBtn"
              data-cd-action="toggle-annot"
              title="Draw per-slide annotation (D)"
            >
              Annotate
            </button>
            <button
              type="button"
              className="dock-btn"
              data-cd-action="zen-mode"
              title="Hide sidebar & dock for clean capture (M)"
            >
              Zen
            </button>
          </nav>
        </section>
      </div>
    </main>
  );
}
