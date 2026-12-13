'use client';

import Link from 'next/link';
import type { ThemeId } from '@/types/case';
import type { CareerPathDictionary, CareerTopic } from '@/types/careerPath';
import { THEMES } from '@/lib/themeManager';
import { countCareerPathTopics, isCareerPathGuide } from '@/lib/careerPathParser';
import {
  buildCareerPathMarkdown,
  buildCareerPathSlug,
  buildCombinedCasePrompt,
  buildCombinedCourseGuidelinePrompt,
} from '@/lib/careerPathExport';
import { copyText, downloadText } from '@/lib/formatters';
import { CareerPathTimeline } from '@/components/CareerPathTimeline';

interface CareerPathDocumentProps {
  careerPath: CareerPathDictionary;
  completedTopics: Set<string>;
  activeTheme: ThemeId;
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  onBackToSetup: () => void;
  onClearPath: () => void;
  onToggleTopicComplete: (topicId: string) => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onToast: (message: string) => void;
}

export function CareerPathDocument({
  careerPath,
  completedTopics,
  activeTheme,
  activeSection,
  onSelectSection,
  onBackToSetup,
  onClearPath,
  onToggleTopicComplete,
  onSelectTheme,
  onToast,
}: CareerPathDocumentProps) {
  const { path_meta: meta, strategy, phases, capstone } = careerPath;
  const isDegree = isCareerPathGuide(careerPath);
  const groupLabel = isDegree ? 'Trimester' : 'Phase';
  const groupLabelPlural = isDegree ? 'Trimesters' : 'Phases';
  const unitLabel = isDegree ? 'Course' : 'Topic';
  const unitLabelPlural = isDegree ? 'Courses' : 'Topics';
  const totalTopics = countCareerPathTopics(careerPath);
  const doneCount = completedTopics.size;
  const progressPct = totalTopics > 0 ? Math.round((doneCount / totalTopics) * 100) : 0;

  // Ordered sequence of navigable sections for sequential Next / Previous stepping
  const orderedSections: Array<{ id: string; shortLabel: string; title: string }> = [
    { id: 'overview', shortLabel: 'Overview', title: 'Overview & Strategy' },
    ...phases.map((p) => ({
      id: p.id,
      shortLabel: isDegree ? `Term ${p.number}` : `Phase ${p.number}`,
      title: `${groupLabel} ${p.number}: ${p.title}`,
    })),
    ...(capstone ? [{ id: 'capstone', shortLabel: 'Capstone', title: capstone.title }] : []),
  ];

  const isViewingAll = activeSection === 'all';
  const validActiveSection =
    isViewingAll || orderedSections.some((s) => s.id === activeSection)
      ? activeSection
      : 'overview';
  const currentStepIdx = orderedSections.findIndex((s) => s.id === validActiveSection);
  const prevSection = currentStepIdx > 0 ? orderedSections[currentStepIdx - 1] : null;
  const nextSection =
    currentStepIdx >= 0 && currentStepIdx < orderedSections.length - 1
      ? orderedSections[currentStepIdx + 1]
      : null;

  const isSectionVisible = (sectionId: string) =>
    isViewingAll || validActiveSection === sectionId;

  const handlePrintPdf = () => {
    const previousTitle = document.title;
    document.title = `${buildCareerPathSlug(meta.title)}-career-path`;
    window.print();
    window.setTimeout(() => {
      document.title = previousTitle;
    }, 300);
  };

  const handleDownloadMarkdown = () => {
    const md = buildCareerPathMarkdown(careerPath, completedTopics);
    downloadText(`${buildCareerPathSlug(meta.title)}-career-path.md`, md, onToast);
  };

  const handleCopyStarter = (topic: CareerTopic) => {
    void copyText(
      topic.case_study_prompt.trim(),
      `${unitLabel} ${topic.code} starter prompt`,
      onToast
    );
  };

  const handleCopyCombined = (phaseTitle: string, topic: CareerTopic) => {
    if (isDegree) {
      const combined = buildCombinedCourseGuidelinePrompt(careerPath, phaseTitle, topic);
      void copyText(combined, `Full Course Guideline Prompt (${topic.code})`, onToast);
      return;
    }
    const combined = buildCombinedCasePrompt(careerPath, phaseTitle, topic);
    void copyText(combined, `Combined Prompt 01 + Topic ${topic.code}`, onToast);
  };

  const handleNavigateSection = (sectionId: string) => {
    onSelectSection(sectionId);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateToTopic = (phaseId: string, topicId: string) => {
    onSelectSection(phaseId);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        const el = document.getElementById(`topic-${topicId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    }
  };

  return (
    <section className="career-document" aria-label="Career Path Curricular Guide">
      {/* Screen-only Action, Theme & Sequential Phase Stepper Card */}
      <div className="paper-card career-toolbar-card no-print">
        <div className="card-band">
          <div>
            <span className="micro-label">
              {isDegree ? 'ACTIVE UNIVERSITY CAREER PATH' : 'ACTIVE COURSE CURRICULUM'} ·{' '}
              {meta.field.toUpperCase()}
            </span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              {meta.title} — {doneCount}/{totalTopics} {unitLabelPlural.toLowerCase()} studied (
              {progressPct}%)
            </strong>
          </div>
          <div className="career-export-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={handlePrintPdf}>
              Download / Print PDF
            </button>
            <button type="button" className="btn btn-paper btn-sm" onClick={handleDownloadMarkdown}>
              Download .md
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onBackToSetup}>
              ← Setup &amp; Prompt
            </button>
            <button type="button" className="btn btn-danger-outline btn-sm" onClick={onClearPath}>
              Clear Path
            </button>
          </div>
        </div>

        <div className="card-body" style={{ paddingTop: '14px', paddingBottom: '16px' }}>
          {/* Sequential Phase Stepper */}
          <div className="career-stepper-header">
            <span className="micro-label">
              SEQUENTIAL PATH VIEW · PDF ALWAYS EXPORTS THE COMPLETE ROADMAP
            </span>
            <button
              type="button"
              className={`career-view-all-btn ${isViewingAll ? 'active' : ''}`}
              onClick={() => handleNavigateSection(isViewingAll ? 'overview' : 'all')}
            >
              {isViewingAll ? 'Switch to Phase-by-Phase' : 'View All Phases Together'}
            </button>
          </div>

          <nav className="career-stepper-bar" aria-label="Career path phases">
            {orderedSections.map((sec, idx) => {
              const phaseObj = phases.find((p) => p.id === sec.id);
              const phaseComplete =
                phaseObj &&
                phaseObj.topics.length > 0 &&
                phaseObj.topics.every((t) => completedTopics.has(t.id));
              const isActive = !isViewingAll && validActiveSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`career-step-pill ${isActive ? 'active' : ''} ${phaseComplete ? 'done' : ''}`}
                  onClick={() => handleNavigateSection(sec.id)}
                  title={sec.title}
                >
                  <span className="career-step-index">
                    {phaseComplete ? '✓' : String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{sec.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact Theme Switcher */}
          <details className="career-theme-drawer">
            <summary className="career-theme-summary">
              <span className="micro-label">
                VISUAL THEME: {THEMES.find((t) => t.id === activeTheme)?.name.toUpperCase() || 'CLINICAL SAGE'}
              </span>
              <span className="micro-label">CHANGE THEME ▾</span>
            </summary>
            <div className="theme-grid" style={{ marginTop: '10px' }}>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`theme-card ${activeTheme === t.id ? 'active' : ''}`}
                  onClick={() => onSelectTheme(t.id)}
                >
                  <div className="theme-swatches">
                    {t.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="theme-swatch"
                        style={{ background: hex }}
                      />
                    ))}
                  </div>
                  <div className="theme-name">{t.name}</div>
                  <div className="theme-desc">{t.desc}</div>
                </button>
              ))}
            </div>
          </details>
        </div>
      </div>

      {/* Overview & Strategy Section (shown on 'overview', 'all', AND always in Print/PDF) */}
      <div
        className={`career-section-group ${isSectionVisible('overview') ? '' : 'career-section-hidden-screen'}`}
      >
        <article className="paper-card career-hero-card">
          <div className="card-band">
            <span className="micro-label">
              {isDegree ? 'UNIVERSITY CAREER PATH GUIDE' : 'COURSE CURRICULAR GUIDE'} ·{' '}
              {meta.field.toUpperCase()}
            </span>
            <span className="career-scope-badge">{meta.scope_label}</span>
          </div>

          <div className="card-body career-hero-body">
            <h2 className="serif-title career-doc-title">{meta.title}</h2>
            {meta.subtitle && <p className="serif-italic career-doc-subtitle">{meta.subtitle}</p>}

            <div className="career-goal-callout">
              <span className="micro-label">TARGET OUTCOME &amp; GOAL</span>
              <p>{meta.target_goal}</p>
            </div>

            <div className="career-metrics-grid">
              <div className="career-metric-cell">
                <span className="micro-label">STRUCTURE</span>
                <strong>
                  {phases.length} {groupLabelPlural} · {totalTopics} {unitLabelPlural}
                </strong>
              </div>
              <div className="career-metric-cell">
                <span className="micro-label">STARTING → TARGET</span>
                <strong>
                  {meta.starting_level}
                  {meta.target_outcome_level ? ` → ${meta.target_outcome_level}` : ''}
                </strong>
              </div>
              {meta.estimated_total_hours && (
                <div className="career-metric-cell">
                  <span className="micro-label">ESTIMATED STUDY TIME</span>
                  <strong>{meta.estimated_total_hours}</strong>
                </div>
              )}
              {(meta.estimated_duration || meta.weekly_pace) && (
                <div className="career-metric-cell">
                  <span className="micro-label">TIMELINE &amp; PACE</span>
                  <strong>
                    {[meta.estimated_duration, meta.weekly_pace].filter(Boolean).join(' · ')}
                  </strong>
                </div>
              )}
              <div className="career-metric-cell">
                <span className="micro-label">STUDY PROGRESS</span>
                <strong>
                  {doneCount}/{totalTopics} {unitLabelPlural.toLowerCase()} ({progressPct}%)
                </strong>
              </div>
            </div>
          </div>
        </article>

        <article className="paper-card career-strategy-card" style={{ marginTop: '18px' }}>
          <div className="card-band">
            <span className="micro-label">PEDAGOGICAL ROADMAP &amp; STUDY STRATEGY</span>
            {meta.study_style && <span className="micro-label">{meta.study_style.toUpperCase()}</span>}
          </div>
          <div className="card-body">
            <p className="career-summary-text">{strategy.executive_summary}</p>

            {strategy.how_to_use_with_case_archive && (
              <div className="career-workflow-callout">
                <span className="micro-label">HOW TO STUDY THIS PATH WITH CASE ARCHIVE</span>
                <p>{strategy.how_to_use_with_case_archive}</p>
              </div>
            )}

            <div className="career-strategy-columns">
              {strategy.prerequisites && strategy.prerequisites.length > 0 && (
                <div className="career-strategy-box">
                  <span className="micro-label">PREREQUISITES</span>
                  <ul className="bullet-list">
                    {strategy.prerequisites.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {strategy.study_habits && strategy.study_habits.length > 0 && (
                <div className="career-strategy-box">
                  <span className="micro-label">RECOMMENDED STUDY HABITS</span>
                  <ul className="bullet-list">
                    {strategy.study_habits.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {strategy.recommended_tools && strategy.recommended_tools.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <span className="micro-label">RECOMMENDED TOOLS &amp; REFERENCES</span>
                <div className="concept-pills">
                  {strategy.recommended_tools.map((tool, idx) => (
                    <span key={idx} className="concept-pill">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>

        <CareerPathTimeline
          careerPath={careerPath}
          completedTopics={completedTopics}
          onSelectSection={handleNavigateSection}
          onSelectTopic={handleNavigateToTopic}
        />
      </div>

      {/* Individual Phases (one at a time on screen, ALL printed in PDF) */}
      <div className="career-phases-stack">
        {phases.map((phase) => {
          const phaseDone = phase.topics.filter((t) => completedTopics.has(t.id)).length;
          return (
            <section
              key={phase.id}
              id={`phase-${phase.id}`}
              className={`paper-card career-phase-card ${isSectionVisible(phase.id) ? '' : 'career-section-hidden-screen'}`}
            >
              <div className="card-band career-phase-band">
                <div>
                  <span className="micro-label">
                    {groupLabel.toUpperCase()} {phase.number} OF{' '}
                    {String(phases.length).padStart(2, '0')}
                    {phase.estimated_duration ? ` · ${phase.estimated_duration.toUpperCase()}` : ''}
                  </span>
                  <h3 className="serif-title career-phase-title">{phase.title}</h3>
                  {phase.subtitle && (
                    <p className="career-phase-subtitle">{phase.subtitle}</p>
                  )}
                </div>
                <div className="career-phase-band-right">
                  <span className="career-phase-progress">
                    {phaseDone}/{phase.topics.length} completed
                  </span>
                  <a href="#career-timeline" className="career-print-back-link">
                    ↑ Back to Timeline
                  </a>
                </div>
              </div>

              <div className="card-body">
                <p className="career-phase-goal">{phase.phase_goal}</p>

                {phase.milestone && (
                  <div className="career-milestone-banner">
                    <span className="micro-label">PHASE MILESTONE CHECKPOINT</span>
                    <p>{phase.milestone}</p>
                  </div>
                )}

                <div className="career-topics-list">
                  {phase.topics.map((topic) => {
                    const isDone = completedTopics.has(topic.id);
                    return (
                      <article
                        key={topic.id}
                        id={`topic-${topic.id}`}
                        className={`career-topic-card ${isDone ? 'is-completed' : ''}`}
                      >
                        <div className="career-topic-header">
                          <div className="career-topic-title-wrap">
                            <span className="career-topic-code">{topic.code}</span>
                            <div>
                              <h4 className="career-topic-title">
                                <span className="print-checkbox" aria-hidden="true">
                                  {isDone ? '☑' : '☐'}
                                </span>
                                {topic.title}
                              </h4>
                              <div className="career-topic-meta">
                                {topic.estimated_hours && <span>{topic.estimated_hours}</span>}
                                {topic.difficulty && <span>· {topic.difficulty}</span>}
                                {topic.recommended_case_length && (
                                  <span>
                                    · {isDegree ? 'Suggested Course Depth' : 'Suggested Case'}:{' '}
                                    {topic.recommended_case_length}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            className={`btn btn-sm no-print ${isDone ? 'btn-primary' : 'btn-paper'}`}
                            onClick={() => onToggleTopicComplete(topic.id)}
                          >
                            {isDone ? '✓ Studied' : 'Mark studied'}
                          </button>
                        </div>

                        <p className="career-topic-why">{topic.why_it_matters}</p>

                        {topic.learning_objectives && topic.learning_objectives.length > 0 && (
                          <div className="career-topic-objectives">
                            <span className="micro-label">
                              {isDegree ? 'COURSE LEARNING OBJECTIVES' : 'LEARNING OBJECTIVES'}
                            </span>
                            <ul className="bullet-list">
                              {topic.learning_objectives.map((obj, oIdx) => (
                                <li key={oIdx}>{obj}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {topic.key_concepts && topic.key_concepts.length > 0 && (
                          <div className="career-topic-concepts">
                            <span className="micro-label">KEY CONCEPTS</span>
                            <div className="concept-pills">
                              {topic.key_concepts.map((concept, cIdx) => (
                                <span key={cIdx} className="concept-pill">
                                  {concept}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {((topic.prerequisites && topic.prerequisites.length > 0) ||
                          topic.deliverable) && (
                          <div className="career-topic-details-row">
                            {topic.prerequisites && topic.prerequisites.length > 0 && (
                              <div>
                                <span className="micro-label">BUILDS ON / PREREQUISITES</span>
                                <p>{topic.prerequisites.join(' · ')}</p>
                              </div>
                            )}
                            {topic.deliverable && (
                              <div>
                                <span className="micro-label">PRACTICE DELIVERABLE</span>
                                <p>{topic.deliverable}</p>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="career-prompt-box">
                          <div className="career-prompt-box-head">
                            <span className="micro-label">
                              {isDegree
                                ? 'COURSE CURRICULAR GUIDELINE PROMPT · REUSE IN CAREER PATH BUILDER'
                                : 'CASE ARCHIVE TOPIC PROMPT · PAIR WITH HOME PROMPT 01'}
                            </span>
                            <div className="career-prompt-actions no-print">
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleCopyCombined(phase.title, topic)}
                              >
                                {isDegree
                                  ? 'Copy Full Course Prompt (Curriculum Prompt + Course)'
                                  : 'Copy Full Prompt (Prompt 01 + Topic)'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-paper btn-sm"
                                onClick={() => handleCopyStarter(topic)}
                              >
                                {isDegree ? 'Copy Course Brief Only' : 'Copy Topic Only'}
                              </button>
                              {isDegree ? (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={onBackToSetup}
                                >
                                  Load Course in Builder →
                                </button>
                              ) : (
                                <Link href="/case-studio" className="btn btn-secondary btn-sm">
                                  Open Case Studio →
                                </Link>
                              )}
                            </div>
                          </div>
                          <p className="career-prompt-text">{topic.case_study_prompt}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Capstone Section */}
      {capstone && (
        <article
          id="career-capstone"
          className={`paper-card career-capstone-card ${isSectionVisible('capstone') ? '' : 'career-section-hidden-screen'}`}
        >
          <div className="card-band">
            <div>
              <span className="micro-label">FINAL SYNTHESIS · CAPSTONE</span>
              <h3 className="serif-title career-phase-title">{capstone.title}</h3>
            </div>
            <div className="career-phase-band-right">
              <span className="micro-label">PATH COMPLETION</span>
              <a href="#career-timeline" className="career-print-back-link">
                ↑ Back to Timeline
              </a>
            </div>
          </div>
          <div className="card-body">
            <p className="career-summary-text">{capstone.description}</p>
            <div className="career-strategy-columns">
              {capstone.deliverables && capstone.deliverables.length > 0 && (
                <div className="career-strategy-box">
                  <span className="micro-label">CAPSTONE DELIVERABLES</span>
                  <ul className="bullet-list">
                    {capstone.deliverables.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {capstone.career_next_steps && capstone.career_next_steps.length > 0 && (
                <div className="career-strategy-box">
                  <span className="micro-label">CAREER &amp; LEARNING NEXT STEPS</span>
                  <ul className="bullet-list">
                    {capstone.career_next_steps.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </article>
      )}

      {/* Sequential Previous / Next Footer Controls (screen-only, phase-by-phase mode) */}
      {!isViewingAll && (prevSection || nextSection) && (
        <div className="paper-card career-pager-card no-print">
          <div className="career-pager-bar">
            {prevSection ? (
              <button
                type="button"
                className="btn btn-paper"
                onClick={() => handleNavigateSection(prevSection.id)}
              >
                ← {prevSection.shortLabel}
              </button>
            ) : (
              <span className="micro-label">START OF ROADMAP</span>
            )}

            <span className="micro-label">
              STEP {currentStepIdx + 1} OF {orderedSections.length}
            </span>

            {nextSection ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleNavigateSection(nextSection.id)}
              >
                Continue to {nextSection.shortLabel} →
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handlePrintPdf}>
                Download / Print Complete PDF
              </button>
            )}
          </div>
        </div>
      )}

      {/* Print-only editorial colophon */}
      <footer className="career-print-footer">
        <span>
          Case Archive · {isDegree ? 'University Career Path Guide' : 'Course Curricular Guide'}
        </span>
        <span>
          {meta.title} · {phases.length} {groupLabelPlural} · {totalTopics} {unitLabelPlural}
        </span>
      </footer>
    </section>
  );
}
