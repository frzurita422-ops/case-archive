'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import '@/components/dashboard/dashboard.css';
import { BrandWordmark } from '@/components/BrandWordmark';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { loadGlobalTheme } from '@/lib/globalTheme';
import { AdminUsersPanel } from '@/components/dashboard/AdminUsersPanel';
import { AdminCaseCreatorModal } from '@/components/dashboard/AdminCaseCreatorModal';
import { AssignCaseModal } from '@/components/dashboard/AssignCaseModal';
import type {
  CaseAssignmentRow,
  CaseStudyMetaRow,
  InstructorStudentLink,
  ProfileRow,
} from '@/types/saas';

type DashboardTab = 'cases' | 'library' | 'users' | 'assignments' | 'students';

const LIB_PAGE_SIZE = 18;

export function DashboardShell() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [emailConfirmed, setEmailConfirmed] = useState<boolean>(true);
  const [confirmBannerDismissed, setConfirmBannerDismissed] = useState<boolean>(false);
  const [resendingEmail, setResendingEmail] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>('cases');

  // Data collections
  const [cases, setCases] = useState<CaseStudyMetaRow[]>([]);
  const [assignments, setAssignments] = useState<CaseAssignmentRow[]>([]);
  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [instructorLinks, setInstructorLinks] = useState<InstructorStudentLink[]>([]);
  const [linkedStudents, setLinkedStudents] = useState<ProfileRow[]>([]);
  const [hasAdminSecretKey, setHasAdminSecretKey] = useState(true);

  // UI filters & modals
  const [caseSearch, setCaseSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Topics');
  const [tablePage, setTablePage] = useState(1);
  const [libPage, setLibPage] = useState(1);
  const [showCreator, setShowCreator] = useState(false);
  const [assignTarget, setAssignTarget] = useState<CaseStudyMetaRow | null>(null);
  const [banner, setBanner] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async (isInitial = false) => {
    setLoading(true);
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meJson = await meRes.json();
      if (!meJson.profile) {
        router.replace('/login?next=/dashboard');
        return;
      }
      const currentProfile = meJson.profile as ProfileRow;
      setProfile(currentProfile);
      setEmailConfirmed(Boolean(meJson.emailConfirmed));
      if (isInitial) {
        setActiveTab(currentProfile.role === 'admin' ? 'cases' : 'assignments');
      }

      const [casesRes, assignRes, adminUsersRes] = await Promise.all([
        fetch('/api/case-studies', { cache: 'no-store' }),
        fetch('/api/assignments', { cache: 'no-store' }),
        currentProfile.role === 'admin'
          ? fetch('/api/admin/users', { cache: 'no-store' })
          : Promise.resolve(null),
      ]);

      let loadedCases: CaseStudyMetaRow[] = [];
      if (casesRes.ok) {
        const cj = await casesRes.json();
        loadedCases = cj.items ?? [];
        setCases(loadedCases);
      }
      if (assignRes.ok) {
        const aj = await assignRes.json();
        setAssignments(aj.assignments ?? []);
        setLinkedStudents(aj.linkedStudents ?? []);
        if (currentProfile.role === 'instructor') {
          setInstructorLinks(aj.instructorLinks ?? []);
        }
      }
      if (adminUsersRes && adminUsersRes.ok) {
        const uj = await adminUsersRes.json();
        setUsers(uj.users ?? []);
        setInstructorLinks(uj.instructorLinks ?? []);
        setHasAdminSecretKey(Boolean(uj.hasAdminSecretKey));
      }

      // Pre-open Assign modal if returning from Case Studio with ?assign=<caseId>
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const assignCaseId = params.get('assign');
        if (assignCaseId) {
          const found = loadedCases.find((c) => c.id === assignCaseId);
          if (found) setAssignTarget(found);
          params.delete('assign');
          const clean = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`;
          window.history.replaceState(window.history.state, '', clean);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadGlobalTheme('clinical-sage');
    const t = window.setTimeout(() => {
      void loadAll(true);
    }, 0);
    return () => window.clearTimeout(t);
  }, [loadAll]);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const handleResendConfirmation = async () => {
    if (!profile) return;
    setResendingEmail(true);
    setBanner(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const emailRedirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback?next=/dashboard`
          : undefined;
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: profile.email,
        options: { emailRedirectTo },
      });
      if (error) {
        setBanner({ type: 'error', text: error.message });
      } else {
        setBanner({
          type: 'ok',
          text: `Confirmation email resent to ${profile.email}. Check your inbox!`,
        });
      }
    } finally {
      setResendingEmail(false);
    }
  };

  const handleDeleteCase = async (item: CaseStudyMetaRow) => {
    if (!window.confirm(`Delete "${item.title}" from the database permanently?`)) return;
    setBusyId(item.id);
    setBanner(null);
    try {
      const res = await fetch(`/api/case-studies/${item.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'error', text: json.error || 'Could not delete Case Study.' });
        return;
      }
      setCases((prev) => prev.filter((c) => c.id !== item.id));
      setBanner({ type: 'ok', text: `Deleted "${item.title}".` });
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePublish = async (item: CaseStudyMetaRow) => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    setBusyId(item.id);
    setBanner(null);
    try {
      const res = await fetch(`/api/case-studies/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: 'error', text: json.error || 'Could not update status.' });
        return;
      }
      setCases((prev) => prev.map((c) => (c.id === item.id ? { ...c, status: nextStatus } : c)));
      setBanner({
        type: 'ok',
        text:
          nextStatus === 'published'
            ? `Published "${item.title}" to the Library.`
            : `Moved "${item.title}" back to Draft.`,
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveAssignment = async (assignmentId: string) => {
    setBusyId(assignmentId);
    setBanner(null);
    try {
      const res = await fetch(`/api/assignments?id=${encodeURIComponent(assignmentId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const json = await res.json();
        setBanner({ type: 'error', text: json.error || 'Could not remove assignment.' });
        return;
      }
      setAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
      setBanner({ type: 'ok', text: 'Assignment removed.' });
    } finally {
      setBusyId(null);
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>(['All Topics']);
    for (const c of cases) if (c.category) set.add(c.category);
    return Array.from(set);
  }, [cases]);

  const filteredCases = useMemo(() => {
    const q = caseSearch.trim().toLowerCase();
    return cases.filter((c) => {
      if (categoryFilter !== 'All Topics' && c.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q)
      );
    });
  }, [cases, caseSearch, categoryFilter]);

  const publishedCases = useMemo(
    () => filteredCases.filter((c) => c.status === 'published'),
    [filteredCases]
  );

  // Assignments directly TO the current user/instructor
  const myDirectAssignments = useMemo(() => {
    if (!profile) return [];
    return assignments.filter((a) => a.assignee_id === profile.id);
  }, [assignments, profile]);

  // Case IDs assigned to this instructor (so they can forward-assign them to their linked students)
  const instructorAssignableCaseIds = useMemo(() => {
    return new Set(myDirectAssignments.map((a) => a.case_study_id));
  }, [myDirectAssignments]);

  // Assignments this instructor sent to their linked students
  const instructorSentAssignments = useMemo(() => {
    if (!profile) return [];
    return assignments.filter((a) => a.assignee_id !== profile.id);
  }, [assignments, profile]);

  // Pagination helpers
  const tableTotalPages = Math.max(1, Math.ceil(filteredCases.length / LIB_PAGE_SIZE));
  const safeTablePage = Math.min(tablePage, tableTotalPages);
  const pagedTableCases = filteredCases.slice(
    (safeTablePage - 1) * LIB_PAGE_SIZE,
    safeTablePage * LIB_PAGE_SIZE
  );

  const libTotalPages = Math.max(1, Math.ceil(publishedCases.length / LIB_PAGE_SIZE));
  const safeLibPage = Math.min(libPage, libTotalPages);
  const pagedLibraryCases = publishedCases.slice(
    (safeLibPage - 1) * LIB_PAGE_SIZE,
    safeLibPage * LIB_PAGE_SIZE
  );

  if (loading || !profile) {
    return (
      <main className="home-shell">
        <div className="paper-card" style={{ marginTop: '36px' }}>
          <div className="card-body" style={{ textAlign: 'center', padding: '40px' }}>
            <span className="micro-label">LOADING WORKSPACE</span>
            <p className="saas-muted">Connecting to Supabase and loading your dashboard…</p>
          </div>
        </div>
      </main>
    );
  }

  const isAdmin = profile.role === 'admin';
  const isInstructor = profile.role === 'instructor';
  const eligibleAssignRecipients = isAdmin ? users : linkedStudents;

  return (
    <main className="home-shell">
      <header className="home-topbar">
        <Link href="/" className="wordmark-link" title="Return to Case Archive Landing Page">
          <BrandWordmark title="CASE ARCHIVE" subtitle="SAAS DASHBOARD" />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className={`saas-role-pill saas-role-${profile.role}`}>
            {profile.role === 'admin' ? '👑 Admin' : profile.role === 'instructor' ? '🎓 Instructor' : '👤 User'}
          </span>
          <span className="saas-muted" style={{ fontSize: '12.5px' }}>
            {profile.full_name || profile.email}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </header>

      {!emailConfirmed && !confirmBannerDismissed && (
        <div
          className="saas-alert saas-alert-warn"
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            marginTop: '12px',
            marginBottom: '8px',
          }}
        >
          <span>
            <strong>✉️ Please confirm your email if you haven&apos;t yet.</strong> Check{' '}
            <code>{profile.email}</code> for your verification link.
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={resendingEmail}
              onClick={handleResendConfirmation}
            >
              {resendingEmail ? 'Sending…' : 'Resend Email'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              aria-label="Dismiss email confirmation reminder"
              onClick={() => setConfirmBannerDismissed(true)}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <section className="home-hero" style={{ marginBottom: '20px' }}>
        <span className="serif-italic home-kicker">
          {isAdmin
            ? '👑 Admin Control Center · Create, inspect, publish & assign Case Studies'
            : isInstructor
              ? '🎓 Instructor Workspace · Inspect assigned Case Studies & assign to your students'
              : '👤 Learner Dashboard · Your assigned Case Studies & Library'}
        </span>
        <h1 className="serif-title home-headline" style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}>
          {isAdmin
            ? 'Manage courses, instructors, and learners.'
            : isInstructor
              ? 'Guide your assigned learners.'
              : 'Your guided case study workspace.'}
        </h1>
      </section>

      {/* Role KPI Strip */}
      <section className="saas-kpi-grid">
        <div className="saas-kpi-card">
          <span className="micro-label">PUBLISHED LIBRARY CASES</span>
          <div className="saas-kpi-val">
            {cases.filter((c) => c.status === 'published').length}
          </div>
        </div>
        {isAdmin && (
          <>
            <div className="saas-kpi-card">
              <span className="micro-label">TOTAL USERS</span>
              <div className="saas-kpi-val">{users.length}</div>
            </div>
            <div className="saas-kpi-card">
              <span className="micro-label">INSTRUCTORS</span>
              <div className="saas-kpi-val">
                {users.filter((u) => u.role === 'instructor').length}
              </div>
            </div>
            <div className="saas-kpi-card">
              <span className="micro-label">ACTIVE ASSIGNMENTS</span>
              <div className="saas-kpi-val">{assignments.length}</div>
            </div>
          </>
        )}
        {isInstructor && (
          <>
            <div className="saas-kpi-card">
              <span className="micro-label">ASSIGNED TO ME (BY ADMIN)</span>
              <div className="saas-kpi-val">{myDirectAssignments.length}</div>
            </div>
            <div className="saas-kpi-card">
              <span className="micro-label">MY LINKED STUDENTS</span>
              <div className="saas-kpi-val">{linkedStudents.length}</div>
            </div>
          </>
        )}
        {profile.role === 'user' && (
          <div className="saas-kpi-card">
            <span className="micro-label">MY ASSIGNED CASES</span>
            <div className="saas-kpi-val">{myDirectAssignments.length}</div>
          </div>
        )}
      </section>

      {banner && (
        <div className={`saas-alert ${banner.type === 'ok' ? 'saas-alert-ok' : 'saas-alert-error'}`}>
          {banner.text}
        </div>
      )}

      {/* Role-Specific Navigation Tabs */}
      <nav className="saas-nav-bar" aria-label="Dashboard sections">
        {isAdmin && (
          <button
            type="button"
            className={`saas-nav-tab ${activeTab === 'cases' ? 'active' : ''}`}
            onClick={() => setActiveTab('cases')}
          >
            🔎 Case Studies ({cases.length})
          </button>
        )}
        {!isAdmin && (
          <button
            type="button"
            className={`saas-nav-tab ${activeTab === 'assignments' ? 'active' : ''}`}
            onClick={() => setActiveTab('assignments')}
          >
            📋 {isInstructor ? 'Assigned to Me' : 'My Assigned Cases'} ({myDirectAssignments.length})
          </button>
        )}
        <button
          type="button"
          className={`saas-nav-tab ${activeTab === 'library' ? 'active' : ''}`}
          onClick={() => setActiveTab('library')}
        >
          📚 Dashboard Library ({cases.filter((c) => c.status === 'published').length})
        </button>
        {isAdmin && (
          <>
            <button
              type="button"
              className={`saas-nav-tab ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              👥 Users &amp; Instructors ({users.length})
            </button>
            <button
              type="button"
              className={`saas-nav-tab ${activeTab === 'assignments' ? 'active' : ''}`}
              onClick={() => setActiveTab('assignments')}
            >
              📌 Assignments ({assignments.length})
            </button>
          </>
        )}
        {isInstructor && (
          <button
            type="button"
            className={`saas-nav-tab ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            🎓 My Students ({linkedStudents.length})
          </button>
        )}
      </nav>

      {/* ===================== ADMIN TAB: CASE STUDIES TABLE ===================== */}
      {isAdmin && activeTab === 'cases' && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">ADMIN CASE STUDY MANAGER</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Create, Inspect, Publish, Assign &amp; Delete Case Studies
              </strong>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowCreator(true)}
            >
              + Create Case Study (JSON)
            </button>
          </div>
          <div className="card-body">
            <div className="saas-toolbar">
              <input
                type="search"
                className="saas-input"
                style={{ maxWidth: '340px' }}
                placeholder="Search title, category, difficulty…"
                value={caseSearch}
                onChange={(e) => {
                  setCaseSearch(e.target.value);
                  setTablePage(1);
                }}
              />
              <select
                className="saas-select"
                style={{ width: 'auto' }}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setTablePage(1);
                }}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="saas-table-wrap">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Case Study</th>
                    <th>Category</th>
                    <th>Records</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedTableCases.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>
                          {c.emoji} {c.title}
                        </strong>
                        <div className="saas-muted" style={{ fontSize: '12px' }}>
                          {c.level} · {c.estimated_time || c.stats}
                        </div>
                      </td>
                      <td>{c.category}</td>
                      <td>{c.record_count}</td>
                      <td>
                        <span className={`saas-status-pill saas-status-${c.status}`}>
                          {c.status}
                        </span>
                      </td>
                      <td>
                        <div className="saas-row-actions">
                          <Link
                            href={`/case-studio?caseId=${encodeURIComponent(c.id)}&from=dashboard`}
                            className="btn btn-secondary btn-sm"
                          >
                            Inspect
                          </Link>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={busyId === c.id}
                            onClick={() => handleTogglePublish(c)}
                          >
                            {c.status === 'published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={c.status !== 'published'}
                            onClick={() => setAssignTarget(c)}
                          >
                            Assign
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm saas-btn-danger"
                            disabled={busyId === c.id}
                            onClick={() => handleDeleteCase(c)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {pagedTableCases.length === 0 && (
                    <tr>
                      <td colSpan={5} className="saas-muted" style={{ textAlign: 'center', padding: '28px' }}>
                        No Case Studies in Supabase yet. Click <strong>+ Create Case Study (JSON)</strong> or run the 740-case migration script.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {tableTotalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                <span className="micro-label">
                  PAGE {safeTablePage} OF {tableTotalPages} ({filteredCases.length} CASES)
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeTablePage <= 1}
                    onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeTablePage >= tableTotalPages}
                    onClick={() => setTablePage((p) => Math.min(tableTotalPages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      )}

      {/* ===================== DASHBOARD LIBRARY TAB (ALL ROLES) ===================== */}
      {activeTab === 'library' && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">SUPABASE CASE STUDY LIBRARY</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Browse &amp; Inspect Available Case Studies ({publishedCases.length})
              </strong>
            </div>
            {isAdmin && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setShowCreator(true)}
              >
                + Add Case Study
              </button>
            )}
          </div>
          <div className="card-body">
            <div className="saas-toolbar">
              <input
                type="search"
                className="saas-input"
                style={{ maxWidth: '340px' }}
                placeholder="Search library…"
                value={caseSearch}
                onChange={(e) => {
                  setCaseSearch(e.target.value);
                  setLibPage(1);
                }}
              />
              <select
                className="saas-select"
                style={{ width: 'auto' }}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setLibPage(1);
                }}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="saas-card-grid">
              {pagedLibraryCases.map((c) => {
                const canAssign =
                  isAdmin || (isInstructor && instructorAssignableCaseIds.has(c.id));
                return (
                  <div key={c.id} className="saas-case-card">
                    <div>
                      <div className="saas-case-card-top">
                        <span className="micro-label">
                          {c.emoji} {c.category}
                        </span>
                        <span className="saas-chip">{c.record_count} Records</span>
                      </div>
                      <h3 className="serif-title saas-case-title">{c.title}</h3>
                      <p className="saas-muted" style={{ margin: 0, fontSize: '12.5px' }}>
                        {c.subtitle}
                      </p>
                      <div className="saas-chip-row">
                        <span className="saas-chip">{c.level}</span>
                        {c.estimated_time && <span className="saas-chip">{c.estimated_time}</span>}
                      </div>
                    </div>
                    <div className="saas-row-actions">
                      <Link
                        href={`/case-studio?caseId=${encodeURIComponent(c.id)}&from=dashboard`}
                        className="btn btn-secondary btn-sm"
                      >
                        {profile.role === 'user' ? 'Open Case →' : 'Inspect →'}
                      </Link>
                      {canAssign && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => setAssignTarget(c)}
                        >
                          Assign
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {pagedLibraryCases.length === 0 && (
              <p className="saas-muted" style={{ textAlign: 'center', padding: '28px' }}>
                No published Case Studies match this filter yet.
              </p>
            )}

            {libTotalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                <span className="micro-label">
                  PAGE {safeLibPage} OF {libTotalPages}
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeLibPage <= 1}
                    onClick={() => setLibPage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeLibPage >= libTotalPages}
                    onClick={() => setLibPage((p) => Math.min(libTotalPages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      )}

      {/* ===================== ADMIN TAB: USERS & INSTRUCTORS ===================== */}
      {isAdmin && activeTab === 'users' && (
        <AdminUsersPanel
          currentUserId={profile.id}
          users={users}
          instructorLinks={instructorLinks}
          hasAdminSecretKey={hasAdminSecretKey}
          onRefresh={loadAll}
        />
      )}

      {/* ===================== ASSIGNMENTS TAB (ADMIN TABLE / INSTRUCTOR & USER CARDS) ===================== */}
      {activeTab === 'assignments' && isAdmin && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">ALL ACTIVE ASSIGNMENTS</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Assigned Case Studies ({assignments.length})
              </strong>
            </div>
          </div>
          <div className="card-body">
            <div className="saas-table-wrap">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Case Study</th>
                    <th>Recipient</th>
                    <th>Assigned By</th>
                    <th>Due Date</th>
                    <th>Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>
                          {a.case_study?.emoji || '🔎'} {a.case_study?.title || a.case_study_id}
                        </strong>
                      </td>
                      <td>
                        {a.assignee?.full_name || a.assignee?.email || a.assignee_id}{' '}
                        {a.assignee?.role && (
                          <span className={`saas-role-pill saas-role-${a.assignee.role}`}>
                            {a.assignee.role}
                          </span>
                        )}
                      </td>
                      <td className="saas-muted">
                        {a.assigner?.full_name || a.assigner?.email || '—'}
                      </td>
                      <td className="saas-muted">{a.due_date || '—'}</td>
                      <td className="saas-muted">{a.notes || '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm saas-btn-danger"
                          disabled={busyId === a.id}
                          onClick={() => handleRemoveAssignment(a.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                  {assignments.length === 0 && (
                    <tr>
                      <td colSpan={6} className="saas-muted" style={{ textAlign: 'center', padding: '24px' }}>
                        No assignments yet. Use the <strong>Assign</strong> button on any published Case Study.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </article>
      )}

      {activeTab === 'assignments' && !isAdmin && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">
                {isInstructor ? 'ASSIGNED BY ADMIN TO YOU' : 'YOUR GUIDED TRAINING QUEUE'}
              </span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                {isInstructor
                  ? `Case Studies Ready to Inspect or Assign (${myDirectAssignments.length})`
                  : `My Assigned Case Studies (${myDirectAssignments.length})`}
              </strong>
            </div>
          </div>
          <div className="card-body">
            <div className="saas-card-grid">
              {myDirectAssignments.map((a) => {
                const c = a.case_study;
                if (!c) return null;
                return (
                  <div key={a.id} className="saas-case-card">
                    <div>
                      <div className="saas-case-card-top">
                        <span className="micro-label">
                          {c.emoji} {c.category}
                        </span>
                        {a.due_date && <span className="saas-chip">Due {a.due_date}</span>}
                      </div>
                      <h3 className="serif-title saas-case-title">{c.title}</h3>
                      <p className="saas-muted" style={{ margin: 0, fontSize: '12.5px' }}>
                        {c.subtitle}
                      </p>
                      {a.notes && (
                        <div className="saas-alert saas-alert-ok" style={{ marginTop: '10px', marginBottom: 0, padding: '7px 10px', fontSize: '12px' }}>
                          <strong>Note:</strong> {a.notes}
                        </div>
                      )}
                    </div>
                    <div className="saas-row-actions">
                      <Link
                        href={`/case-studio?caseId=${encodeURIComponent(c.id)}&from=dashboard`}
                        className="btn btn-primary btn-sm"
                      >
                        {isInstructor ? 'Inspect Case →' : 'Launch Case Study →'}
                      </Link>
                      {isInstructor && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setAssignTarget(c)}
                        >
                          Assign to Students
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {myDirectAssignments.length === 0 && (
              <p className="saas-muted" style={{ textAlign: 'center', padding: '28px' }}>
                {isInstructor
                  ? 'No Case Studies have been assigned to you by an Admin yet.'
                  : 'You have no assigned Case Studies yet. Check back soon or explore the Dashboard Library tab!'}
              </p>
            )}
          </div>
        </article>
      )}

      {/* ===================== INSTRUCTOR TAB: MY LINKED STUDENTS ===================== */}
      {isInstructor && activeTab === 'students' && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">MY LINKED LEARNERS</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Students Assigned to You by Admin ({linkedStudents.length})
              </strong>
            </div>
          </div>
          <div className="card-body">
            <div className="saas-table-wrap">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Assigned Case Studies</th>
                  </tr>
                </thead>
                <tbody>
                  {linkedStudents.map((st) => {
                    const stAssignments = instructorSentAssignments.filter(
                      (a) => a.assignee_id === st.id
                    );
                    return (
                      <tr key={st.id}>
                        <td>
                          <strong>{st.full_name || '—'}</strong>
                        </td>
                        <td>{st.email}</td>
                        <td>
                          {stAssignments.length === 0 ? (
                            <span className="saas-muted">None assigned yet</span>
                          ) : (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                              {stAssignments.map((a) => (
                                <span key={a.id} className="saas-chip">
                                  {a.case_study?.title || a.case_study_id}
                                  <button
                                    type="button"
                                    style={{
                                      marginLeft: '6px',
                                      border: 'none',
                                      background: 'transparent',
                                      cursor: 'pointer',
                                      color: '#b91c1c',
                                      fontWeight: 700,
                                    }}
                                    title="Remove assignment"
                                    onClick={() => handleRemoveAssignment(a.id)}
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {linkedStudents.length === 0 && (
                    <tr>
                      <td colSpan={3} className="saas-muted" style={{ textAlign: 'center', padding: '24px' }}>
                        No users have been linked to your Instructor account yet. Ask an Admin to link students in the Users tab.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </article>
      )}

      {/* Modals */}
      {showCreator && (
        <AdminCaseCreatorModal
          onClose={() => setShowCreator(false)}
          onPublished={async (item) => {
            setShowCreator(false);
            setBanner({
              type: 'ok',
              text: `Published "${item.title}" to the Supabase Library! You can now assign it below.`,
            });
            await loadAll();
            setAssignTarget(item);
          }}
        />
      )}

      {assignTarget && (
        <AssignCaseModal
          caseStudy={assignTarget}
          assignerRole={profile.role}
          eligibleRecipients={eligibleAssignRecipients}
          onClose={() => setAssignTarget(null)}
          onAssigned={async () => {
            setBanner({
              type: 'ok',
              text: `Assigned "${assignTarget.title}" successfully.`,
            });
            await loadAll();
          }}
        />
      )}
    </main>
  );
}
