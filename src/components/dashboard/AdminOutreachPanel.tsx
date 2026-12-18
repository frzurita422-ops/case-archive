'use client';

import React, { useMemo, useRef, useState } from 'react';
import { sanitizeAndParseAiJson } from '@/lib/caseParser';
import type { OutreachLeadRow } from '@/types/saas';

const TABLE_PAGE_SIZE = 10;

type OutreachFieldKey =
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
  | 'video_link';

interface OutreachColumnDef {
  key: OutreachFieldKey;
  label: string;
  width: number;
  placeholder: string;
}

const OUTREACH_COLUMNS: readonly OutreachColumnDef[] = [
  { key: 'status', label: 'Status', width: 120, placeholder: 'New / Contacted' },
  { key: 'website', label: 'Website', width: 185, placeholder: 'https://...' },
  { key: 'map', label: 'Map', width: 175, placeholder: 'https://maps...' },
  { key: 'email', label: 'Email', width: 195, placeholder: 'contact@...' },
  { key: 'phone', label: 'Phone', width: 160, placeholder: '+1 555-...' },
  { key: 'notes', label: 'Notes', width: 210, placeholder: 'Outreach notes...' },
  { key: 'country', label: 'Country', width: 120, placeholder: 'USA' },
  { key: 'city', label: 'City', width: 135, placeholder: 'Austin' },
  { key: 'job_summary', label: 'Job Summary', width: 230, placeholder: 'Role / company summary...' },
  { key: 'tags', label: 'Tags', width: 175, placeholder: 'B2B, Sales, English' },
  { key: 'video_link', label: 'Video Link', width: 185, placeholder: 'https://youtu.be/...' },
];

const OUTREACH_JSON_PROMPT = `Return ONLY a valid JSON object (no markdown fences, no commentary) containing an "items" array of Outreach rows with these exact keys:

{
  "items": [
    {
      "status": "New",
      "website": "https://example.com",
      "map": "https://maps.google.com/?q=Example",
      "email": "hello@example.com",
      "phone": "+1 555-010-2000",
      "notes": "Key decision maker note or outreach angle",
      "country": "USA",
      "city": "Miami",
      "job_summary": "Short summary of the team, training needs, or role",
      "tags": "Sales, English, B2B",
      "video_link": "https://loom.com/share/example"
    }
  ]
}

Include as many entries inside "items" as requested. Every value must be a plain string (use empty string "" if unknown).`;

interface AdminOutreachPanelProps {
  leads: OutreachLeadRow[];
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
    // Single outreach object
    return [obj];
  }
  return null;
}

