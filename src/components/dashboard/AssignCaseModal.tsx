'use client';

import React, { useMemo, useState } from 'react';
import type { CaseStudyMetaRow, ProfileRow, UserRole } from '@/types/saas';

interface AssignCaseModalProps {
  caseStudy: CaseStudyMetaRow;
  assignerRole: UserRole;
  eligibleRecipients: ProfileRow[];
  onClose: () => void;
  onAssigned: () => Promise<void>;
}

export function AssignCaseModal({
  caseStudy,
  assignerRole,
  eligibleRecipients,
  onClose,
  onAssigned,
}: AssignCaseModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [recipientFilter, setRecipientFilter] = useState<'all' | 'instructor' | 'user'>('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visibleRecipients = useMemo(() => {
    return eligibleRecipients.filter((r) => {
      if (assignerRole === 'instructor') return r.role === 'user';
      if (recipientFilter === 'all') return r.role === 'instructor' || r.role === 'user';
      return r.role === recipientFilter;
    });
  }, [eligibleRecipients, assignerRole, recipientFilter]);

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setError('Select at least one recipient.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          case_study_id: caseStudy.id,
          assignee_ids: selectedIds,
          due_date: dueDate || null,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not assign Case Study.');
        return;
      }
      await onAssigned();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="saas-modal-backdrop" onClick={onClose}>
      <div className="saas-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="card-band">
          <div>
            <span className="micro-label">ASSIGN CASE STUDY</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              {caseStudy.emoji} {caseStudy.title}
            </strong>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="card-body">
          {error && <div className="saas-alert saas-alert-error">{error}</div>}

          <form onSubmit={handleAssign} className="saas-form">
            {assignerRole === 'admin' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="micro-label">SELECT INSTRUCTORS OR USERS</span>
                <div className="saas-auth-tabs">
                  {(['all', 'instructor', 'user'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`saas-tab-btn ${recipientFilter === f ? 'active' : ''}`}
                      onClick={() => setRecipientFilter(f)}
                    >
                      {f === 'all' ? 'All' : f === 'instructor' ? 'Instructors' : 'Users'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {assignerRole === 'instructor' && (
              <span className="micro-label">SELECT FROM YOUR LINKED USERS</span>
            )}

            <div className="saas-checklist">
              {visibleRecipients.map((r) => (
                <label key={r.id} className="saas-check-item">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(r.id)}
                      onChange={() => toggleId(r.id)}
                    />
                    <span>
                      <strong>{r.full_name || r.email}</strong>
                      <span className="saas-muted" style={{ marginLeft: '6px' }}>
                        {r.email}
                      </span>
                    </span>
                  </span>
                  <span className={`saas-role-pill saas-role-${r.role}`}>{r.role}</span>
                </label>
              ))}
              {visibleRecipients.length === 0 && (
                <div className="saas-muted" style={{ padding: '12px', textAlign: 'center' }}>
                  {assignerRole === 'instructor'
                    ? 'No users are linked to your Instructor account yet. Ask an Admin to link students to you.'
                    : 'No Instructors or Users exist yet. Create one in the Users tab first.'}
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <label className="saas-field">
                <span className="micro-label">DUE DATE (OPTIONAL)</span>
                <input
                  type="date"
                  className="saas-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </label>
              <label className="saas-field">
                <span className="micro-label">NOTE FOR RECIPIENT (OPTIONAL)</span>
                <input
                  type="text"
                  className="saas-input"
                  placeholder="e.g., Complete before Friday review"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={busy || selectedIds.length === 0}
              >
                {busy
                  ? 'Assigning…'
                  : `Assign to ${selectedIds.length} Recipient${selectedIds.length === 1 ? '' : 's'}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
