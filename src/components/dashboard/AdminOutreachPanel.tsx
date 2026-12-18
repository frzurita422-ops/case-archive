'use client';

import React, { useMemo, useState } from 'react';
import { sanitizeAndParseAiJson } from '@/lib/caseParser';
import { downloadText } from '@/lib/formatters';
import type { OutreachLeadRow } from '@/types/saas';

const TABLE_PAGE_SIZE = 10;

type EditableOutreachFieldKey =
  | 'status'
  | 'website'
  | 'map'
  | 'email'
  | 'phone'
  | 'notes'
  | 'country'
  | 'city'
  | 'job_summary'
  | 'tags'
  | 'video_link'
  | 'linkedin_link'
  | 'other_links';

type OutreachFieldKey = EditableOutreachFieldKey | 'created_by_email';

interface OutreachColumnDef {
  key: OutreachFieldKey;
  label: string;
  width: number;
  placeholder: string;
  readOnly?: boolean;
}

const OUTREACH_STATUS_OPTIONS = [
  'New',
  'Researching',
  'Contacted',
  'Follow-Up',
  'In Progress',
  'Qualified',
  'Interviewing',
  'Closed',
] as const;

const OUTREACH_COLUMNS: readonly OutreachColumnDef[] = [
  { key: 'status', label: 'Status', width: 135, placeholder: 'Select status' },
  { key: 'tags', label: 'Tags', width: 195, placeholder: 'B2B, Sales, English' },
  { key: 'website', label: 'Website', width: 185, placeholder: 'https://...' },
  { key: 'map', label: 'Map', width: 175, placeholder: 'https://maps...' },
  { key: 'email', label: 'Email', width: 195, placeholder: 'decision.maker@...' },
  { key: 'phone', label: 'Phone', width: 160, placeholder: '+1 555-...' },
  { key: 'notes', label: 'Notes', width: 210, placeholder: 'Outreach angle / notes...' },
  { key: 'country', label: 'Country', width: 120, placeholder: 'USA' },
  { key: 'city', label: 'City', width: 135, placeholder: 'Austin' },
  { key: 'job_summary', label: 'Job Summary', width: 230, placeholder: 'Role / company summary...' },
  { key: 'video_link', label: 'Video Link', width: 185, placeholder: 'https://loom.com/...' },
  { key: 'linkedin_link', label: 'LinkedIn Link', width: 195, placeholder: 'https://linkedin.com/in/...' },
  { key: 'other_links', label: 'Other Links', width: 185, placeholder: 'Portfolio, Crunchbase, X...' },
  { key: 'created_by_email', label: 'Created By', width: 195, placeholder: 'Auto-filled email', readOnly: true },
];