export function AdminOutreachPanel({
  leads,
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

  // Horizontal scroll slider sync
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const [scrollPct, setScrollPct] = useState(0);

  // Dedicated JSON Import Page state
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
      return OUTREACH_COLUMNS.some((col) => row[col.key].toLowerCase().includes(q));
    });
  }, [leads, search, statusFilter]);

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

  const handleScrollSync = () => {
    const el = scrollWrapRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) {
      setScrollPct(0);
      return;
    }
    setScrollPct(Math.round((el.scrollLeft / max) * 100));
  };

  const handleSliderChange = (pct: number) => {
    setScrollPct(pct);
    const el = scrollWrapRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max > 0) {
      el.scrollLeft = (pct / 100) * max;
    }
  };

  const getCellValue = (row: OutreachLeadRow, key: OutreachFieldKey): string => {
    const draftKey = `${row.id}:${key}`;
    return draftKey in cellDrafts ? cellDrafts[draftKey] : row[key];
  };

  const handleCellChange = (rowId: string, key: OutreachFieldKey, val: string) => {
    setCellDrafts((prev) => ({ ...prev, [`${rowId}:${key}`]: val }));
  };

  const handleCellSave = async (row: OutreachLeadRow, key: OutreachFieldKey) => {
    const draftKey = `${row.id}:${key}`;
    if (!(draftKey in cellDrafts)) return;
    const nextVal = cellDrafts[draftKey];
    if (nextVal === row[key]) {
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
        body: JSON.stringify({ items: parsedImport.items }),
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

  // ===================== DEDICATED FULL-PAGE JSON IMPORTER =====================
  if (view === 'import') {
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
              Copy the <strong>Outreach JSON Prompt &amp; Schema</strong> (11 columns: Status, Website, Map, Email, Phone, Notes, Country, City, Job Summary, Tags, Video Link):
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(OUTREACH_JSON_PROMPT);
                  setPromptCopied(true);
                  setTimeout(() => setPromptCopied(false), 2000);
                } catch {
                  setImportError('Clipboard unavailable.');
                }
              }}
            >
              {promptCopied ? '✓ Prompt Copied' : 'Copy JSON Prompt'}
            </button>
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
              placeholder='{ "items": [ { "status": "New", "website": "https://...", "map": "", "email": "", "phone": "", "notes": "", "country": "USA", "city": "", "job_summary": "", "tags": "", "video_link": "" } ] }'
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
          <span className="micro-label">ADMIN OUTREACH · SPREADSHEET PIPELINE</span>
          <strong style={{ display: 'block', fontSize: '15px' }}>
            Outreach Directory ({filteredLeads.length})
          </strong>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={addingBlank}
            onClick={handleAddBlankRow}
          >
            {addingBlank ? 'Adding…' : '+ Add Row'}
          </button>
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
        </div>
      </div>

      <div className="card-body">
        <div className="saas-toolbar">
          <input
            type="search"
            className="saas-input"
            placeholder="Search status, website, email, phone, country, city, tags, summary…"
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
          Click any cell to select all (Ctrl+A), copy, pan with arrow keys, or edit inline (saves automatically on blur or Enter).
        </p>

        {/* Fixed-Cell Spreadsheet with Horizontal Scroll */}
        <div
          ref={scrollWrapRef}
          className="saas-sheet-scroll"
          onScroll={handleScrollSync}
        >
          <table className="saas-sheet-table">
            <colgroup>
              {OUTREACH_COLUMNS.map((col) => (
                <col key={col.key} style={{ width: `${col.width}px` }} />
              ))}
              <col style={{ width: '54px' }} />
            </colgroup>
            <thead>
              <tr>
                {OUTREACH_COLUMNS.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                <th style={{ textAlign: 'center' }}>Del</th>
              </tr>
            </thead>
            <tbody>
              {pagedLeads.map((row) => (
                <tr key={row.id}>
                  {OUTREACH_COLUMNS.map((col) => {
                    const val = getCellValue(row, col.key);
                    return (
                      <td key={col.key}>
                        <input
                          type="text"
                          className="saas-sheet-input"
                          aria-label={`${col.label} for row`}
                          placeholder={col.placeholder}
                          value={val}
                          onChange={(e) => handleCellChange(row.id, col.key, e.target.value)}
                          onBlur={() => void handleCellSave(row, col.key)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              (e.currentTarget as HTMLInputElement).blur();
                            }
                          }}
                        />
                      </td>
                    );
                  })}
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
                </tr>
              ))}
              {pagedLeads.length === 0 && (
                <tr>
                  <td
                    colSpan={OUTREACH_COLUMNS.length + 1}
                    className="saas-muted"
                    style={{ textAlign: 'center', padding: '26px', height: 'auto' }}
                  >
                    No outreach entries yet. Click <strong>+ Import JSON</strong> or <strong>+ Add Row</strong> to start building your outreach sheet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Horizontal Column Slider */}
        <div className="saas-sheet-slider-bar">
          <span className="micro-label">COLUMNS SLIDER</span>
          <input
            type="range"
            min={0}
            max={100}
            value={scrollPct}
            aria-label="Scroll outreach table columns horizontally"
            className="saas-sheet-slider"
            onChange={(e) => handleSliderChange(Number(e.target.value))}
          />
          <span className="micro-label" style={{ minWidth: '34px', textAlign: 'right' }}>
            {scrollPct}%
          </span>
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
