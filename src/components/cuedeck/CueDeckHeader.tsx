'use client';

import Link from 'next/link';

export function CueDeckHeader() {
  return (
    <header className="cd-app-header hidden" id="cd-appHeader">
      <button
        type="button"
        className="wordmark"
        data-cd-action="switch-view"
        data-view="setup"
        title="Return to main CueDeck setup menu"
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
          <span className="wordmark-sub">YouTube &amp; Shorts Stage</span>
        </span>
      </button>

      <div className="nav-tabs">
        <button
          type="button"
          className="nav-tab"
          id="cd-tabSetup"
          data-cd-action="switch-view"
          data-view="setup"
        >
          01 · Setup &amp; JSON
        </button>
        <button
          type="button"
          className="nav-tab"
          id="cd-tabMedia"
          data-cd-action="switch-view"
          data-view="media"
          disabled
        >
          02 · Visuals &amp; Memes
        </button>
        <button
          type="button"
          className="nav-tab"
          id="cd-tabStudio"
          data-cd-action="switch-view"
          data-view="studio"
          disabled
        >
          03 · Recording Studio
        </button>
      </div>

      <div className="toolbar-group">
        <select className="select-pill" id="cd-themeSelect" title="Visual Design Theme">
          <option value="clinical-sage">Theme: Clinical Sage</option>
          <option value="judicial-parchment">Theme: Judicial Parchment</option>
          <option value="studio-blueprint">Theme: Technical Blueprint</option>
          <option value="terracotta-press">Theme: Editorial Terracotta</option>
          <option value="midnight-archive">Theme: Midnight Archive</option>
        </select>
        <button
          type="button"
          className="btn btn-sm btn-paper"
          id="cd-btnDownloadTop"
          data-cd-action="export-json"
          style={{ display: 'none' }}
        >
          Download Project
        </button>
        <button type="button" className="btn btn-sm btn-secondary" data-cd-action="open-help">
          Shortcuts
        </button>
        <Link href="/" className="btn btn-sm btn-secondary">
          ← Case Studio
        </Link>
      </div>
    </header>
  );
}
