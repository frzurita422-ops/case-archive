'use client';

import Link from 'next/link';
import { BrandWordmark } from '@/components/BrandWordmark';

export function InvestigationHeader() {
  return (
    <header id="app-header" className="app-header hidden">
      <Link href="/" className="wordmark-link" title="Return to Case Archive Landing Page">
        <BrandWordmark
          title="CASE ARCHIVE"
          subtitle="MODULAR INVESTIGATION"
          titleId="hdr-brand-title"
          subtitleId="hdr-brand-sub"
        />
      </Link>

      <div className="header-center" id="hdr-case-crumb" />

      <div className="header-right">
        <div className="stat-pill">
          <span className="micro-label">COMPLETED</span>
          <strong id="hdr-progress-count">0/12</strong>
        </div>
        <div className="stat-pill">
          <span className="micro-label">QUIZ ACCURACY</span>
          <strong id="hdr-accuracy">—</strong>
        </div>
        <button className="btn btn-paper btn-sm" id="btn-hdr-guide">Guide &amp; Tutor</button>
        <button className="btn btn-secondary btn-sm" id="btn-new-case">New Case</button>
        <Link href="/" className="btn btn-secondary btn-sm">← Home</Link>
      </div>
    </header>
  );
}
