'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sanitizeAndParseAiJson } from '@/lib/caseParser';
import { downloadText } from '@/lib/formatters';
import {
  convertCaseDictionaryToText,
  getScriptBackground,
  openScriptPrintPdf,
  SCRIPT_BACKGROUNDS,
  SCRIPT_OVERLAYS,
  SCRIPT_REVEALS,
  SCRIPT_TRANSITIONS,
  YOUTUBE_SCRIPT_GENERATOR_PROMPT,
} from '@/lib/scriptStudioUtils';
import type { CaseDictionary } from '@/types/case';
import type {
  CaseStudyMetaRow,
  ScriptOverlayType,
  ScriptRevealType,
  ScriptTransitionType,
  VideoScriptRow,
  VideoScriptSlide,
  VideoScriptStudioSettings,
} from '@/types/saas';

const TABLE_PAGE_SIZE = 10;

interface ScriptStudioPanelProps {
  scripts: VideoScriptRow[];
  cases: CaseStudyMetaRow[];
  currentUserId: string;
  isAdmin: boolean;
  isPremiumLocked: boolean;
  onRefresh: () => Promise<void>;
  onBanner: (banner: { type: 'ok' | 'error'; text: string }) => void;
}

interface ParsedToken {
  text: string;
  bold: boolean;
  italic: boolean;
}

interface ScriptUndoSnapshot {
  title: string;
  category: string;
  slides: VideoScriptSlide[];
  studio_settings: VideoScriptStudioSettings;
  slideIndex: number;
}

/** Tokenize a slide's inline **bold** and *italic* text into words for gradual word reveal. */
function tokenizeSlideWords(input: string): ParsedToken[] {
  const tokens: ParsedToken[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|[^*]+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    const chunk = match[0];
    let bold = false;
    let italic = false;
    let clean = chunk;
    if (chunk.startsWith('**') && chunk.endsWith('**') && chunk.length > 4) {
      bold = true;
      clean = chunk.slice(2, -2);
    } else if (chunk.startsWith('*') && chunk.endsWith('*') && chunk.length > 2) {
      italic = true;
      clean = chunk.slice(1, -1);
    }
    const parts = clean.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        if (tokens.length > 0) {
          tokens[tokens.length - 1].text += ' ';
        }
      } else {
        tokens.push({ text: part, bold, italic });
      }
    }
  }
  return tokens;
}

