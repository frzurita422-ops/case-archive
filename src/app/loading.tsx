export default function GlobalLoading() {
  return (
    <div className="kb-sync-overlay" role="status" aria-live="polite" aria-label="Loading">
      <div className="kb-spinner" />
    </div>
  );
}
