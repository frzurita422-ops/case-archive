interface BrandWordmarkProps {
  title?: string;
  subtitle?: string;
  buttonId?: string;
  titleId?: string;
  subtitleId?: string;
}

export function BrandWordmark({
  title = 'CASE ARCHIVE',
  subtitle = 'MODULAR INVESTIGATION STUDIO',
  buttonId,
  titleId,
  subtitleId,
}: BrandWordmarkProps) {
  const inner = (
    <>
      <svg
        className="wordmark-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        <path d="M8 7h8M8 11h6" />
      </svg>
      <div className="wordmark-text">
        <span className="wordmark-title" id={titleId}>{title}</span>
        <span className="wordmark-sub" id={subtitleId}>{subtitle}</span>
      </div>
    </>
  );

  if (buttonId) {
    return (
      <button
        type="button"
        className="wordmark wordmark-btn"
        id={buttonId}
        title="Return to home setup screen"
      >
        {inner}
      </button>
    );
  }

  return <div className="wordmark">{inner}</div>;
}