export const OUTREACH_AI_GENERATOR_PROMPT = `You are an expert Career Strategist, Executive Recruiter, and B2B Outreach Researcher working for a candidate using the "Case Archive" platform.

======================================================================
CONTEXT & MISSION
======================================================================
The user completes interactive Case Archive case studies to build genuine, applied diagnostic mastery for a specific target role or domain, and now wants to apply to and outreach to real companies that hire for (or need) that exact role.

Your job is to help the user research target companies and assemble a structured Outreach JSON dictionary that imports directly into Case Archive's Outreach spreadsheet.

PRIORITY CONTACT RULE:
- Preferably find the actual DECISION MAKER or hiring manager (e.g., VP of Sales, Head of Engineering, Director of Operations, Founder, Department Lead, Hiring Manager) whose email, phone, or LinkedIn will reach someone who can evaluate the candidate's case-study portfolio or grant an interview.
- It does NOT always have to be a C-level executive if a department manager, recruiter, or team lead is the realistic entry point—just clearly note who the contact is in "notes".
- NEVER fabricate fake emails, fake phone numbers, or fake URLs. If a value is unknown or unverified, LEAVE IT BLANK ("")! Leaving fields blank is explicitly allowed and strongly preferred over guessing.

======================================================================
STEP 1: QUICK ADAPTIVE INTERVIEW (DO NOT OUTPUT JSON YET)
======================================================================
Before generating the JSON, ask the user 4 brief questions (tell them they can answer briefly or say "use defaults"):
1. Target Role & Case Study Focus: What role are you applying for, and what case study topics/skills do you want to showcase?
2. Target Geography / Remote Preference: Which countries, cities, or remote regions should we focus on?
3. Company Profile: Startups, mid-market, agencies, enterprise, or a specific industry?
4. Batch Size: How many target company entries do you want in this JSON? (Default: 10)

======================================================================
STEP 2: STRICT JSON OUTPUT SPECIFICATION
======================================================================
Once the user replies, output ONLY a single valid JSON object (no markdown fences, no commentary outside the JSON) with an "items" array containing the requested number of company outreach objects.

Every object MUST use ONLY these exact keys (all values must be plain strings; use "" if unknown):

{
  "items": [
    {
      "status": "New",
      "website": "https://company-website.com",
      "map": "https://maps.google.com/?q=Company+HQ+City",
      "email": "hiring.manager@company.com",
      "phone": "+1 (555) 010-2000",
      "notes": "Target decision maker name/title, why this company fits the user's case study portfolio, and a suggested outreach hook.",
      "country": "USA",
      "city": "Austin",
      "job_summary": "Concise summary of the target role, team problems, and how the candidate's Case Archive case studies align.",
      "tags": "Comma-separated tags, e.g., B2B, Sales, SaaS, Remote, Decision-Maker",
      "video_link": "",
      "linkedin_link": "https://www.linkedin.com/company/example or decision-maker LinkedIn profile URL",
      "other_links": "Careers page, Crunchbase, press link, or additional relevant URLs (or \"\")"
    }
  ]
}

ALLOWED CATEGORICAL VALUES FOR "status" (use ONLY one of these exact labels):
- "New"          (fresh target company not yet contacted — default for newly generated leads)
- "Researching"  (gathering contact details or tailoring a custom case study / Loom pitch)
- "Contacted"    (initial outreach email, call, or LinkedIn message sent)
- "Follow-Up"    (awaiting reply or scheduled for follow-up touchpoint)
- "In Progress"  (active conversation or screening underway)
- "Qualified"    (strong mutual fit confirmed)
- "Interviewing" (formal interview loop or case presentation scheduled)
- "Closed"       (archived, declined, or hired)

FIELD RULES:
- "website": Official company homepage or careers URL ("" if unknown).
- "map": Google Maps link to office/HQ ("" if remote-only or unknown).
- "email": Decision-maker or hiring contact email(s); multiple allowed separated by commas ("" if unknown — never invent).
- "phone": Direct or office phone number(s) ("" if unknown — never invent).
- "notes": Name/role of the preferred decision maker, outreach angle referencing the user's Case Archive work, and next step.
- "country" & "city": HQ or role location (or "Remote").
- "job_summary": Clear 1–2 sentence summary of the target role and company context.
- "tags": Short comma-separated keywords for quick searching/filtering.
- "video_link": Leave "" unless the user already provided a personalized Loom/YouTube pitch link.
- "linkedin_link": Decision-maker's LinkedIn profile URL or company LinkedIn URL ("" if unknown).
- "other_links": Careers page, job posting URL, Crunchbase, or relevant links ("" if unknown).

Remember: Do NOT include a "created_by" field—Case Archive automatically populates "Created By" with the user's email upon import.`;

interface AdminOutreachPanelProps {
  leads: OutreachLeadRow[];
  canImportJson?: boolean;
  canDownloadPrompt?: boolean;
  canAddRow?: boolean;
  isPremiumLocked?: boolean;
  onRefresh: () => Promise<void>;
  onBanner: (banner: { type: 'ok' | 'error'; text: string }) => void;
}

function extractOutreachItems(parsed: unknown): Record<string, unknown>[] | null {
  if (Array.isArray(parsed)) {
    return parsed.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
  }
  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    const candidate = obj.items ?? obj.outreach ?? obj.leads ?? obj.rows ?? obj.data;
    if (Array.isArray(candidate)) {
      return candidate.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
    }
    return [obj];
  }
  return null;
}

