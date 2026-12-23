'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BrandWordmark } from '@/components/BrandWordmark';

function resolveReturnLabel(href: string): string {
  if (href.includes('tab=library')) return '← Library';
  if (href.includes('tab=course-view')) return '← Course';
  if (href.includes('tab=courses')) return '← Courses';
  if (href.includes('tab=assignments')) return '← Assignments';
  if (href.includes('tab=cases')) return '← Case Studio';
  return '← Home';
}

export function InvestigationHeader() {
  const [returnHref, setReturnHref] = useState('/dashboard');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('returnTo');
    if (raw && raw.startsWith('/dashboard')) {
      const t = window.setTimeout(() => setReturnHref(raw), 0);
      return () => window.clearTimeout(t);
    }
  }, []);

  const returnLabel = resolveReturnLabel(returnHref);

  return (
    <header id="app-header" className="app-header hidden">
      <Link href="/dashboard" className="wordmark-link" title="Return to Dashboard Home">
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
        <Link href={returnHref} className="btn btn-secondary btn-sm">{returnLabel}</Link>
      </div>
    </header>
  );
}
