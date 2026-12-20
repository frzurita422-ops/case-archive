'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sanitizeAndParseAiJson } from '@/lib/caseParser';
import { downloadText } from '@/lib/formatters';
import {
  compressPdfImageFile,
  formatPdfInlineHtml,
  getPdfFontCss,
  getPdfTemplate,
  openPdfDocumentPrint,
  PDF_ACCENT_PALETTE,
  PDF_CREATOR_GENERATOR_PROMPT,
  PDF_FONT_FAMILIES,
  PDF_HEADER_STYLES,
  PDF_IMAGE_SIZES,
  PDF_TEMPLATES,
  resolvePdfSettings,
} from '@/lib/pdfCreatorUtils';
import type {
  PdfBlock,
  PdfBlockType,
  PdfDocumentRow,
  PdfDocumentSettings,
  PdfFontFamily,
  PdfHeaderStyle,
  PdfImageSize,
  PdfTemplateId,
} from '@/types/saas';

const TABLE_PAGE_SIZE = 10;

interface PdfCreatorPanelProps {
  documents: PdfDocumentRow[];
  currentUserId: string;
  canCreate: boolean;
  onRefresh: () => Promise<void>;
  onBanner: (banner: { type: 'ok' | 'error'; text: string }) => void;
}

interface PdfUndoSnapshot {
  title: string;
  subtitle: string;
  author: string;
  category: string;
  template: PdfTemplateId;
  doc_settings: PdfDocumentSettings;
  blocks: PdfBlock[];
  selectedBlockId: string | null;
}

function cloneBlocks(blocks: PdfBlock[]): PdfBlock[] {
  return blocks.map((b) => ({
    ...b,
    items: b.items ? [...b.items] : undefined,
    columns: b.columns ? [...b.columns] : undefined,
    rows: b.rows ? b.rows.map((r) => [...r]) : undefined,
  }));
}

function nowMs(): number {
  return Date.now();
}

