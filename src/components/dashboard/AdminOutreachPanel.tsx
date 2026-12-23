'use client';

import React, { useMemo, useState } from 'react';
import { sanitizeAndParseAiJson } from '@/lib/caseParser';
import { downloadText } from '@/lib/formatters';
import type { OutreachLeadRow } from '@/types/saas';

const TABLE_PAGE_SIZE = 10;

export const OUTREACH_STATUS_OPTIONS = [
  'New',
  'Researching',
  'Unresponsive',
  'Contacted',
  'Follow-Up',
  'In Progress',
  'Qualified',
  'Interviewing',
  'Won',
  'Lost / Dropped',
] as const;

const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'] as const;

export const OUTREACH_AI_GENERATOR_PROMPT = `You are an expert Career Strategist, Executive Recruiter, and B2B Outreach Researcher working for a user of the "Case Archive" platform.

======================================================================
CONTEXT & MISSION
======================================================================
The user uses Case Archive to master real-world skills and outreach to decision-makers, hiring managers, and prospective B2B clients. Your job is to generate a structured Outreach JSON dictionary that imports directly into Case Archive's Kanban Outreach Pipeline.

PRIORITY CONTACT RULE:
- Preferably identify the actual DECISION MAKER or hiring lead (e.g., VP of Sales, Founder, Head of Operations, Director of L&D, Hiring Manager).
- NEVER fabricate fake emails, fake phone numbers, or fake URLs. If unknown, leave as "".

======================================================================
STEP 1: QUICK ADAPTIVE INTERVIEW (DO NOT OUTPUT JSON YET)
======================================================================
Ask the user 4 brief questions (or tell them they can say "use defaults"):
1. Target Role / Offer: What role are you applying for or what service are you pitching?
2. Target Geography / Remote Preference: Which countries, cities, or remote regions?
3. Company Profile: Startups, SMBs, agencies, enterprise, or specific industry?
4. Batch Size: How many leads should be in this JSON? (Default: 10)

======================================================================
STEP 2: STRICT JSON OUTPUT SPECIFICATION
======================================================================
Output ONLY one valid JSON object with an "items" array:

{
  "items": [
    {
      "name": "Decision-Maker or Lead Full Name (or Company Team Name)",
      "company_name": "Target Company Name",
      "role_title": "Decision-Maker Job Title (e.g., VP of Revenue Operations)",
      "status": "New",
      "priority": "High | Medium | Low",
      "deal_value": "$3,500/mo or target compensation (or \"\")",
      "next_follow_up": "YYYY-MM-DD (or \"\")",
      "website": "https://company-website.com",
      "map": "https://maps.google.com/?q=Company+HQ+City",
      "email": "primary@company.com (up to 3 comma-separated emails auto-fill Email 1, 2, 3 slots; \"\" if unknown)",
      "phone": "+1 (555) 010-2000 (up to 3 comma-separated phones auto-fill Phone 1, 2, 3 slots; \"\" if unknown)",
      "notes": "Why this company fits, personalized outreach hook, and next step.",
      "country": "USA",
      "city": "Austin",
      "job_summary": "1–2 sentence summary of the target role or business pain point.",
      "tags": "B2B, SaaS, Sales, Remote",
      "video_link": "",
      "linkedin_link": "https://www.linkedin.com/in/example",
      "other_links": "Careers page, Crunchbase, or relevant links"
    }
  ]
}

PIPELINE STAGE & FIELD RULES:
- ALWAYS set "status": "New" for newly researched opportunities so they import directly into the "New" column of the Kanban board (unless the user explicitly tells you to place them in a different stage).
- Allowed "status" values: "New", "Researching", "Unresponsive", "Contacted", "Follow-Up", "In Progress", "Qualified", "Interviewing", "Won", "Lost / Dropped".
- "email" and "phone" each support up to 3 comma-separated entries (automatically mapped into the Lead Profile's Primary, Secondary, and Alternate slots). Never invent unverified contact info—leave as "" if unknown.
`;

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
      return candidate.filter((x): x is Record<string, unknown> =>
        Boolean(x && typeof x === 'object')
      );
    }
    return [obj];
  }
  return null;
}

function getLeadDisplayName(lead: OutreachLeadRow): string {
  if (lead.name?.trim()) return lead.name.trim();
  if (lead.company_name?.trim()) return lead.company_name.trim();
  if (lead.website?.trim()) {
    return lead.website
      .replace(/^https?:\/\/(www\.)?/i, '')
      .replace(/\/.*$/, '');
  }
  if (lead.email?.trim()) return lead.email.split('@')[0];
  return 'Unnamed Lead';
}

