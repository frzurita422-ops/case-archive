'use client';

import React, { useState } from 'react';
import type { CourseRow, ProfileRow, UserRole } from '@/types/saas';

interface AssignCourseModalProps {
  course: CourseRow;
  assignerRole: UserRole;
  eligibleRecipients: ProfileRow[];
  onClose: () => void;
  onAssigned: () => Promise<void>;
}

export function AssignCourseModal({
  course,
  assignerRole,
  eligibleRecipients,
  onClose,
  onAssigned,
}: AssignCourseModalProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.size === 0) {
      setError('Select at least one recipient.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/course-assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: course.id,
          assignee_ids: Array.from(selectedIds),
          due_date: dueDate || null,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not assign Course.');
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
            <span className="micro-label">ASSIGN COURSE</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              {course.emoji} {course.title}
            </strong>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="card-body">
          <p className="saas-muted" style={{ marginTop: 0 }}>
            {assignerRole === 'admin'
              ? 'Select any Instructor or User (Learner) to receive this multi-module Course. Instructors can then forward-assign it to their linked students.'
              : 'Select from your linked students to assign this Course.'}
          </p>

          {error && <div className="saas-alert saas-alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="saas-form">
            <div>
              <span className="micro-label" style={{ display: 'block', marginBottom: '6px' }}>
                RECIPIENTS ({selectedIds.size} SELECTED)
              </span>
              {eligibleRecipients.length === 0 ? (
                <div className="saas-alert saas-alert-warn" style={{ marginBottom: 0 }}>
                  {assignerRole === 'instructor'
                    ? 'No students are linked to your Instructor account yet. Ask an Admin to link students in the Users tab.'
                    : 'No other user accounts exist yet. Create users in the Users tab or have learners sign up at /login.'}
                </div>
              ) : (
                <div className="saas-checklist">
                  {eligibleRecipients.map((u) => (
                    <label key={u.id} className="saas-check-item">
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(u.id)}
                          onChange={() => toggle(u.id)}
                        />
                        <span>
                          <strong>{u.full_name || u.email}</strong>
                          <span className="saas-muted" style={{ marginLeft: '6px', fontSize: '12px' }}>
                            {u.email}
                          </span>
                        </span>
                      </span>
                      <span className={`saas-role-pill saas-role-${u.role}`}>{u.role}</span>
                    </label>
                  ))}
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
                <span className="micro-label">COACHING NOTES (OPTIONAL)</span>
                <input
                  type="text"
                  className="saas-input"
                  placeholder="e.g., Complete Module 1 before Friday"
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
                disabled={busy || eligibleRecipients.length === 0}
              >
                {busy ? 'Assigning…' : `Assign Course to ${selectedIds.size || ''} Selected`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
