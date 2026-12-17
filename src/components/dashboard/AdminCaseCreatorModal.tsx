'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DICTIONARY_GENERATOR_PROMPT } from '@/lib/prompts';
import { sanitizeAndParseAiJson, validateDictionary } from '@/lib/caseParser';
import { downloadText, targetDisplayName } from '@/lib/formatters';
import type { CaseDictionary, ImageRequest, UploadedImageItem } from '@/types/case';
import type { CaseStudyMetaRow, PendingDraftInspection } from '@/types/saas';

export const PENDING_DRAFT_KEY = 'case_archive_admin_inspect_draft_v1';

const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const ALLOWED_IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

interface AdminCaseCreatorPageProps {
  backLabel?: string;
  onBack: () => void;
  onPublished: (item: CaseStudyMetaRow) => void;
}

/**
 * Resize/compress uploaded raster images slightly so embedded base64 data URLs
 * stay crisp while fitting cleanly inside Supabase JSONB and sessionStorage.
 */
async function compressImageFile(file: File): Promise<UploadedImageItem> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => {
        resolve({ url: rawDataUrl, name: file.name, type: file.type || 'image/png' });
      };
      img.onload = () => {
        const MAX_DIM = 1400;
        let { width, height } = img;
        if (width <= MAX_DIM && height <= MAX_DIM && rawDataUrl.length < 320_000) {
          resolve({ url: rawDataUrl, name: file.name, type: file.type || 'image/png' });
          return;
        }
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ url: rawDataUrl, name: file.name, type: file.type || 'image/png' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/webp', 0.82);
        const finalUrl =
          compressed.startsWith('data:image/webp') && compressed.length < rawDataUrl.length
            ? compressed
            : canvas.toDataURL('image/jpeg', 0.84);
        resolve({
          url: finalUrl.length < rawDataUrl.length ? finalUrl : rawDataUrl,
          name: file.name,
          type: finalUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg',
        });
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function AdminCaseCreatorPage({
  backLabel = '← Back to Case Studies',
  onBack,
  onPublished,
}: AdminCaseCreatorPageProps) {
  const router = useRouter();
  const [rawJson, setRawJson] = useState('');
  const [categoryOverride, setCategoryOverride] = useState('');
  const [emoji, setEmoji] = useState('🔎');
  const [isPublicDemo, setIsPublicDemo] = useState(true);
  const [uploadedImages, setUploadedImages] = useState<Record<string, UploadedImageItem>>({});
  const [skipMissingImages, setSkipMissingImages] = useState(false);
  const [dragSlotId, setDragSlotId] = useState<string | null>(null);
  const [copiedSlotId, setCopiedSlotId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promptCopied, setPromptCopied] = useState(false);

  const parsedPreview = useMemo(() => {
    if (!rawJson.trim()) return null;
    try {
      const { parsed, repaired, notes } = sanitizeAndParseAiJson(rawJson);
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
      const imageRequests: ImageRequest[] = d.image_requests || [];
      return {
        ok: true as const,
        dict: d,
        repaired,
        notes,
        title: d.case_briefing.title,
        subtitle: d.case_briefing.subtitle || '',
        category: categoryOverride.trim() || d.archive_meta?.domain || 'General',
        level: d.archive_meta?.difficulty || 'Intermediate',
        recordCount,
        totalMcqs,
        imageRequests,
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

  const imageRequests = parsedPreview?.ok ? parsedPreview.imageRequests : [];
  const uploadedCount = imageRequests.filter(
    (req) => Boolean(uploadedImages[req.id] || req.embedded_image)
  ).length;
  const allImagesReady = imageRequests.length === 0 || uploadedCount === imageRequests.length;
  const canProceed = Boolean(parsedPreview?.ok) && (allImagesReady || skipMissingImages);

  /** Build the final CaseDictionary with any uploaded Evidence Drawer images embedded. */
  const buildFinalDictionary = (): CaseDictionary | null => {
    if (!parsedPreview || !parsedPreview.ok) return null;
    const base = parsedPreview.dict;
    if (!base.image_requests || base.image_requests.length === 0) {
      return base;
    }
    return {
      ...base,
      image_requests: base.image_requests.map((req) => {
        const uploaded = uploadedImages[req.id] || req.embedded_image;
        return uploaded ? { ...req, embedded_image: uploaded } : req;
      }),
    };
  };

  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawJson(reader.result);
        setUploadedImages({});
        setError(null);
      }
    };
    reader.readAsText(file);
  };

  const handleImageFile = async (slotId: string, file: File) => {
    if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
      setError('SVG files are not allowed for evidence exhibits. Please upload PNG, JPG, JPEG, or WebP.');
      return;
    }
    if (!ALLOWED_IMAGE_MIME.has(file.type) && !ALLOWED_IMAGE_EXT.test(file.name)) {
      setError('Unsupported image format. Please use PNG, JPG, JPEG, or WebP.');
      return;
    }
    setError(null);
    try {
      const item = await compressImageFile(file);
      setUploadedImages((prev) => ({ ...prev, [slotId]: item }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process uploaded image.');
    }
  };

  const handleInspectFirst = () => {
    const finalDict = buildFinalDictionary();
    if (!parsedPreview || !parsedPreview.ok || !finalDict) {
      setError('Paste or upload a valid Case Study JSON first.');
      return;
    }
    if (!canProceed) {
      setError('Upload all requested evidence images or enable the option to skip missing images.');
      return;
    }
    const draft: PendingDraftInspection = {
      rawJson: JSON.stringify(finalDict),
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
    try {
      window.sessionStorage.setItem(PENDING_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      setError(
        'The combined JSON and evidence images exceeded browser session storage for draft preview. You can click "Publish Directly to Library" to save them directly to Supabase instead.'
      );
      return;
    }
    router.push('/case-studio?inspectDraft=1');
  };

  const handlePublishDirectly = async () => {
    const finalDict = buildFinalDictionary();
    if (!parsedPreview || !parsedPreview.ok || !finalDict) {
      setError('Paste or upload a valid Case Study JSON first.');
      return;
    }
    if (!canProceed) {
      setError('Upload all requested evidence images or enable the option to skip missing images.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/case-studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payload: finalDict,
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Dedicated Page Header Card */}
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">ADMIN ENGINE · DEDICATED CASE STUDY CREATOR</span>
            <strong style={{ display: 'block', fontSize: '16px' }}>
              Create, Pre-Process Evidence Images, Inspect &amp; Publish Case Study
            </strong>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
            {backLabel}
          </button>
        </div>

        <div className="card-body">
          {/* Prompt 01 Quick Actions */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'var(--bg-soft, rgba(0,0,0,0.03))',
              border: '1px solid var(--border-subtle)',
              marginBottom: '16px',
            }}
          >
            <span className="saas-muted" style={{ fontSize: '13.5px' }}>
              Need a new Case Study JSON? Copy or download <strong>Prompt 01</strong> for your AI assistant:
            </span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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

          {/* Step 1 — JSON Input */}
          <div className="saas-form">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <span className="micro-label">STEP 1 — PASTE AI-GENERATED CASE STUDY JSON OR UPLOAD .JSON</span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  Upload .json
                  <input
                    type="file"
                    accept=".json,application/json,.txt"
                    style={{ display: 'none' }}
                    onChange={handleJsonFileUpload}
                  />
                </label>
                {rawJson && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setRawJson('');
                      setUploadedImages({});
                      setSkipMissingImages(false);
                      setError(null);
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <textarea
              className="saas-textarea"
              style={{ minHeight: '220px' }}
              placeholder='Paste complete Case Study JSON here (starting with { "archive_meta": ... })'
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                setError(null);
              }}
            />

            {parsedPreview && !parsedPreview.ok && (
              <div className="saas-alert saas-alert-error" style={{ marginBottom: 0 }}>
                <strong>Validation Error:</strong> {parsedPreview.error}
              </div>
            )}

            {parsedPreview && parsedPreview.ok && (
              <>
                <div className="saas-alert saas-alert-ok" style={{ marginBottom: 0 }}>
                  <strong>✓ Pre-Processed &amp; Validated:</strong> {parsedPreview.title}
                  {parsedPreview.repaired ? ' (AI JSON auto-repaired)' : ''}
                </div>

                {/* Summary Metrics Strip */}
                <div className="saas-kpi-grid" style={{ marginBottom: 0, marginTop: '6px' }}>
                  <div className="saas-kpi-card">
                    <span className="micro-label">DOMAIN / CATEGORY</span>
                    <div style={{ fontWeight: 700, fontSize: '15px', marginTop: '4px' }}>
                      {parsedPreview.category}
                    </div>
                  </div>
                  <div className="saas-kpi-card">
                    <span className="micro-label">CASE RECORDS</span>
                    <div className="saas-kpi-val" style={{ fontSize: '22px' }}>
                      {parsedPreview.recordCount}
                    </div>
                  </div>
                  <div className="saas-kpi-card">
                    <span className="micro-label">TOTAL QUESTIONS</span>
                    <div className="saas-kpi-val" style={{ fontSize: '22px' }}>
                      {parsedPreview.totalMcqs}
                    </div>
                  </div>
                  <div className="saas-kpi-card">
                    <span className="micro-label">EVIDENCE IMAGES</span>
                    <div className="saas-kpi-val" style={{ fontSize: '22px' }}>
                      {imageRequests.length === 0
                        ? '0'
                        : `${uploadedCount} / ${imageRequests.length}`}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </article>

      {/* Step 2 — Evidence Record Images Pre-Processor (Shown once JSON is valid) */}
      {parsedPreview && parsedPreview.ok && (
        <article className="paper-card">
          <div className="card-band">
            <div>
              <span className="micro-label">
                STEP 2 — EVIDENCE DRAWER VISUAL EXHIBITS · PNG / JPG / JPEG / WEBP
              </span>
              <strong style={{ display: 'block', fontSize: '15px' }}>
                {imageRequests.length > 0
                  ? `Upload ${imageRequests.length} Requested Evidence Record Image${imageRequests.length > 1 ? 's' : ''}`
                  : 'No Evidence Record Images Required'}
              </strong>
            </div>
            {imageRequests.length > 0 && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                <input
                  type="checkbox"
                  checked={skipMissingImages}
                  onChange={(e) => setSkipMissingImages(e.target.checked)}
                />
                <span>Allow publishing / inspecting without all images</span>
              </label>
            )}
          </div>

          <div className="card-body">
            {imageRequests.length === 0 ? (
              <p className="saas-muted" style={{ margin: 0, fontSize: '13.5px' }}>
                ✓ This Case Study JSON did not request any Evidence Drawer raster images. You can
                inspect it in Case Studio or publish it directly to the Library below.
              </p>
            ) : (
              <>
                <p className="saas-muted" style={{ margin: '0 0 14px', fontSize: '13.5px' }}>
                  This JSON requests <strong>{imageRequests.length}</strong> visual exhibit
                  {imageRequests.length > 1 ? 's' : ''} for the Evidence Drawer. Copy each
                  engineered prompt to generate the image, then drop it into its slot below.
                  Uploaded images are automatically embedded into the Case Study so every learner
                  sees them.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {imageRequests.map((req, idx) => {
                    const uploaded = uploadedImages[req.id] || req.embedded_image;
                    const targetLabel = targetDisplayName(req.target || 'evidence_drawer');
                    const isDragging = dragSlotId === req.id;

                    return (
                      <div
                        key={req.id}
                        style={{
                          border: uploaded
                            ? '1.5px solid var(--accent-green, #2a6f4b)'
                            : '1px solid var(--border-subtle)',
                          borderRadius: '10px',
                          padding: '14px 16px',
                          background: uploaded
                            ? 'rgba(42, 111, 75, 0.04)'
                            : 'var(--bg-soft, rgba(0,0,0,0.015))',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: '10px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <div>
                            <span className="micro-label">
                              EXHIBIT {idx + 1} OF {imageRequests.length}
                            </span>
                            <div style={{ fontWeight: 700, fontSize: '14.5px', marginTop: '2px' }}>
                              {req.title || 'Visual Evidence Exhibit'}
                            </div>
                          </div>
                          <span className="saas-chip">{targetLabel}</span>
                        </div>

                        {req.caption && (
                          <div className="saas-muted" style={{ fontSize: '13px' }}>
                            {req.caption}
                          </div>
                        )}

                        {req.image_prompt && (
                          <div
                            style={{
                              padding: '10px 12px',
                              borderRadius: '8px',
                              background: 'var(--paper, #fff)',
                              border: '1px solid var(--border-subtle)',
                              fontSize: '12.5px',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '6px',
                              }}
                            >
                              <span className="micro-label">IMAGE GENERATION PROMPT</span>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '2px 8px', fontSize: '11px' }}
                                onClick={async () => {
                                  try {
                                    await navigator.clipboard.writeText(req.image_prompt || '');
                                    setCopiedSlotId(req.id);
                                    setTimeout(() => setCopiedSlotId(null), 2000);
                                  } catch {
                                    setError('Clipboard unavailable.');
                                  }
                                }}
                              >
                                {copiedSlotId === req.id ? '✓ Copied' : 'Copy Prompt'}
                              </button>
                            </div>
                            <div style={{ color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                              {req.image_prompt}
                            </div>
                          </div>
                        )}

                        {uploaded ? (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              padding: '10px',
                              borderRadius: '8px',
                              background: 'var(--paper, #fff)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={uploaded.url}
                              alt={req.title || 'Evidence preview'}
                              style={{
                                width: '76px',
                                height: '56px',
                                objectFit: 'cover',
                                borderRadius: '6px',
                                border: '1px solid var(--border-subtle)',
                                flexShrink: 0,
                              }}
                            />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  fontWeight: 600,
                                  fontSize: '13px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {uploaded.name}
                              </div>
                              <span
                                className="micro-label"
                                style={{ color: 'var(--accent-green, #2a6f4b)' }}
                              >
                                ✓ ATTACHED TO EVIDENCE DRAWER
                              </span>
                            </div>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                setUploadedImages((prev) => {
                                  const next = { ...prev };
                                  delete next[req.id];
                                  return next;
                                })
                              }
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragSlotId(req.id);
                            }}
                            onDragLeave={() => setDragSlotId(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragSlotId(null);
                              const file = e.dataTransfer?.files?.[0];
                              if (file) void handleImageFile(req.id, file);
                            }}
                            style={{
                              display: 'block',
                              textAlign: 'center',
                              padding: '18px 14px',
                              borderRadius: '8px',
                              border: isDragging
                                ? '2px dashed var(--accent)'
                                : '1.5px dashed var(--border-subtle)',
                              background: isDragging ? 'rgba(0,0,0,0.03)' : 'var(--paper, #fff)',
                              cursor: 'pointer',
                              transition: 'border-color 0.15s ease',
                            }}
                          >
                            <input
                              type="file"
                              accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                              style={{ display: 'none' }}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleImageFile(req.id, file);
                              }}
                            />
                            <strong style={{ fontSize: '13.5px', display: 'block' }}>
                              Click or drop PNG / JPG / JPEG / WebP
                            </strong>
                            <span className="saas-muted" style={{ fontSize: '12px' }}>
                              Assigned to: {targetLabel}
                            </span>
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </article>
      )}

      {/* Step 3 — Publishing Options & Actions */}
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">STEP 3 — LIBRARY METADATA &amp; LAUNCH</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              Inspect in Case Studio or Publish Directly to Library
            </strong>
          </div>
        </div>
        <div className="card-body">
          <div className="saas-form">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '12px' }}>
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

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13.5px',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={isPublicDemo}
                onChange={(e) => setIsPublicDemo(e.target.checked)}
              />
              <span>
                Also show in public Library (uncheck to keep private to Admin &amp; assigned
                Instructors/Users)
              </span>
            </label>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                marginTop: '10px',
                paddingTop: '14px',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <span className="micro-label">
                {!parsedPreview?.ok
                  ? 'PASTE A VALID CASE STUDY JSON ABOVE TO CONTINUE'
                  : allImagesReady
                    ? imageRequests.length > 0
                      ? `ALL ${imageRequests.length}/${imageRequests.length} EVIDENCE IMAGES READY`
                      : 'READY TO INSPECT OR PUBLISH'
                    : skipMissingImages
                      ? `${uploadedCount}/${imageRequests.length} EVIDENCE IMAGES ATTACHED (SKIP ENABLED)`
                      : `${uploadedCount}/${imageRequests.length} EVIDENCE IMAGES ATTACHED — UPLOAD ALL OR ENABLE SKIP`}
              </span>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy || !canProceed}
                  onClick={handlePublishDirectly}
                >
                  {busy ? 'Publishing…' : 'Publish Directly to Library'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busy || !canProceed}
                  onClick={handleInspectFirst}
                >
                  Inspect in Case Studio →
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

export { AdminCaseCreatorPage as AdminCaseCreatorModal };
