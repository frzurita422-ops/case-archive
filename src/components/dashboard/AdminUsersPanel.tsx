'use client';

import React, { useMemo, useState } from 'react';
import type { InstructorStudentLink, ProfileRow, UserRole } from '@/types/saas';

interface AdminUsersPanelProps {
  currentUserId: string;
  users: ProfileRow[];
  instructorLinks: InstructorStudentLink[];
  hasAdminSecretKey: boolean;
  onRefresh: () => Promise<void>;
}

const TABLE_PAGE_SIZE = 10;

export function AdminUsersPanel({
  currentUserId,
  users,
  instructorLinks,
  hasAdminSecretKey,
  onRefresh,
}: AdminUsersPanelProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [usersPage, setUsersPage] = useState(1);
  const [linksPage, setLinksPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  // Instructor <-> Student linker state
  const [linkInstructorId, setLinkInstructorId] = useState('');
  const [linkStudentId, setLinkStudentId] = useState('');

  const instructors = useMemo(() => users.filter((u) => u.role === 'instructor'), [users]);
  const learners = useMemo(() => users.filter((u) => u.role === 'user'), [users]);

  const userMap = useMemo(() => {
    const m = new Map<string, ProfileRow>();
    for (const u of users) m.set(u.id, u);
    return m;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        u.full_name.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const usersTotalPages = Math.max(1, Math.ceil(filteredUsers.length / TABLE_PAGE_SIZE));
  const safeUsersPage = Math.min(usersPage, usersTotalPages);
  const pagedUsers = filteredUsers.slice(
    (safeUsersPage - 1) * TABLE_PAGE_SIZE,
    safeUsersPage * TABLE_PAGE_SIZE
  );

  const linksTotalPages = Math.max(1, Math.ceil(instructorLinks.length / TABLE_PAGE_SIZE));
  const safeLinksPage = Math.min(linksPage, linksTotalPages);
  const pagedLinks = instructorLinks.slice(
    (safeLinksPage - 1) * TABLE_PAGE_SIZE,
    safeLinksPage * TABLE_PAGE_SIZE
  );

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, full_name: fullName, role }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: json.error || 'Could not create user.' });
        return;
      }
      setEmail('');
      setPassword('');
      setFullName('');
      setRole('user');
      setShowCreate(false);
      setMessage({ type: 'ok', text: `Created ${json.user.role} account for ${json.user.email}.` });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: json.error || 'Could not update role.' });
        return;
      }
      setMessage({ type: 'ok', text: `Updated role for ${json.user.email} to ${nextRole}.` });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteUser = async (u: ProfileRow) => {
    if (!window.confirm(`Permanently delete ${u.email} (${u.role})? This cannot be undone.`)) {
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: json.error || 'Could not delete user.' });
        return;
      }
      setMessage({ type: 'ok', text: `Deleted user ${u.email}.` });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleLinkStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkInstructorId || !linkStudentId) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/instructor-students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instructor_id: linkInstructorId,
          student_id: linkStudentId,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: json.error || 'Could not link student.' });
        return;
      }
      setMessage({ type: 'ok', text: 'Linked student to instructor successfully.' });
      setLinkStudentId('');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleUnlink = async (linkId: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/instructor-students?id=${encodeURIComponent(linkId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const json = await res.json();
        setMessage({ type: 'error', text: json.error || 'Could not unlink.' });
        return;
      }
      setMessage({ type: 'ok', text: 'Removed instructor-student link.' });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {!hasAdminSecretKey && (
        <div className="saas-alert saas-alert-warn">
          <strong>One-time setup needed for Create/Delete User:</strong> Add{' '}
          <code>SUPABASE_SECRET_KEY</code> to <code>.env.local</code> (and Vercel env vars) from
          your{' '}
          <a
            href="https://supabase.com/dashboard/project/ywjspfayscbtystkgdxd/settings/api-keys"
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: 'underline', fontWeight: 600 }}
          >
            Supabase API Keys
          </a>
          . Role updates and Instructor–Student linking already work!
        </div>
      )}

      {message && (
        <div className={`saas-alert ${message.type === 'ok' ? 'saas-alert-ok' : 'saas-alert-error'}`}>
          {message.text}
        </div>
      )}

      {/* Users Table Card */}
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">ADMIN USER DIRECTORY</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              All Users ({users.length})
            </strong>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setFullName('');
              setEmail('');
              setPassword('');
              setRole('user');
              setShowCreate(true);
            }}
          >
            + Create User
          </button>
        </div>

        <div className="card-body">
          <div className="saas-toolbar">
            <input
              type="search"
              className="saas-input"
              style={{ maxWidth: '320px' }}
              placeholder="Search name or email…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setUsersPage(1);
              }}
            />
            <div className="saas-auth-tabs">
              {(['all', 'admin', 'instructor', 'user'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`saas-tab-btn ${roleFilter === r ? 'active' : ''}`}
                  onClick={() => {
                    setRoleFilter(r);
                    setUsersPage(1);
                  }}
                >
                  {r === 'all' ? 'All' : r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="saas-table-wrap">
            <table className="saas-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.full_name || '—'}</strong>
                      {u.id === currentUserId && (
                        <span className="saas-chip" style={{ marginLeft: '6px' }}>
                          You
                        </span>
                      )}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        className="saas-select"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: '12.5px' }}
                        value={u.role}
                        disabled={busy || u.id === currentUserId}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      >
                        <option value="user">User</option>
                        <option value="instructor">Instructor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="saas-muted">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="saas-row-actions">
                        <button
                          type="button"
                          className="saas-icon-btn saas-icon-btn-danger"
                          title="Delete User"
                          aria-label={`Delete ${u.email}`}
                          disabled={busy || u.id === currentUserId}
                          onClick={() => handleDeleteUser(u)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pagedUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="saas-muted" style={{ textAlign: 'center', padding: '24px' }}>
                      No matching users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {usersTotalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
              <span className="micro-label">
                PAGE {safeUsersPage} OF {usersTotalPages} ({filteredUsers.length} USERS · {TABLE_PAGE_SIZE} PER PAGE)
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeUsersPage <= 1}
                  onClick={() => setUsersPage((p) => Math.max(1, p - 1))}
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeUsersPage >= usersTotalPages}
                  onClick={() => setUsersPage((p) => Math.min(usersTotalPages, p + 1))}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </article>

      {/* Instructor <-> Student Roster Links */}
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">INSTRUCTOR ROSTER PERMISSIONS</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              Link Specific Users to Instructors ({instructorLinks.length})
            </strong>
          </div>
        </div>
        <div className="card-body">
          <p className="saas-muted" style={{ marginTop: 0 }}>
            Instructors can only view and assign Case Studies to Users explicitly linked to them here.
          </p>

          <form
            onSubmit={handleLinkStudent}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}
          >
            <select
              className="saas-select"
              style={{ flex: '1 1 220px' }}
              value={linkInstructorId}
              onChange={(e) => setLinkInstructorId(e.target.value)}
              required
            >
              <option value="">Select Instructor…</option>
              {instructors.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.full_name || inst.email} ({inst.email})
                </option>
              ))}
            </select>
            <select
              className="saas-select"
              style={{ flex: '1 1 220px' }}
              value={linkStudentId}
              onChange={(e) => setLinkStudentId(e.target.value)}
              required
            >
              <option value="">Select User (Learner)…</option>
              {learners.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.full_name || st.email} ({st.email})
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              + Link Student
            </button>
          </form>

          <div className="saas-table-wrap">
            <table className="saas-table">
              <thead>
                <tr>
                  <th>Instructor</th>
                  <th>Assigned User (Learner)</th>
                  <th>Linked On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pagedLinks.map((lnk) => {
                  const inst = userMap.get(lnk.instructor_id);
                  const st = userMap.get(lnk.student_id);
                  return (
                    <tr key={lnk.id}>
                      <td>
                        <strong>{inst?.full_name || inst?.email || lnk.instructor_id}</strong>
                      </td>
                      <td>{st?.full_name ? `${st.full_name} (${st.email})` : st?.email || lnk.student_id}</td>
                      <td className="saas-muted">
                        {new Date(lnk.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm saas-btn-danger"
                          disabled={busy}
                          onClick={() => handleUnlink(lnk.id)}
                        >
                          Unlink
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {pagedLinks.length === 0 && (
                  <tr>
                    <td colSpan={4} className="saas-muted" style={{ textAlign: 'center', padding: '18px' }}>
                      No instructor–student links yet. Create an Instructor and a User above, then link them here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {linksTotalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
              <span className="micro-label">
                PAGE {safeLinksPage} OF {linksTotalPages} ({instructorLinks.length} LINKS · {TABLE_PAGE_SIZE} PER PAGE)
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeLinksPage <= 1}
                  onClick={() => setLinksPage((p) => Math.max(1, p - 1))}
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeLinksPage >= linksTotalPages}
                  onClick={() => setLinksPage((p) => Math.min(linksTotalPages, p + 1))}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </article>

      {/* Create User Modal */}
      {showCreate && (
        <div className="saas-modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="saas-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-band">
              <div>
                <span className="micro-label">NEW ACCOUNT</span>
                <strong style={{ display: 'block', fontSize: '15px' }}>Create User</strong>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowCreate(false)}
              >
                Close
              </button>
            </div>
            <div className="card-body">
              <form onSubmit={handleCreateUser} className="saas-form" autoComplete="off">
                <label className="saas-field">
                  <span className="micro-label">FULL NAME</span>
                  <input
                    type="text"
                    name="create-member-fullname"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    className="saas-input"
                    placeholder="e.g., Carlos Mendoza"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">EMAIL</span>
                  <input
                    type="email"
                    name="create-member-email"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    className="saas-input"
                    placeholder="carlos@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">INITIAL PASSWORD</span>
                  <input
                    type="password"
                    name="create-member-initial-secret"
                    autoComplete="new-password"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    className="saas-input"
                    placeholder="At least 6 characters"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">ROLE</span>
                  <select
                    className="saas-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    <option value="user">User (Learner)</option>
                    <option value="instructor">Instructor</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowCreate(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                    {busy ? 'Creating…' : 'Create Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
