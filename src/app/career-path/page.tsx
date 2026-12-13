'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ThemeId } from '@/types/case';
import type { CareerPathDictionary } from '@/types/careerPath';
import { BrandWordmark } from '@/components/BrandWordmark';
import { CareerPathDocument } from '@/components/CareerPathDocument';
import { loadGlobalTheme, saveGlobalTheme } from '@/lib/globalTheme';
import { consumeLibraryQueryParam } from '@/lib/libraryLoader';
import { useDoubleBackExitGuard } from '@/lib/backGuard';
import { CAREER_PATH_GENERATOR_PROMPT } from '@/lib/careerPathPrompt';
import {
  countCareerPathTopics,
  normalizeCareerPath,
  sanitizeAndParseCareerPathJson,
  validateCareerPath,
} from '@/lib/careerPathParser';
import {
  clearCareerPathState,
  loadSavedCareerPathState,
  saveCareerPathState,
  type CareerViewMode,
} from '@/lib/careerPathStorage';
import { isValidThemeId, THEMES } from '@/lib/themeManager';
import { copyText, downloadText } from '@/lib/formatters';

function applyDocumentTheme(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  if (themeId === 'clinical-sage') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', themeId);
  }
}

export default function CareerPathPage() {
  const [rawJson, setRawJson] = useState('');
  const [careerPath, setCareerPath] = useState<CareerPathDictionary | null>(null);
  const [completedTopics, setCompletedTopics] = useState<Set<string>>(new Set());
  const [theme, setTheme] = useState<ThemeId>('clinical-sage');
  const [viewMode, setViewMode] = useState<CareerViewMode>('setup');
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [dragOver, setDragOver] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    title: string;
    details?: string[];
  } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string, durationMs = 2600) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, durationMs);
  }, []);

  useDoubleBackExitGuard(viewMode === 'viewer' && Boolean(careerPath), showToast);

  // Restore saved Career Path session, screen & shared global theme after hydration
  useEffect(() => {
    const saved = loadSavedCareerPathState();
    const initialTheme = loadGlobalTheme(saved.theme);
    applyDocumentTheme(initialTheme);

    const timer = window.setTimeout(() => {
      setTheme(initialTheme);
      const hasLibParam =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).has('library');

      if (hasLibParam) {
        void consumeLibraryQueryParam('career-path')
          .then((loaded) => {
            if (!loaded) return;
            const { parsed } = sanitizeAndParseCareerPathJson(loaded.rawJson);
            const errors = validateCareerPath(parsed);
            if (errors.length > 0) {
              setFeedback({
                kind: 'error',
                title: 'Library Career Path validation failed:',
                details: errors,
              });
              return;
            }
            const normalized = normalizeCareerPath(parsed);
            setCareerPath(normalized);
            setRawJson(loaded.rawJson);
            setCompletedTopics(new Set());
            setActiveSection('overview');
            setViewMode('setup');
            const totalTopics = countCareerPathTopics(normalized);
            setFeedback({
              kind: 'success',
              title: `Loaded "${normalized.path_meta.title}" from Library — ${normalized.phases.length} phases, ${totalTopics} courses validated and ready. Click "Enter Career Path →" to launch.`,
            });
            showToast(`Loaded "${loaded.item.title}" from Library`);
          })
          .catch(() => {
            showToast('Could not load Career Path demo from Library.');
          })
          .finally(() => {
            setHydrated(true);
          });
        return;
      }

      if (saved.careerPath) {
        const normalized = normalizeCareerPath(saved.careerPath);
        setCareerPath(normalized);
        setRawJson(saved.rawJson || JSON.stringify(normalized, null, 2));
        setCompletedTopics(new Set(saved.completedTopics));
        setViewMode(saved.viewMode);
        setActiveSection(saved.activeSection || 'overview');
      } else if (saved.rawJson) {
        setRawJson(saved.rawJson);
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [showToast]);

  // Persist changes to localStorage after initial hydration
  useEffect(() => {
    if (!hydrated) return;
    saveCareerPathState({
      careerPath,
      rawJson,
      completedTopics: Array.from(completedTopics),
      theme,
      viewMode,
      activeSection,
    });
  }, [hydrated, careerPath, rawJson, completedTopics, theme, viewMode, activeSection]);

  // Close prompt preview modal on Escape
  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen]);

  const handleSelectTheme = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    applyDocumentTheme(nextTheme);
    saveGlobalTheme(nextTheme);
  };

  /**
   * Validates and stages the Career Path JSON without immediately dumping
   * the full roadmap—matching Case Archive's Step 1 → Step 2 Launch flow.
   */
  const parseAndStageJson = (text: string) => {
    if (!text.trim()) {
      setFeedback({
        kind: 'error',
        title: 'Paste or upload a Career Path JSON dictionary first.',
      });
      return;
    }

    try {
      const { parsed, repaired, notes } = sanitizeAndParseCareerPathJson(text);
      const errors = validateCareerPath(parsed);
      if (errors.length > 0) {
        setCareerPath(null);
        setViewMode('setup');
        setFeedback({
          kind: 'error',
          title: 'The JSON parsed, but some required Career Path fields are missing:',
          details: errors,
        });
        return;
      }

      const normalized = normalizeCareerPath(parsed);
      setCareerPath(normalized);
      setRawJson(text);
      setCompletedTopics(new Set());
      setActiveSection('overview');
      setViewMode('setup');

      const topicCount = countCareerPathTopics(normalized);
      setFeedback({
        kind: 'success',
        title: `Validated "${normalized.path_meta.title}" — ${normalized.phases.length} phases, ${topicCount} topics ready. Choose a theme below and click "Enter Career Path →" to launch.`,
        details:
          repaired && notes.length > 0
            ? [`Auto-sanitized AI output: ${notes.join('; ')}.`]
            : undefined,
      });
      showToast('Career Path validated. Ready to launch.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid JSON syntax.';
      setCareerPath(null);
      setViewMode('setup');
      setFeedback({
        kind: 'error',
        title: `Could not parse Career Path JSON: ${message}`,
        details: [
          'Make sure you copied the full JSON object from your AI response (starting with { and ending with }).',
        ],
      });
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setRawJson(text);
      parseAndStageJson(text);
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    setRawJson('');
    setCareerPath(null);
    setCompletedTopics(new Set());
    setFeedback(null);
    setViewMode('setup');
    setActiveSection('overview');
    clearCareerPathState(theme);
    if (fileInputRef.current) fileInputRef.current.value = '';
    showToast('Career Path cleared.');
  };

  const handleLaunchCareerPath = () => {
    if (!careerPath) return;
    setViewMode('viewer');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleTopicComplete = (topicId: string) => {
    setCompletedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) {
        next.delete(topicId);
      } else {
        next.add(topicId);
      }
      return next;
    });
  };

  const topicCount = careerPath ? countCareerPathTopics(careerPath) : 0;

  return (
    <div className="career-page-root">
      {toastMessage && (
        <div className={`toast ${toastMessage.startsWith('⚠') ? 'toast-warn' : ''}`}>
          {toastMessage}
        </div>
      )}

      <main className="home-shell career-shell">
        <header className="home-topbar no-print">
          <Link href="/" className="wordmark-link" title="Return to Case Archive Hub">
            <BrandWordmark title="CASE ARCHIVE" subtitle="CAREER PATH BUILDER" />
          </Link>

          <div className="career-topbar-actions">
            <select
              className="theme-select-compact"
              aria-label="Color theme"
              value={theme}
              onChange={(e) => {
                if (isValidThemeId(e.target.value)) {
                  handleSelectTheme(e.target.value);
                }
              }}
            >
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <Link href="/" className="btn btn-secondary btn-sm">
              ← Home
            </Link>
          </div>
        </header>

        {viewMode === 'setup' && (
          <>
            <section className="home-hero no-print">
              <span className="serif-italic home-kicker">🧭 Curricular roadmap &amp; study guide</span>
              <h1 className="serif-title home-headline">
                Chart the path
                <em>before the study.</em>
              </h1>
              <p className="home-lead">
                Build a full university-style Career Path divided into 3-month trimesters and courses—then copy any course&apos;s built-in prompt back into this builder to generate its own Short, Intermediate, or Full-Trimester Course Curricular Guideline and launch every topic straight into Case Archive.
              </p>
              <div className="home-links">
                <span>Level 1: Trimester Career Path → Courses</span>
                <span>·</span>
                <span>Level 2: Course Curricular Guideline → Topics</span>
                <span>·</span>
                <span>Chronological scaffolding timeline</span>
                <span>·</span>
                <span>Printable PDF &amp; Markdown export</span>
              </div>
            </section>

            <section className="archive-grid no-print">
              {/* Step 0: Career Path Prompt */}
              <article className="paper-card">
                <div className="card-band">
                  <div>
                    <span className="micro-label">ENGINEERED CURRICULUM PROMPT</span>
                    <strong style={{ display: 'block', fontSize: '15px' }}>
                      Step 0 — Copy or download the Career Path Generator Prompt
                    </strong>
                  </div>
                  <span className="micro-label">INTERVIEW-DRIVEN · STATELESS</span>
                </div>
                <div className="card-body">
                  <div className="prompt-box">
                    <div>
                      <span className="micro-label">PROMPT · CAREER PATH ARCHITECT</span>
                      <h3>Career Path &amp; Curricular Guide Generator Prompt</h3>
                      <p>
                        Two-level academic prompt: first generate a full University Career Path divided into 3-month trimesters &amp; courses (each course carrying its own Course Guideline prompt), then paste any course back here to generate a dedicated Short, Intermediate, or Full-Trimester Course Curricular Guideline whose topics launch directly into Case Archive Prompt 01.
                      </p>
                    </div>
                    <div className="prompt-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          void copyText(
                            CAREER_PATH_GENERATOR_PROMPT,
                            'Career Path Generator Prompt',
                            showToast
                          )
                        }
                      >
                        Copy prompt
                      </button>
                      <button
                        type="button"
                        className="btn btn-paper btn-sm"
                        onClick={() =>
                          downloadText(
                            'case-archive-career-path-prompt.txt',
                            CAREER_PATH_GENERATOR_PROMPT,
                            showToast
                          )
                        }
                      >
                        Download .txt
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setPreviewOpen(true)}
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              {/* Step 1: JSON Input & Validation */}
              <article className="paper-card">
                <div className="card-band">
                  <div>
                    <span className="micro-label">CURRICULUM INPUT · JSON DICTIONARY</span>
                    <strong style={{ display: 'block', fontSize: '15px' }}>
                      Step 1 — Paste or upload your Career Path JSON
                    </strong>
                  </div>
                  <span className="micro-label">
                    {careerPath ? 'VALIDATED · READY TO LAUNCH' : 'AWAITING INPUT'}
                  </span>
                </div>
                <div className="card-body">
                  <textarea
                    className={`json-textarea ${dragOver ? 'dragover' : ''}`}
                    spellCheck={false}
                    value={rawJson}
                    onChange={(e) => setRawJson(e.target.value)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      handleFileChange(e.dataTransfer.files?.[0]);
                    }}
                    placeholder={
                      'Paste the Career Path JSON generated by your AI here, or drag & drop a .json file onto this box...\n\n{\n  "path_meta": { "title": "...", "field": "...", "scope_tier": "professional_track", ... },\n  "strategy": { "executive_summary": "...", "prerequisites": [...] },\n  "phases": [\n    {\n      "number": "01",\n      "title": "...",\n      "topics": [ { "code": "1.1", "title": "...", "case_study_prompt": "..." } ]\n    }\n  ],\n  "capstone": { ... }\n}'
                    }
                  />
                  <div className="setup-toolbar">
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => parseAndStageJson(rawJson)}
                      >
                        Load &amp; Validate Career Path
                      </button>
                      <label className="btn btn-paper" style={{ cursor: 'pointer' }}>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".json,application/json,.txt"
                          className="sr-only"
                          onChange={(e) => {
                            handleFileChange(e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />
                        Load .json file
                      </label>
                      <button type="button" className="btn btn-secondary" onClick={handleClear}>
                        Clear
                      </button>
                    </div>
                    <span className="micro-label">AUTO-SANITIZES AI JSON · SAVED LOCALLY IN BROWSER</span>
                  </div>

                  {feedback && (
                    <div
                      className={`status-banner ${feedback.kind === 'error' ? 'error' : 'success'}`}
                    >
                      <strong>{feedback.title}</strong>
                      {feedback.details && feedback.details.length > 0 && (
                        <ul>
                          {feedback.details.map((detail, idx) => (
                            <li key={idx}>{detail}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {careerPath && (
                    <div className="summary-metrics">
                      <div className="summary-metric">
                        <span className="micro-label">CAREER PATH</span>
                        <strong>{careerPath.path_meta.title}</strong>
                      </div>
                      <div className="summary-metric">
                        <span className="micro-label">SCOPE</span>
                        <strong>{careerPath.path_meta.scope_label}</strong>
                      </div>
                      <div className="summary-metric">
                        <span className="micro-label">STRUCTURE</span>
                        <strong>
                          {careerPath.phases.length} Phases · {topicCount} Topics
                        </strong>
                      </div>
                      {careerPath.path_meta.estimated_total_hours && (
                        <div className="summary-metric">
                          <span className="micro-label">ESTIMATED TIME</span>
                          <strong>{careerPath.path_meta.estimated_total_hours}</strong>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>

              {/* Step 2: Collapsed Theme Picker & Explicit Launch Buttons */}
              {careerPath && (
                <article className="paper-card">
                  <div className="card-band">
                    <div>
                      <span className="micro-label">STEP 2 · LAUNCH CAREER PATH</span>
                      <strong style={{ display: 'block', fontSize: '15px' }}>
                        Ready to enter your Career Path
                      </strong>
                    </div>
                    <span className="micro-label">
                      {careerPath.phases.length} PHASES · {topicCount} TOPICS
                    </span>
                  </div>
                  <div className="card-body">
                    <details
                      className="career-theme-drawer"
                      style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}
                    >
                      <summary className="career-theme-summary">
                        <span className="micro-label">
                          VISUAL THEME:{' '}
                          {THEMES.find((t) => t.id === theme)?.name.toUpperCase() || 'CLINICAL SAGE'}
                        </span>
                        <span className="micro-label">CHOOSE THEME ▾</span>
                      </summary>
                      <div className="theme-grid" style={{ marginTop: '12px' }}>
                        {THEMES.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            className={`theme-card ${theme === t.id ? 'active' : ''}`}
                            onClick={() => handleSelectTheme(t.id)}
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

                    <div
                      className="setup-toolbar"
                      style={{
                        marginTop: '16px',
                        paddingTop: '16px',
                        borderTop: '1px solid var(--border-hairline)',
                      }}
                    >
                      <div className="micro-label">
                        VALIDATED &amp; READY TO LAUNCH
                      </div>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-secondary" onClick={handleClear}>
                          Clear
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={handleLaunchCareerPath}
                        >
                          Enter Career Path →
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )}
            </section>
          </>
        )}

        {/* Active Career Path Viewer (Phase-by-Phase on Screen, Complete Roadmap in PDF) */}
        {viewMode === 'viewer' && careerPath && (
          <CareerPathDocument
            careerPath={careerPath}
            completedTopics={completedTopics}
            activeTheme={theme}
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            onBackToSetup={() => setViewMode('setup')}
            onClearPath={handleClear}
            onToggleTopicComplete={handleToggleTopicComplete}
            onSelectTheme={handleSelectTheme}
            onToast={showToast}
          />
        )}

        <footer className="home-footer no-print">
          <span className="micro-label">CASE ARCHIVE · CAREER PATH BUILDER</span>
          <span className="micro-label">PLAN · INVESTIGATE · MASTER</span>
        </footer>
      </main>

      {/* Prompt Preview Modal */}
      {previewOpen && (
        <div
          className="modal-backdrop no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-prompt-preview-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
        >
          <div className="modal-dialog">
            <div className="modal-header">
              <div>
                <span className="micro-label">PROMPT PREVIEW · CAREER PATH ARCHITECT</span>
                <h2 className="serif-title modal-title" id="career-prompt-preview-title">
                  Career Path Generator Prompt
                </h2>
              </div>
              <button
                type="button"
                className="modal-close"
                aria-label="Close prompt preview"
                onClick={() => setPreviewOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <pre
                style={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  lineHeight: 1.55,
                  background: 'var(--surface-card-inner)',
                  padding: '16px',
                  border: '1px solid var(--border-hairline)',
                  margin: 0,
                }}
              >
                {CAREER_PATH_GENERATOR_PROMPT}
              </pre>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  void copyText(
                    CAREER_PATH_GENERATOR_PROMPT,
                    'Career Path Generator Prompt',
                    showToast
                  )
                }
              >
                Copy full prompt
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPreviewOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
