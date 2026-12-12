export function CaseModal() {
  return (
    <>
      <section id="screen-detail" className="detail-page-shell hidden" aria-label="Section page">
        <div className="detail-page-container">
          <div className="detail-topbar">
            <div className="detail-nav-group">
              <button type="button" className="btn btn-secondary btn-sm" id="detail-top-back-btn">
                ← Back
              </button>
              <button
                type="button"
                className="btn btn-paper btn-sm hidden"
                id="detail-top-journal-btn"
              >
                Open Journal
              </button>
            </div>
            <span className="micro-label" id="detail-top-status" />
          </div>

          <article id="detail-article" className="detail-article">
            <header className="detail-header">
              <span className="micro-label" id="modal-kicker" />
              <h2 className="serif-title modal-title" id="modal-title" />
            </header>
            <div className="modal-provenance hidden" id="modal-provenance" />
            <div className="detail-body" id="modal-body" />
            <div className="detail-footer" id="modal-footer" />
          </article>
        </div>

        <footer className="workspace-footer">
          <span className="micro-label">CASE ARCHIVE · GENERAL LEARNER EDITION</span>
          <span className="micro-label">OBSERVE · QUESTION · TEST · REVISE</span>
        </footer>
      </section>

      <div id="lightbox" className="lightbox-backdrop hidden">
        <button
          className="btn btn-paper btn-sm"
          id="lightbox-close"
          style={{ position: 'fixed', top: '18px', right: '18px' }}
        >
          Close [Esc]
        </button>
        <img id="lightbox-img" alt="Enlarged case artifact" />
        <div id="lightbox-caption" className="lightbox-caption" />
      </div>

      <div id="print-report" className="print-report" />
    </>
  );
}
