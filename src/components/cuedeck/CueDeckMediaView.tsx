'use client';

export function CueDeckMediaView() {
  return (
    <main id="cd-viewMedia" className="cd-view">
      <div className="home-shell" style={{ paddingTop: '26px', paddingBottom: '26px' }}>
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">STEP 2 · ORDERED VISUAL ARTIFACTS &amp; MEMES</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Attach images, choose offline memes, or use kinetic typography
              </strong>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm btn-paper"
                data-cd-action="open-meme-modal"
              >
                Meme Library
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                data-cd-action="switch-view"
                data-view="studio"
              >
                Enter Recording Studio →
              </button>
            </div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <button
                type="button"
                className="btn btn-sm btn-paper"
                data-cd-action="convert-missing"
                data-mode="kinetic-keywords"
              >
                Fill empty slots → Kinetic Keywords
              </button>
              <button
                type="button"
                className="btn btn-sm btn-paper"
                data-cd-action="convert-missing"
                data-mode="kinetic-full"
              >
                Fill empty slots → Kinetic Full Words
              </button>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                data-cd-action="export-md"
              >
                Export Shot List (.md)
              </button>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                data-cd-action="export-json"
              >
                Download Full Bundle (.json)
              </button>
            </div>
            <div id="cd-mediaList" className="upload-slot-list" />
          </div>
        </article>
      </div>
    </main>
  );
}