function createBlockId(): string {
  return `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function makeDefaultBlock(type: PdfBlockType): PdfBlock {
  const id = createBlockId();
  switch (type) {
    case 'heading':
      return { id, type: 'heading', level: 2, text: 'New Section Heading' };
    case 'paragraph':
      return {
        id,
        type: 'paragraph',
        text: 'Write your paragraph here. Supports **bold**, *italic*, __underline__, and ==highlight==.',
      };
    case 'bullets':
      return { id, type: 'bullets', items: ['First key point', 'Second key point', 'Third key point'] };
    case 'numbered':
      return { id, type: 'numbered', items: ['Step one', 'Step two', 'Step three'] };
    case 'quote':
      return {
        id,
        type: 'quote',
        text: 'A compelling pull quote draws the reader directly into the core insight.',
        subtitle: 'Source or Author',
      };
    case 'callout':
      return {
        id,
        type: 'callout',
        title: 'KEY TAKEAWAY',
        text: 'Summarize an important mechanism, abstract, or executive note in this highlighted callout box.',
      };
    case 'image':
      return {
        id,
        type: 'image',
        imageSize: 'large',
        title: 'Visual Figure',
        imageDescription: 'Upload a high-resolution photo or illustration from your computer.',
        caption: 'Fig. Add a crisp editorial caption describing this visual.',
        imageUrl: '',
      };
    case 'divider':
      return { id, type: 'divider', dividerStyle: 'solid' };
    case 'cv-entry':
      return {
        id,
        type: 'cv-entry',
        title: 'Senior Role Title',
        subtitle: 'Organization Name',
        meta: '2023 – Present · Remote',
        text: 'Led high-impact initiatives, coordinated cross-functional teams, and delivered measurable results.',
      };
    case 'table':
      return {
        id,
        type: 'table',
        title: 'Data Comparison Table',
        columns: ['Metric', 'Baseline', 'Result'],
        rows: [
          ['Throughput', '42 / wk', '78 / wk'],
          ['Error Rate', '4.8%', '0.9%'],
        ],
      };
    case 'page-break':
      return { id, type: 'page-break' };
  }
}

export function PdfCreatorPanel({
  documents,
  currentUserId,
  canCreate,
  onRefresh,
  onBanner,
}: PdfCreatorPanelProps) {
  const [view, setView] = useState<'list' | 'import' | 'editor'>('list');

  // Directory filters
  const [search, setSearch] = useState('');
  const [templateFilter, setTemplateFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creatingTemplate, setCreatingTemplate] = useState<PdfTemplateId | null>(null);

  // Import JSON state
  const [rawJson, setRawJson] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const [importImageOverrides, setImportImageOverrides] = useState<
    Record<string, { imageUrl?: string; imageSize?: PdfImageSize }>
  >({});

  // Active Editor state
  const [activeDoc, setActiveDoc] = useState<PdfDocumentRow | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [previewOnly, setPreviewOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [undoStack, setUndoStack] = useState<PdfUndoSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<PdfUndoSnapshot[]>([]);
  const lastTypingUndoRef = useRef<{ key: string; ts: number }>({ key: '', ts: 0 });
  const activeTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isOwnerOfActive = Boolean(activeDoc && canCreate && activeDoc.created_by === currentUserId);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (templateFilter !== 'all' && d.template !== templateFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.author.toLowerCase().includes(q)
      );
    });
  }, [documents, search, templateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / TABLE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedDocs = filteredDocs.slice(
    (safePage - 1) * TABLE_PAGE_SIZE,
    safePage * TABLE_PAGE_SIZE
  );

  const parsedImport = useMemo(() => {
    if (!rawJson.trim()) return null;
    try {
      const { parsed, repaired } = sanitizeAndParseAiJson(rawJson);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false as const, error: 'JSON must be an object with "title" and "blocks".' };
      }
      const obj = parsed as unknown as Record<string, unknown>;
      const rawBlocks = Array.isArray(obj.blocks) ? obj.blocks : [];
      if (rawBlocks.length === 0) {
        return { ok: false as const, error: 'JSON must include a non-empty "blocks" array.' };
      }
      const blocks: PdfBlock[] = rawBlocks
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const b = item as Record<string, unknown>;
          const type = (typeof b.type === 'string' ? b.type.trim().toLowerCase() : 'paragraph') as PdfBlockType;
          const id = typeof b.id === 'string' && b.id.trim() ? b.id.trim() : `b${idx + 1}`;
          const block: PdfBlock = { id, type };
          if (b.level === 1 || b.level === 2 || b.level === 3) block.level = b.level;
          if (typeof b.text === 'string') block.text = b.text;
          if (typeof b.title === 'string') block.title = b.title;
          if (typeof b.subtitle === 'string') block.subtitle = b.subtitle;
          if (typeof b.meta === 'string') block.meta = b.meta;
          if (Array.isArray(b.items)) block.items = b.items.map((x) => String(x ?? ''));
          if (b.align === 'left' || b.align === 'center' || b.align === 'right' || b.align === 'justify') {
            block.align = b.align;
          }
          if (typeof b.fontSizePt === 'number') block.fontSizePt = b.fontSizePt;
          if (typeof b.dropCap === 'boolean') block.dropCap = b.dropCap;
          if (typeof b.spanFull === 'boolean') block.spanFull = b.spanFull;
          if (
            b.dividerStyle === 'solid' ||
            b.dividerStyle === 'double' ||
            b.dividerStyle === 'dotted' ||
            b.dividerStyle === 'accent-short'
          ) {
            block.dividerStyle = b.dividerStyle;
          }
          if (typeof b.imageUrl === 'string') block.imageUrl = b.imageUrl;
          if (
            b.imageSize === 'small' ||
            b.imageSize === 'medium' ||
            b.imageSize === 'large' ||
            b.imageSize === 'full-bleed'
          ) {
            block.imageSize = b.imageSize;
          }
          if (typeof b.imageDescription === 'string') block.imageDescription = b.imageDescription;
          if (typeof b.caption === 'string') block.caption = b.caption;
          if (Array.isArray(b.columns)) block.columns = b.columns.map((x) => String(x ?? ''));
          if (Array.isArray(b.rows)) {
            block.rows = b.rows
              .filter((r) => Array.isArray(r))
              .map((r) => (r as unknown[]).map((c) => String(c ?? '')));
          }
          return block;
        })
        .filter((x): x is PdfBlock => x !== null);

      const template = (
        typeof obj.template === 'string' && PDF_TEMPLATES.some((t) => t.id === obj.template)
          ? obj.template
          : 'magazine'
      ) as PdfTemplateId;
      const doc_settings =
        obj.doc_settings && typeof obj.doc_settings === 'object'
          ? (obj.doc_settings as PdfDocumentSettings)
          : {};

      return {
        ok: true as const,
        repaired,
        title: typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim() : 'Untitled Document',
        subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.trim() : '',
        author: typeof obj.author === 'string' ? obj.author.trim() : '',
        category:
          typeof obj.category === 'string' && obj.category.trim()
            ? obj.category.trim()
            : getPdfTemplate(template).category,
        template,
        doc_settings,
        blocks,
      };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
      };
    }
  }, [rawJson]);

  const importImageSlots = useMemo(() => {
    if (!parsedImport || !parsedImport.ok) return [];
    return parsedImport.blocks.filter((b) => b.type === 'image');
  }, [parsedImport]);

  const openDocument = (doc: PdfDocumentRow, forcePreview = false) => {
    setActiveDoc({
      ...doc,
      blocks: cloneBlocks(doc.blocks || []),
      doc_settings: { ...(doc.doc_settings || {}) },
    });
    setSelectedBlockId(doc.blocks?.[0]?.id || null);
    setUndoStack([]);
    setRedoStack([]);
    lastTypingUndoRef.current = { key: '', ts: 0 };
    setPreviewOnly(forcePreview || !canCreate || doc.created_by !== currentUserId);
    setView('editor');
  };

  const pushUndo = (typingKey?: string) => {
    if (!activeDoc) return;
    if (typingKey) {
      const now = nowMs();
      if (
        lastTypingUndoRef.current.key === typingKey &&
        now - lastTypingUndoRef.current.ts < 1200
      ) {
        lastTypingUndoRef.current.ts = now;
        return;
      }
      lastTypingUndoRef.current = { key: typingKey, ts: now };
    } else {
      lastTypingUndoRef.current = { key: '', ts: 0 };
    }

    const snap: PdfUndoSnapshot = {
      title: activeDoc.title,
      subtitle: activeDoc.subtitle,
      author: activeDoc.author,
      category: activeDoc.category,
      template: activeDoc.template,
      doc_settings: { ...(activeDoc.doc_settings || {}) },
      blocks: cloneBlocks(activeDoc.blocks || []),
      selectedBlockId,
    };
    setUndoStack((prev) => [...prev.slice(-49), snap]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (!activeDoc || undoStack.length === 0) return;
    const prevSnap = undoStack[undoStack.length - 1];
    const currSnap: PdfUndoSnapshot = {
      title: activeDoc.title,
      subtitle: activeDoc.subtitle,
      author: activeDoc.author,
      category: activeDoc.category,
      template: activeDoc.template,
      doc_settings: { ...(activeDoc.doc_settings || {}) },
      blocks: cloneBlocks(activeDoc.blocks || []),
      selectedBlockId,
    };
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev.slice(-49), currSnap]);
    lastTypingUndoRef.current = { key: '', ts: 0 };
    setActiveDoc((d) =>
      d
        ? {
            ...d,
            title: prevSnap.title,
            subtitle: prevSnap.subtitle,
            author: prevSnap.author,
            category: prevSnap.category,
            template: prevSnap.template,
            doc_settings: prevSnap.doc_settings,
            blocks: prevSnap.blocks,
          }
        : d
    );
    setSelectedBlockId(prevSnap.selectedBlockId);
  };

  const handleRedo = () => {
    if (!activeDoc || redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1];
    const currSnap: PdfUndoSnapshot = {
      title: activeDoc.title,
      subtitle: activeDoc.subtitle,
      author: activeDoc.author,
      category: activeDoc.category,
      template: activeDoc.template,
      doc_settings: { ...(activeDoc.doc_settings || {}) },
      blocks: cloneBlocks(activeDoc.blocks || []),
      selectedBlockId,
    };
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev.slice(-49), currSnap]);
    lastTypingUndoRef.current = { key: '', ts: 0 };
    setActiveDoc((d) =>
      d
        ? {
            ...d,
            title: nextSnap.title,
            subtitle: nextSnap.subtitle,
            author: nextSnap.author,
            category: nextSnap.category,
            template: nextSnap.template,
            doc_settings: nextSnap.doc_settings,
            blocks: nextSnap.blocks,
          }
        : d
    );
    setSelectedBlockId(nextSnap.selectedBlockId);
  };

  // Keyboard shortcuts Ctrl+Z / Ctrl+Y when not typing inside a text control
  useEffect(() => {
    if (view !== 'editor' || previewOnly || !isOwnerOfActive) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleCreateFromTemplate = async (templateId: PdfTemplateId) => {
    const preset = getPdfTemplate(templateId);
    setCreatingTemplate(templateId);
    try {
      const starterBlocks: PdfBlock[] =
        templateId === 'cv'
          ? [
              { id: 'b1', type: 'heading', level: 2, text: 'Executive Summary' },
              {
                id: 'b2',
                type: 'paragraph',
                text: 'Results-driven specialist with **7+ years** leading operations, training, and client enablement.',
              },
              { id: 'b3', type: 'divider', dividerStyle: 'solid' },
              { id: 'b4', type: 'heading', level: 2, text: 'Professional Experience' },
              {
                id: 'b5',
                type: 'cv-entry',
                title: 'Lead Operations Manager',
                subtitle: 'Northstar Advisory Group',
                meta: '2022 – Present · Remote',
                text: 'Built scalable onboarding playbooks and improved quarterly client retention by **24%**.',
              },
              {
                id: 'b6',
                type: 'bullets',
                items: [
                  'Directed 14 regional chapter programs across North America.',
                  'Automated vendor contract compliance and reporting pipelines.',
                ],
              },
            ]
          : templateId === 'research'
            ? [
                {
                  id: 'b1',
                  type: 'callout',
                  title: 'ABSTRACT',
                  spanFull: true,
                  text: 'Summarize your research question, methodology, and headline quantitative findings here.',
                },
                { id: 'b2', type: 'heading', level: 2, text: '1. Introduction' },
                {
                  id: 'b3',
                  type: 'paragraph',
                  text: 'Introduce the core problem statement and why prior models fall short under real-world constraints.',
                },
                {
                  id: 'b4',
                  type: 'table',
                  title: 'Table 1. Comparative Benchmarks',
                  columns: ['Method', 'Precision', 'Latency'],
                  rows: [
                    ['Baseline', '81.4%', '140 ms'],
                    ['Proposed', '**94.2%**', '**68 ms**'],
                  ],
                },
              ]
            : [
                {
                  id: 'b1',
                  type: 'image',
                  imageSize: templateId === 'booklet' ? 'full-bleed' : 'large',
                  title: 'Opening Hero Image',
                  imageDescription: 'Upload a sharp photograph or artwork for your opening spread.',
                  caption: 'Fig 1. Click "Upload Photo" to attach your own image (supports Full Bleed!).',
                  imageUrl: '',
                },
                {
                  id: 'b2',
                  type: 'paragraph',
                  dropCap: templateId === 'magazine',
                  text: 'Begin your story with a vivid opening scene. Use **bold**, *italic*, __underline__, and ==highlight== anywhere.',
                },
                { id: 'b3', type: 'heading', level: 2, text: 'Key Section' },
                {
                  id: 'b4',
                  type: 'quote',
                  text: 'Clarity is the ultimate form of editorial elegance.',
                  subtitle: 'Editor Note',
                },
              ];

      const res = await fetch('/api/pdf-documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Untitled ${preset.label}`,
          subtitle: preset.description,
          category: preset.category,
          template: templateId,
          doc_settings: preset.defaultSettings,
          blocks: starterBlocks,
          status: 'draft',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onBanner({ type: 'error', text: json.error || 'Could not create document.' });
        return;
      }
      await onRefresh();
      onBanner({ type: 'ok', text: `Created new ${preset.label} draft.` });
      openDocument(json.item as PdfDocumentRow, false);
    } finally {
      setCreatingTemplate(null);
    }
  };

  const handleImportSubmit = async (targetStatus: 'draft' | 'published') => {
    if (!parsedImport || !parsedImport.ok) {
      setImportError('Paste or upload a valid PDF Document JSON file first.');
      return;
    }
    setImporting(true);
    setImportError(null);
    try {
      const mergedBlocks = parsedImport.blocks.map((b) => {
        if (b.type !== 'image') return b;
        const ov = importImageOverrides[b.id];
        if (!ov) return b;
        return {
          ...b,
          ...(ov.imageUrl !== undefined ? { imageUrl: ov.imageUrl } : {}),
          ...(ov.imageSize !== undefined ? { imageSize: ov.imageSize } : {}),
        };
      });

      const res = await fetch('/api/pdf-documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: parsedImport.title,
          subtitle: parsedImport.subtitle,
          author: parsedImport.author,
          category: parsedImport.category,
          template: parsedImport.template,
          doc_settings: parsedImport.doc_settings,
          blocks: mergedBlocks,
          status: targetStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setImportError(json.error || 'Could not import PDF document.');
        return;
      }
      setRawJson('');
      setImportImageOverrides({});
      await onRefresh();
      const created = json.item as PdfDocumentRow;
      onBanner({
        type: 'ok',
        text:
          targetStatus === 'published'
            ? `Posted "${created.title}" to your PDF Studio.`
            : `Saved draft "${created.title}" — ready to edit and export.`,
      });
      openDocument(created, false);
    } finally {
      setImporting(false);
    }
  };

  const handleSaveActive = async (overrideStatus?: 'draft' | 'published') => {
    if (!activeDoc || !isOwnerOfActive) return;
    setSaving(true);
    try {
      const nextStatus = overrideStatus ?? activeDoc.status;
      const res = await fetch('/api/pdf-documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeDoc.id,
          title: activeDoc.title,
          subtitle: activeDoc.subtitle,
          author: activeDoc.author,
          category: activeDoc.category,
          template: activeDoc.template,
          doc_settings: activeDoc.doc_settings,
          blocks: activeDoc.blocks,
          status: nextStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onBanner({ type: 'error', text: json.error || 'Could not save document.' });
        return;
      }
      setActiveDoc(json.item as PdfDocumentRow);
      await onRefresh();
      onBanner({
        type: 'ok',
        text:
          overrideStatus === 'published'
            ? `Posted "${activeDoc.title}" to your saved PDF page.`
            : overrideStatus === 'draft'
              ? `Moved "${activeDoc.title}" back to Private Draft.`
              : `Saved "${activeDoc.title}".`,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDoc = async (doc: PdfDocumentRow) => {
    if (!window.confirm(`Delete "${doc.title}" permanently?`)) return;
    setBusyId(doc.id);
    try {
      const res = await fetch(`/api/pdf-documents?id=${encodeURIComponent(doc.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not delete document.' });
        return;
      }
      onBanner({ type: 'ok', text: `Deleted "${doc.title}".` });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const updateSettings = (patch: Partial<PdfDocumentSettings>) => {
    if (!activeDoc) return;
    pushUndo();
    setActiveDoc((prev) =>
      prev
        ? {
            ...prev,
            doc_settings: { ...(prev.doc_settings || {}), ...patch },
          }
        : prev
    );
  };

  const applyTemplatePreset = (templateId: PdfTemplateId) => {
    if (!activeDoc) return;
    const preset = getPdfTemplate(templateId);
    pushUndo();
    setActiveDoc((prev) =>
      prev
        ? {
            ...prev,
            template: templateId,
            category: preset.category,
            doc_settings: { ...preset.defaultSettings },
          }
        : prev
    );
  };

  const updateBlock = (blockId: string, patch: Partial<PdfBlock>, typingKey?: string) => {
    if (!activeDoc) return;
    pushUndo(typingKey);
    setActiveDoc((prev) =>
      prev
        ? {
            ...prev,
            blocks: prev.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
          }
        : prev
    );
  };

  const insertBlock = (type: PdfBlockType) => {
    if (!activeDoc) return;
    pushUndo();
    const newBlock = makeDefaultBlock(type);
    const blocks = [...activeDoc.blocks];
    const idx = selectedBlockId ? blocks.findIndex((b) => b.id === selectedBlockId) : -1;
    if (idx >= 0) {
      blocks.splice(idx + 1, 0, newBlock);
    } else {
      blocks.push(newBlock);
    }
    setActiveDoc({ ...activeDoc, blocks });
    setSelectedBlockId(newBlock.id);
  };

  const moveBlock = (blockId: string, dir: -1 | 1) => {
    if (!activeDoc) return;
    const idx = activeDoc.blocks.findIndex((b) => b.id === blockId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= activeDoc.blocks.length) return;
    pushUndo();
    const next = [...activeDoc.blocks];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setActiveDoc({ ...activeDoc, blocks: next });
  };

  const duplicateBlock = (blockId: string) => {
    if (!activeDoc) return;
    const idx = activeDoc.blocks.findIndex((b) => b.id === blockId);
    if (idx < 0) return;
    pushUndo();
    const orig = activeDoc.blocks[idx];
    const copy: PdfBlock = {
      ...orig,
      id: createBlockId(),
      items: orig.items ? [...orig.items] : undefined,
      columns: orig.columns ? [...orig.columns] : undefined,
      rows: orig.rows ? orig.rows.map((r) => [...r]) : undefined,
    };
    const next = [...activeDoc.blocks];
    next.splice(idx + 1, 0, copy);
    setActiveDoc({ ...activeDoc, blocks: next });
    setSelectedBlockId(copy.id);
  };

  const deleteBlock = (blockId: string) => {
    if (!activeDoc || activeDoc.blocks.length <= 1) return;
    pushUndo();
    const idx = activeDoc.blocks.findIndex((b) => b.id === blockId);
    const next = activeDoc.blocks.filter((b) => b.id !== blockId);
    setActiveDoc({ ...activeDoc, blocks: next });
    setSelectedBlockId(next[Math.max(0, idx - 1)]?.id || null);
  };

  const wrapSelectionWith = (before: string, after: string) => {
    if (!activeDoc || !selectedBlockId) return;
    const block = activeDoc.blocks.find((b) => b.id === selectedBlockId);
    if (!block || typeof block.text !== 'string') return;
    const el = activeTextareaRef.current;
    if (!el) {
      updateBlock(block.id, { text: `${block.text} ${before}text${after}` });
      return;
    }
    const start = el.selectionStart ?? block.text.length;
    const end = el.selectionEnd ?? block.text.length;
    const selected = block.text.slice(start, end) || 'text';
    const nextText = block.text.slice(0, start) + before + selected + after + block.text.slice(end);
    updateBlock(block.id, { text: nextText });
    window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  };

  const handleUploadBlockImage = async (blockId: string, file: File) => {
    try {
      const dataUrl = await compressPdfImageFile(file, 1600, 0.86);
      updateBlock(blockId, { imageUrl: dataUrl });
      onBanner({ type: 'ok', text: `Attached "${file.name}" to image block.` });
    } catch (err) {
      onBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not process image.',
      });
    }
  };

  // ===================== VIEW: EDITOR / READER =====================
  if (view === 'editor' && activeDoc) {
    const resolved = resolvePdfSettings(activeDoc.template, activeDoc.doc_settings);
    const fontCss = getPdfFontCss(resolved.fontFamily);
    const selectedBlock = activeDoc.blocks.find((b) => b.id === selectedBlockId) || null;
    const isEditable = isOwnerOfActive && !previewOnly;

    return (
      <div className="saas-pdf-studio-wrap">
        {/* Top Action Bar */}
        <article className="paper-card">
          <div className="card-band" style={{ borderBottom: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setView('list')}
              >
                ← Back to PDF Studio
              </button>
              <div>
                <span className="micro-label">
                  PDF CREATOR · {getPdfTemplate(activeDoc.template).label.toUpperCase()} ·{' '}
                  {activeDoc.status === 'published' ? 'POSTED TO MY PAGE' : 'PRIVATE DRAFT'}
                </span>
                <strong style={{ display: 'block', fontSize: '14.5px' }}>{activeDoc.title}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              {isEditable && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={undoStack.length === 0}
                    title={`Undo (${undoStack.length})`}
                    onClick={handleUndo}
                  >
                    ↶ Undo
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={redoStack.length === 0}
                    title={`Redo (${redoStack.length})`}
                    onClick={handleRedo}
                  >
                    ↷ Redo
                  </button>
                </>
              )}
              {isOwnerOfActive && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPreviewOnly((v) => !v)}
                >
                  {previewOnly ? '✏️ Edit Mode' : '👁 Preview'}
                </button>
              )}
              {isOwnerOfActive && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  title="Download editable JSON backup"
                  onClick={() =>
                    downloadText(
                      `${activeDoc.slug || 'document'}.json`,
                      JSON.stringify(
                        {
                          title: activeDoc.title,
                          subtitle: activeDoc.subtitle,
                          author: activeDoc.author,
                          category: activeDoc.category,
                          template: activeDoc.template,
                          doc_settings: activeDoc.doc_settings,
                          blocks: activeDoc.blocks,
                        },
                        null,
                        2
                      )
                    )
                  }
                >
                  ↓ JSON
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => openPdfDocumentPrint(activeDoc)}
              >
                ↓ Download PDF
              </button>
              {isOwnerOfActive && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={saving}
                    onClick={() => handleSaveActive()}
                  >
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={saving}
                    onClick={() =>
                      handleSaveActive(activeDoc.status === 'published' ? 'draft' : 'published')
                    }
                  >
                    {activeDoc.status === 'published' ? '✓ Posted (Unpost)' : 'Post to My Page'}
                  </button>
                </>
              )}
            </div>
          </div>
        </article>

        {/* Document Style & Formatting Ribbon */}
        {isEditable && (
          <article className="paper-card">
            <div className="card-body" style={{ padding: '14px 16px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '10px',
                  marginBottom: '12px',
                }}
              >
                <label className="saas-field">
                  <span className="micro-label">TEMPLATE STYLE</span>
                  <select
                    className="saas-select"
                    value={activeDoc.template}
                    onChange={(e) => applyTemplatePreset(e.target.value as PdfTemplateId)}
                  >
                    {PDF_TEMPLATES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.icon} {t.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="saas-field">
                  <span className="micro-label">HEADER STYLE</span>
                  <select
                    className="saas-select"
                    value={resolved.headerStyle}
                    onChange={(e) =>
                      updateSettings({ headerStyle: e.target.value as PdfHeaderStyle })
                    }
                  >
                    {PDF_HEADER_STYLES.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="saas-field">
                  <span className="micro-label">FONT FAMILY</span>
                  <select
                    className="saas-select"
                    value={resolved.fontFamily}
                    onChange={(e) =>
                      updateSettings({ fontFamily: e.target.value as PdfFontFamily })
                    }
                  >
                    {PDF_FONT_FAMILIES.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="saas-field">
                  <span className="micro-label">FONT SIZE</span>
                  <select
                    className="saas-select"
                    value={resolved.fontSizePt}
                    onChange={(e) => updateSettings({ fontSizePt: Number(e.target.value) })}
                  >
                    {[9, 10, 11, 12, 13, 14].map((pt) => (
                      <option key={pt} value={pt}>
                        {pt} pt
                      </option>
                    ))}
                  </select>
                </label>

                <div className="saas-field">
                  <span className="micro-label">COLUMNS</span>
                  <div className="saas-auth-tabs" role="group" aria-label="Column layout">
                    <button
                      type="button"
                      className={`saas-tab-btn ${resolved.columns === 1 ? 'active' : ''}`}
                      onClick={() => updateSettings({ columns: 1 })}
                    >
                      1 Col
                    </button>
                    <button
                      type="button"
                      className={`saas-tab-btn ${resolved.columns === 2 ? 'active' : ''}`}
                      onClick={() => updateSettings({ columns: 2 })}
                    >
                      2 Col
                    </button>
                  </div>
                </div>

                <div className="saas-field">
                  <span className="micro-label">ORIENTATION</span>
                  <div className="saas-auth-tabs" role="group" aria-label="Page orientation">
                    <button
                      type="button"
                      className={`saas-tab-btn ${resolved.orientation === 'portrait' ? 'active' : ''}`}
                      onClick={() => updateSettings({ orientation: 'portrait' })}
                    >
                      Portrait
                    </button>
                    <button
                      type="button"
                      className={`saas-tab-btn ${resolved.orientation === 'landscape' ? 'active' : ''}`}
                      onClick={() => updateSettings({ orientation: 'landscape' })}
                    >
                      Landscape
                    </button>
                  </div>
                </div>
              </div>

              {/* Accent Colors + Inline Formatting + Add Block Row */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="micro-label" style={{ marginRight: '2px' }}>
                    ACCENT:
                  </span>
                  {PDF_ACCENT_PALETTE.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      title={c.label}
                      aria-label={c.label}
                      onClick={() => updateSettings({ accentColor: c.hex })}
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '999px',
                        background: c.hex,
                        border:
                          resolved.accentColor === c.hex
                            ? '2.5px solid #111827'
                            : '1.5px solid rgba(0,0,0,0.18)',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    />
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                  <span className="micro-label" style={{ marginRight: '2px' }}>
                    FORMAT:
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    title="Bold (**text**)"
                    onClick={() => wrapSelectionWith('**', '**')}
                  >
                    <strong>B</strong>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    title="Italic (*text*)"
                    onClick={() => wrapSelectionWith('*', '*')}
                  >
                    <em>I</em>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    title="Underline (__text__)"
                    onClick={() => wrapSelectionWith('__', '__')}
                  >
                    <u>U</u>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    title="Highlight (==text==)"
                    onClick={() => wrapSelectionWith('==', '==')}
                  >
                    Highlight
                  </button>
                </div>
              </div>

              {/* Quick-Insert Block Palette */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginTop: '10px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border-subtle)',
                  alignItems: 'center',
                }}
              >
                <span className="micro-label" style={{ marginRight: '2px' }}>
                  ADD BLOCK:
                </span>
                {(
                  [
                    ['heading', '+ Heading'],
                    ['paragraph', '+ Paragraph'],
                    ['bullets', '+ Bullets'],
                    ['numbered', '+ Numbered'],
                    ['image', '+ Image'],
                    ['quote', '+ Pull Quote'],
                    ['callout', '+ Callout'],
                    ['divider', '+ Divider'],
                    ['cv-entry', '+ CV Entry'],
                    ['table', '+ Table'],
                    ['page-break', '+ Page Break'],
                  ] as [PdfBlockType, string][]
                ).map(([bType, label]) => (
                  <button
                    key={bType}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => insertBlock(bType)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </article>
        )}

        {/* Workspace Split: Live Printable Paper Sheet + Selected Block Inspector */}
        <div className={`saas-pdf-workspace ${isEditable ? 'has-inspector' : ''}`}>
          {/* Printable Paper Sheet */}
          <div className="saas-pdf-paper-shell">
            <article
              className={`saas-pdf-paper ${resolved.orientation === 'landscape' ? 'is-landscape' : ''}`}
              style={{
                fontFamily: fontCss,
                fontSize: `${resolved.fontSizePt}pt`,
              }}
            >
              {/* Header */}
              {resolved.headerStyle === 'dark-banner' ? (
                <header
                  className="saas-pdf-hdr is-dark-banner"
                  style={{ background: resolved.accentColor }}
                >
                  <div className="saas-pdf-hdr-meta" style={{ color: 'rgba(255,255,255,0.82)' }}>
                    {[activeDoc.category, activeDoc.author].filter(Boolean).join(' · ')}
                  </div>
                  <h1 className="saas-pdf-doc-title" style={{ color: '#fff' }}>
                    {activeDoc.title}
                  </h1>
                  {activeDoc.subtitle && (
                    <p className="saas-pdf-doc-sub" style={{ color: 'rgba(255,255,255,0.88)' }}>
                      {activeDoc.subtitle}
                    </p>
                  )}
                </header>
              ) : (
                <div className="saas-pdf-band">
                  <header
                    className={`saas-pdf-hdr is-${resolved.headerStyle}`}
                    style={
                      resolved.headerStyle === 'centered'
                        ? { borderTopColor: resolved.accentColor }
                        : resolved.headerStyle === 'accent-bar'
                          ? { borderLeftColor: resolved.accentColor }
                          : resolved.headerStyle === 'cv-clean'
                            ? { borderBottomColor: resolved.accentColor }
                            : undefined
                    }
                  >
                    <div
                      className="saas-pdf-hdr-meta"
                      style={{
                        color: resolved.accentColor,
                        justifyContent:
                          resolved.headerStyle === 'centered' || resolved.headerStyle === 'academic'
                            ? 'center'
                            : 'flex-start',
                      }}
                    >
                      {[activeDoc.category, activeDoc.author].filter(Boolean).join(' · ')}
                    </div>
                    <h1 className="saas-pdf-doc-title">{activeDoc.title}</h1>
                    {activeDoc.subtitle && (
                      <p className="saas-pdf-doc-sub">{activeDoc.subtitle}</p>
                    )}
                  </header>
                </div>
              )}

              {/* Flow Segments (handles true edge-to-edge full-bleed & 2-col layout cleanly) */}
              {(() => {
                const segments: { kind: 'flow' | 'full-bleed' | 'span'; blocks: PdfBlock[] }[] = [];
                let buf: PdfBlock[] = [];
                const flush = () => {
                  if (buf.length > 0) {
                    segments.push({ kind: 'flow', blocks: buf });
                    buf = [];
                  }
                };
                for (const b of activeDoc.blocks) {
                  if (b.type === 'image' && b.imageSize === 'full-bleed') {
                    flush();
                    segments.push({ kind: 'full-bleed', blocks: [b] });
                  } else if (b.type === 'page-break' || (b.spanFull && resolved.columns === 2)) {
                    flush();
                    segments.push({ kind: 'span', blocks: [b] });
                  } else {
                    buf.push(b);
                  }
                }
                flush();

                return segments.map((seg, sIdx) => (
                  <div
                    key={sIdx}
                    className={
                      seg.kind === 'full-bleed'
                        ? 'saas-pdf-full-bleed-band'
                        : `saas-pdf-band ${seg.kind === 'flow' && resolved.columns === 2 ? 'is-two-col' : ''}`
                    }
                  >
                    {seg.blocks.map((block) => {
                      const isSel = isEditable && selectedBlockId === block.id;
                      const alignStyle: React.CSSProperties = {
                        textAlign: block.align,
                        fontSize: block.fontSizePt ? `${block.fontSizePt}pt` : undefined,
                      };
                      return (
                        <div
                          key={block.id}
                          className={`saas-pdf-block ${isEditable ? 'is-editable' : ''} ${isSel ? 'is-selected' : ''}`}
                          onClick={(e) => {
                            if (!isEditable) return;
                            e.stopPropagation();
                            setSelectedBlockId(block.id);
                          }}
                        >
                          {block.type === 'heading' && (
                            <div
                              style={{
                                ...alignStyle,
                                fontWeight: 700,
                                lineHeight: 1.22,
                                margin: '10px 0 5px',
                                fontSize:
                                  block.fontSizePt
                                    ? `${block.fontSizePt}pt`
                                    : block.level === 1
                                      ? '18pt'
                                      : block.level === 3
                                        ? '11.5pt'
                                        : '13.5pt',
                                color: block.level === 2 ? resolved.accentColor : '#111827',
                              }}
                              dangerouslySetInnerHTML={{
                                __html: formatPdfInlineHtml(block.text || 'Heading'),
                              }}
                            />
                          )}

                          {block.type === 'paragraph' && (
                            <p
                              className={block.dropCap ? 'saas-pdf-dropcap' : undefined}
                              style={{
                                ...alignStyle,
                                margin: '0 0 10px',
                                lineHeight: 1.58,
                                ['--pdf-accent' as string]: resolved.accentColor,
                              }}
                              dangerouslySetInnerHTML={{
                                __html: formatPdfInlineHtml(block.text || ''),
                              }}
                            />
                          )}

                          {block.type === 'bullets' && (
                            <ul style={{ ...alignStyle, margin: '0 0 10px', paddingLeft: '20px' }}>
                              {(block.items || []).map((it, i) => (
                                <li
                                  key={i}
                                  style={{ marginBottom: '3px' }}
                                  dangerouslySetInnerHTML={{ __html: formatPdfInlineHtml(it) }}
                                />
                              ))}
                            </ul>
                          )}

                          {block.type === 'numbered' && (
                            <ol style={{ ...alignStyle, margin: '0 0 10px', paddingLeft: '20px' }}>
                              {(block.items || []).map((it, i) => (
                                <li
                                  key={i}
                                  style={{ marginBottom: '3px' }}
                                  dangerouslySetInnerHTML={{ __html: formatPdfInlineHtml(it) }}
                                />
                              ))}
                            </ol>
                          )}

                          {block.type === 'quote' && (
                            <blockquote
                              style={{
                                ...alignStyle,
                                margin: '10px 0',
                                padding: '9px 13px',
                                borderLeft: `3.5px solid ${resolved.accentColor}`,
                                background: '#f9fafb',
                                fontStyle: 'italic',
                              }}
                            >
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: formatPdfInlineHtml(block.text || ''),
                                }}
                              />
                              {block.subtitle && (
                                <cite
                                  style={{
                                    display: 'block',
                                    marginTop: '4px',
                                    fontStyle: 'normal',
                                    fontSize: '0.82em',
                                    fontWeight: 700,
                                    color: resolved.accentColor,
                                  }}
                                >
                                  — {block.subtitle}
                                </cite>
                              )}
                            </blockquote>
                          )}

                          {block.type === 'callout' && (
                            <aside
                              style={{
                                ...alignStyle,
                                margin: '10px 0',
                                padding: '10px 13px',
                                borderLeft: `4px solid ${resolved.accentColor}`,
                                background: '#f8fafc',
                                borderRadius: '0 6px 6px 0',
                              }}
                            >
                              {block.title && (
                                <div
                                  style={{
                                    fontFamily: 'system-ui, sans-serif',
                                    fontSize: '8.5pt',
                                    fontWeight: 800,
                                    letterSpacing: '0.06em',
                                    textTransform: 'uppercase',
                                    color: resolved.accentColor,
                                    marginBottom: '4px',
                                  }}
                                >
                                  {block.title}
                                </div>
                              )}
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: formatPdfInlineHtml(block.text || ''),
                                }}
                              />
                            </aside>
                          )}

                          {block.type === 'divider' && (
                            <hr
                              style={{
                                border: 'none',
                                margin: '12px 0',
                                borderTop:
                                  block.dividerStyle === 'double'
                                    ? '3px double #a1a1aa'
                                    : block.dividerStyle === 'dotted'
                                      ? '1.5px dotted #a1a1aa'
                                      : block.dividerStyle === 'accent-short'
                                        ? `3px solid ${resolved.accentColor}`
                                        : '1px solid #d4d4d8',
                                width: block.dividerStyle === 'accent-short' ? '64px' : '100%',
                              }}
                            />
                          )}

                          {block.type === 'cv-entry' && (
                            <div style={{ marginBottom: '10px' }}>
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'baseline',
                                  gap: '8px',
                                }}
                              >
                                <div>
                                  <strong style={{ color: '#111827' }}>{block.title}</strong>
                                  {block.subtitle && (
                                    <div
                                      style={{
                                        color: resolved.accentColor,
                                        fontWeight: 600,
                                        fontSize: '0.92em',
                                      }}
                                    >
                                      {block.subtitle}
                                    </div>
                                  )}
                                </div>
                                {block.meta && (
                                  <span style={{ fontSize: '0.85em', color: '#52525b' }}>
                                    {block.meta}
                                  </span>
                                )}
                              </div>
                              {block.text && (
                                <p
                                  style={{ margin: '4px 0 0' }}
                                  dangerouslySetInnerHTML={{
                                    __html: formatPdfInlineHtml(block.text),
                                  }}
                                />
                              )}
                            </div>
                          )}

                          {block.type === 'table' && (
                            <div style={{ margin: '10px 0' }}>
                              {block.title && (
                                <div
                                  style={{
                                    fontSize: '9pt',
                                    fontWeight: 700,
                                    marginBottom: '4px',
                                    color: '#374151',
                                  }}
                                >
                                  {block.title}
                                </div>
                              )}
                              <table className="saas-pdf-preview-table">
                                {block.columns && block.columns.length > 0 && (
                                  <thead>
                                    <tr>
                                      {block.columns.map((c, i) => (
                                        <th
                                          key={i}
                                          style={{ background: resolved.accentColor, color: '#fff' }}
                                        >
                                          {c}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                )}
                                <tbody>
                                  {(block.rows || []).map((r, rIdx) => (
                                    <tr key={rIdx}>
                                      {r.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          dangerouslySetInnerHTML={{
                                            __html: formatPdfInlineHtml(cell),
                                          }}
                                        />
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {block.type === 'image' && (
                            <figure
                              className={`saas-pdf-fig is-${block.imageSize || 'large'}`}
                              style={alignStyle}
                            >
                              {block.imageUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={block.imageUrl}
                                  alt={block.title || block.caption || 'Document visual'}
                                />
                              ) : (
                                <div className="saas-pdf-img-ph">
                                  <strong>{block.title || 'Photo Slot'}</strong>
                                  <span>
                                    {block.imageDescription ||
                                      'Select this block to upload a photo from your computer.'}
                                  </span>
                                  <span className="saas-pdf-size-pill">
                                    {(block.imageSize || 'large').toUpperCase()}
                                  </span>
                                </div>
                              )}
                              {block.caption && (
                                <figcaption
                                  className="saas-pdf-figcap"
                                  dangerouslySetInnerHTML={{
                                    __html: formatPdfInlineHtml(block.caption),
                                  }}
                                />
                              )}
                            </figure>
                          )}

                          {block.type === 'page-break' && (
                            <div className="saas-pdf-pagebreak-bar">
                              <span>— PAGE BREAK —</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ));
              })()}
            </article>
          </div>

          {/* Right-Side Document & Selected Block Inspector */}
          {isEditable && (
            <aside className="saas-pdf-inspector">
              {/* Document Metadata Card */}
              <article className="paper-card">
                <div className="card-band">
                  <span className="micro-label">DOCUMENT DETAILS</span>
                </div>
                <div className="card-body" style={{ padding: '12px 14px' }}>
                  <div className="saas-form" style={{ gap: '10px' }}>
                    <label className="saas-field">
                      <span className="micro-label">TITLE</span>
                      <input
                        type="text"
                        className="saas-input"
                        value={activeDoc.title}
                        onChange={(e) => {
                          pushUndo('doc-title');
                          setActiveDoc((p) => (p ? { ...p, title: e.target.value } : p));
                        }}
                      />
                    </label>
                    <label className="saas-field">
                      <span className="micro-label">SUBTITLE / DECK</span>
                      <input
                        type="text"
                        className="saas-input"
                        value={activeDoc.subtitle}
                        onChange={(e) => {
                          pushUndo('doc-subtitle');
                          setActiveDoc((p) => (p ? { ...p, subtitle: e.target.value } : p));
                        }}
                      />
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <label className="saas-field">
                        <span className="micro-label">AUTHOR</span>
                        <input
                          type="text"
                          className="saas-input"
                          value={activeDoc.author}
                          onChange={(e) => {
                            pushUndo('doc-author');
                            setActiveDoc((p) => (p ? { ...p, author: e.target.value } : p));
                          }}
                        />
                      </label>
                      <label className="saas-field">
                        <span className="micro-label">CATEGORY</span>
                        <input
                          type="text"
                          className="saas-input"
                          value={activeDoc.category}
                          onChange={(e) => {
                            pushUndo('doc-cat');
                            setActiveDoc((p) => (p ? { ...p, category: e.target.value } : p));
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </article>

              {/* Selected Block Editor Card */}
              <article className="paper-card">
                <div className="card-band">
                  <span className="micro-label">
                    {selectedBlock
                      ? `EDIT BLOCK · ${selectedBlock.type.toUpperCase()}`
                      : 'SELECT ANY BLOCK ON THE PAGE'}
                  </span>
                  {selectedBlock && (
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="Move up"
                        onClick={() => moveBlock(selectedBlock.id, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="Move down"
                        onClick={() => moveBlock(selectedBlock.id, 1)}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="Duplicate block"
                        onClick={() => duplicateBlock(selectedBlock.id)}
                      >
                        ⧉
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm saas-btn-danger"
                        title="Delete block"
                        disabled={activeDoc.blocks.length <= 1}
                        onClick={() => deleteBlock(selectedBlock.id)}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                {selectedBlock ? (
                  <div className="card-body" style={{ padding: '12px 14px' }}>
                    <div className="saas-form" style={{ gap: '10px' }}>
                      {selectedBlock.type === 'heading' && (
                        <>
                          <label className="saas-field">
                            <span className="micro-label">HEADING LEVEL</span>
                            <select
                              className="saas-select"
                              value={selectedBlock.level || 2}
                              onChange={(e) =>
                                updateBlock(selectedBlock.id, {
                                  level: Number(e.target.value) as 1 | 2 | 3,
                                })
                              }
                            >
                              <option value={1}>H1 — Major Title</option>
                              <option value={2}>H2 — Section Heading</option>
                              <option value={3}>H3 — Subheading</option>
                            </select>
                          </label>
                          <label className="saas-field">
                            <span className="micro-label">HEADING TEXT</span>
                            <textarea
                              ref={activeTextareaRef}
                              className="saas-textarea"
                              style={{ minHeight: '64px' }}
                              value={selectedBlock.text || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { text: e.target.value },
                                  `txt:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                        </>
                      )}

                      {selectedBlock.type === 'paragraph' && (
                        <>
                          <label className="saas-field">
                            <span className="micro-label">PARAGRAPH TEXT</span>
                            <textarea
                              ref={activeTextareaRef}
                              className="saas-textarea"
                              style={{ minHeight: '120px' }}
                              value={selectedBlock.text || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { text: e.target.value },
                                  `txt:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px' }}>
                            <input
                              type="checkbox"
                              checked={Boolean(selectedBlock.dropCap)}
                              onChange={(e) =>
                                updateBlock(selectedBlock.id, { dropCap: e.target.checked })
                              }
                            />
                            Enable Editorial Drop-Cap First Letter
                          </label>
                        </>
                      )}

                      {(selectedBlock.type === 'bullets' || selectedBlock.type === 'numbered') && (
                        <label className="saas-field">
                          <span className="micro-label">LIST ITEMS (ONE PER LINE)</span>
                          <textarea
                            className="saas-textarea"
                            style={{ minHeight: '120px' }}
                            value={(selectedBlock.items || []).join('\n')}
                            onChange={(e) =>
                              updateBlock(
                                selectedBlock.id,
                                { items: e.target.value.split('\n') },
                                `items:${selectedBlock.id}`
                              )
                            }
                          />
                        </label>
                      )}

                      {selectedBlock.type === 'quote' && (
                        <>
                          <label className="saas-field">
                            <span className="micro-label">QUOTE TEXT</span>
                            <textarea
                              ref={activeTextareaRef}
                              className="saas-textarea"
                              style={{ minHeight: '88px' }}
                              value={selectedBlock.text || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { text: e.target.value },
                                  `txt:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label className="saas-field">
                            <span className="micro-label">ATTRIBUTION</span>
                            <input
                              type="text"
                              className="saas-input"
                              value={selectedBlock.subtitle || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { subtitle: e.target.value },
                                  `sub:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                        </>
                      )}

                      {selectedBlock.type === 'callout' && (
                        <>
                          <label className="saas-field">
                            <span className="micro-label">CALLOUT LABEL</span>
                            <input
                              type="text"
                              className="saas-input"
                              value={selectedBlock.title || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { title: e.target.value },
                                  `title:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label className="saas-field">
                            <span className="micro-label">CALLOUT BODY</span>
                            <textarea
                              ref={activeTextareaRef}
                              className="saas-textarea"
                              style={{ minHeight: '96px' }}
                              value={selectedBlock.text || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { text: e.target.value },
                                  `txt:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                        </>
                      )}

                      {selectedBlock.type === 'divider' && (
                        <label className="saas-field">
                          <span className="micro-label">LINE STYLE</span>
                          <select
                            className="saas-select"
                            value={selectedBlock.dividerStyle || 'solid'}
                            onChange={(e) =>
                              updateBlock(selectedBlock.id, {
                                dividerStyle: e.target.value as PdfBlock['dividerStyle'],
                              })
                            }
                          >
                            <option value="solid">Solid Horizontal Line</option>
                            <option value="double">Editorial Double Rule</option>
                            <option value="dotted">Subtle Dotted Line</option>
                            <option value="accent-short">Short Accent Bar</option>
                          </select>
                        </label>
                      )}

                      {selectedBlock.type === 'cv-entry' && (
                        <>
                          <label className="saas-field">
                            <span className="micro-label">ROLE / DEGREE</span>
                            <input
                              type="text"
                              className="saas-input"
                              value={selectedBlock.title || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { title: e.target.value },
                                  `title:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label className="saas-field">
                            <span className="micro-label">ORGANIZATION</span>
                            <input
                              type="text"
                              className="saas-input"
                              value={selectedBlock.subtitle || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { subtitle: e.target.value },
                                  `sub:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label className="saas-field">
                            <span className="micro-label">DATES / LOCATION</span>
                            <input
                              type="text"
                              className="saas-input"
                              value={selectedBlock.meta || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { meta: e.target.value },
                                  `meta:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label className="saas-field">
                            <span className="micro-label">SUMMARY</span>
                            <textarea
                              ref={activeTextareaRef}
                              className="saas-textarea"
                              style={{ minHeight: '78px' }}
                              value={selectedBlock.text || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { text: e.target.value },
                                  `txt:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                        </>
                      )}

                      {selectedBlock.type === 'table' && (
                        <>
                          <label className="saas-field">
                            <span className="micro-label">TABLE TITLE</span>
                            <input
                              type="text"
                              className="saas-input"
                              value={selectedBlock.title || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { title: e.target.value },
                                  `title:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label className="saas-field">
                            <span className="micro-label">COLUMNS (SEPARATED BY | )</span>
                            <input
                              type="text"
                              className="saas-input"
                              value={(selectedBlock.columns || []).join(' | ')}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  {
                                    columns: e.target.value.split('|').map((s) => s.trim()),
                                  },
                                  `cols:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label className="saas-field">
                            <span className="micro-label">ROWS (ONE LINE PER ROW, CELLS BY | )</span>
                            <textarea
                              className="saas-textarea"
                              style={{ minHeight: '100px' }}
                              value={(selectedBlock.rows || []).map((r) => r.join(' | ')).join('\n')}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  {
                                    rows: e.target.value
                                      .split('\n')
                                      .filter((l) => l.trim().length > 0)
                                      .map((l) => l.split('|').map((c) => c.trim())),
                                  },
                                  `rows:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                        </>
                      )}

                      {selectedBlock.type === 'image' && (
                        <>
                          <div className="saas-field">
                            <span className="micro-label">UPLOAD PHOTO FROM COMPUTER</span>
                            <label
                              className="btn btn-primary btn-sm"
                              style={{ cursor: 'pointer', textAlign: 'center' }}
                            >
                              {selectedBlock.imageUrl ? 'Replace Photo' : 'Upload Photo'}
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) void handleUploadBlockImage(selectedBlock.id, f);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {selectedBlock.imageUrl && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                style={{ marginTop: '4px' }}
                                onClick={() => updateBlock(selectedBlock.id, { imageUrl: '' })}
                              >
                                Remove Photo
                              </button>
                            )}
                          </div>

                          <label className="saas-field">
                            <span className="micro-label">IMAGE SIZE &amp; BLEED</span>
                            <select
                              className="saas-select"
                              value={selectedBlock.imageSize || 'large'}
                              onChange={(e) =>
                                updateBlock(selectedBlock.id, {
                                  imageSize: e.target.value as PdfImageSize,
                                })
                              }
                            >
                              {PDF_IMAGE_SIZES.map((sz) => (
                                <option key={sz.id} value={sz.id}>
                                  {sz.label}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="saas-field">
                            <span className="micro-label">CAPTION (PRINTED BELOW IMAGE)</span>
                            <textarea
                              className="saas-textarea"
                              style={{ minHeight: '64px' }}
                              value={selectedBlock.caption || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { caption: e.target.value },
                                  `cap:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>

                          <label className="saas-field">
                            <span className="micro-label">SLOT DESCRIPTION / ART NOTE</span>
                            <input
                              type="text"
                              className="saas-input"
                              value={selectedBlock.imageDescription || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { imageDescription: e.target.value },
                                  `desc:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                        </>
                      )}

                      {/* Common Alignment & 2-Column Span Controls */}
                      {selectedBlock.type !== 'page-break' && selectedBlock.type !== 'divider' && (
                        <div
                          style={{
                            paddingTop: '8px',
                            borderTop: '1px solid var(--border-subtle)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                          }}
                        >
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            <label className="saas-field">
                              <span className="micro-label">ALIGNMENT</span>
                              <select
                                className="saas-select"
                                value={selectedBlock.align || 'left'}
                                onChange={(e) =>
                                  updateBlock(selectedBlock.id, {
                                    align: e.target.value as PdfBlock['align'],
                                  })
                                }
                              >
                                <option value="left">Left</option>
                                <option value="center">Center</option>
                                <option value="right">Right</option>
                                <option value="justify">Justify</option>
                              </select>
                            </label>
                            <label className="saas-field">
                              <span className="micro-label">BLOCK SIZE (PT)</span>
                              <input
                                type="number"
                                min={8}
                                max={36}
                                placeholder="Default"
                                className="saas-input"
                                value={selectedBlock.fontSizePt ?? ''}
                                onChange={(e) =>
                                  updateBlock(selectedBlock.id, {
                                    fontSizePt: e.target.value ? Number(e.target.value) : undefined,
                                  })
                                }
                              />
                            </label>
                          </div>

                          {resolved.columns === 2 &&
                            !(
                              selectedBlock.type === 'image' &&
                              selectedBlock.imageSize === 'full-bleed'
                            ) && (
                              <label
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  fontSize: '12.5px',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(selectedBlock.spanFull)}
                                  onChange={(e) =>
                                    updateBlock(selectedBlock.id, { spanFull: e.target.checked })
                                  }
                                />
                                Span across both columns (Full Width)
                              </label>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="card-body">
                    <p className="saas-muted" style={{ fontSize: '13px', margin: 0 }}>
                      Click any block on the paper preview to edit its text, upload photos, or
                      adjust alignment and sizing.
                    </p>
                  </div>
                )}
              </article>
            </aside>
          )}
        </div>
      </div>
    );
  }

  // ===================== VIEW: IMPORT JSON + PHOTO SLOTS =====================
  if (canCreate && view === 'import') {
    return (
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">AI DOCUMENT GENERATOR · JSON IMPORT &amp; PHOTO SLOTS</span>
            <h2 className="panel-title" style={{ margin: '2px 0 0' }}>
              Import PDF Document JSON
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                void navigator.clipboard.writeText(PDF_CREATOR_GENERATOR_PROMPT);
                setPromptCopied(true);
                window.setTimeout(() => setPromptCopied(false), 1800);
              }}
            >
              {promptCopied ? '✓ Prompt Copied' : 'Copy AI Prompt'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => downloadText('pdf-creator-ai-prompt.txt', PDF_CREATOR_GENERATOR_PROMPT)}
            >
              ↓ Download AI Prompt
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setView('list')}
            >
              ← Back to PDF Studio
            </button>
          </div>
        </div>

        <div className="card-body">
          <div className="saas-form">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <span className="micro-label">PASTE AI-GENERATED DOCUMENT JSON OR UPLOAD .JSON FILE</span>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                Upload .json File
                <input
                  type="file"
                  accept=".json,application/json"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const txt = await f.text();
                    setRawJson(txt);
                    setImportImageOverrides({});
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <textarea
              className="saas-textarea"
              style={{ minHeight: '210px', fontFamily: 'ui-monospace, monospace', fontSize: '12px' }}
              placeholder='Paste the JSON returned by your AI chat here ({ "title": "...", "template": "magazine", "blocks": [...] })'
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                setImportError(null);
              }}
            />

            {importError && <div className="saas-alert saas-alert-error">{importError}</div>}
            {parsedImport && !parsedImport.ok && (
              <div className="saas-alert saas-alert-error">{parsedImport.error}</div>
            )}

            {parsedImport && parsedImport.ok && (
              <div
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '10px',
                  padding: '14px',
                  background: 'var(--bg-soft, #fafaf8)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <span className="micro-label">VALIDATED DOCUMENT PREVIEW</span>
                    <strong style={{ display: 'block', fontSize: '15px' }}>{parsedImport.title}</strong>
                    <span className="saas-muted" style={{ fontSize: '12.5px' }}>
                      {getPdfTemplate(parsedImport.template).icon}{' '}
                      {getPdfTemplate(parsedImport.template).label} · {parsedImport.blocks.length}{' '}
                      blocks · {importImageSlots.length} photo slot(s)
                    </span>
                  </div>
                </div>

                {/* Detected Photo Upload Slots */}
                {importImageSlots.length > 0 && (
                  <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                    <span className="micro-label" style={{ display: 'block', marginBottom: '8px' }}>
                      DETECTED PHOTO SLOTS — UPLOAD IMAGES NOW (OPTIONAL, CAN ALSO EDIT LATER)
                    </span>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: '10px',
                      }}
                    >
                      {importImageSlots.map((slot) => {
                        const ov = importImageOverrides[slot.id] || {};
                        const effectiveUrl = ov.imageUrl ?? slot.imageUrl ?? '';
                        const effectiveSize = ov.imageSize ?? slot.imageSize ?? 'large';
                        return (
                          <div
                            key={slot.id}
                            style={{
                              border: '1px solid var(--border-subtle)',
                              borderRadius: '8px',
                              padding: '10px',
                              background: '#fff',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '8px',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
                              <strong style={{ fontSize: '13px' }}>{slot.title || slot.id}</strong>
                              <span className="saas-tag">{effectiveSize}</span>
                            </div>
                            {slot.imageDescription && (
                              <p className="saas-muted" style={{ fontSize: '12px', margin: 0 }}>
                                {slot.imageDescription}
                              </p>
                            )}
                            {effectiveUrl && (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={effectiveUrl}
                                alt={slot.title || 'Uploaded preview'}
                                style={{
                                  width: '100%',
                                  height: '110px',
                                  objectFit: 'cover',
                                  borderRadius: '6px',
                                }}
                              />
                            )}
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', flex: 1, textAlign: 'center' }}>
                                {effectiveUrl ? 'Replace Photo' : 'Upload Photo'}
                                <input
                                  type="file"
                                  accept="image/*"
                                  style={{ display: 'none' }}
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (!f) return;
                                    try {
                                      const dataUrl = await compressPdfImageFile(f, 1600, 0.86);
                                      setImportImageOverrides((prev) => ({
                                        ...prev,
                                        [slot.id]: { ...prev[slot.id], imageUrl: dataUrl },
                                      }));
                                    } catch (err) {
                                      onBanner({
                                        type: 'error',
                                        text:
                                          err instanceof Error
                                            ? err.message
                                            : 'Could not read image.',
                                      });
                                    }
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              <select
                                className="saas-select"
                                style={{ width: '120px' }}
                                value={effectiveSize}
                                onChange={(e) =>
                                  setImportImageOverrides((prev) => ({
                                    ...prev,
                                    [slot.id]: {
                                      ...prev[slot.id],
                                      imageSize: e.target.value as PdfImageSize,
                                    },
                                  }))
                                }
                              >
                                <option value="small">Small</option>
                                <option value="medium">Medium</option>
                                <option value="large">Large</option>
                                <option value="full-bleed">Full Bleed</option>
                              </select>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', marginTop: '14px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={importing}
                    onClick={() => handleImportSubmit('draft')}
                  >
                    {importing ? 'Importing…' : 'Save Private Draft & Open Editor'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={importing}
                    onClick={() => handleImportSubmit('published')}
                  >
                    {importing ? 'Posting…' : 'Post to My Page & Open Editor'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }

  // ===================== VIEW: DOCUMENTS DIRECTORY =====================
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <article className="paper-card">
        <div className="card-band">
          <div>
            <span className="micro-label">
              {canCreate ? 'MY PRIVATE PDF STUDIO · EDITORIAL & RESEARCH PUBLISHER' : 'PUBLISHED PDF POSTS · READ-ONLY VIEWER'}
            </span>
            <h2 className="panel-title" style={{ margin: '2px 0 0' }}>
              PDF Creator ({documents.length})
            </h2>
          </div>

          {canCreate && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => downloadText('pdf-creator-ai-prompt.txt', PDF_CREATOR_GENERATOR_PROMPT)}
              >
                ↓ PDF Prompt
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setView('import')}
              >
                + Import JSON
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={creatingTemplate !== null}
                onClick={() => handleCreateFromTemplate('magazine')}
              >
                {creatingTemplate ? 'Creating…' : '+ New Document'}
              </button>
            </div>
          )}
        </div>

        {/* Template Quick-Start Strip (Admin & Instructor only) */}
        {canCreate && (
          <div
            className="card-body"
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid var(--border-subtle)',
              background: 'var(--bg-soft, #fafaf8)',
            }}
          >
            <span className="micro-label" style={{ display: 'block', marginBottom: '8px' }}>
              START FROM A TEMPLATED STYLE
            </span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {PDF_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={creatingTemplate !== null}
                  title={t.description}
                  onClick={() => handleCreateFromTemplate(t.id)}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="card-body">
          <div className="saas-filter-row" style={{ marginBottom: '12px' }}>
            <input
              type="search"
              className="saas-input saas-filter-search"
              placeholder="Search PDFs by title, subtitle, category, or author…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              className="saas-select saas-filter-select"
              value={templateFilter}
              onChange={(e) => {
                setTemplateFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Templates</option>
              {PDF_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.icon} {t.label}
                </option>
              ))}
            </select>
          </div>

          {pagedDocs.length === 0 ? (
            <p className="saas-muted" style={{ padding: '18px 0', margin: 0 }}>
              {canCreate
                ? 'No PDF documents yet. Click any template above or "+ Import JSON" to create your first magazine, booklet, research paper, or CV.'
                : 'No published PDF documents are available yet.'}
            </p>
          ) : (
            <div className="saas-table-wrap">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Template</th>
                    <th>Layout</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedDocs.map((doc) => {
                    const preset = getPdfTemplate(doc.template);
                    const s = resolvePdfSettings(doc.template, doc.doc_settings);
                    const owns = canCreate && doc.created_by === currentUserId;
                    return (
                      <tr key={doc.id}>
                        <td>
                          <strong style={{ display: 'block' }}>{doc.title}</strong>
                          <span className="saas-muted" style={{ fontSize: '12px' }}>
                            {doc.subtitle || doc.category} · {(doc.blocks || []).length} blocks
                          </span>
                        </td>
                        <td>
                          <span className="saas-tag">
                            {preset.icon} {preset.label}
                          </span>
                        </td>
                        <td>
                          <span className="saas-muted" style={{ fontSize: '12.5px' }}>
                            {s.columns}-Col · {s.orientation === 'landscape' ? 'Landscape' : 'Portrait'}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`saas-status-pill ${doc.status === 'published' ? 'is-published' : 'is-draft'}`}
                          >
                            {doc.status === 'published' ? 'Posted' : 'Draft'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => openDocument(doc, !owns)}
                            >
                              {owns ? 'Edit' : 'View'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              title="Download Print-Ready PDF"
                              onClick={() => openPdfDocumentPrint(doc)}
                            >
                              ↓ PDF
                            </button>
                            {owns && (
                              <button
                                type="button"
                                className="btn btn-sm saas-btn-danger"
                                disabled={busyId === doc.id}
                                title="Delete document"
                                onClick={() => handleDeleteDoc(doc)}
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="saas-pagination" style={{ marginTop: '12px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Prev
              </button>
              <span className="micro-label">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
