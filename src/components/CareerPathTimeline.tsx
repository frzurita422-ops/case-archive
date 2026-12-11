'use client';

import type { CareerPathDictionary } from '@/types/careerPath';
import { countCareerPathTopics, isCareerPathGuide } from '@/lib/careerPathParser';

interface CareerPathTimelineProps {
  careerPath: CareerPathDictionary;
  completedTopics: Set<string>;
  onSelectSection: (sectionId: string) => void;
}

export function CareerPathTimeline({
  careerPath,
  completedTopics,
  onSelectSection,
}: CareerPathTimelineProps) {
  const { path_meta: meta, phases, capstone } = careerPath;
  const isDegree = isCareerPathGuide(careerPath);
  const groupWord = isDegree ? 'Trimester' : 'Phase';
  const groupWordPlural = isDegree ? 'TRIMESTERS' : 'PHASES';
  const unitSingular = isDegree ? 'course' : 'topic';
  const unitPlural = isDegree ? 'courses' : 'topics';
  const totalTopics = countCareerPathTopics(careerPath);

  return (
    <article className="paper-card career-timeline-card" aria-label="Chronological Scaffolding Timeline">
      <div className="card-band career-timeline-band">
        <div>
          <span className="micro-label">CHRONOLOGICAL SCAFFOLDING &amp; CURRICULUM TIMELINE</span>
          <h3 className="serif-title career-timeline-heading">
            {isDegree
              ? 'How the Career Path Unfolds Trimester by Trimester'
              : 'How the Course Unfolds Step by Step'}
          </h3>
        </div>
        <span className="micro-label">
          {phases.length} {groupWordPlural}
          {capstone ? ' + CAPSTONE' : ''} · {totalTopics} {unitPlural.toUpperCase()}
          {meta.estimated_duration ? ` · ${meta.estimated_duration.toUpperCase()}` : ''}
        </span>
      </div>

      <div className="card-body">
        {/* Horizontal chronological trajectory bar */}
        <div className="career-arc-strip">
          <div className="career-arc-endpoint">
            <span className="micro-label">START</span>
            <strong>{meta.starting_level}</strong>
          </div>
          <div className="career-arc-steps" aria-hidden="true">
            {phases.map((phase, idx) => (
              <span key={phase.id} className="career-arc-step-wrap">
                {idx > 0 && <span className="career-arc-arrow">→</span>}
                <span className="career-arc-chip">
                  {isDegree ? 'T' : 'P'}
                  {phase.number}
                </span>
              </span>
            ))}
            {capstone && (
              <span className="career-arc-step-wrap">
                {phases.length > 0 && <span className="career-arc-arrow">→</span>}
                <span className="career-arc-chip is-capstone">★</span>
              </span>
            )}
          </div>
          <div className="career-arc-endpoint career-arc-endpoint-end">
            <span className="micro-label">TARGET OUTCOME</span>
            <strong>{meta.target_outcome_level || 'Curriculum Mastery'}</strong>
          </div>
        </div>

        {/* Vertical chronological scaffolding spine */}
        <ol className="career-timeline-list">
          {phases.map((phase, idx) => {
            const nextPhase = phases[idx + 1] ?? null;
            const phaseDone = phase.topics.filter((t) => completedTopics.has(t.id)).length;
            const isPhaseComplete =
              phase.topics.length > 0 && phaseDone === phase.topics.length;

            return (
              <li key={phase.id} className="career-timeline-item">
                <div className="career-timeline-rail" aria-hidden="true">
                  <span className={`career-timeline-marker ${isPhaseComplete ? 'is-done' : ''}`}>
                    {phase.number}
                  </span>
                  <span className="career-timeline-line" />
                </div>

                <div className="career-timeline-node">
                  <div className="career-timeline-node-head">
                    <div className="career-timeline-node-meta">
                      <span className="career-timeline-phase-tag">
                        {groupWord.toUpperCase()} {phase.number} OF{' '}
                        {String(phases.length).padStart(2, '0')}
                      </span>
                      {phase.estimated_duration && (
                        <span className="career-timeline-duration">
                          {phase.estimated_duration}
                        </span>
                      )}
                      <span className="career-timeline-count">
                        {phase.topics.length}{' '}
                        {phase.topics.length === 1 ? unitSingular : unitPlural}
                      </span>
                    </div>

                    <div className="career-timeline-node-actions no-print">
                      <span className="micro-label">
                        {phaseDone}/{phase.topics.length} DONE
                      </span>
                      <button
                        type="button"
                        className="btn btn-paper btn-sm"
                        onClick={() => onSelectSection(phase.id)}
                      >
                        Open {groupWord} {phase.number} →
                      </button>
                    </div>
                  </div>

                  <h4 className="serif-title career-timeline-phase-title">{phase.title}</h4>
                  {phase.phase_goal && (
                    <p className="career-timeline-phase-goal">{phase.phase_goal}</p>
                  )}

                  {/* Chronological Topic Scaffolding Ladder */}
                  <ol className="career-timeline-topics">
                    {phase.topics.map((topic) => {
                      const isDone = completedTopics.has(topic.id);
                      const metaBits = [
                        topic.estimated_hours,
                        topic.difficulty,
                        topic.recommended_case_length
                          ? `${isDegree ? 'Course Depth' : 'Case'}: ${topic.recommended_case_length}`
                          : null,
                      ].filter(Boolean);

                      return (
                        <li
                          key={topic.id}
                          className={`career-timeline-topic-row ${isDone ? 'is-done' : ''}`}
                        >
                          <span className="career-timeline-topic-code">
                            <span className="print-checkbox" aria-hidden="true">
                              {isDone ? '☑' : '☐'}
                            </span>
                            {topic.code}
                          </span>
                          <div className="career-timeline-topic-body">
                            <div className="career-timeline-topic-main">
                              <strong className="career-timeline-topic-title">{topic.title}</strong>
                              {metaBits.length > 0 && (
                                <span className="career-timeline-topic-meta">
                                  {metaBits.join(' · ')}
                                </span>
                              )}
                            </div>
                            {topic.prerequisites && topic.prerequisites.length > 0 && (
                              <div className="career-timeline-prereq">
                                ↳ Builds on: {topic.prerequisites.join(' · ')}
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>

                  {/* Milestone & Next-Phase Scaffolding Handoff */}
                  {(phase.milestone || nextPhase || capstone) && (
                    <div className="career-timeline-handoff">
                      {phase.milestone && (
                        <div className="career-timeline-milestone">
                          <span className="micro-label">MILESTONE CHECKPOINT:</span>{' '}
                          <span>{phase.milestone}</span>
                        </div>
                      )}
                      {nextPhase ? (
                        <div className="career-timeline-bridge">
                          ↓ Unlocks {groupWord} {nextPhase.number}: {nextPhase.title}
                        </div>
                      ) : capstone ? (
                        <div className="career-timeline-bridge">
                          ↓ Culminates in Final Capstone: {capstone.title}
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              </li>
            );
          })}

          {/* Final Capstone Node */}
          {capstone && (
            <li className="career-timeline-item is-capstone-item">
              <div className="career-timeline-rail" aria-hidden="true">
                <span className="career-timeline-marker is-capstone">★</span>
              </div>

              <div className="career-timeline-node is-capstone-node">
                <div className="career-timeline-node-head">
                  <div className="career-timeline-node-meta">
                    <span className="career-timeline-phase-tag is-capstone">
                      FINAL SYNTHESIS · CAPSTONE
                    </span>
                    {capstone.deliverables && capstone.deliverables.length > 0 && (
                      <span className="career-timeline-count">
                        {capstone.deliverables.length}{' '}
                        {capstone.deliverables.length === 1 ? 'deliverable' : 'deliverables'}
                      </span>
                    )}
                  </div>

                  <div className="career-timeline-node-actions no-print">
                    <button
                      type="button"
                      className="btn btn-paper btn-sm"
                      onClick={() => onSelectSection('capstone')}
                    >
                      Open Capstone →
                    </button>
                  </div>
                </div>

                <h4 className="serif-title career-timeline-phase-title">{capstone.title}</h4>
                <p className="career-timeline-phase-goal">{capstone.description}</p>
              </div>
            </li>
          )}
        </ol>
      </div>
    </article>
  );
}
