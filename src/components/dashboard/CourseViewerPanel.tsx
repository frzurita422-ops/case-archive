'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import type { CaseStudyMetaRow, CourseProgressStatus, CourseRow } from '@/types/saas';

interface CourseViewerPanelProps {
  course: CourseRow;
  cases: CaseStudyMetaRow[];
  backLabel?: string;
  onBack: () => void;
  canAssign?: boolean;
  onAssign?: (course: CourseRow) => void;
  progressStatus?: CourseProgressStatus;
  onChangeProgress?: (courseId: string, nextStatus: CourseProgressStatus) => void;
  fromDashboard?: boolean;
}

export function CourseViewerPanel({
  course,
  cases,
  backLabel = '← Back to Courses',
  onBack,
  canAssign = false,
  onAssign,
  progressStatus,
  onChangeProgress,
  fromDashboard = true,
}: CourseViewerPanelProps) {
  const caseMap = useMemo(() => {
    const map = new Map<string, CaseStudyMetaRow>();
    for (const c of cases) map.set(c.id, c);
    return map;
  }, [cases]);

  const modules = Array.isArray(course.modules) ? course.modules : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">
              🎓 COURSE · {course.category.toUpperCase()} · {course.module_count}{' '}
              {course.module_count === 1 ? 'MODULE' : 'MODULES'}
            </span>
            <strong style={{ display: 'block', fontSize: '16px' }}>
              {course.emoji} {course.title}
            </strong>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {progressStatus && onChangeProgress && (
              <>
                <span className={`saas-status-pill saas-progress-${progressStatus}`}>
                  {progressStatus === 'completed'
                    ? '✓ Completed'
                    : progressStatus === 'in_progress'
                      ? '● In Progress'
                      : '○ Pending'}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    onChangeProgress(
                      course.id,
                      progressStatus === 'completed' ? 'in_progress' : 'completed'
                    )
                  }
                >
                  {progressStatus === 'completed' ? 'Mark In Progress' : '✓ Mark Completed'}
                </button>
              </>
            )}
            {canAssign && onAssign && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onAssign(course)}
              >
                Assign Course
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
              {backLabel}
            </button>
          </div>
        </div>
        <div className="card-body">
          {course.subtitle && (
            <p className="saas-muted" style={{ marginTop: 0, marginBottom: '14px', fontSize: '14.5px' }}>
              {course.subtitle}
            </p>
          )}
          <div className="saas-chip-row" style={{ marginTop: 0 }}>
            <span className="saas-chip">
              {course.module_count} {course.module_count === 1 ? 'Module' : 'Modules'}
            </span>
            <span className="saas-chip">
              {course.activity_count} Case Stud{course.activity_count === 1 ? 'y' : 'ies'}
            </span>
            <span className="saas-chip">{course.level}</span>
            <span className="saas-chip">{course.length_tier}</span>
            {course.estimated_time && <span className="saas-chip">{course.estimated_time}</span>}
          </div>
        </div>
      </article>

      {modules.map((mod, idx) => (
        <article key={mod.id} className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">
                MODULE {idx + 1} OF {modules.length} · {mod.case_study_ids.length} ACTIVIT
                {mod.case_study_ids.length === 1 ? 'Y' : 'IES'}
              </span>
              <strong style={{ display: 'block', fontSize: '15px' }}>{mod.title}</strong>
            </div>
          </div>
          <div className="card-body">
            {mod.description && (
              <p className="saas-muted" style={{ marginTop: 0, marginBottom: '14px' }}>
                {mod.description}
              </p>
            )}

            {mod.case_study_ids.length === 0 ? (
              <p className="saas-muted" style={{ margin: 0 }}>
                No Case Studies have been added to this module yet.
              </p>
            ) : (
              <div className="saas-course-activity-list">
                {mod.case_study_ids.map((csId, cIdx) => {
                  const cs = caseMap.get(csId);
                  if (!cs) {
                    return (
                      <div key={csId} className="saas-course-activity-bar">
                        <div className="saas-course-activity-main">
                          <span className="micro-label">ACTIVITY {cIdx + 1}</span>
                          <p className="saas-muted" style={{ margin: 0 }}>
                            Case Study unavailable ({csId})
                          </p>
                        </div>
                      </div>
                    );
                  }
                  const returnToUrl = `/dashboard?tab=course-view&course=${encodeURIComponent(course.id)}`;
                  const href = fromDashboard
                    ? `/case-studio?caseId=${encodeURIComponent(cs.id)}&from=dashboard&returnTo=${encodeURIComponent(returnToUrl)}`
                    : `/case-studio?caseId=${encodeURIComponent(cs.id)}`;
                  return (
                    <div key={`${mod.id}-${cs.id}`} className="saas-course-activity-bar">
                      <div className="saas-course-activity-main">
                        <div className="saas-course-activity-head">
                          <span className="micro-label">
                            {cs.emoji} {cs.category}
                          </span>
                          <span className="saas-chip">{cs.record_count} Records</span>
                          <span className="saas-chip">{cs.level}</span>
                          {cs.estimated_time && <span className="saas-chip">{cs.estimated_time}</span>}
                        </div>
                        <h3 className="serif-title" style={{ margin: 0, fontSize: '17px', lineHeight: 1.3 }}>
                          {cIdx + 1}. {cs.title}
                        </h3>
                        {cs.subtitle && (
                          <p className="saas-muted" style={{ margin: 0, fontSize: '13px' }}>
                            {cs.subtitle}
                          </p>
                        )}
                      </div>
                      <div className="saas-course-activity-cta">
                        <Link href={href} className="btn btn-primary btn-sm">
                          Launch Case Study →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
