'use client';

import React, { useMemo, useState } from 'react';
import type { CaseStudyMetaRow, CourseModule, CourseRow } from '@/types/saas';

const TABLE_PAGE_SIZE = 10;
const PICKER_PAGE_SIZE = 10;

const DIFFICULTY_OPTIONS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const LENGTH_OPTIONS = ['Brief', 'Standard', 'Long', 'Very Long', 'Extremely Long'];

interface CourseStudioPanelProps {
  courses: CourseRow[];
  cases: CaseStudyMetaRow[];
  onRefresh: () => Promise<void>;
  onBanner: (banner: { type: 'ok' | 'error'; text: string }) => void;
  onAssignCourse: (course: CourseRow) => void;
  onInspectCourse: (course: CourseRow) => void;
}

function makeEmptyModule(index: number): CourseModule {
  return {
    id: `mod-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    title: `Module ${index + 1}`,
    description: '',
    case_study_ids: [],
  };
}

export function CourseStudioPanel({
  courses,
  cases,
  onRefresh,
  onBanner,
  onAssignCourse,
  onInspectCourse,
}: CourseStudioPanelProps) {
  // List vs Builder view
  const [view, setView] = useState<'list' | 'builder'>('list');
  const [editingCourse, setEditingCourse] = useState<CourseRow | null>(null);

  // Course Table state (10 per page)
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Topics');
  const [tablePage, setTablePage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Builder form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('General');
  const [level, setLevel] = useState('Intermediate');
  const [lengthTier, setLengthTier] = useState('Long');
  const [emoji, setEmoji] = useState('🎓');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [isPublicDemo, setIsPublicDemo] = useState(true);
  const [modules, setModules] = useState<CourseModule[]>([makeEmptyModule(0), makeEmptyModule(1)]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Case Picker state per module
  const [activePickerModuleId, setActivePickerModuleId] = useState<string | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerCategory, setPickerCategory] = useState('All Topics');
  const [pickerPage, setPickerPage] = useState(1);

  const caseById = useMemo(() => {
    const map = new Map<string, CaseStudyMetaRow>();
    for (const c of cases) map.set(c.id, c);
    return map;
  }, [cases]);

  const caseCategories = useMemo(() => {
    const set = new Set<string>(['All Topics']);
    for (const c of cases) if (c.category) set.add(c.category);
    return Array.from(set);
  }, [cases]);

  const courseCategories = useMemo(() => {
    const set = new Set<string>(['All Topics']);
    for (const c of courses) if (c.category) set.add(c.category);
    return Array.from(set);
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (categoryFilter !== 'All Topics' && c.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q) ||
        c.length_tier.toLowerCase().includes(q)
      );
    });
  }, [courses, search, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / TABLE_PAGE_SIZE));
  const safePage = Math.min(tablePage, totalPages);
  const pagedCourses = filteredCourses.slice(
    (safePage - 1) * TABLE_PAGE_SIZE,
    safePage * TABLE_PAGE_SIZE
  );

  // Filtered published cases for module picker
  const pickerCases = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return cases.filter((c) => {
      if (pickerCategory !== 'All Topics' && c.category !== pickerCategory) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q)
      );
    });
  }, [cases, pickerSearch, pickerCategory]);

  const pickerTotalPages = Math.max(1, Math.ceil(pickerCases.length / PICKER_PAGE_SIZE));
  const safePickerPage = Math.min(pickerPage, pickerTotalPages);
  const pagedPickerCases = pickerCases.slice(
    (safePickerPage - 1) * PICKER_PAGE_SIZE,
    safePickerPage * PICKER_PAGE_SIZE
  );

  const totalActivities = useMemo(
    () => modules.reduce((sum, m) => sum + m.case_study_ids.length, 0),
    [modules]
  );

  const openNewBuilder = () => {
    setEditingCourse(null);
    setTitle('');
    setSubtitle('');
    setCategory('General');
    setLevel('Intermediate');
    setLengthTier('Long');
    setEmoji('🎓');
    setEstimatedTime('');
    setIsPublicDemo(true);
    setModules([makeEmptyModule(0), makeEmptyModule(1)]);
    setActivePickerModuleId(null);
    setFormError(null);
    setView('builder');
  };

  const openEditBuilder = (course: CourseRow) => {
    setEditingCourse(course);
    setTitle(course.title);
    setSubtitle(course.subtitle || '');
    setCategory(course.category || 'General');
    setLevel(course.level || 'Intermediate');
    setLengthTier(course.length_tier || 'Long');
    setEmoji(course.emoji || '🎓');
    setEstimatedTime(course.estimated_time || '');
    setIsPublicDemo(course.is_public_demo);
    setModules(
      Array.isArray(course.modules) && course.modules.length > 0
        ? course.modules.map((m) => ({
            ...m,
            case_study_ids: Array.isArray(m.case_study_ids) ? [...m.case_study_ids] : [],
          }))
        : [makeEmptyModule(0)]
    );
    setActivePickerModuleId(null);
    setFormError(null);
    setView('builder');
  };

  const handleSetModuleCount = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(20, nextCount));
    setModules((prev) => {
      if (clamped === prev.length) return prev;
      if (clamped > prev.length) {
        const additions = Array.from({ length: clamped - prev.length }, (_, i) =>
          makeEmptyModule(prev.length + i)
        );
        return [...prev, ...additions];
      }
      return prev.slice(0, clamped);
    });
  };

  const updateModuleField = (modId: string, patch: Partial<CourseModule>) => {
    setModules((prev) => prev.map((m) => (m.id === modId ? { ...m, ...patch } : m)));
  };

  const moveModule = (index: number, dir: -1 | 1) => {
    setModules((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeModule = (modId: string) => {
    setModules((prev) => (prev.length <= 1 ? prev : prev.filter((m) => m.id !== modId)));
    if (activePickerModuleId === modId) setActivePickerModuleId(null);
  };

  const toggleCaseInModule = (modId: string, caseId: string) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== modId) return m;
        const exists = m.case_study_ids.includes(caseId);
        return {
          ...m,
          case_study_ids: exists
            ? m.case_study_ids.filter((id) => id !== caseId)
            : [...m.case_study_ids, caseId],
        };
      })
    );
  };

  const moveCaseInModule = (modId: string, index: number, dir: -1 | 1) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== modId) return m;
        const target = index + dir;
        if (target < 0 || target >= m.case_study_ids.length) return m;
        const ids = [...m.case_study_ids];
        const [item] = ids.splice(index, 1);
        ids.splice(target, 0, item);
        return { ...m, case_study_ids: ids };
      })
    );
  };

  const handleSaveCourse = async (targetStatus: 'draft' | 'published') => {
    setFormError(null);
    if (!title.trim()) {
      setFormError('Please enter a Course Title.');
      return;
    }
    if (modules.length === 0) {
      setFormError('Add at least one module to the course.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim(),
        category: category.trim() || 'General',
        level,
        length_tier: lengthTier,
        emoji: emoji.trim() || '🎓',
        estimated_time: estimatedTime.trim(),
        tags: [category.trim() || 'General', level, lengthTier, `${modules.length} Modules`],
        modules,
        status: targetStatus,
        is_public_demo: isPublicDemo,
      };

      const url = editingCourse ? `/api/courses/${editingCourse.id}` : '/api/courses';
      const method = editingCourse ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || 'Could not save course.');
        return;
      }
      setView('list');
      setEditingCourse(null);
      onBanner({
        type: 'ok',
        text:
          targetStatus === 'published'
            ? `Published course "${payload.title}" to the Library (${modules.length} Modules · ${totalActivities} Case Studies).`
            : `Saved course draft "${payload.title}".`,
      });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (course: CourseRow) => {
    setBusyId(course.id);
    try {
      const nextStatus = course.status === 'published' ? 'draft' : 'published';
      const res = await fetch(`/api/courses/${course.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Failed to update course status.' });
        return;
      }
      onBanner({
        type: 'ok',
        text:
          nextStatus === 'published'
            ? `Published "${course.title}" to the Library.`
            : `Moved "${course.title}" back to Draft.`,
      });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteCourse = async (course: CourseRow) => {
    if (!window.confirm(`Delete course "${course.title}"? This will also remove its course assignments.`)) {
      return;
    }
    setBusyId(course.id);
    try {
      const res = await fetch(`/api/courses/${course.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not delete course.' });
        return;
      }
      onBanner({ type: 'ok', text: `Deleted course "${course.title}".` });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  if (view === 'builder') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Step 1 — Course Details */}
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">ADMIN ENGINE · COURSE STUDIO</span>
              <strong style={{ display: 'block', fontSize: '16px' }}>
                {editingCourse ? `Edit Course: ${editingCourse.title}` : 'Create a Modular Course from Library Case Studies'}
              </strong>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setView('list')}>
              ← Back to Courses
            </button>
          </div>
          <div className="card-body">
            {formError && <div className="saas-alert saas-alert-error">{formError}</div>}

            <div className="saas-form">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '12px' }}>
                <label className="saas-field">
                  <span className="micro-label">COURSE TITLE</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="e.g., Applied B2B Sales & Executive English Mastery"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">CARD EMOJI</span>
                  <input
                    type="text"
                    className="saas-input"
                    value={emoji}
                    onChange={(e) => setEmoji(e.target.value)}
                  />
                </label>
              </div>

              <label className="saas-field">
                <span className="micro-label">COURSE SUBTITLE / DESCRIPTION</span>
                <input
                  type="text"
                  className="saas-input"
                  placeholder="Concise summary of what learners will master across these modules…"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </label>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: '12px',
                }}
              >
                <label className="saas-field">
                  <span className="micro-label">CATEGORY</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="e.g., Sales, English, AI, Business"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">DIFFICULTY LEVEL</span>
                  <select
                    className="saas-select"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    {DIFFICULTY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="saas-field">
                  <span className="micro-label">LENGTH / DEPTH</span>
                  <select
                    className="saas-select"
                    value={lengthTier}
                    onChange={(e) => setLengthTier(e.target.value)}
                  >
                    {LENGTH_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="saas-field">
                  <span className="micro-label">ESTIMATED TIME</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="e.g., 6–8 hrs"
                    value={estimatedTime}
                    onChange={(e) => setEstimatedTime(e.target.value)}
                  />
                </label>
              </div>

              <div className="saas-kpi-grid" style={{ marginBottom: 0, marginTop: '4px' }}>
                <div className="saas-kpi-card">
                  <span className="micro-label">CATEGORY</span>
                  <div style={{ fontWeight: 700, fontSize: '15px', marginTop: '4px' }}>
                    {category || 'General'}
                  </div>
                </div>
                <div className="saas-kpi-card">
                  <span className="micro-label">MODULES</span>
                  <div className="saas-kpi-val" style={{ fontSize: '22px' }}>
                    {modules.length}
                  </div>
                </div>
                <div className="saas-kpi-card">
                  <span className="micro-label">CASE STUDY ACTIVITIES</span>
                  <div className="saas-kpi-val" style={{ fontSize: '22px' }}>
                    {totalActivities}
                  </div>
                </div>
                <div className="saas-kpi-card">
                  <span className="micro-label">LEVEL · LENGTH</span>
                  <div style={{ fontWeight: 700, fontSize: '14px', marginTop: '6px' }}>
                    {level} · {lengthTier}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Step 2 — Modules & Case Study Activities Organizer */}
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">STEP 2 — COURSE MODULES &amp; LIBRARY CASE STUDIES</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Organize Modules ({modules.length}) &amp; Select Case Study Activities ({totalActivities})
              </strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}>
                <span className="micro-label">MODULES:</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  className="saas-input"
                  style={{ width: '68px', padding: '5px 8px' }}
                  value={modules.length}
                  onChange={(e) => handleSetModuleCount(Number(e.target.value) || 1)}
                />
              </label>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setModules((prev) => [...prev, makeEmptyModule(prev.length)])}
              >
                + Add Module
              </button>
            </div>
          </div>

          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {modules.map((mod, idx) => {
              const isPickerOpen = activePickerModuleId === mod.id;
              return (
                <div
                  key={mod.id}
                  style={{
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '12px',
                    padding: '16px',
                    background: 'var(--bg-soft, rgba(0,0,0,0.015))',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className="micro-label">
                      MODULE {idx + 1} OF {modules.length} · {mod.case_study_ids.length} CASE STUD
                      {mod.case_study_ids.length === 1 ? 'Y' : 'IES'}
                    </span>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={idx === 0}
                        onClick={() => moveModule(idx, -1)}
                        title="Move module up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={idx === modules.length - 1}
                        onClick={() => moveModule(idx, 1)}
                        title="Move module down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm saas-btn-danger"
                        disabled={modules.length <= 1}
                        onClick={() => removeModule(mod.id)}
                      >
                        Remove Module
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <label className="saas-field">
                      <span className="micro-label">MODULE TITLE</span>
                      <input
                        type="text"
                        className="saas-input"
                        placeholder={`Module ${idx + 1}: Core Foundations`}
                        value={mod.title}
                        onChange={(e) => updateModuleField(mod.id, { title: e.target.value })}
                      />
                    </label>
                    <label className="saas-field">
                      <span className="micro-label">MODULE SUMMARY (OPTIONAL)</span>
                      <input
                        type="text"
                        className="saas-input"
                        placeholder="Brief focus or learning objective for this module…"
                        value={mod.description || ''}
                        onChange={(e) => updateModuleField(mod.id, { description: e.target.value })}
                      />
                    </label>
                  </div>

                  {/* Selected Case Studies inside this Module */}
                  {mod.case_study_ids.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {mod.case_study_ids.map((csId, cIdx) => {
                        const cs = caseById.get(csId);
                        return (
                          <div
                            key={`${mod.id}-${csId}`}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              padding: '9px 12px',
                              borderRadius: '8px',
                              background: 'var(--surface, #fff)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600, fontSize: '13.5px' }}>
                                {cIdx + 1}. {cs ? `${cs.emoji} ${cs.title}` : csId}
                              </div>
                              {cs && (
                                <div className="saas-muted" style={{ fontSize: '12px' }}>
                                  {cs.category} · {cs.level} · {cs.record_count} Records
                                </div>
                              )}
                            </div>
                            <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                disabled={cIdx === 0}
                                onClick={() => moveCaseInModule(mod.id, cIdx, -1)}
                                title="Move activity up"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                disabled={cIdx === mod.case_study_ids.length - 1}
                                onClick={() => moveCaseInModule(mod.id, cIdx, 1)}
                                title="Move activity down"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm saas-btn-danger"
                                onClick={() => toggleCaseInModule(mod.id, csId)}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="saas-muted" style={{ margin: 0, fontSize: '12.5px' }}>
                      No Case Studies in this module yet. Click below to select from the Library.
                    </p>
                  )}

                  <div>
                    <button
                      type="button"
                      className={`btn btn-sm ${isPickerOpen ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => {
                        setActivePickerModuleId(isPickerOpen ? null : mod.id);
                        setPickerPage(1);
                      }}
                    >
                      {isPickerOpen ? 'Close Library Picker' : '+ Select Case Studies from Library'}
                    </button>
                  </div>

                  {/* Inline Paginated Library Case Study Picker */}
                  {isPickerOpen && (
                    <div
                      style={{
                        border: '1px solid var(--border-strong, #cbd5e1)',
                        borderRadius: '10px',
                        padding: '14px',
                        background: 'var(--surface, #fff)',
                      }}
                    >
                      <div className="saas-toolbar" style={{ marginBottom: '10px' }}>
                        <input
                          type="search"
                          className="saas-input"
                          style={{ maxWidth: '320px' }}
                          placeholder="Search Case Studies by title, topic, level…"
                          value={pickerSearch}
                          onChange={(e) => {
                            setPickerSearch(e.target.value);
                            setPickerPage(1);
                          }}
                        />
                        <select
                          className="saas-select"
                          style={{ width: 'auto' }}
                          value={pickerCategory}
                          onChange={(e) => {
                            setPickerCategory(e.target.value);
                            setPickerPage(1);
                          }}
                        >
                          {caseCategories.map((cat) => (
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
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {pagedPickerCases.map((cs) => {
                              const included = mod.case_study_ids.includes(cs.id);
                              return (
                                <tr key={cs.id}>
                                  <td>
                                    <strong>
                                      {cs.emoji} {cs.title}
                                    </strong>
                                    <div className="saas-muted" style={{ fontSize: '12px' }}>
                                      {cs.level} · {cs.estimated_time || cs.stats}
                                    </div>
                                  </td>
                                  <td>{cs.category}</td>
                                  <td>{cs.record_count}</td>
                                  <td>
                                    <button
                                      type="button"
                                      className={`btn btn-sm ${included ? 'btn-primary' : 'btn-secondary'}`}
                                      onClick={() => toggleCaseInModule(mod.id, cs.id)}
                                    >
                                      {included ? '✓ Added' : '+ Add'}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                            {pagedPickerCases.length === 0 && (
                              <tr>
                                <td colSpan={4} className="saas-muted" style={{ textAlign: 'center', padding: '18px' }}>
                                  No matching Case Studies found.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {pickerTotalPages > 1 && (
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginTop: '10px',
                          }}
                        >
                          <span className="micro-label">
                            PAGE {safePickerPage} OF {pickerTotalPages} ({pickerCases.length} CASES · {PICKER_PAGE_SIZE} PER PAGE)
                          </span>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={safePickerPage <= 1}
                              onClick={() => setPickerPage((p) => Math.max(1, p - 1))}
                            >
                              ← Prev
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={safePickerPage >= pickerTotalPages}
                              onClick={() => setPickerPage((p) => Math.min(pickerTotalPages, p + 1))}
                            >
                              Next →
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </article>

        {/* Step 3 — Publish / Save */}
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">STEP 3 — VISIBILITY &amp; PUBLISH</span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                Save Course Draft or Publish Directly to the Library
              </strong>
            </div>
          </div>
          <div className="card-body">
            <div className="saas-form">
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isPublicDemo}
                  onChange={(e) => setIsPublicDemo(e.target.checked)}
                />
                <span>
                  Also show in public Library (uncheck to keep private to Admin &amp; assigned Instructors/Users)
                </span>
              </label>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  flexWrap: 'wrap',
                  gap: '8px',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setView('list')}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={saving}
                  onClick={() => handleSaveCourse('draft')}
                >
                  {saving ? 'Saving…' : 'Save as Draft'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={saving}
                  onClick={() => handleSaveCourse('published')}
                >
                  {saving ? 'Publishing…' : 'Publish Course to Library'}
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    );
  }

  // ===================== COURSE MANAGER TABLE (10 PER PAGE) =====================
  return (
    <article className="paper-card">
      <div className="card-band">
        <div>
          <span className="micro-label">ADMIN COURSE STUDIO</span>
          <strong style={{ display: 'block', fontSize: '15px' }}>
            Create, Organize Modules, Publish &amp; Assign Courses ({courses.length})
          </strong>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openNewBuilder}>
          + Create Course
        </button>
      </div>
      <div className="card-body">
        <div className="saas-toolbar">
          <input
            type="search"
            className="saas-input"
            style={{ maxWidth: '340px' }}
            placeholder="Search course title, category, level…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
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
            {courseCategories.map((cat) => (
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
                <th>Course</th>
                <th>Category</th>
                <th>Modules</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedCourses.map((course) => (
                <tr key={course.id}>
                  <td>
                    <strong>
                      {course.emoji} {course.title}
                    </strong>
                    <div className="saas-muted" style={{ fontSize: '12px' }}>
                      {course.level} · {course.length_tier} · {course.activity_count} Case Stud
                      {course.activity_count === 1 ? 'y' : 'ies'}
                      {course.estimated_time ? ` · ${course.estimated_time}` : ''}
                    </div>
                  </td>
                  <td>{course.category}</td>
                  <td>
                    {course.module_count} {course.module_count === 1 ? 'Module' : 'Modules'}
                  </td>
                  <td>
                    <span className={`saas-status-pill saas-status-${course.status}`}>
                      {course.status}
                    </span>
                  </td>
                  <td>
                    <div className="saas-row-actions">
                      <button
                        type="button"
                        className="saas-icon-btn"
                        data-tooltip="Inspect Course"
                        aria-label="Inspect Course"
                        onClick={() => onInspectCourse(course)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="saas-icon-btn"
                        data-tooltip="Edit Course & Modules"
                        aria-label="Edit Course"
                        onClick={() => openEditBuilder(course)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="saas-icon-btn"
                        data-tooltip={course.status === 'published' ? 'Unpublish (Move to Draft)' : 'Publish to Library'}
                        aria-label={course.status === 'published' ? 'Unpublish Course' : 'Publish Course'}
                        disabled={busyId === course.id}
                        onClick={() => handleTogglePublish(course)}
                      >
                        {course.status === 'published' ? (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 3v12" />
                            <path d="m8 11 4 4 4-4" />
                            <path d="M4 21h16" />
                          </svg>
                        ) : (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 17V5" />
                            <path d="m8 9 4-4 4 4" />
                            <path d="M4 21h16" />
                          </svg>
                        )}
                      </button>
                      <button
                        type="button"
                        className="saas-icon-btn saas-icon-btn-primary"
                        data-tooltip="Assign Course to Users / Instructors"
                        aria-label="Assign Course"
                        onClick={() => onAssignCourse(course)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <line x1="19" y1="8" x2="19" y2="14" />
                          <line x1="22" y1="11" x2="16" y2="11" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="saas-icon-btn saas-icon-btn-danger"
                        data-tooltip="Delete Course"
                        aria-label="Delete Course"
                        disabled={busyId === course.id}
                        onClick={() => handleDeleteCourse(course)}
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
              {pagedCourses.length === 0 && (
                <tr>
                  <td colSpan={5} className="saas-muted" style={{ textAlign: 'center', padding: '26px' }}>
                    No Courses created yet. Click <strong>+ Create Course</strong> to group Library Case Studies into modules.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
            <span className="micro-label">
              PAGE {safePage} OF {totalPages} ({filteredCourses.length} COURSES · {TABLE_PAGE_SIZE} PER PAGE)
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safePage <= 1}
                onClick={() => setTablePage((p) => Math.max(1, p - 1))}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safePage >= totalPages}
                onClick={() => setTablePage((p) => Math.min(totalPages, p + 1))}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
