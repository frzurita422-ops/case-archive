'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DICTIONARY_GENERATOR_PROMPT } from '@/lib/prompts';
import { sanitizeAndParseAiJson, validateDictionary } from '@/lib/caseParser';
import { downloadText } from '@/lib/formatters';
import type { CaseDictionary } from '@/types/case';
import type { CaseStudyMetaRow, PendingDraftInspection } from '@/types/saas';

export const PENDING_DRAFT_KEY = 'case_archive_admin_inspect_draft_v1';

interface AdminCaseCreatorModalProps {
  onClose: () => void;
  onPublished: (item: CaseStudyMetaRow) => void;
}

export function AdminCaseCreatorModal({
  onClose,
  onPublished,
}: AdminCaseCreatorModalProps) {
  const router = useRouter();
  const [rawJson, setRawJson] = useState('');
  const [categoryOverride, setCategoryOverride] = useState('');
  const [emoji, setEmoji] = useState('🔎');
  const [isPublicDemo, setIsPublicDemo] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promptCopied, setPromptCopied] = useState(false);

  const parsedPreview = useMemo(() => {
    if (!rawJson.trim()) return null;
    try {
      const { parsed } = sanitizeAndParseAiJson(rawJson);
      const errors = validateDictionary(parsed);
      if (errors.length > 0) {
        return { ok: false as const, error: errors.join(' · ') };
      }
      const d = parsed as CaseDictionary;
      const recordCount = d.records.length;
      const totalMcqs =
        d.records.reduce((sum, r) => sum + (r.quiz?.length || 0), 0) +
        (d.presentation?.quiz ? 1 : 0) +
        (d.forum?.quiz ? 1 : 0) +
        (d.evidence_drawer?.quiz?.length || 0) +
        d.atlas.quiz.length +
        d.final_quiz.questions.length;
      return {
        ok: true as const,
        dict: d,
        title: d.case_briefing.title,
        subtitle: d.case_briefing.subtitle || '',
        category: categoryOverride.trim() || d.archive_meta?.domain || 'General',
        level: d.archive_meta?.difficulty || 'Intermediate',
        recordCount,
        totalMcqs,
        estimatedTime:
          d.archive_meta?.estimated_time || (recordCount >= 10 ? '45–60 min' : '25–35 min'),
      };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
      };
    }
  }, [rawJson, categoryOverride]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawJson(reader.result);
        setError(null);
      }
    };
    reader.readAsText(file);
  };

  const handleInspectFirst = () => {
    if (!parsedPreview || !parsedPreview.ok) {
      setError('Paste or upload a valid Case Study JSON first.');
      return;
    }
    const draft: PendingDraftInspection = {
      rawJson: JSON.stringify(parsedPreview.dict),
      title: parsedPreview.title,
      subtitle: parsedPreview.subtitle,
      category: parsedPreview.category,
      level: parsedPreview.level,
      emoji: emoji.trim() || '🔎',
      tags: [parsedPreview.category, parsedPreview.level, `${parsedPreview.recordCount} Records`],
      stats: `${parsedPreview.recordCount} Records · ${parsedPreview.totalMcqs} Qs`,
      estimated_time: parsedPreview.estimatedTime,
      record_count: parsedPreview.recordCount,
      is_public_demo: isPublicDemo,
    };
    window.sessionStorage.setItem(PENDING_DRAFT_KEY, JSON.stringify(draft));
    router.push('/case-studio?inspectDraft=1');
  };

  const handlePublishDirectly = async () => {
    if (!parsedPreview || !parsedPreview.ok) {
      setError('Paste or upload a valid Case Study JSON first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/case-studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payload: parsedPreview.dict,
          title: parsedPreview.title,
          subtitle: parsedPreview.subtitle,
          category: parsedPreview.category,
          level: parsedPreview.level,
          emoji: emoji.trim() || '🔎',
          tags: [
            parsedPreview.category,
            parsedPreview.level,
            `${parsedPreview.recordCount} Records`,
          ],
          stats: `${parsedPreview.recordCount} Records · ${parsedPreview.totalMcqs} Qs`,
          estimated_time: parsedPreview.estimatedTime,
          status: 'published',
          is_public_demo: isPublicDemo,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not publish Case Study.');
        return;
      }
      onPublished(json.item as CaseStudyMetaRow);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="saas-modal-backdrop" onClick={onClose}>
      <div
        className="saas-modal-box"
        style={{ maxWidth: '780px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card-band">
          <div>
            <span className="micro-label">ADMIN ENGINE · JSON CASE CREATOR</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              Create, Inspect &amp; Publish Case Study
            </strong>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="card-body">
          {/* Prompt 01 Quick Actions */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: '8px',
              background: 'var(--bg-soft, rgba(0,0,0,0.03))',
              border: '1px solid var(--border-subtle)',
              marginBottom: '14px',
            }}
          >
            <span className="saas-muted">
              Need a new JSON? Copy or download <strong>Prompt 01</strong> for your AI assistant:
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(DICTIONARY_GENERATOR_PROMPT);
                    setPromptCopied(true);
                    setTimeout(() => setPromptCopied(false), 2000);
                  } catch {
                    setError('Clipboard unavailable — use Download .txt instead.');
                  }
                }}
              >
                {promptCopied ? '✓ Prompt Copied' : 'Copy Prompt 01'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  downloadText('case-study-generator-prompt.txt', DICTIONARY_GENERATOR_PROMPT)
                }
              >
                Download .txt
              </button>
            </div>
          </div>

          {error && <div className="saas-alert saas-alert-error">{error}</div>}

          <div className="saas-form">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="micro-label">PASTE AI-GENERATED CASE STUDY JSON OR UPLOAD .JSON</span>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                Upload .json
                <input
                  type="file"
                  accept=".json,application/json"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </label>
            </div>

            <textarea
              className="saas-textarea"
              placeholder='Paste complete Case Study JSON here (starting with { "archive_meta": ... })'
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                setError(null);
              }}
            />

            {parsedPreview && !parsedPreview.ok && (
              <div className="saas-alert saas-alert-error" style={{ marginBottom: 0 }}>
                {parsedPreview.error}
              </div>
            )}

            {parsedPreview && parsedPreview.ok && (
              <div className="saas-alert saas-alert-ok" style={{ marginBottom: 0 }}>
                <strong>✓ Valid Case Study:</strong> {parsedPreview.title} ·{' '}
                {parsedPreview.recordCount} Records · {parsedPreview.totalMcqs} MCQs ·{' '}
                {parsedPreview.category} ({parsedPreview.level})
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '10px' }}>
              <label className="saas-field">
                <span className="micro-label">CATEGORY OVERRIDE (OPTIONAL)</span>
                <input
                  type="text"
                  className="saas-input"
                  placeholder={parsedPreview?.ok ? parsedPreview.category : 'e.g., Sales, English, AI'}
                  value={categoryOverride}
                  onChange={(e) => setCategoryOverride(e.target.value)}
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
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                gap: '8px',
                marginTop: '8px',
              }}
            >
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={busy || !parsedPreview?.ok}
                onClick={handlePublishDirectly}
              >
                {busy ? 'Publishing…' : 'Publish Directly to Library'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={busy || !parsedPreview?.ok}
                onClick={handleInspectFirst}
              >
                🔍 Inspect in Case Studio (Then Publish) →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
