'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import '@/components/dashboard/dashboard.css';
import { PENDING_DRAFT_KEY } from '@/components/dashboard/AdminCaseCreatorModal';
import type { CaseStudyMetaRow, PendingDraftInspection, ProfileRow } from '@/types/saas';

/**
 * Sticky Admin/Dashboard banner mounted inside `/case-studio`.
 * - When Admin clicks "Inspect in Case Studio (Then Publish)" (`?inspectDraft=1`),
 *   shows a live Publish button right above the rendered Case Study.
 * - When opened from `/dashboard` (`?from=dashboard&caseId=...`), shows a clean
 *   Return to Dashboard shortcut (and Assign button for Admins).
 */
export function CaseInspectPublishBar() {
  const [draft, setDraft] = useState<PendingDraftInspection | null>(null);
  const [fromDashboard, setFromDashboard] = useState(false);
  const [caseId, setCaseId] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [publishedItem, setPublishedItem] = useState<CaseStudyMetaRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const isInspectDraft = params.get('inspectDraft') === '1';
    const isFromDash = params.get('from') === 'dashboard';
    const cid = params.get('caseId');

    let parsedDraft: PendingDraftInspection | null = null;
    if (isInspectDraft) {
      const raw = window.sessionStorage.getItem(PENDING_DRAFT_KEY);
      if (raw) {
        try {
          parsedDraft = JSON.parse(raw) as PendingDraftInspection;
        } catch {
          parsedDraft = null;
        }
      }
    }

    const t = window.setTimeout(() => {
      if (isFromDash) setFromDashboard(true);
      if (cid) setCaseId(cid);
      if (parsedDraft) setDraft(parsedDraft);
    }, 0);

    if (isInspectDraft || isFromDash) {
      fetch('/api/auth/me', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (j?.profile) setProfile(j.profile as ProfileRow);
        })
        .catch(() => undefined);
    }

    return () => window.clearTimeout(t);
  }, []);

  // Only show the top bar when Admin is inspecting an unpublished draft before publishing
  if (!draft) return null;

  const handlePublishDraft = async () => {
    if (!draft) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/case-studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawJson: draft.rawJson,
          title: draft.title,
          subtitle: draft.subtitle,
          category: draft.category,
          level: draft.level,
          emoji: draft.emoji,
          tags: draft.tags,
          stats: draft.stats,
          estimated_time: draft.estimated_time,
          status: 'published',
          is_public_demo: draft.is_public_demo,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not publish Case Study.');
        return;
      }
      window.sessionStorage.removeItem(PENDING_DRAFT_KEY);
      setPublishedItem(json.item as CaseStudyMetaRow);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="saas-inspect-bar" role="region" aria-label="Dashboard inspection controls">
      <div className="saas-inspect-meta">
        <Link href="/dashboard" className="saas-inspect-btn">
          ← Back to Dashboard
        </Link>
        {draft && !publishedItem && (
          <>
            <span className="saas-inspect-badge">Inspecting Draft</span>
            <strong>
              {draft.emoji} {draft.title}
            </strong>
            <span style={{ opacity: 0.8 }}>
              ({draft.category} · {draft.record_count} Records)
            </span>
          </>
        )}
        {publishedItem && (
          <>
            <span className="saas-inspect-badge">✓ Published to Library</span>
            <strong>{publishedItem.title}</strong>
          </>
        )}
        {!draft && fromDashboard && (
          <span>
            Viewing from SaaS Dashboard{profile ? ` (${profile.role})` : ''}
          </span>
        )}
        {error && <span style={{ color: '#fca5a5', fontWeight: 600 }}>{error}</span>}
      </div>

      <div className="saas-inspect-actions">
        {draft && !publishedItem && profile?.role === 'admin' && (
          <button
            type="button"
            className="saas-inspect-btn saas-inspect-btn-primary"
            disabled={busy}
            onClick={handlePublishDraft}
          >
            {busy ? 'Publishing…' : '🚀 Publish to Library'}
          </button>
        )}
        {publishedItem && (
          <Link
            href={`/dashboard?assign=${encodeURIComponent(publishedItem.id)}`}
            className="saas-inspect-btn saas-inspect-btn-primary"
          >
            Assign in Dashboard →
          </Link>
        )}
        {!draft && caseId && profile?.role === 'admin' && (
          <Link
            href={`/dashboard?assign=${encodeURIComponent(caseId)}`}
            className="saas-inspect-btn saas-inspect-btn-primary"
          >
            Assign Case →
          </Link>
        )}
      </div>
    </div>
  );
}
