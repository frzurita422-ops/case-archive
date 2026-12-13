'use client';

import Link from 'next/link';
import { BrandWordmark } from '@/components/BrandWordmark';
import { THEMES } from '@/lib/themeManager';

export function InvestigationHeader() {
  return (
    <header id="app-header" className="app-header hidden">
      <BrandWordmark
        title="CASE ARCHIVE"
        subtitle="MODULAR INVESTIGATION"
        buttonId="btn-return-home"
        titleId="hdr-brand-title"
        subtitleId="hdr-brand-sub"
      />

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
        <select
          id="hdr-theme-select"
          className="theme-select"
          aria-label="Color theme"
          defaultValue="clinical-sage"
        >
          {THEMES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <button className="btn btn-paper btn-sm" id="btn-hdr-guide">Guide &amp; Tutor</button>
        <button className="btn btn-secondary btn-sm" id="btn-new-case">New Case</button>
        <Link href="/" className="btn btn-secondary btn-sm">← Home</Link>
      </div>
    </header>
  );
}