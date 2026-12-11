'use client';

import type { CareerPathDictionary } from '@/types/careerPath';
import { countCareerPathTopics, isCareerPathGuide } from '@/lib/careerPathParser';

interface CareerPathTimelineProps {
  careerPath: CareerPathDictionary;
  completedTopics: Set<string>;
  onSelectSection: (sectionId: string) => void;
  onSelectTopic: (phaseId: string, topicId: string) => void;
}

export function CareerPathTimeline({
  careerPath,
  completedTopics,
  onSelectSection,
  onSelectTopic,
}: CareerPathTimelineProps) {
  const { path_meta: meta, phases, capstone } = careerPath;
  const isDegree = isCareerPathGuide(careerPath);
  const groupWord = isDegree ? 'Trimester' : 'Phase';
  const groupWordPlural = isDegree ? 'TRIMESTERS' : 'PHASES';
  const unitSingular = isDegree ? 'course' : 'topic';
  const unitPlural = isDegree ? 'courses' : 'topics';
  const totalTopics = countCareerPathTopics(careerPath);

  return (
    <article
      id="career-timeline"
      className="paper-card career-timeline-card"
      aria-label="Chronological Scaffolding Timeline"
    >
      <div className="card-band career-timeline-band">
        <div className="career-timeline-band-main">
          <span className="micro-label">
            CHRONOLOGICAL SCAFFOLDING &amp; INTERACTIVE INDEX
          </span>
          <h3 className="serif-title career-timeline-heading">
            {isDegree
              ? 'How the Career Path Unfolds Trimester by Trimester'
              : 'How the Course Unfolds Step by Step'}
          </h3>
        </div>
        <div className="career-timeline-band-meta micro-label">
          {phases.length} {groupWordPlural}
          {capstone ? ' + CAPSTONE' : ''} · {totalTopics} {unitPlural.toUpperCase()}
          {meta.estimated_duration ? ` · ${meta.estimated_duration.toUpperCase()}` : ''}
        </div>
      </div>

      <div className="card-body">
        {/* Chronological Trajectory Strip with Clickable PDF & Screen Anchors */}
        <div className="career-arc-strip">
          <div className="career-arc-row">
            <span className="micro-label career-arc-label">START:</span>
            <strong className="career-arc-value">{meta.starting_level}</strong>
          </div>

          <div className="career-arc-steps" aria-label="Jump to trimester or phase">
            {phases.map((phase, idx) => (
              <span key={phase.id} className="career-arc-step-wrap">
                {idx > 0 && (
                  <span className="career-arc-arrow" aria-hidden="true">
                    →
                  </span>
                )}
                <a
                  href={`#phase-${phase.id}`}
                  className="career-arc-chip"
                  title={`Jump to ${groupWord} ${phase.number}: ${phase.title}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectSection(phase.id);
                  }}
                >
                  {isDegree ? 'T' : 'P'}
                  {phase.number}
                </a>
              </span>
            ))}
            {capstone && (
              <span className="career-arc-step-wrap">
                {phases.length > 0 && (
                  <span className="career-arc-arrow" aria-hidden="true">
                    →
                  </span>
                )}
                <a
                  href="#career-capstone"
                  className="career-arc-chip is-capstone"
                  title={`Jump to Capstone: ${capstone.title}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectSection('capstone');
                  }}
                >
                  ★
                </a>
              </span>
            )}
          </div>

          <div className="career-arc-row">
            <span className="micro-label career-arc-label">TARGET:</span>
            <strong className="career-arc-value">
              {meta.target_outcome_level || 'Curriculum Mastery'}
            </strong>
          </div>
          <p className="career-timeline-hint">
            Tip: Click any {groupWord.toLowerCase()} or {unitSingular} below (on screen or inside the exported PDF) to jump straight to its full description and prompt.
          </p>
        </div>

        {/* Vertical Chronological Scaffolding Spine */}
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
                      <a
                        href={`#phase-${phase.id}`}
                        className="career-timeline-phase-tag"
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectSection(phase.id);
                        }}
                      >
                        {groupWord.toUpperCase()} {phase.number} OF{' '}
                        {String(phases.length).padStart(2, '0')}
                      </a>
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

                  <h4 className="serif-title career-timeline-phase-title">
                    <a
                      href={`#phase-${phase.id}`}
                      className="career-timeline-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectSection(phase.id);
                      }}
                    >
                      {phase.title}
                    </a>
                  </h4>
                  {phase.phase_goal && (
                    <p className="career-timeline-phase-goal">{phase.phase_goal}</p>
                  )}

                  {/* Chronological Clickable Course / Topic Scaffolding Ladder */}
                  <ol className="career-timeline-topics">
                    {phase.topics.map((topic) => {
                      const isDone = completedTopics.has(topic.id);
                      const metaBits = [
                        topic.estimated_hours,
                        topic.difficulty,
                      ].filter(Boolean);

                      return (
                        <li
                          key={topic.id}
                          className={`career-timeline-topic-row ${isDone ? 'is-done' : ''}`}
                        >
                          <a
                            href={`#topic-${topic.id}`}
                            className="career-timeline-topic-anchor"
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectTopic(phase.id, topic.id);
                            }}
                          >
                            <span className="career-timeline-topic-code">
                              <span className="print-checkbox" aria-hidden="true">
                                {isDone ? '☑' : '☐'}
                              </span>
                              {topic.code}
                            </span>
                            <span className="career-timeline-topic-body">
                              <span className="career-timeline-topic-main">
                                <strong className="career-timeline-topic-title">
                                  {topic.title}
                                </strong>
                                <span className="career-timeline-topic-right">
                                  {metaBits.length > 0 && (
                                    <span className="career-timeline-topic-meta">
                                      {metaBits.join(' · ')}
                                    </span>
                                  )}
                                  <span className="career-timeline-jump-cue" aria-hidden="true">
                                    ↗
                                  </span>
                                </span>
                              </span>
                              {topic.prerequisites && topic.prerequisites.length > 0 && (
                                <span className="career-timeline-prereq">
                                  ↳ Builds on: {topic.prerequisites.join(' · ')}
                                </span>
                              )}
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ol>

                  {/* Milestone & Next-Trimester Scaffolding Handoff */}
                  {(phase.milestone || nextPhase || capstone) && (
                    <div className="career-timeline-handoff">
                      {phase.milestone && (
                        <div className="career-timeline-milestone">
                          <span className="micro-label">MILESTONE:</span>{' '}
                          <span>{phase.milestone}</span>
                        </div>
                      )}
                      {nextPhase ? (
                        <a
                          href={`#phase-${nextPhase.id}`}
                          className="career-timeline-bridge"
                          onClick={(e) => {
                            e.preventDefault();
                            onSelectSection(nextPhase.id);
                          }}
                        >
                          ↓ Unlocks {groupWord} {nextPhase.number}: {nextPhase.title}
                        </a>
                      ) : capstone ? (
                        <a
                          href="#career-capstone"
                          className="career-timeline-bridge"
                          onClick={(e) => {
                            e.preventDefault();
                            onSelectSection('capstone');
                          }}
                        >
                          ↓ Culminates in Final Capstone: {capstone.title}
                        </a>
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
                    <a
                      href="#career-capstone"
                      className="career-timeline-phase-tag is-capstone"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectSection('capstone');
                      }}
                    >
                      FINAL SYNTHESIS · CAPSTONE
                    </a>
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

                <h4 className="serif-title career-timeline-phase-title">
                  <a
                    href="#career-capstone"
                    className="career-timeline-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectSection('capstone');
                    }}
                  >
                    {capstone.title}
                  </a>
                </h4>
                <p className="career-timeline-phase-goal">{capstone.description}</p>
              </div>
            </li>
          )}
        </ol>
      </div>
    </article>
  );
}
