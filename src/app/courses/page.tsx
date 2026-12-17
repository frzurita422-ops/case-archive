'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import '@/components/dashboard/dashboard.css';
import { BrandWordmark } from '@/components/BrandWordmark';
import { CourseViewerPanel } from '@/components/dashboard/CourseViewerPanel';
import { loadGlobalTheme } from '@/lib/globalTheme';
import type { CaseStudyMetaRow, CourseRow } from '@/types/saas';

export default function PublicCoursePage() {
  const router = useRouter();
  const [course, setCourse] = useState<CourseRow | null>(null);
  const [cases, setCases] = useState<CaseStudyMetaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadGlobalTheme('clinical-sage');
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug') || params.get('id');
    if (!slug) {
      const t = window.setTimeout(() => {
        setError('No course specified.');
        setLoading(false);
      }, 0);
      return () => window.clearTimeout(t);
    }

    let cancelled = false;
    fetch(`/api/courses/${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Course not found');
        return json;
      })
      .then((json) => {
        if (cancelled) return;
        setCourse(json.item as CourseRow);
        setCases((json.caseStudies ?? []) as CaseStudyMetaRow[]);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Could not load course.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="saas-page-root">
      <header className="saas-topbar">
        <div className="saas-topbar-left">
          <Link href="/" className="wordmark-link" title="Return to Case Archive Landing Page">
            <BrandWordmark title="CASE ARCHIVE" subtitle="COURSE VIEWER" />
          </Link>
        </div>
        <div className="saas-topbar-right">
          <Link href="/library" className="btn btn-secondary btn-sm">
            ← Back to Library
          </Link>
        </div>
      </header>

      <main className="home-shell saas-shell">
        <div className="saas-layout">
          <section className="saas-main-panel">
            {loading && (
              <article className="paper-card">
                <div className="card-body" style={{ textAlign: 'center', padding: '36px' }}>
                  <span className="micro-label">LOADING COURSE</span>
                  <p className="saas-muted">Fetching course modules and activities…</p>
                </div>
              </article>
            )}
            {!loading && error && (
              <article className="paper-card">
                <div className="card-body" style={{ textAlign: 'center', padding: '36px' }}>
                  <div className="saas-alert saas-alert-error">{error}</div>
                  <Link href="/library" className="btn btn-primary btn-sm">
                    Return to Library
                  </Link>
                </div>
              </article>
            )}
            {!loading && course && (
              <CourseViewerPanel
                course={course}
                cases={cases}
                backLabel="← Back to Library"
                onBack={() => router.push('/library')}
                fromDashboard={false}
              />
            )}
          </section>
        </div>

        <footer className="home-footer">
          <span className="micro-label">CASE ARCHIVE · MODULAR COURSE STUDIO</span>
          <span className="micro-label">OBSERVE · QUESTION · TEST · REVISE</span>
        </footer>
      </main>
    </div>
  );
}