export function AdminOutreachPanel({
  leads,
  canImportJson = true,
  canDownloadPrompt = true,
  canAddRow = true,
  isPremiumLocked = false,
  onRefresh,
  onBanner,
}: AdminOutreachPanelProps) {
  const [view, setView] = useState<'table' | 'import'>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [addingBlank, setAddingBlank] = useState(false);

  // Local optimistic edits per cell (rowId:fieldKey -> value)
  const [cellDrafts, setCellDrafts] = useState<Record<string, string>>({});

  // Dedicated JSON Import Page state (Admin only)
  const [rawJson, setRawJson] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [promptCopied, setPromptCopied] = useState(false);

  const statuses = useMemo(() => {
    const set = new Set<string>(['All Statuses']);
    for (const row of leads) {
      if (row.status.trim()) set.add(row.status.trim());
    }
    return Array.from(set);
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((row) => {
      if (statusFilter !== 'All Statuses' && row.status.trim() !== statusFilter) return false;
      if (!q) return true;
      if (isPremiumLocked) {
        return (
          (row.status || '').toLowerCase().includes(q) ||
          (row.tags || '').toLowerCase().includes(q)
        );
      }
      return OUTREACH_COLUMNS.some((col) => (row[col.key] || '').toLowerCase().includes(q));
    });
  }, [leads, search, statusFilter, isPremiumLocked]);

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / TABLE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedLeads = filteredLeads.slice(
    (safePage - 1) * TABLE_PAGE_SIZE,
    safePage * TABLE_PAGE_SIZE
  );

  const parsedImport = useMemo(() => {
    if (!rawJson.trim()) return null;
    try {
      const { parsed, repaired } = sanitizeAndParseAiJson(rawJson);
      const items = extractOutreachItems(parsed);
      if (!items || items.length === 0) {
        return {
          ok: false as const,
          error: 'JSON must contain an array of outreach objects or an object with an "items" array.',
        };
      }
      return { ok: true as const, items, repaired };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
      };
    }
  }, [rawJson]);

  const getCellValue = (row: OutreachLeadRow, key: OutreachFieldKey): string => {
    const draftKey = `${row.id}:${key}`;
    return draftKey in cellDrafts ? cellDrafts[draftKey] : (row[key] || '');
  };

  const handleCellChange = (rowId: string, key: EditableOutreachFieldKey, val: string) => {
    setCellDrafts((prev) => ({ ...prev, [`${rowId}:${key}`]: val }));
  };

  const handleCellSave = async (row: OutreachLeadRow, key: EditableOutreachFieldKey) => {
    const draftKey = `${row.id}:${key}`;
    if (!(draftKey in cellDrafts)) return;
    const nextVal = cellDrafts[draftKey];
    if (nextVal === (row[key] || '')) {
      setCellDrafts((prev) => {
        const copy = { ...prev };
        delete copy[draftKey];
        return copy;
      });
      return;
    }

    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: row.id, [key]: nextVal }),
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not save cell edit.' });
        return;
      }
      await onRefresh();
      setCellDrafts((prev) => {
        const copy = { ...prev };
        delete copy[draftKey];
        return copy;
      });
    } catch {
      onBanner({ type: 'error', text: 'Network error while saving cell edit.' });
    }
  };

  const handleStatusSelectChange = async (row: OutreachLeadRow, nextStatus: string) => {
    if (isPremiumLocked) return;
    const draftKey = `${row.id}:status`;
    setCellDrafts((prev) => ({ ...prev, [draftKey]: nextStatus }));
    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: row.id, status: nextStatus }),
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not update status.' });
        return;
      }
      await onRefresh();
      setCellDrafts((prev) => {
        const copy = { ...prev };
        delete copy[draftKey];
        return copy;
      });
    } catch {
      onBanner({ type: 'error', text: 'Network error while updating status.' });
    }
  };

  const handleAddBlankRow = async () => {
    setAddingBlank(true);
    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [{ status: 'New' }] }),
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not add row.' });
        return;
      }
      setPage(1);
      await onRefresh();
    } finally {
      setAddingBlank(false);
    }
  };

  const handleDeleteRow = async (row: OutreachLeadRow) => {
    if (!window.confirm(`Delete this outreach row (${row.website || row.email || row.city || 'row'})?`)) {
      return;
    }
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/outreach?id=${encodeURIComponent(row.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not delete outreach row.' });
        return;
      }
      onBanner({ type: 'ok', text: 'Outreach row deleted.' });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawJson(reader.result);
        setImportError(null);
      }
    };
    reader.readAsText(file);
  };

  const handleImportJson = async () => {
    if (!canImportJson) return;
    if (!parsedImport || !parsedImport.ok) {
      setImportError('Paste or upload a valid Outreach JSON file first.');
      return;
    }
    setImporting(true);
    setImportError(null);
    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: parsedImport.items, isBatchImport: true }),
      });
      const json = await res.json();
      if (!res.ok) {
        setImportError(json.error || 'Could not import outreach entries.');
        return;
      }
      const insertedCount = Array.isArray(json.items) ? json.items.length : parsedImport.items.length;
      setRawJson('');
      setView('table');
      setPage(1);
      onBanner({
        type: 'ok',
        text: `Imported ${insertedCount} outreach ${insertedCount === 1 ? 'entry' : 'entries'} into your Outreach table.`,
      });
      await onRefresh();
    } finally {
      setImporting(false);
    }
  };

  // ===================== DEDICATED FULL-PAGE JSON IMPORTER (ADMIN ONLY) =====================
  if (canImportJson && view === 'import') {
    return (
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">ADMIN OUTREACH · JSON BATCH IMPORTER</span>
            <strong style={{ display: 'block', fontSize: '16px' }}>
              Import Outreach Entries from JSON
            </strong>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setView('table')}>
            ← Back to Outreach
          </button>
        </div>

        <div className="card-body">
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
              Need an AI to research decision-makers &amp; fill out this Outreach JSON for your target role?
            </span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(OUTREACH_AI_GENERATOR_PROMPT);
                    setPromptCopied(true);
                    setTimeout(() => setPromptCopied(false), 2000);
                  } catch {
                    setImportError('Clipboard unavailable — use Download Prompt .txt instead.');
                  }
                }}
              >
                {promptCopied ? '✓ Prompt Copied' : 'Copy AI Prompt'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  downloadText('case-archive-outreach-prompt.txt', OUTREACH_AI_GENERATOR_PROMPT)
                }
              >
                Download Prompt .txt
              </button>
            </div>
          </div>

          {importError && <div className="saas-alert saas-alert-error">{importError}</div>}

          <div className="saas-form">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="micro-label">PASTE OUTREACH JSON DICTIONARY OR UPLOAD .JSON</span>
              <div style={{ display: 'flex', gap: '8px' }}>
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
                      setImportError(null);
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <textarea
              className="saas-textarea"
              placeholder='{ "items": [ { "status": "New", "website": "https://...", "map": "", "email": "", "phone": "", "notes": "", "country": "USA", "city": "", "job_summary": "", "tags": "", "video_link": "", "linkedin_link": "", "other_links": "" } ] }'
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                setImportError(null);
              }}
            />

            {parsedImport && !parsedImport.ok && (
              <div className="saas-alert saas-alert-error" style={{ marginBottom: 0 }}>
                {parsedImport.error}
              </div>
            )}

            {parsedImport && parsedImport.ok && (
              <div className="saas-alert saas-alert-ok" style={{ marginBottom: 0 }}>
                <strong>
                  ✓ Ready to import {parsedImport.items.length}{' '}
                  {parsedImport.items.length === 1 ? 'outreach entry' : 'outreach entries'}
                </strong>
                {parsedImport.repaired ? ' (AI JSON auto-repaired)' : ''}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
                paddingTop: '12px',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setView('table')}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={importing || !parsedImport?.ok}
                onClick={handleImportJson}
              >
                {importing
                  ? 'Importing…'
                  : parsedImport?.ok
                    ? `Import ${parsedImport.items.length} ${parsedImport.items.length === 1 ? 'Entry' : 'Entries'} →`
                    : 'Import Entries →'}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // ===================== OUTREACH SPREADSHEET TABLE VIEW =====================
  return (
    <article className="paper-card">
      <div className="card-band">
        <div>
          <span className="micro-label">
            {canImportJson ? 'ADMIN OUTREACH · SPREADSHEET PIPELINE' : 'WORK · CAREER OUTREACH PIPELINE'}
          </span>
          <strong style={{ display: 'block', fontSize: '15px' }}>
            Outreach Directory ({filteredLeads.length})
          </strong>
        </div>
        {(canDownloadPrompt || canAddRow || canImportJson) && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {canDownloadPrompt && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                title="Download the AI Outreach Research & Application Prompt (.txt)"
                onClick={() =>
                  downloadText('case-archive-outreach-prompt.txt', OUTREACH_AI_GENERATOR_PROMPT)
                }
              >
                ↓ Outreach Prompt
              </button>
            )}
            {canAddRow && (
              <button
                type="button"
                className={`btn btn-sm ${canImportJson ? 'btn-secondary' : 'btn-primary'}`}
                disabled={addingBlank}
                onClick={handleAddBlankRow}
              >
                {addingBlank ? 'Adding…' : '+ Add Row'}
              </button>
            )}
            {canImportJson && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setImportError(null);
                  setView('import');
                }}
              >
                + Import JSON
              </button>
            )}
          </div>
        )}
      </div>

      <div className="card-body">
        <div className="saas-toolbar">
          <input
            type="search"
            className="saas-input"
            placeholder={
              isPremiumLocked
                ? 'Search by status or tags…'
                : 'Search status, tags, website, email, phone, LinkedIn, country, city, summary…'
            }
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <div className="saas-toolbar-filters">
            <select
              className="saas-select"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="saas-muted" style={{ marginTop: 0, marginBottom: '10px', fontSize: '12.5px' }}>
          {isPremiumLocked
            ? 'Preview active outreach opportunities by Status and Tags. Upgrade to the Premium Plan to unlock decision-maker contacts, websites, LinkedIn links, and full summaries.'
            : 'Click Status to choose from the dropdown, or click any cell to select all (Ctrl+A), copy, pan with arrow keys, or edit inline (saves automatically on blur or Enter).'}
        </p>

        {/* Fixed-Cell Spreadsheet with Horizontal Scroll */}
        <div className="saas-sheet-scroll">
          <table className="saas-sheet-table">
            <colgroup>
              {OUTREACH_COLUMNS.map((col) => (
                <col key={col.key} style={{ width: `${col.width}px` }} />
              ))}
              {!isPremiumLocked && <col style={{ width: '54px' }} />}
            </colgroup>
            <thead>
              <tr>
                {OUTREACH_COLUMNS.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                {!isPremiumLocked && <th style={{ textAlign: 'center' }}>Del</th>}
              </tr>
            </thead>
            <tbody>
              {pagedLeads.map((row) => (
                <tr key={row.id}>
                  {OUTREACH_COLUMNS.map((col) => {
                    const val = getCellValue(row, col.key);

                    // User (Learner) Paywall: mask every column except Status & Tags
                    if (isPremiumLocked && col.key !== 'status' && col.key !== 'tags') {
                      return (
                        <td key={col.key}>
                          <div className="saas-sheet-premium-cell" title="Premium Plan required">
                            <span className="saas-sheet-premium-pill">🔒 Premium Plan</span>
                          </div>
                        </td>
                      );
                    }

                    // Categorical Status dropdown for Admin / Instructor (read-only text for locked User)
                    if (col.key === 'status' && !isPremiumLocked) {
                      const options =
                        val && !OUTREACH_STATUS_OPTIONS.includes(val as (typeof OUTREACH_STATUS_OPTIONS)[number])
                          ? [val, ...OUTREACH_STATUS_OPTIONS]
                          : OUTREACH_STATUS_OPTIONS;
                      return (
                        <td key={col.key}>
                          <select
                            className="saas-sheet-select"
                            aria-label="Outreach row status"
                            value={val || 'New'}
                            onChange={(e) => void handleStatusSelectChange(row, e.target.value)}
                          >
                            {options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                      );
                    }

                    const isReadOnly = Boolean(col.readOnly) || isPremiumLocked;
                    return (
                      <td key={col.key}>
                        <input
                          type="text"
                          className="saas-sheet-input"
                          aria-label={`${col.label} for row`}
                          placeholder={isReadOnly ? '' : col.placeholder}
                          value={val}
                          readOnly={isReadOnly}
                          style={
                            isReadOnly
                              ? { color: 'var(--ink-secondary)', background: 'rgba(0,0,0,0.015)' }
                              : undefined
                          }
                          onChange={
                            isReadOnly
                              ? undefined
                              : (e) =>
                                  handleCellChange(
                                    row.id,
                                    col.key as EditableOutreachFieldKey,
                                    e.target.value
                                  )
                          }
                          onBlur={
                            isReadOnly
                              ? undefined
                              : () => void handleCellSave(row, col.key as EditableOutreachFieldKey)
                          }
                          onKeyDown={(e) => {
                            if (!isReadOnly && e.key === 'Enter') {
                              (e.currentTarget as HTMLInputElement).blur();
                            }
                          }}
                        />
                      </td>
                    );
                  })}
                  {!isPremiumLocked && (
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="saas-icon-btn saas-icon-btn-danger"
                        style={{ width: '26px', height: '26px', margin: '0 auto' }}
                        title="Delete row"
                        aria-label="Delete outreach row"
                        disabled={busyId === row.id}
                        onClick={() => handleDeleteRow(row)}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {pagedLeads.length === 0 && (
                <tr>
                  <td
                    colSpan={OUTREACH_COLUMNS.length + (isPremiumLocked ? 0 : 1)}
                    className="saas-muted"
                    style={{ textAlign: 'center', padding: '26px', height: 'auto' }}
                  >
                    {canImportJson ? (
                      <>
                        No outreach entries yet. Click <strong>+ Import JSON</strong> or{' '}
                        <strong>+ Add Row</strong> to start building your outreach sheet.
                      </>
                    ) : canAddRow ? (
                      <>
                        No outreach entries yet. Click <strong>+ Add Row</strong> to add a target
                        company.
                      </>
                    ) : (
                      <>No outreach entries available yet.</>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 10-per-page Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
            <span className="micro-label">
              PAGE {safePage} OF {totalPages} ({filteredLeads.length} ENTRIES · {TABLE_PAGE_SIZE} PER PAGE)
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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