function getInitials(text: string): string {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return text.slice(0, 2).toUpperCase() || 'LD';
}

function normalizeStatus(raw: string): string {
  const cleaned = (raw || '').trim().toLowerCase();
  if (cleaned === 'closed' || cleaned === 'lost' || cleaned === 'dropped' || cleaned === 'unsuccessful') {
    return 'Lost / Dropped';
  }
  const match = OUTREACH_STATUS_OPTIONS.find((s) => s.toLowerCase() === cleaned);
  return match || 'New';
}

function ensureHttp(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function splitContactSlots(raw: string): [string, string, string] {
  const parts = (raw || '')
    .split(/\s*(?:,|;|\n|\/)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  return [parts[0] || '', parts[1] || '', parts[2] || ''];
}

function joinContactSlots(slots: [string, string, string]): string {
  return slots
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');
}

export function AdminOutreachPanel({
  leads,
  canImportJson = true,
  canDownloadPrompt = true,
  canAddRow = true,
  onRefresh,
  onBanner,
}: AdminOutreachPanelProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All Priorities');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [tablePage, setTablePage] = useState(1);

  // Import JSON state
  const [showImport, setShowImport] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [importing, setImporting] = useState(false);

  // Drag-and-drop state
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dropStage, setDropStage] = useState<string | null>(null);
  const [optimisticStages, setOptimisticStages] = useState<Record<string, string>>({});
  const [isSyncing, setIsSyncing] = useState(false);

  // Dedicated Lead Profile Page state
  const [selectedLead, setSelectedLead] = useState<OutreachLeadRow | null>(null);
  const [profileDraft, setProfileDraft] = useState<OutreachLeadRow | null>(null);
  const [emailSlots, setEmailSlots] = useState<[string, string, string]>(['', '', '']);
  const [phoneSlots, setPhoneSlots] = useState<[string, string, string]>(['', '', '']);
  const [savingProfile, setSavingProfile] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const effectiveLeads = useMemo(
    () =>
      leads.map((l) => ({
        ...l,
        status: normalizeStatus(optimisticStages[l.id] ?? l.status),
      })),
    [leads, optimisticStages]
  );

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return effectiveLeads.filter((l) => {
      if (priorityFilter !== 'All Priorities' && (l.priority || 'Medium') !== priorityFilter) {
        return false;
      }
      if (statusFilter !== 'All Statuses' && l.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return [
        l.name,
        l.company_name,
        l.role_title,
        l.status,
        l.tags,
        l.email,
        l.phone,
        l.website,
        l.country,
        l.city,
        l.job_summary,
        l.notes,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [effectiveLeads, search, priorityFilter, statusFilter]);

  const leadsByStage = useMemo(() => {
    const map: Record<string, OutreachLeadRow[]> = {};
    for (const st of OUTREACH_STATUS_OPTIONS) map[st] = [];
    for (const lead of filteredLeads) {
      const st = normalizeStatus(lead.status);
      if (!map[st]) map[st] = [];
      map[st].push(lead);
    }
    return map;
  }, [filteredLeads]);

  const totalTablePages = Math.max(1, Math.ceil(filteredLeads.length / TABLE_PAGE_SIZE));
  const safeTablePage = Math.min(tablePage, totalTablePages);
  const pagedTableLeads = filteredLeads.slice(
    (safeTablePage - 1) * TABLE_PAGE_SIZE,
    safeTablePage * TABLE_PAGE_SIZE
  );

  const openLeadProfile = (lead: OutreachLeadRow) => {
    setSelectedLead(lead);
    setProfileDraft({ ...lead, status: normalizeStatus(lead.status) });
    setEmailSlots(splitContactSlots(lead.email));
    setPhoneSlots(splitContactSlots(lead.phone));
  };

  const handleMoveStage = async (leadId: string, nextStage: string) => {
    const target = effectiveLeads.find((l) => l.id === leadId);
    if (!target || target.status === nextStage) return;

    setOptimisticStages((prev) => ({ ...prev, [leadId]: nextStage }));
    setIsSyncing(true);
    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: leadId, status: nextStage }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setOptimisticStages((prev) => {
          const copy = { ...prev };
          delete copy[leadId];
          return copy;
        });
        onBanner({ type: 'error', text: j.error || 'Could not move lead stage.' });
        return;
      }
      await onRefresh();
      setOptimisticStages((prev) => {
        const copy = { ...prev };
        delete copy[leadId];
        return copy;
      });
      onBanner({
        type: 'ok',
        text: `Moved "${getLeadDisplayName(target)}" to ${nextStage}.`,
      });
    } catch {
      setOptimisticStages((prev) => {
        const copy = { ...prev };
        delete copy[leadId];
        return copy;
      });
      onBanner({ type: 'error', text: 'Network error moving lead.' });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateLead = (initialStage = 'New') => {
    const emptyDraft: OutreachLeadRow = {
      id: '__new__',
      name: '',
      company_name: '',
      role_title: '',
      priority: 'Medium',
      deal_value: '',
      next_follow_up: '',
      status: normalizeStatus(initialStage),
      website: '',
      map: '',
      email: '',
      phone: '',
      notes: '',
      country: '',
      city: '',
      job_summary: '',
      tags: '',
      video_link: '',
      linkedin_link: '',
      other_links: '',
      created_by: null,
      created_by_email: '',
      created_at: '',
      updated_at: '',
    };
    setSelectedLead(emptyDraft);
    setProfileDraft(emptyDraft);
    setEmailSlots(['', '', '']);
    setPhoneSlots(['', '', '']);
  };

  const handleSaveProfile = async () => {
    if (!profileDraft) return;
    const isNew = profileDraft.id === '__new__';
    if (
      isNew &&
      !profileDraft.name.trim() &&
      !profileDraft.company_name.trim() &&
      !profileDraft.email.trim() &&
      !profileDraft.website.trim()
    ) {
      onBanner({
        type: 'error',
        text: 'Please enter at least a Name, Company, Email, or Website before saving.',
      });
      return;
    }

    setSavingProfile(true);
    try {
      const payload = {
        name: profileDraft.name,
        company_name: profileDraft.company_name,
        role_title: profileDraft.role_title,
        priority: profileDraft.priority,
        deal_value: profileDraft.deal_value,
        next_follow_up: profileDraft.next_follow_up,
        status: profileDraft.status,
        website: profileDraft.website,
        map: profileDraft.map,
        email: profileDraft.email,
        phone: profileDraft.phone,
        notes: profileDraft.notes,
        country: profileDraft.country,
        city: profileDraft.city,
        job_summary: profileDraft.job_summary,
        tags: profileDraft.tags,
        video_link: profileDraft.video_link,
        linkedin_link: profileDraft.linkedin_link,
        other_links: profileDraft.other_links,
      };

      const res = isNew
        ? await fetch('/api/admin/outreach', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: [payload] }),
          })
        : await fetch('/api/admin/outreach', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: profileDraft.id, ...payload }),
          });

      const json = await res.json();
      if (!res.ok) {
        onBanner({ type: 'error', text: json.error || 'Could not save lead profile.' });
        return;
      }
      const savedLead = (isNew ? json.items?.[0] : json.item) as OutreachLeadRow | undefined;
      if (savedLead) {
        setSelectedLead(savedLead);
        setProfileDraft(savedLead);
        setEmailSlots(splitContactSlots(savedLead.email));
        setPhoneSlots(splitContactSlots(savedLead.phone));
      }
      await onRefresh();
      onBanner({
        type: 'ok',
        text: isNew
          ? `Created "${getLeadDisplayName(savedLead || profileDraft)}" in ${profileDraft.status}.`
          : `Saved "${getLeadDisplayName(savedLead || profileDraft)}".`,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteLead = async (lead: OutreachLeadRow) => {
    if (!window.confirm(`Delete "${getLeadDisplayName(lead)}" permanently?`)) return;
    setBusyId(lead.id);
    try {
      const res = await fetch(`/api/admin/outreach?id=${encodeURIComponent(lead.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        onBanner({ type: 'error', text: j.error || 'Could not delete lead.' });
        return;
      }
      if (selectedLead?.id === lead.id) {
        setSelectedLead(null);
        setProfileDraft(null);
      }
      await onRefresh();
      onBanner({ type: 'ok', text: `Deleted "${getLeadDisplayName(lead)}".` });
    } finally {
      setBusyId(null);
    }
  };

  const handleImportJson = async () => {
    if (!jsonText.trim()) {
      onBanner({ type: 'error', text: 'Paste an Outreach JSON payload first.' });
      return;
    }
    setImporting(true);
    try {
      const parsed = sanitizeAndParseAiJson(jsonText);
      const items = extractOutreachItems(parsed);
      if (!items || items.length === 0) {
        onBanner({ type: 'error', text: 'JSON must contain an "items" array of leads.' });
        return;
      }
      const res = await fetch('/api/admin/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, isBatchImport: true }),
      });
      const json = await res.json();
      if (!res.ok) {
        onBanner({ type: 'error', text: json.error || 'Import failed.' });
        return;
      }
      setJsonText('');
      setShowImport(false);
      await onRefresh();
      onBanner({
        type: 'ok',
        text: `Imported ${json.items?.length ?? items.length} leads into your pipeline.`,
      });
    } catch (err) {
      onBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Invalid Outreach JSON.',
      });
    } finally {
      setImporting(false);
    }
  };

  // ===================== SPECIALIZED LEAD PROFILE PAGE =====================
  if (selectedLead && profileDraft) {
    const isNewLead = profileDraft.id === '__new__';
    const displayName = isNewLead
      ? profileDraft.name.trim() || profileDraft.company_name.trim() || 'New Opportunity'
      : getLeadDisplayName(profileDraft);
    const tagList = (profileDraft.tags || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const updateField = <K extends keyof OutreachLeadRow>(key: K, value: OutreachLeadRow[K]) => {
      setProfileDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    };

    const updateEmailSlot = (idx: 0 | 1 | 2, val: string) => {
      const next: [string, string, string] = [...emailSlots] as [string, string, string];
      next[idx] = val;
      setEmailSlots(next);
      updateField('email', joinContactSlots(next));
    };

    const updatePhoneSlot = (idx: 0 | 1 | 2, val: string) => {
      const next: [string, string, string] = [...phoneSlots] as [string, string, string];
      next[idx] = val;
      setPhoneSlots(next);
      updateField('phone', joinContactSlots(next));
    };

    const filledEmails = emailSlots.map((e) => e.trim()).filter(Boolean);
    const filledPhones = phoneSlots.map((p) => p.trim()).filter(Boolean);

    return (
      <div className="kb-profile-root">
        {/* Profile Header Card */}
        <article className="paper-card kb-profile-header-card">
          <div className="kb-profile-top-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSelectedLead(null);
                setProfileDraft(null);
              }}
            >
              ← Back to Pipeline
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <select
                className="saas-select kb-stage-pill-select"
                aria-label="Pipeline stage"
                value={profileDraft.status}
                onChange={(e) => updateField('status', e.target.value)}
              >
                {OUTREACH_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    Stage: {st}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={savingProfile}
                onClick={() => void handleSaveProfile()}
              >
                {savingProfile ? 'Saving…' : isNewLead ? 'Save New Lead' : 'Save Profile'}
              </button>
              {!isNewLead && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ color: '#991b1b', borderColor: '#fecaca' }}
                  disabled={busyId === profileDraft.id}
                  onClick={() => void handleDeleteLead(profileDraft)}
                >
                  Delete
                </button>
              )}
            </div>
          </div>

          <div className="kb-profile-hero">
            <div className="kb-profile-avatar" aria-hidden="true">
              {getInitials(displayName)}
            </div>
            <div className="kb-profile-hero-text">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h1 className="serif-title" style={{ margin: 0, fontSize: '24px' }}>
                  {displayName}
                </h1>
                <span
                  className={`kb-priority-badge is-${(profileDraft.priority || 'Medium').toLowerCase()}`}
                >
                  {profileDraft.priority || 'Medium'} Priority
                </span>
                {profileDraft.deal_value && (
                  <span className="kb-value-badge">{profileDraft.deal_value}</span>
                )}
              </div>
              <p className="saas-muted" style={{ margin: '4px 0 0', fontSize: '13.5px' }}>
                {[
                  profileDraft.role_title,
                  profileDraft.company_name,
                  [profileDraft.city, profileDraft.country].filter(Boolean).join(', '),
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Complete the fields below to build this lead profile.'}
              </p>

              {/* Quick Launch Action Pills */}
              <div className="kb-quick-actions">
                {filledEmails.map((em, i) => (
                  <a key={`em-${i}`} href={`mailto:${em}`} className="kb-quick-pill">
                    ✉️ {em}
                  </a>
                ))}
                {filledPhones.map((ph, i) => (
                  <a key={`ph-${i}`} href={`tel:${ph}`} className="kb-quick-pill">
                    📞 {ph}
                  </a>
                ))}
                {profileDraft.website && (
                  <a
                    href={ensureHttp(profileDraft.website)}
                    target="_blank"
                    rel="noreferrer"
                    className="kb-quick-pill"
                  >
                    🌐 Website ↗
                  </a>
                )}
                {profileDraft.linkedin_link && (
                  <a
                    href={ensureHttp(profileDraft.linkedin_link)}
                    target="_blank"
                    rel="noreferrer"
                    className="kb-quick-pill"
                  >
                    💼 LinkedIn ↗
                  </a>
                )}
                {profileDraft.map && (
                  <a
                    href={ensureHttp(profileDraft.map)}
                    target="_blank"
                    rel="noreferrer"
                    className="kb-quick-pill"
                  >
                    📍 Map ↗
                  </a>
                )}
                {profileDraft.video_link && (
                  <a
                    href={ensureHttp(profileDraft.video_link)}
                    target="_blank"
                    rel="noreferrer"
                    className="kb-quick-pill"
                  >
                    🎬 Video Pitch ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </article>

        {/* Two-Column CRM Profile Body */}
        <div className="kb-profile-grid">
          {/* Left Column: Contact Identity, Summary & Notes */}
          <div className="kb-profile-col">
            <article className="paper-card">
              <div className="card-band">
                <span className="micro-label">CONTACT &amp; COMPANY IDENTITY</span>
              </div>
              <div className="card-body kb-form-grid-2">
                <label className="saas-field">
                  <span className="micro-label">NAME</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="Full name or decision-maker"
                    value={profileDraft.name || ''}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">COMPANY</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="Company or organization"
                    value={profileDraft.company_name || ''}
                    onChange={(e) => updateField('company_name', e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">ROLE / TITLE</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="e.g., VP of Sales, Founder"
                    value={profileDraft.role_title || ''}
                    onChange={(e) => updateField('role_title', e.target.value)}
                  />
                </label>
                <div className="kb-form-grid-2" style={{ gap: '8px' }}>
                  <label className="saas-field">
                    <span className="micro-label">CITY</span>
                    <input
                      type="text"
                      className="saas-input"
                      placeholder="Austin"
                      value={profileDraft.city || ''}
                      onChange={(e) => updateField('city', e.target.value)}
                    />
                  </label>
                  <label className="saas-field">
                    <span className="micro-label">COUNTRY</span>
                    <input
                      type="text"
                      className="saas-input"
                      placeholder="USA"
                      value={profileDraft.country || ''}
                      onChange={(e) => updateField('country', e.target.value)}
                    />
                  </label>
                </div>

                {/* 3 Email Slots */}
                <label className="saas-field">
                  <span className="micro-label">EMAIL 1 (PRIMARY)</span>
                  <input
                    type="email"
                    className="saas-input"
                    placeholder="primary@company.com"
                    value={emailSlots[0]}
                    onChange={(e) => updateEmailSlot(0, e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">PHONE 1 (PRIMARY)</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="+1 (555) 000-0001"
                    value={phoneSlots[0]}
                    onChange={(e) => updatePhoneSlot(0, e.target.value)}
                  />
                </label>

                <label className="saas-field">
                  <span className="micro-label">EMAIL 2 (SECONDARY)</span>
                  <input
                    type="email"
                    className="saas-input"
                    placeholder="secondary@company.com"
                    value={emailSlots[1]}
                    onChange={(e) => updateEmailSlot(1, e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">PHONE 2 (SECONDARY)</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="+1 (555) 000-0002"
                    value={phoneSlots[1]}
                    onChange={(e) => updatePhoneSlot(1, e.target.value)}
                  />
                </label>

                <label className="saas-field">
                  <span className="micro-label">EMAIL 3 (ALTERNATE)</span>
                  <input
                    type="email"
                    className="saas-input"
                    placeholder="alternate@company.com"
                    value={emailSlots[2]}
                    onChange={(e) => updateEmailSlot(2, e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">PHONE 3 (ALTERNATE)</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="+1 (555) 000-0003"
                    value={phoneSlots[2]}
                    onChange={(e) => updatePhoneSlot(2, e.target.value)}
                  />
                </label>
              </div>
            </article>

            <article className="paper-card">
              <div className="card-band">
                <span className="micro-label">OPPORTUNITY SUMMARY &amp; OUTREACH NOTES</span>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <label className="saas-field">
                  <span className="micro-label">JOB / OPPORTUNITY SUMMARY</span>
                  <textarea
                    className="saas-textarea"
                    style={{ height: '96px', minHeight: '96px', fontFamily: 'inherit', fontSize: '13.5px' }}
                    placeholder="Target role, company pain points, and value alignment..."
                    value={profileDraft.job_summary || ''}
                    onChange={(e) => updateField('job_summary', e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">OUTREACH NOTES, CALL LOG &amp; NEXT STEPS</span>
                  <textarea
                    className="saas-textarea"
                    style={{ height: '140px', minHeight: '140px', fontFamily: 'inherit', fontSize: '13.5px' }}
                    placeholder="Call takeaways, objections, decision-maker preferences, and next steps..."
                    value={profileDraft.notes || ''}
                    onChange={(e) => updateField('notes', e.target.value)}
                  />
                </label>
              </div>
            </article>
          </div>

          {/* Right Column: Pipeline Qualification & Links */}
          <div className="kb-profile-col">
            <article className="paper-card">
              <div className="card-band">
                <span className="micro-label">PIPELINE &amp; QUALIFICATION</span>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label className="saas-field">
                  <span className="micro-label">PIPELINE STAGE</span>
                  <select
                    className="saas-select"
                    value={profileDraft.status}
                    onChange={(e) => updateField('status', e.target.value)}
                  >
                    {OUTREACH_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="kb-form-grid-2">
                  <label className="saas-field">
                    <span className="micro-label">PRIORITY</span>
                    <select
                      className="saas-select"
                      value={profileDraft.priority || 'Medium'}
                      onChange={(e) => updateField('priority', e.target.value)}
                    >
                      {PRIORITY_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="saas-field">
                    <span className="micro-label">ESTIMATED VALUE</span>
                    <input
                      type="text"
                      className="saas-input"
                      placeholder="$4,500/mo"
                      value={profileDraft.deal_value || ''}
                      onChange={(e) => updateField('deal_value', e.target.value)}
                    />
                  </label>
                </div>

                <label className="saas-field">
                  <span className="micro-label">NEXT FOLLOW-UP DATE</span>
                  <input
                    type="date"
                    className="saas-input"
                    value={profileDraft.next_follow_up || ''}
                    onChange={(e) => updateField('next_follow_up', e.target.value)}
                  />
                </label>

                <label className="saas-field">
                  <span className="micro-label">TAGS (COMMA-SEPARATED)</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="B2B, SaaS, Decision-Maker"
                    value={profileDraft.tags || ''}
                    onChange={(e) => updateField('tags', e.target.value)}
                  />
                </label>

                {tagList.length > 0 && (
                  <div className="kb-card-tags">
                    {tagList.map((tag) => (
                      <span key={tag} className="saas-chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>

            <article className="paper-card">
              <div className="card-band">
                <span className="micro-label">LINKS &amp; RESOURCES</span>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label className="saas-field">
                  <span className="micro-label">WEBSITE</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="https://..."
                    value={profileDraft.website || ''}
                    onChange={(e) => updateField('website', e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">LINKEDIN</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="https://linkedin.com/in/..."
                    value={profileDraft.linkedin_link || ''}
                    onChange={(e) => updateField('linkedin_link', e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">MAP URL</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="https://maps.google.com/..."
                    value={profileDraft.map || ''}
                    onChange={(e) => updateField('map', e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">VIDEO PITCH LINK</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="https://loom.com/..."
                    value={profileDraft.video_link || ''}
                    onChange={(e) => updateField('video_link', e.target.value)}
                  />
                </label>
                <label className="saas-field">
                  <span className="micro-label">OTHER LINKS</span>
                  <input
                    type="text"
                    className="saas-input"
                    placeholder="Careers, Crunchbase, X..."
                    value={profileDraft.other_links || ''}
                    onChange={(e) => updateField('other_links', e.target.value)}
                  />
                </label>
                <div className="saas-muted" style={{ fontSize: '11.5px', paddingTop: '4px' }}>
                  Created by: <strong>{profileDraft.created_by_email || 'You'}</strong>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    );
  }

  // ===================== MAIN KANBAN + TABLE PIPELINE VIEW =====================
  return (
    <article className="paper-card kb-shell-card" style={{ position: 'relative' }}>
      {isSyncing && (
        <div className="kb-sync-overlay" role="status" aria-live="polite" aria-label="Updating pipeline">
          <div className="kb-spinner" />
        </div>
      )}
      <div className="card-band">
        <div>
          <span className="micro-label">WORK · OUTREACH CRM PIPELINE</span>
          <strong style={{ display: 'block', fontSize: '15px' }}>
            Outreach Pipeline ({filteredLeads.length})
          </strong>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Kanban / Table View Toggle */}
          <div className="saas-auth-tabs" role="tablist" aria-label="Pipeline view mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'kanban'}
              className={`saas-tab-btn ${viewMode === 'kanban' ? 'active' : ''}`}
              onClick={() => setViewMode('kanban')}
            >
              Kanban
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'table'}
              className={`saas-tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>

          {canDownloadPrompt && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                downloadText('outreach-pipeline-ai-prompt.txt', OUTREACH_AI_GENERATOR_PROMPT);
                onBanner({ type: 'ok', text: 'Downloaded outreach-pipeline-ai-prompt.txt.' });
              }}
            >
              ↓ Prompt
            </button>
          )}
          {canImportJson && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowImport((v) => !v)}
            >
              {showImport ? '✕ Close' : '+ Import'}
            </button>
          )}
          {canAddRow && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleCreateLead('New')}
            >
              + New Lead
            </button>
          )}
        </div>
      </div>

      <div className="card-body">
        {showImport && (
          <div className="mag-import-box">
            <div style={{ marginBottom: '8px' }}>
              <span className="micro-label">IMPORT OUTREACH LEADS JSON</span>
              <p className="saas-muted" style={{ margin: '2px 0 0', fontSize: '12.5px' }}>
                Paste the JSON generated from the Outreach Prompt to populate your Kanban pipeline.
              </p>
            </div>
            <textarea
              className="saas-textarea"
              style={{ height: '150px', minHeight: '150px' }}
              placeholder='{"items":[{"name":"Elena Torres","company_name":"BluePeak Cyber","role_title":"VP Revenue Ops","status":"New","priority":"High","email":"..."}]}'
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setShowImport(false);
                  setJsonText('');
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={importing}
                onClick={() => void handleImportJson()}
              >
                {importing ? 'Importing…' : 'Import Leads'}
              </button>
            </div>
          </div>
        )}

        {/* Single-Row Search & Filters */}
        <div className="mag-dir-filter-row">
          <input
            type="search"
            className="saas-input mag-dir-search"
            placeholder="Search by name, company, role, tags, email, city…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setTablePage(1);
            }}
          />
          <select
            className="saas-select mag-dir-select"
            style={{ width: '160px' }}
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setTablePage(1);
            }}
          >
            <option value="All Priorities">All Priorities</option>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p} Priority
              </option>
            ))}
          </select>
          {viewMode === 'table' && (
            <select
              className="saas-select mag-dir-select"
              style={{ width: '165px' }}
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setTablePage(1);
              }}
            >
              <option value="All Statuses">All Statuses</option>
              {OUTREACH_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* ===================== KANBAN BOARD VIEW ===================== */}
        {viewMode === 'kanban' ? (
          <>
            <div className="kb-board" role="region" aria-label="Outreach Kanban pipeline">
              {OUTREACH_STATUS_OPTIONS.map((stage) => {
                const stageLeads = leadsByStage[stage] ?? [];
                const isOver = dropStage === stage;
                const stageTotal = stageLeads.reduce((sum, l) => {
                  const num = Number((l.deal_value || '').replace(/[^0-9.]/g, ''));
                  return sum + (Number.isFinite(num) ? num : 0);
                }, 0);
                const formattedTotal = stageTotal.toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0,
                });

                return (
                  <div
                    key={stage}
                    className={`kb-col ${isOver ? 'is-drop-target' : ''} ${
                      stage === 'Lost / Dropped' ? 'is-dropped-col' : ''
                    } ${stage === 'Won' ? 'is-won-col' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dropStage !== stage) setDropStage(stage);
                    }}
                    onDragLeave={() => {
                      if (dropStage === stage) setDropStage(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const droppedId = e.dataTransfer.getData('text/plain') || draggedLeadId;
                      setDropStage(null);
                      setDraggedLeadId(null);
                      if (droppedId) {
                        void handleMoveStage(droppedId, stage);
                      }
                    }}
                  >
                    <div className="kb-col-header">
                      <div className="kb-col-head-top">
                        <strong className="kb-col-title">{stage}</strong>
                        {canAddRow && (
                          <button
                            type="button"
                            className="kb-col-plus-btn"
                            title={`Add opportunity to ${stage}`}
                            aria-label={`Add to ${stage}`}
                            onClick={() => handleCreateLead(stage)}
                          >
                            +
                          </button>
                        )}
                      </div>
                      <div className="kb-col-head-meta">
                        <span>
                          {stageLeads.length}{' '}
                          {stageLeads.length === 1 ? 'opportunity' : 'opportunities'}
                        </span>
                        <strong className="kb-col-total">{formattedTotal}</strong>
                      </div>
                    </div>

                    <div className="kb-col-cards">
                      {stageLeads.length === 0 ? (
                        <div className="kb-col-empty">No opportunities</div>
                      ) : (
                        stageLeads.map((lead) => {
                          const displayName = getLeadDisplayName(lead);
                          const tagCount = (lead.tags || '')
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean).length;
                          const sourceLabel =
                            lead.company_name?.trim() ||
                            [lead.city, lead.country].filter(Boolean).join(', ') ||
                            'Direct Outreach';
                          const valueLabel = lead.deal_value?.trim() || '$0.00';

                          return (
                            <article
                              key={lead.id}
                              draggable
                              className={`kb-card ${draggedLeadId === lead.id ? 'is-dragging' : ''}`}
                              onDragStart={(e) => {
                                setDraggedLeadId(lead.id);
                                e.dataTransfer.setData('text/plain', lead.id);
                                e.dataTransfer.effectAllowed = 'move';
                              }}
                              onDragEnd={() => {
                                setDraggedLeadId(null);
                                setDropStage(null);
                              }}
                              onClick={() => openLeadProfile(lead)}
                            >
                              <div className="kb-card-head">
                                <button
                                  type="button"
                                  className="kb-card-name"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openLeadProfile(lead);
                                  }}
                                >
                                  {displayName}
                                </button>
                                <span className="kb-card-avatar" aria-hidden="true">
                                  {getInitials(displayName)}
                                </span>
                              </div>

                              <dl className="kb-card-kv">
                                <div className="kb-card-kv-row">
                                  <dt>Company:</dt>
                                  <dd>{sourceLabel}</dd>
                                </div>
                                <div className="kb-card-kv-row">
                                  <dt>Value:</dt>
                                  <dd>{valueLabel}</dd>
                                </div>
                              </dl>

                              <div className="kb-card-icon-row">
                                <span
                                  className={`kb-mini-ico ${lead.phone ? 'has-val' : ''}`}
                                  title={lead.phone || 'No phone'}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                                  </svg>
                                </span>

                                <span
                                  className={`kb-mini-ico ${lead.email ? 'has-val' : ''}`}
                                  title={lead.email || 'No email'}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                  </svg>
                                </span>

                                <span
                                  className={`kb-mini-ico ${tagCount > 0 ? 'has-val' : ''}`}
                                  title={lead.tags || 'No tags'}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                                    <line x1="7" y1="7" x2="7.01" y2="7" />
                                  </svg>
                                  {tagCount > 0 && <span className="kb-ico-badge">{tagCount}</span>}
                                </span>

                                <span
                                  className={`kb-mini-ico ${lead.notes || lead.job_summary ? 'has-val' : ''}`}
                                  title={lead.notes ? 'Has notes' : 'No notes'}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                  </svg>
                                </span>

                                <span
                                  className={`kb-mini-ico ${lead.next_follow_up ? 'has-val' : ''}`}
                                  title={
                                    lead.next_follow_up
                                      ? `Follow-up: ${lead.next_follow_up}`
                                      : 'No follow-up date'
                                  }
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                  </svg>
                                </span>
                              </div>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* ===================== TABLE VIEW ===================== */
          <>
            {pagedTableLeads.length === 0 ? (
              <p className="saas-muted">No leads match your current filter.</p>
            ) : (
              <div className="saas-table-wrap">
                <table className="saas-table">
                  <thead>
                    <tr>
                      <th>Name &amp; Company</th>
                      <th>Stage</th>
                      <th>Priority</th>
                      <th>Location</th>
                      <th>Contact</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedTableLeads.map((lead) => {
                      const displayName = getLeadDisplayName(lead);
                      return (
                        <tr key={lead.id}>
                          <td>
                            <button
                              type="button"
                              className="kb-table-name-btn"
                              onClick={() => openLeadProfile(lead)}
                            >
                              {displayName}
                            </button>
                            {(lead.role_title || lead.company_name) && (
                              <span className="saas-muted" style={{ display: 'block', fontSize: '12px' }}>
                                {[lead.role_title, lead.company_name].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </td>
                          <td>
                            <select
                              className="saas-select"
                              style={{ padding: '4px 8px', fontSize: '12px', minWidth: '125px' }}
                              value={lead.status}
                              onChange={(e) => void handleMoveStage(lead.id, e.target.value)}
                            >
                              {OUTREACH_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <span
                              className={`kb-priority-badge is-${(lead.priority || 'Medium').toLowerCase()}`}
                            >
                              {lead.priority || 'Medium'}
                            </span>
                          </td>
                          <td style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                            {[lead.city, lead.country].filter(Boolean).join(', ') || '—'}
                          </td>
                          <td style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                            {lead.email || lead.phone || '—'}
                          </td>
                          <td>
                            <div className="saas-actions-cell">
                              <button
                                type="button"
                                className="saas-icon-btn"
                                title="Open Lead Profile"
                                aria-label={`Open ${displayName}`}
                                onClick={() => openLeadProfile(lead)}
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                className="saas-icon-btn is-danger"
                                title="Delete Lead"
                                aria-label={`Delete ${displayName}`}
                                disabled={busyId === lead.id}
                                onClick={() => void handleDeleteLead(lead)}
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
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {totalTablePages > 1 && (
              <div className="mag-dir-pagination">
                <span className="micro-label">
                  PAGE {safeTablePage} OF {totalTablePages}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeTablePage <= 1}
                    onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeTablePage >= totalTablePages}
                    onClick={() => setTablePage((p) => Math.min(totalTablePages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}
