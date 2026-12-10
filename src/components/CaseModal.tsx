export function CaseModal() {
  return (
    <>
      <div id="modal-backdrop" className="modal-backdrop hidden" role="dialog" aria-modal="true">
        <div className="modal-dialog">
          <div className="modal-header">
            <div>
              <span className="micro-label" id="modal-kicker" />
              <h2 className="serif-title modal-title" id="modal-title" />
            </div>
            <button className="modal-close" id="modal-close-btn" aria-label="Close modal">×</button>
          </div>
          <div className="modal-provenance hidden" id="modal-provenance" />
          <div className="modal-body" id="modal-body" />
          <div className="modal-footer" id="modal-footer" />
        </div>
      </div>

      <div id="lightbox" className="lightbox-backdrop hidden">
        <button className="btn btn-paper btn-sm" id="lightbox-close" style={{ position: 'fixed', top: '18px', right: '18px' }}>Close [Esc]</button>
        <img id="lightbox-img" alt="Enlarged case artifact" />
        <div id="lightbox-caption" className="lightbox-caption" />
      </div>

      <div id="print-report" className="print-report" />
    </>
  );
}