function ScriptStageOverlay({
  overlay,
  color,
  accent,
}: {
  overlay: ScriptOverlayType;
  color: string;
  accent: string;
}) {
  if (!overlay || overlay === 'none') return null;

  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 0,
  };

  if (overlay === 'grid') {
    return (
      <svg style={baseStyle} aria-hidden="true">
        <defs>
          <pattern id="script-grid-pat" width="44" height="44" patternUnits="userSpaceOnUse">
            <path
              d="M 44 0 L 0 0 0 44"
              fill="none"
              stroke={color}
              strokeOpacity="0.11"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#script-grid-pat)" />
      </svg>
    );
  }

  if (overlay === 'dots') {
    return (
      <svg style={baseStyle} aria-hidden="true">
        <defs>
          <pattern id="script-dots-pat" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="14" cy="14" r="1.7" fill={color} fillOpacity="0.18" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#script-dots-pat)" />
      </svg>
    );
  }

  if (overlay === 'squiggly-grid') {
    return (
      <svg style={baseStyle} aria-hidden="true">
        <defs>
          <pattern id="script-squiggle-pat" width="64" height="64" patternUnits="userSpaceOnUse">
            <path
              d="M 0 16 Q 16 10 32 16 T 64 16 M 0 48 Q 16 42 32 48 T 64 48"
              fill="none"
              stroke={color}
              strokeOpacity="0.12"
              strokeWidth="1.25"
            />
            <path
              d="M 16 0 Q 10 16 16 32 T 16 64 M 48 0 Q 42 16 48 32 T 48 64"
              fill="none"
              stroke={accent}
              strokeOpacity="0.1"
              strokeWidth="1.15"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#script-squiggle-pat)" />
      </svg>
    );
  }

  if (overlay === 'waves') {
    return (
      <svg style={baseStyle} viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
        {[120, 210, 310, 420, 530, 620].map((y, idx) => (
          <path
            key={y}
            d={`M -40 ${y} C 240 ${y - 55}, 460 ${y + 55}, 740 ${y - 25} S 1060 ${y + 45}, 1240 ${y - 15}`}
            fill="none"
            stroke={idx % 2 === 0 ? color : accent}
            strokeOpacity={idx % 2 === 0 ? '0.1' : '0.12'}
            strokeWidth="1.6"
          />
        ))}
      </svg>
    );
  }

  if (overlay === 'diagonal') {
    return (
      <svg style={baseStyle} aria-hidden="true">
        <defs>
          <pattern
            id="script-diag-pat"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="28"
              stroke={color}
              strokeOpacity="0.1"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#script-diag-pat)" />
      </svg>
    );
  }

  if (overlay === 'radial-rings') {
    return (
      <svg style={baseStyle} viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {[120, 210, 310, 420, 540].map((r, idx) => (
          <circle
            key={r}
            cx="500"
            cy="300"
            r={r}
            fill="none"
            stroke={idx % 2 === 0 ? color : accent}
            strokeOpacity={idx % 2 === 0 ? '0.09' : '0.11'}
            strokeWidth="1.25"
            strokeDasharray={idx % 2 === 1 ? '6 8' : undefined}
          />
        ))}
      </svg>
    );
  }

  // spotlight: soft radial glow + subtle corner brackets
  return (
    <svg style={baseStyle} viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id="script-spot-grad" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.11" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#script-spot-grad)" />
      <path
        d="M 48 92 L 48 48 L 92 48 M 1152 92 L 1152 48 L 1108 48 M 48 608 L 48 652 L 92 652 M 1152 608 L 1152 652 L 1108 652"
        fill="none"
        stroke={accent}
        strokeOpacity="0.32"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ScriptStudioPanel({
  scripts,
  cases,
  currentUserId,
  isAdmin,
  isPremiumLocked,
  onRefresh,
  onBanner,
}: ScriptStudioPanelProps) {
  const [view, setView] = useState<'list' | 'upload' | 'export-cases' | 'studio'>('list');

  // Directory filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Topics');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creatingBlank, setCreatingBlank] = useState(false);

  // Case Study Export browser state
  const [caseSearch, setCaseSearch] = useState('');
  const [caseCatFilter, setCaseCatFilter] = useState('All Topics');
  const [casePage, setCasePage] = useState(1);
  const [exportingSlug, setExportingSlug] = useState<string | null>(null);

  // Script JSON Uploader state
  const [rawJson, setRawJson] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);

  // Active Studio state
  const [activeScript, setActiveScript] = useState<VideoScriptRow | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [visibleWordCount, setVisibleWordCount] = useState(9999);
  const [replayNonce, setReplayNonce] = useState(0);
  const [recordingMode, setRecordingMode] = useState(false);
  const [settingsScope, setSettingsScope] = useState<'slide' | 'global'>('slide');
  const [savingStudio, setSavingStudio] = useState(false);
  const [undoStack, setUndoStack] = useState<ScriptUndoSnapshot[]>([]);
  const lastTextUndoRef = useRef<{ slideIdx: number; ts: number }>({ slideIdx: -1, ts: 0 });

  const canCreate = !isPremiumLocked;

  const scriptCategories = useMemo(() => {
    const set = new Set<string>(['All Topics']);
    for (const s of scripts) if (s.category) set.add(s.category);
    return Array.from(set);
  }, [scripts]);

  const caseCategories = useMemo(() => {
    const set = new Set<string>(['All Topics']);
    for (const c of cases) if (c.category) set.add(c.category);
    return Array.from(set);
  }, [cases]);

  const filteredScripts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scripts.filter((s) => {
      if (categoryFilter !== 'All Topics' && s.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.tone.toLowerCase().includes(q)
      );
    });
  }, [scripts, search, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredScripts.length / TABLE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedScripts = filteredScripts.slice(
    (safePage - 1) * TABLE_PAGE_SIZE,
    safePage * TABLE_PAGE_SIZE
  );

  const publishedCases = useMemo(() => {
    const q = caseSearch.trim().toLowerCase();
    return cases.filter((c) => {
      if (c.status !== 'published') return false;
      if (caseCatFilter !== 'All Topics' && c.category !== caseCatFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q)
      );
    });
  }, [cases, caseSearch, caseCatFilter]);

  const caseTotalPages = Math.max(1, Math.ceil(publishedCases.length / TABLE_PAGE_SIZE));
  const safeCasePage = Math.min(casePage, caseTotalPages);
  const pagedCases = publishedCases.slice(
    (safeCasePage - 1) * TABLE_PAGE_SIZE,
    safeCasePage * TABLE_PAGE_SIZE
  );

  const parsedScriptUpload = useMemo(() => {
    if (!rawJson.trim()) return null;
    try {
      const { parsed, repaired } = sanitizeAndParseAiJson(rawJson);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false as const, error: 'JSON must be an object with a "slides" array.' };
      }
      const obj = parsed as unknown as Record<string, unknown>;
      const rawSlides = Array.isArray(obj.slides)
        ? obj.slides
        : Array.isArray(parsed)
          ? parsed
          : null;
      if (!rawSlides || rawSlides.length === 0) {
        return { ok: false as const, error: 'JSON must include a non-empty "slides" array.' };
      }
      const slides: VideoScriptSlide[] = rawSlides
        .map((item, idx) => {
          if (typeof item === 'string' && item.trim()) {
            return { id: `s${idx + 1}`, text: item.trim() };
          }
          if (item && typeof item === 'object') {
            const s = item as Record<string, unknown>;
            const text = String(s.text ?? s.line ?? s.content ?? '').trim();
            if (!text) return null;
            return {
              id: typeof s.id === 'string' && s.id.trim() ? s.id.trim() : `s${idx + 1}`,
              text,
              section: typeof s.section === 'string' ? s.section.trim() : undefined,
              ...(typeof s.bg === 'string' && s.bg.trim() ? { bg: s.bg.trim() } : {}),
            };
          }
          return null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (slides.length === 0) {
        return { ok: false as const, error: 'No valid slide text entries found in "slides".' };
      }

      const title =
        typeof obj.title === 'string' && obj.title.trim()
          ? obj.title.trim()
          : 'Untitled YouTube Script';
      const subtitle = typeof obj.subtitle === 'string' ? obj.subtitle.trim() : '';
      const category = typeof obj.category === 'string' && obj.category.trim() ? obj.category.trim() : 'General';
      const tone = typeof obj.tone === 'string' && obj.tone.trim() ? obj.tone.trim() : 'Explanatory';
      const language = typeof obj.language === 'string' && obj.language.trim() ? obj.language.trim() : 'English';
      const estimated_duration =
        typeof obj.estimated_duration === 'string' && obj.estimated_duration.trim()
          ? obj.estimated_duration.trim()
          : `~${Math.max(1, Math.round(slides.length / 18))} min`;

      return {
        ok: true as const,
        title,
        subtitle,
        category,
        tone,
        language,
        estimated_duration,
        slides,
        repaired,
      };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
      };
    }
  }, [rawJson]);

  const currentSlide = activeScript?.slides[slideIndex] || null;
  const globalSettings: VideoScriptStudioSettings = useMemo(
    () => ({
      bg: activeScript?.studio_settings?.bg || 'editorial-ivory',
      overlay: activeScript?.studio_settings?.overlay || 'none',
      transition: activeScript?.studio_settings?.transition || 'fade',
      reveal: activeScript?.studio_settings?.reveal || 'word-fade',
      speedMs: activeScript?.studio_settings?.speedMs ?? 95,
      fontSize: activeScript?.studio_settings?.fontSize || 'lg',
    }),
    [activeScript]
  );

  const effectiveBg = getScriptBackground(currentSlide?.bg || globalSettings.bg);
  const effectiveOverlay: ScriptOverlayType =
    currentSlide?.overlay || globalSettings.overlay || 'none';
  const effectiveTransition: ScriptTransitionType =
    currentSlide?.transition || globalSettings.transition || 'fade';
  const effectiveReveal: ScriptRevealType =
    currentSlide?.reveal || globalSettings.reveal || 'word-fade';
  const effectiveSpeedMs = currentSlide?.speedMs ?? globalSettings.speedMs ?? 95;
  const effectiveFontSize = globalSettings.fontSize || 'lg';

  const currentWords = useMemo(
    () => (currentSlide ? tokenizeSlideWords(currentSlide.text) : []),
    [currentSlide]
  );

  // Gradual word reveal animation timer
  useEffect(() => {
    if (view !== 'studio' || !currentSlide) return;
    if (effectiveReveal === 'none') {
      const t = window.setTimeout(() => setVisibleWordCount(currentWords.length), 0);
      return () => window.clearTimeout(t);
    }

    const initT = window.setTimeout(() => setVisibleWordCount(0), 0);
    let count = 0;
    const interval = window.setInterval(() => {
      count += 1;
      setVisibleWordCount(count);
      if (count >= currentWords.length) {
        window.clearInterval(interval);
      }
    }, Math.max(25, effectiveSpeedMs));

    return () => {
      window.clearTimeout(initT);
      window.clearInterval(interval);
    };
  }, [view, currentSlide, currentWords.length, effectiveReveal, effectiveSpeedMs, replayNonce]);

  // Keyboard navigation in Studio (ArrowLeft / ArrowRight / Space / R / Escape)
  useEffect(() => {
    if (view !== 'studio' || !activeScript) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setSlideIndex((idx) => Math.min(activeScript.slides.length - 1, idx + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlideIndex((idx) => Math.max(0, idx - 1));
      } else if (e.key.toLowerCase() === 'r') {
        setReplayNonce((n) => n + 1);
      } else if (e.key === 'Escape' && recordingMode) {
        setRecordingMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, activeScript, recordingMode]);

  const canManageScript = (s: VideoScriptRow) => isAdmin || s.created_by === currentUserId;

  const openStudioForScript = (script: VideoScriptRow) => {
    setActiveScript(script);
    setSlideIndex(0);
    setUndoStack([]);
    lastTextUndoRef.current = { slideIdx: -1, ts: 0 };
    setRecordingMode(false);
    setReplayNonce((n) => n + 1);
    setView('studio');
  };

  const pushUndoSnapshot = (isTextTyping = false) => {
    if (!activeScript) return;
    if (isTextTyping) {
      const now = Date.now();
      if (
        lastTextUndoRef.current.slideIdx === slideIndex &&
        now - lastTextUndoRef.current.ts < 1200
      ) {
        lastTextUndoRef.current.ts = now;
        return;
      }
      lastTextUndoRef.current = { slideIdx: slideIndex, ts: now };
    } else {
      lastTextUndoRef.current = { slideIdx: -1, ts: 0 };
    }

    const snapshot: ScriptUndoSnapshot = {
      title: activeScript.title,
      category: activeScript.category,
      slides: activeScript.slides.map((s) => ({ ...s })),
      studio_settings: { ...(activeScript.studio_settings || {}) },
      slideIndex,
    };
    setUndoStack((prev) => [...prev.slice(-39), snapshot]);
  };

  const handleUndo = () => {
    if (!activeScript || undoStack.length === 0) return;
    const prevSnapshot = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    lastTextUndoRef.current = { slideIdx: -1, ts: 0 };
    setActiveScript((curr) =>
      curr
        ? {
            ...curr,
            title: prevSnapshot.title,
            category: prevSnapshot.category,
            slides: prevSnapshot.slides,
            slide_count: prevSnapshot.slides.length,
            studio_settings: prevSnapshot.studio_settings,
          }
        : curr
    );
    setSlideIndex(Math.max(0, Math.min(prevSnapshot.slideIndex, prevSnapshot.slides.length - 1)));
    setReplayNonce((n) => n + 1);
  };

  const handleCreateBlankScript = async () => {
    setCreatingBlank(true);
    try {
      const res = await fetch('/api/scripts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Untitled Script',
          subtitle: 'Created from scratch in Script Studio',
          category: 'General',
          tone: 'Explanatory',
          language: 'English',
          estimated_duration: '~1 min',
          slides: [{ id: 's1', section: 'Intro', text: 'Start writing your **first slide** here…' }],
          status: 'draft',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onBanner({ type: 'error', text: json.error || 'Could not create blank script.' });
        return;
      }
      await onRefresh();
      const created = json.item as VideoScriptRow;
      onBanner({ type: 'ok', text: 'Created a new blank script — edit slides and save anytime.' });
      openStudioForScript(created);
    } finally {
      setCreatingBlank(false);
    }
  };

  const handleUploadScript = async (targetStatus: 'draft' | 'published') => {
    if (!parsedScriptUpload || !parsedScriptUpload.ok) {
      setUploadError('Paste or upload a valid Script JSON file first.');
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const res = await fetch('/api/scripts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: parsedScriptUpload.title,
          subtitle: parsedScriptUpload.subtitle,
          category: parsedScriptUpload.category,
          tone: parsedScriptUpload.tone,
          language: parsedScriptUpload.language,
          estimated_duration: parsedScriptUpload.estimated_duration,
          slides: parsedScriptUpload.slides,
          status: targetStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setUploadError(json.error || 'Could not save script.');
        return;
      }
      setRawJson('');
      await onRefresh();
      const created = json.item as VideoScriptRow;
      onBanner({
        type: 'ok',
        text:
          targetStatus === 'published'
            ? `Published "${created.title}" (${created.slide_count} slides).`
            : `Saved draft "${created.title}" (${created.slide_count} slides).`,
      });
      openStudioForScript(created);
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePublish = async (script: VideoScriptRow) => {
    setBusyId(script.id);
    try {
      const nextStatus = script.status === 'published' ? 'draft' : 'published';
      const res = await fetch('/api/scripts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: script.id, status: nextStatus }),
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not update script status.' });
        return;
      }
      const j = await res.json();
      if (activeScript?.id === script.id && j.item) {
        setActiveScript(j.item as VideoScriptRow);
      }
      onBanner({
        type: 'ok',
        text:
          nextStatus === 'published'
            ? `Published "${script.title}" to the Scripts directory.`
            : `Moved "${script.title}" back to Draft.`,
      });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteScript = async (script: VideoScriptRow) => {
    if (!window.confirm(`Delete script "${script.title}"?`)) return;
    setBusyId(script.id);
    try {
      const res = await fetch(`/api/scripts?id=${encodeURIComponent(script.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not delete script.' });
        return;
      }
      onBanner({ type: 'ok', text: `Deleted script "${script.title}".` });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCaseStudy = async (cs: CaseStudyMetaRow, format: 'json' | 'txt') => {
    setExportingSlug(`${cs.slug}:${format}`);
    try {
      const res = await fetch(`/api/case-studies/${encodeURIComponent(cs.slug)}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok || !json.item?.payload) {
        onBanner({ type: 'error', text: 'Could not download Case Study payload.' });
        return;
      }
      const payload = json.item.payload as CaseDictionary;
      if (format === 'json') {
        downloadText(`${cs.slug}.json`, JSON.stringify(payload, null, 2));
      } else {
        downloadText(`${cs.slug}.txt`, convertCaseDictionaryToText(payload));
      }
      onBanner({
        type: 'ok',
        text: `Downloaded "${cs.title}" as .${format} — attach it with the Script Prompt in your AI chat.`,
      });
    } finally {
      setExportingSlug(null);
    }
  };

  const updateActiveSettings = (patch: {
    bg?: string;
    overlay?: ScriptOverlayType;
    transition?: ScriptTransitionType;
    reveal?: ScriptRevealType;
    speedMs?: number;
    fontSize?: 'md' | 'lg' | 'xl';
    slideText?: string;
  }) => {
    if (!activeScript) return;
    const isTextOnly =
      patch.slideText !== undefined &&
      patch.bg === undefined &&
      patch.overlay === undefined &&
      patch.transition === undefined &&
      patch.reveal === undefined &&
      patch.speedMs === undefined &&
      patch.fontSize === undefined;
    pushUndoSnapshot(isTextOnly);
    setActiveScript((prev) => {
      if (!prev) return prev;
      if (settingsScope === 'global') {
        const nextGlobal: VideoScriptStudioSettings = {
          ...prev.studio_settings,
          ...(patch.bg !== undefined ? { bg: patch.bg } : {}),
          ...(patch.overlay !== undefined ? { overlay: patch.overlay } : {}),
          ...(patch.transition !== undefined ? { transition: patch.transition } : {}),
          ...(patch.reveal !== undefined ? { reveal: patch.reveal } : {}),
          ...(patch.speedMs !== undefined ? { speedMs: patch.speedMs } : {}),
          ...(patch.fontSize !== undefined ? { fontSize: patch.fontSize } : {}),
        };
        // Clear per-slide override for fields updated globally so all slides reflect it
        const nextSlides = prev.slides.map((s) => {
          const copy = { ...s };
          if (patch.bg !== undefined) delete copy.bg;
          if (patch.overlay !== undefined) delete copy.overlay;
          if (patch.transition !== undefined) delete copy.transition;
          if (patch.reveal !== undefined) delete copy.reveal;
          if (patch.speedMs !== undefined) delete copy.speedMs;
          return copy;
        });
        return { ...prev, studio_settings: nextGlobal, slides: nextSlides };
      }

      const nextSlides = prev.slides.map((s, idx) => {
        if (idx !== slideIndex) return s;
        return {
          ...s,
          ...(patch.bg !== undefined ? { bg: patch.bg } : {}),
          ...(patch.overlay !== undefined ? { overlay: patch.overlay } : {}),
          ...(patch.transition !== undefined ? { transition: patch.transition } : {}),
          ...(patch.reveal !== undefined ? { reveal: patch.reveal } : {}),
          ...(patch.speedMs !== undefined ? { speedMs: patch.speedMs } : {}),
          ...(patch.slideText !== undefined ? { text: patch.slideText } : {}),
        };
      });
      const nextGlobal =
        patch.fontSize !== undefined
          ? { ...prev.studio_settings, fontSize: patch.fontSize }
          : prev.studio_settings;
      return { ...prev, slides: nextSlides, studio_settings: nextGlobal };
    });
    if (patch.transition !== undefined || patch.reveal !== undefined || patch.speedMs !== undefined) {
      setReplayNonce((n) => n + 1);
    }
  };

  const handleInsertSlideAfter = () => {
    if (!activeScript || !currentSlide) return;
    pushUndoSnapshot(false);
    const newSlide: VideoScriptSlide = {
      id: `s${slideIndex + 2}`,
      section: currentSlide.section,
      text: 'New slide text…',
      bg: currentSlide.bg,
      overlay: currentSlide.overlay,
      transition: currentSlide.transition,
      reveal: currentSlide.reveal,
      speedMs: currentSlide.speedMs,
    };
    const nextSlides = [...activeScript.slides];
    nextSlides.splice(slideIndex + 1, 0, newSlide);
    const renumbered = nextSlides.map((s, i) => ({ ...s, id: `s${i + 1}` }));
    setActiveScript({
      ...activeScript,
      slides: renumbered,
      slide_count: renumbered.length,
    });
    setSlideIndex(slideIndex + 1);
    setReplayNonce((n) => n + 1);
  };

  const handleDeleteCurrentSlide = () => {
    if (!activeScript || activeScript.slides.length <= 1) return;
    pushUndoSnapshot(false);
    const nextSlides = activeScript.slides
      .filter((_, idx) => idx !== slideIndex)
      .map((s, i) => ({ ...s, id: `s${i + 1}` }));
    setActiveScript({
      ...activeScript,
      slides: nextSlides,
      slide_count: nextSlides.length,
    });
    setSlideIndex((idx) => Math.max(0, Math.min(idx, nextSlides.length - 1)));
    setReplayNonce((n) => n + 1);
  };

  const handleSaveStudioToCloud = async () => {
    if (!activeScript || !canManageScript(activeScript)) return;
    setSavingStudio(true);
    try {
      const res = await fetch('/api/scripts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeScript.id,
          title: activeScript.title,
          category: activeScript.category,
          slides: activeScript.slides,
          studio_settings: activeScript.studio_settings,
        }),
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not save studio settings.' });
        return;
      }
      onBanner({ type: 'ok', text: 'Saved slide effects & settings to Supabase.' });
      await onRefresh();
    } finally {
      setSavingStudio(false);
    }
  };

  // ===================== VIEW: PRESENTATION RECORDING STUDIO =====================
  if (view === 'studio' && activeScript && currentSlide) {
    const transClass =
      effectiveTransition === 'none' ? '' : `saas-script-trans-${effectiveTransition}`;
    return (
      <div className={`saas-script-studio-wrap ${recordingMode ? 'is-recording' : ''}`}>
        {!recordingMode && (
          <article className="paper-card">
            <div className="card-band" style={{ borderBottom: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setView('list')}
                >
                  ← Back to Scripts
                </button>
                <div>
                  <span className="micro-label">
                    SCRIPT STUDIO · SLIDE {slideIndex + 1} OF {activeScript.slides.length} ({currentSlide.id})
                  </span>
                  <strong style={{ display: 'block', fontSize: '14.5px' }}>
                    {activeScript.title}
                  </strong>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  title="Replay word reveal (R)"
                  onClick={() => setReplayNonce((n) => n + 1)}
                >
                  ↻ Replay
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openScriptPrintPdf(activeScript)}
                >
                  ↓ PDF
                </button>
                {canManageScript(activeScript) && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={busyId === activeScript.id}
                    onClick={() => handleTogglePublish(activeScript)}
                  >
                    {activeScript.status === 'published' ? '✓ Published' : 'Publish'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  title="Hide dashboard chrome for clean screen recording (Esc to exit)"
                  onClick={() => setRecordingMode(true)}
                >
                  ⛶ Record Mode
                </button>
              </div>
            </div>
          </article>
        )}

        {/* Main Presentation Stage (Click to advance, Arrow keys / Spacebar supported) */}
        <div
          className="saas-script-stage"
          style={{ background: effectiveBg.background, color: effectiveBg.textColor }}
          onClick={() =>
            setSlideIndex((idx) => Math.min(activeScript.slides.length - 1, idx + 1))
          }
        >
          <ScriptStageOverlay
            overlay={effectiveOverlay}
            color={effectiveBg.textColor}
            accent={effectiveBg.accentColor}
          />

          {recordingMode && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                opacity: 0.45,
                zIndex: 10,
              }}
              onClick={(e) => {
                e.stopPropagation();
                setRecordingMode(false);
              }}
            >
              Exit Record (Esc)
            </button>
          )}

          <div
            key={`${currentSlide.id}-${slideIndex}-${replayNonce}`}
            className={`saas-script-stage-inner ${transClass}`}
            style={{ position: 'relative', zIndex: 1 }}
          >
            {!recordingMode && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '22px',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: effectiveBg.accentColor,
                }}
              >
                <span>Slide {currentSlide.id}</span>
                {currentSlide.section && (
                  <span style={{ opacity: 0.7 }}>· {currentSlide.section}</span>
                )}
              </div>
            )}

            <p className={`saas-script-slide-text size-${effectiveFontSize}`}>
              {currentWords.map((w, i) => {
                const shown = effectiveReveal === 'none' || i < visibleWordCount;
                if (!shown) {
                  return (
                    <span key={i} style={{ opacity: 0 }}>
                      {w.text}
                    </span>
                  );
                }
                const cls =
                  effectiveReveal === 'word-fade'
                    ? 'saas-script-word word-fade-in'
                    : effectiveReveal === 'word-pop'
                      ? 'saas-script-word word-pop-in'
                      : 'saas-script-word';
                const inner = w.bold ? (
                  <strong>{w.text}</strong>
                ) : w.italic ? (
                  <em>{w.text}</em>
                ) : (
                  w.text
                );
                return (
                  <span key={i} className={cls}>
                    {inner}
                  </span>
                );
              })}
            </p>
          </div>
        </div>

        {/* Compact Bottom Navigation Controls */}
        {!recordingMode && (
          <article className="paper-card">
            <div
              className="card-body"
              style={{
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={slideIndex <= 0}
                onClick={() => setSlideIndex((idx) => Math.max(0, idx - 1))}
              >
                ← Prev Slide
              </button>

              <div style={{ flex: '1 1 220px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, activeScript.slides.length - 1)}
                  value={slideIndex}
                  aria-label="Scrub script slides"
                  className="saas-sheet-slider"
                  onChange={(e) => setSlideIndex(Number(e.target.value))}
                />
                <span className="micro-label" style={{ minWidth: '72px', textAlign: 'right' }}>
                  {slideIndex + 1} / {activeScript.slides.length}
                </span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={slideIndex >= activeScript.slides.length - 1}
                onClick={() =>
                  setSlideIndex((idx) => Math.min(activeScript.slides.length - 1, idx + 1))
                }
              >
                Next Slide →
              </button>
            </div>
          </article>
        )}

        {/* Inline Live Effects & Settings Panel (Directly Below Slide) */}
        {!recordingMode && (
          <article className="paper-card">
            <div className="card-band">
              <div>
                <span className="micro-label">LIVE EFFECTS &amp; SLIDE SETTINGS</span>
                <strong style={{ display: 'block', fontSize: '15px' }}>
                  Background, Transition &amp; Word Reveal ({currentSlide.id})
                </strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <div className="saas-auth-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={settingsScope === 'slide'}
                    className={`saas-tab-btn ${settingsScope === 'slide' ? 'active' : ''}`}
                    onClick={() => setSettingsScope('slide')}
                  >
                    This Slide ({currentSlide.id})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={settingsScope === 'global'}
                    className={`saas-tab-btn ${settingsScope === 'global' ? 'active' : ''}`}
                    onClick={() => setSettingsScope('global')}
                  >
                    All Slides ({activeScript.slides.length})
                  </button>
                </div>
                {canManageScript(activeScript) && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={savingStudio}
                    onClick={handleSaveStudioToCloud}
                  >
                    {savingStudio ? 'Saving…' : 'Save Settings'}
                  </button>
                )}
              </div>
            </div>

            <div className="card-body">
              <div className="saas-form">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '12px' }}>
                  <label className="saas-field">
                    <span className="micro-label">SCRIPT TITLE</span>
                    <input
                      type="text"
                      className="saas-input"
                      value={activeScript.title}
                      onChange={(e) => {
                        pushUndoSnapshot(true);
                        setActiveScript((prev) =>
                          prev ? { ...prev, title: e.target.value } : prev
                        );
                      }}
                    />
                  </label>
                  <label className="saas-field">
                    <span className="micro-label">CATEGORY</span>
                    <input
                      type="text"
                      className="saas-input"
                      value={activeScript.category}
                      onChange={(e) => {
                        pushUndoSnapshot(true);
                        setActiveScript((prev) =>
                          prev ? { ...prev, category: e.target.value } : prev
                        );
                      }}
                    />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <label className="saas-field">
                    <span className="micro-label">SLIDE TRANSITION</span>
                    <select
                      className="saas-select"
                      value={effectiveTransition}
                      onChange={(e) =>
                        updateActiveSettings({ transition: e.target.value as ScriptTransitionType })
                      }
                    >
                      {SCRIPT_TRANSITIONS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="saas-field">
                    <span className="micro-label">WORD REVEAL EFFECT</span>
                    <select
                      className="saas-select"
                      value={effectiveReveal}
                      onChange={(e) =>
                        updateActiveSettings({ reveal: e.target.value as ScriptRevealType })
                      }
                    >
                      {SCRIPT_REVEALS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="saas-field">
                    <span className="micro-label">STAGE FONT SIZE</span>
                    <select
                      className="saas-select"
                      value={effectiveFontSize}
                      onChange={(e) =>
                        updateActiveSettings({ fontSize: e.target.value as 'md' | 'lg' | 'xl' })
                      }
                    >
                      <option value="md">Medium</option>
                      <option value="lg">Large (Default)</option>
                      <option value="xl">Extra Large</option>
                    </select>
                  </label>
                </div>

                {effectiveReveal !== 'none' && (
                  <div className="saas-field">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="micro-label">WORD REVEAL VELOCITY</span>
                      <span className="micro-label">{effectiveSpeedMs} ms / word</span>
                    </div>
                    <input
                      type="range"
                      min={35}
                      max={260}
                      step={5}
                      value={effectiveSpeedMs}
                      className="saas-sheet-slider"
                      onChange={(e) => updateActiveSettings({ speedMs: Number(e.target.value) })}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--ink-secondary)' }}>
                      <span>Fast (35ms)</span>
                      <span>Natural (95ms)</span>
                      <span>Slow &amp; Dramatic (260ms)</span>
                    </div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                  <label className="saas-field">
                    <span className="micro-label">SLIDE BACKGROUND</span>
                    <select
                      className="saas-select"
                      value={effectiveBg.id}
                      onChange={(e) => updateActiveSettings({ bg: e.target.value })}
                    >
                      {SCRIPT_BACKGROUNDS.map((bg) => (
                        <option key={bg.id} value={bg.id}>
                          {bg.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="saas-field">
                    <span className="micro-label">BACKGROUND OVERLAY EFFECT</span>
                    <select
                      className="saas-select"
                      value={effectiveOverlay}
                      onChange={(e) =>
                        updateActiveSettings({ overlay: e.target.value as ScriptOverlayType })
                      }
                    >
                      {SCRIPT_OVERLAYS.map((ov) => (
                        <option key={ov.id} value={ov.id}>
                          {ov.icon} {ov.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {settingsScope === 'slide' && (
                  <div className="saas-field">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <span className="micro-label">
                        EDIT SLIDE TEXT ({currentSlide.id} · {slideIndex + 1} / {activeScript.slides.length} · **bold** / *italic*)
                      </span>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={slideIndex <= 0}
                          onClick={() => setSlideIndex((idx) => Math.max(0, idx - 1))}
                        >
                          ← Back
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={slideIndex >= activeScript.slides.length - 1}
                          onClick={() =>
                            setSlideIndex((idx) => Math.min(activeScript.slides.length - 1, idx + 1))
                          }
                        >
                          Next →
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          title="Insert a new blank slide right after this one"
                          onClick={handleInsertSlideAfter}
                        >
                          + Add Slide After
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm saas-btn-danger"
                          disabled={activeScript.slides.length <= 1}
                          title="Delete this slide"
                          onClick={handleDeleteCurrentSlide}
                        >
                          Delete Slide
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={undoStack.length === 0}
                          title={
                            undoStack.length > 0
                              ? `Undo last change (${undoStack.length})`
                              : 'Nothing to undo'
                          }
                          onClick={handleUndo}
                        >
                          ↶ Undo
                        </button>
                      </div>
                    </div>
                    <textarea
                      className="saas-textarea"
                      style={{ height: '84px', minHeight: '84px' }}
                      value={currentSlide.text}
                      onChange={(e) => updateActiveSettings({ slideText: e.target.value })}
                    />
                  </div>
                )}
              </div>
            </div>
          </article>
        )}
      </div>
    );
  }

  // ===================== VIEW: EXPORT CASE STUDIES (.JSON / .TXT) =====================
  if (canCreate && view === 'export-cases') {
    return (
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">SCRIPT STUDIO · LIBRARY CASE STUDY EXPORTER</span>
            <strong style={{ display: 'block', fontSize: '16px' }}>
              Download Any Case Study (.json or .txt) to Feed into Your AI Chat
            </strong>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setView('list')}>
            ← Back to Scripts
          </button>
        </div>

        <div className="card-body">
          <div className="saas-toolbar">
            <input
              type="search"
              className="saas-input"
              placeholder="Search Library Case Studies by title, topic, level…"
              value={caseSearch}
              onChange={(e) => {
                setCaseSearch(e.target.value);
                setCasePage(1);
              }}
            />
            <div className="saas-toolbar-filters">
              <select
                className="saas-select"
                style={{ width: 'auto' }}
                value={caseCatFilter}
                onChange={(e) => {
                  setCaseCatFilter(e.target.value);
                  setCasePage(1);
                }}
              >
                {caseCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="saas-table-wrap">
            <table className="saas-table">
              <thead>
                <tr>
                  <th>Case Study</th>
                  <th>Category</th>
                  <th>Records</th>
                  <th>Export for AI</th>
                </tr>
              </thead>
              <tbody>
                {pagedCases.map((cs) => (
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
                      <div className="saas-row-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={exportingSlug === `${cs.slug}:txt`}
                          onClick={() => void handleExportCaseStudy(cs, 'txt')}
                        >
                          {exportingSlug === `${cs.slug}:txt` ? '…' : '↓ .txt'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={exportingSlug === `${cs.slug}:json`}
                          onClick={() => void handleExportCaseStudy(cs, 'json')}
                        >
                          {exportingSlug === `${cs.slug}:json` ? '…' : '↓ .json'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {caseTotalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
              <span className="micro-label">
                PAGE {safeCasePage} OF {caseTotalPages} ({publishedCases.length} CASE STUDIES · {TABLE_PAGE_SIZE} PER PAGE)
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeCasePage <= 1}
                  onClick={() => setCasePage((p) => Math.max(1, p - 1))}
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safeCasePage >= caseTotalPages}
                  onClick={() => setCasePage((p) => Math.min(caseTotalPages, p + 1))}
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

  // ===================== VIEW: DEDICATED SCRIPT JSON UPLOADER =====================
  if (canCreate && view === 'upload') {
    return (
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">SCRIPT STUDIO · UPLOAD AI-GENERATED SCRIPT JSON</span>
            <strong style={{ display: 'block', fontSize: '16px' }}>
              Create &amp; Launch YouTube Script Presentation
            </strong>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setView('list')}>
            ← Back to Scripts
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
              Attach the <strong>YouTube Script Prompt</strong> + a downloaded Case Study (`.json` or `.txt`) in your AI chat:
            </span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(YOUTUBE_SCRIPT_GENERATOR_PROMPT);
                    setPromptCopied(true);
                    setTimeout(() => setPromptCopied(false), 2000);
                  } catch {
                    setUploadError('Clipboard unavailable — use Download Prompt .txt instead.');
                  }
                }}
              >
                {promptCopied ? '✓ Prompt Copied' : 'Copy Script Prompt'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  downloadText('youtube-script-generator-prompt.txt', YOUTUBE_SCRIPT_GENERATOR_PROMPT)
                }
              >
                Download Prompt .txt
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setView('export-cases')}
              >
                📦 Browse Case Studies
              </button>
            </div>
          </div>

          {uploadError && <div className="saas-alert saas-alert-error">{uploadError}</div>}

          <div className="saas-form">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="micro-label">PASTE AI-GENERATED SCRIPT JSON OR UPLOAD .JSON</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  Upload .json
                  <input
                    type="file"
                    accept=".json,application/json,.txt"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setRawJson(reader.result);
                          setUploadError(null);
                        }
                      };
                      reader.readAsText(file);
                    }}
                  />
                </label>
                {rawJson && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setRawJson('');
                      setUploadError(null);
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <textarea
              className="saas-textarea"
              placeholder='{ "title": "...", "category": "...", "slides": [ { "id": "s1", "text": "..." } ] }'
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                setUploadError(null);
              }}
            />

            {parsedScriptUpload && !parsedScriptUpload.ok && (
              <div className="saas-alert saas-alert-error" style={{ marginBottom: 0 }}>
                {parsedScriptUpload.error}
              </div>
            )}

            {parsedScriptUpload && parsedScriptUpload.ok && (
              <div className="saas-alert saas-alert-ok" style={{ marginBottom: 0 }}>
                <strong>✓ Validated Script:</strong> {parsedScriptUpload.title} ·{' '}
                {parsedScriptUpload.slides.length} Slides · {parsedScriptUpload.estimated_duration} ·{' '}
                {parsedScriptUpload.category}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
                flexWrap: 'wrap',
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
                disabled={uploading || !parsedScriptUpload?.ok}
                onClick={() => void handleUploadScript('draft')}
              >
                {uploading ? 'Saving…' : 'Save Draft & Open Studio →'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={uploading || !parsedScriptUpload?.ok}
                onClick={() => void handleUploadScript('published')}
              >
                {uploading ? 'Publishing…' : 'Publish & Open Studio →'}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // ===================== VIEW: SCRIPTS DIRECTORY TABLE (10 PER PAGE) =====================
  return (
    <article className="paper-card">
      <div className="card-band">
        <div>
          <span className="micro-label">
            {isAdmin
              ? 'ADMIN SCRIPT STUDIO · YOUTUBE EXPLAINER SCRIPTS'
              : isPremiumLocked
                ? 'WORK · YOUTUBE SCRIPT STUDIO (PREMIUM)'
                : 'WORK · YOUTUBE SCRIPT STUDIO'}
          </span>
          <strong style={{ display: 'block', fontSize: '15px' }}>
            Video Scripts ({filteredScripts.length})
          </strong>
        </div>
        {canCreate && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                downloadText('youtube-script-generator-prompt.txt', YOUTUBE_SCRIPT_GENERATOR_PROMPT)
              }
            >
              ↓ Script Prompt
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setView('export-cases')}
            >
              📦 Export Case Studies
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={creatingBlank}
              onClick={() => void handleCreateBlankScript()}
            >
              {creatingBlank ? 'Creating…' : '+ Blank Script'}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setUploadError(null);
                setView('upload');
              }}
            >
              + Upload Script (JSON)
            </button>
          </div>
        )}
      </div>

      <div className="card-body">
        {isPremiumLocked && (
          <div className="saas-alert saas-alert-warn" style={{ marginBottom: '14px' }}>
            <strong>🔒 Premium Plan Feature:</strong> Upgrade to the Premium Plan to open interactive
            YouTube Script Studios, record with animated word-reveal effects, and download Script PDFs.
          </div>
        )}

        <div className="saas-toolbar">
          <input
            type="search"
            className="saas-input"
            placeholder="Search scripts by title, category, tone…"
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
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
            >
              {scriptCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="saas-table-wrap">
          <table className="saas-table">
            <thead>
              <tr>
                <th>Script</th>
                <th>Category</th>
                <th>Slides</th>
                {!isPremiumLocked && <th>Status</th>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedScripts.map((script) => (
                <tr key={script.id}>
                  <td className="saas-script-title-cell">
                    <strong className="saas-script-title-text" title={script.title}>
                      🎬 {script.title}
                    </strong>
                    <div
                      className="saas-muted saas-script-subtitle-text"
                      title={`${script.tone} · ${script.language}${script.estimated_duration ? ` · ${script.estimated_duration}` : ''}`}
                    >
                      {script.tone} · {script.language}
                      {script.estimated_duration ? ` · ${script.estimated_duration}` : ''}
                    </div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{script.category}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{script.slide_count} Slides</td>
                  {!isPremiumLocked && (
                    <td>
                      <span className={`saas-status-pill saas-status-${script.status}`}>
                        {script.status}
                      </span>
                    </td>
                  )}
                  <td>
                    {isPremiumLocked ? (
                      <span className="saas-sheet-premium-pill">🔒 Premium Plan</span>
                    ) : (
                      <div className="saas-row-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openStudioForScript(script)}
                        >
                          Open Studio →
                        </button>
                        <button
                          type="button"
                          className="saas-icon-btn"
                          data-tooltip="Download Script PDF"
                          aria-label="Download Script PDF"
                          onClick={() => openScriptPrintPdf(script)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                          </svg>
                        </button>
                        {canManageScript(script) && (
                          <>
                            <button
                              type="button"
                              className="saas-icon-btn"
                              data-tooltip={
                                script.status === 'published'
                                  ? 'Unpublish (Move to Draft)'
                                  : 'Publish Script'
                              }
                              aria-label="Toggle Publish"
                              disabled={busyId === script.id}
                              onClick={() => handleTogglePublish(script)}
                            >
                              {script.status === 'published' ? (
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
                              className="saas-icon-btn saas-icon-btn-danger"
                              data-tooltip="Delete Script"
                              aria-label="Delete Script"
                              disabled={busyId === script.id}
                              onClick={() => handleDeleteScript(script)}
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6" />
                                <path d="M14 11v6" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {pagedScripts.length === 0 && (
                <tr>
                  <td
                    colSpan={isPremiumLocked ? 4 : 5}
                    className="saas-muted"
                    style={{ textAlign: 'center', padding: '26px' }}
                  >
                    {canCreate ? (
                      <>
                        No Video Scripts yet. Download the <strong>↓ Script Prompt</strong> and a
                        Case Study from <strong>📦 Export Case Studies</strong>, generate a script
                        JSON in AI, and click <strong>+ Upload Script (JSON)</strong>.
                      </>
                    ) : (
                      <>No published Video Scripts available yet.</>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
            <span className="micro-label">
              PAGE {safePage} OF {totalPages} ({filteredScripts.length} SCRIPTS · {TABLE_PAGE_SIZE} PER PAGE)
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
