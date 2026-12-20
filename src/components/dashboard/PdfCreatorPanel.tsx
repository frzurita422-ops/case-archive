'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import 'katex/dist/katex.min.css';
import { sanitizeAndParseAiJson } from '@/lib/caseParser';
import { downloadText } from '@/lib/formatters';
import {
  compressPdfImageFile,
  formatPdfInlineHtml,
  getPdfFontCss,
  getPdfTemplate,
  LATEX_SNIPPETS,
  openPdfDocumentPrint,
  PDF_ACCENT_PALETTE,
  PDF_CREATOR_GENERATOR_PROMPT,
  PDF_FONT_FAMILIES,
  PDF_HEADER_STYLES,
  PDF_IMAGE_SIZES,
  PDF_TEMPLATES,
  renderLatexSafe,
  resolvePdfSettings,
  splitBlocksIntoPages,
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

function nowMs(): number {
  return Date.now();
}

function createBlockId(): string {
  return `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function cloneBlocks(blocks: PdfBlock[]): PdfBlock[] {
  return blocks.map((b) => ({
    ...b,
    items: b.items ? [...b.items] : undefined,
    columns: b.columns ? [...b.columns] : undefined,
    rows: b.rows ? b.rows.map((r) => [...r]) : undefined,
  }));
}

function AutoGrowTextarea({
  value,
  onChange,
  onFocus,
  onKeyDown,
  placeholder,
  className,
  style,
  autoFocus,
  isActiveFormatTarget,
}: {
  value: string;
  onChange: (val: string) => void;
  onFocus?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  autoFocus?: boolean;
  isActiveFormatTarget?: boolean;
}) {
  const innerRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(24, el.scrollHeight)}px`;
  }, [value]);

  useEffect(() => {
    if (autoFocus && innerRef.current) {
      innerRef.current.focus();
      const len = innerRef.current.value.length;
      innerRef.current.setSelectionRange(len, len);
    }
  }, [autoFocus]);

  return (
    <textarea
      ref={innerRef}
      rows={1}
      data-pdf-active-textarea={isActiveFormatTarget ? 'true' : undefined}
      className={`saas-pdf-inline-textarea ${className || ''}`}
      style={style}
      value={value}
      placeholder={placeholder}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      onChange={(e) => {
        onChange(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${Math.max(24, e.target.scrollHeight)}px`;
      }}
    />
  );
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
        text: 'Write your paragraph here. Supports **bold**, *italic*, __underline__, ==highlight==, and inline LaTeX like $f(x) = x^2 + 1$.',
      };
    case 'formula':
      return {
        id,
        type: 'formula',
        title: '(1)',
        boxed: false,
        text: '\\int_{0}^{\\infty} f(t)\\,e^{-st}\\,dt = F(s)',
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
        text: 'Summarize an important theorem, abstract, or executive note in this highlighted callout box.',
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
  const [stylePanelOpen, setStylePanelOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [activeDocPage, setActiveDocPage] = useState(1);
  const [showAllPages, setShowAllPages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [undoStack, setUndoStack] = useState<PdfUndoSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<PdfUndoSnapshot[]>([]);
  const [lastTypingUndo, setLastTypingUndo] = useState<{ key: string; ts: number }>({
    key: '',
    ts: 0,
  });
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
          if (typeof b.boxed === 'boolean') block.boxed = b.boxed;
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
    setSelectedBlockId(doc.blocks?.find((b) => b.type !== 'page-break')?.id || null);
    setActiveDocPage(1);
    setShowAllPages(false);
    setStylePanelOpen(false);
    setUndoStack([]);
    setRedoStack([]);
    setLastTypingUndo({ key: '', ts: 0 });
    setPreviewOnly(forcePreview || !canCreate || doc.created_by !== currentUserId);
    setView('editor');
  };

  const pushUndo = (typingKey?: string) => {
    if (!activeDoc) return;
    if (typingKey) {
      const now = nowMs();
      if (lastTypingUndo.key === typingKey && now - lastTypingUndo.ts < 1200) {
        setLastTypingUndo({ key: typingKey, ts: now });
        return;
      }
      setLastTypingUndo({ key: typingKey, ts: now });
    } else {
      setLastTypingUndo({ key: '', ts: 0 });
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
    setLastTypingUndo({ key: '', ts: 0 });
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
    setLastTypingUndo({ key: '', ts: 0 });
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
        templateId === 'math-guide'
          ? [
              {
                id: 'b1',
                type: 'callout',
                title: 'OBJECTIVES',
                text: 'Vectors in $\\mathbb{R}^n$ and $\\mathbb{C}^n$, inner products, orthogonal projections, and improper integrals.',
              },
              { id: 'b2', type: 'heading', level: 2, text: '1. Worked Example — Unit Vectors & Projections' },
              {
                id: 'b3',
                type: 'paragraph',
                text: 'Let $\\mathbf{v} = (a, b, c) \\in \\mathbb{R}^3$ be a non-zero vector. Its normalized unit vector $\\mathbf{u}$ is given by:',
              },
              {
                id: 'b4',
                type: 'formula',
                title: '(1)',
                boxed: true,
                text: '\\mathbf{u} = \\frac{\\mathbf{v}}{\\|\\mathbf{v}\\|} = \\left(\\frac{a}{\\sqrt{a^2+b^2+c^2}}, \\frac{b}{\\sqrt{a^2+b^2+c^2}}, \\frac{c}{\\sqrt{a^2+b^2+c^2}}\\right)',
              },
              { id: 'pb1', type: 'page-break' },
              { id: 'b5', type: 'heading', level: 2, text: '2. Practice Problem Set' },
              {
                id: 'b6',
                type: 'numbered',
                items: [
                  'Evaluate the improper integral $\\int_0^\\infty x e^{-x^2}\\,dx$ and determine convergence.',
                  'Find the angle $\\theta$ between $\\mathbf{a} = (4,-3,-2)$ and $\\mathbf{b} = (-1,2,5)$ using $\\cos\\theta = \\frac{\\mathbf{a}\\cdot\\mathbf{b}}{\\|\\mathbf{a}\\|\\|\\mathbf{b}\\|}$.',
                ],
              },
            ]
          : templateId === 'cv'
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
                    text: 'Introduce the core problem statement and formal objective $\\mathcal{L}(\\theta) = \\sum_{i=1}^n \\ell(y_i, \\hat{y}_i)$.',
                  },
                  { id: 'pb1', type: 'page-break' },
                  { id: 'b4', type: 'heading', level: 2, text: '2. Empirical Benchmarks' },
                  {
                    id: 'b5',
                    type: 'table',
                    title: 'Table 1. Comparative Benchmarks',
                    spanFull: true,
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
                    text: 'Begin your story with a vivid opening scene. Use **bold**, *italic*, __underline__, ==highlight==, and $LaTeX$ anywhere.',
                  },
                  { id: 'pb1', type: 'page-break' },
                  { id: 'b3', type: 'heading', level: 2, text: 'Page 2: Feature Deep Dive' },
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

  const handleQuickTogglePost = async (doc: PdfDocumentRow) => {
    setBusyId(doc.id);
    try {
      const nextStatus = doc.status === 'published' ? 'draft' : 'published';
      const res = await fetch('/api/pdf-documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: doc.id, status: nextStatus }),
      });
      if (!res.ok) {
        const j = await res.json();
        onBanner({ type: 'error', text: j.error || 'Could not update status.' });
        return;
      }
      onBanner({
        type: 'ok',
        text:
          nextStatus === 'published'
            ? `Posted "${doc.title}" to your saved PDF page.`
            : `Moved "${doc.title}" back to Private Draft.`,
      });
      await onRefresh();
    } finally {
      setBusyId(null);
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

    if (type === 'page-break') {
      const starterP = makeDefaultBlock('paragraph');
      const idx = selectedBlockId ? blocks.findIndex((b) => b.id === selectedBlockId) : -1;
      if (idx >= 0) {
        blocks.splice(idx + 1, 0, newBlock, starterP);
      } else {
        blocks.push(newBlock, starterP);
      }
      const nextPages = splitBlocksIntoPages(blocks);
      const targetPage = nextPages.findIndex((p) => p.blocks.some((b) => b.id === starterP.id)) + 1;
      setActiveDoc({ ...activeDoc, blocks });
      setSelectedBlockId(starterP.id);
      if (targetPage > 0) setActiveDocPage(targetPage);
      return;
    }

    const idx = selectedBlockId ? blocks.findIndex((b) => b.id === selectedBlockId) : -1;
    if (idx >= 0) {
      blocks.splice(idx + 1, 0, newBlock);
    } else {
      blocks.push(newBlock);
    }
    setActiveDoc({ ...activeDoc, blocks });
    setSelectedBlockId(newBlock.id);
  };

  const handleAddParagraphOnPage = (pageNumber: number) => {
    if (!activeDoc) return;
    pushUndo();
    const newPara: PdfBlock = {
      id: createBlockId(),
      type: 'paragraph',
      text: '',
    };
    const pages = splitBlocksIntoPages(activeDoc.blocks);
    const slice = pages[pageNumber - 1];
    const nextBlocks = [...activeDoc.blocks];
    if (slice?.breakBlockId) {
      const brIdx = nextBlocks.findIndex((b) => b.id === slice.breakBlockId);
      if (brIdx >= 0) {
        nextBlocks.splice(brIdx, 0, newPara);
      } else {
        nextBlocks.push(newPara);
      }
    } else {
      nextBlocks.push(newPara);
    }
    setActiveDoc({ ...activeDoc, blocks: nextBlocks });
    setSelectedBlockId(newPara.id);
  };

  const handleAddNewPageAtEnd = () => {
    if (!activeDoc) return;
    pushUndo();
    const pb = makeDefaultBlock('page-break');
    const heading = {
      ...makeDefaultBlock('heading'),
      text: `Page ${splitBlocksIntoPages(activeDoc.blocks).length + 1} Section`,
    };
    const para = makeDefaultBlock('paragraph');
    const nextBlocks = [...activeDoc.blocks, pb, heading, para];
    const nextPages = splitBlocksIntoPages(nextBlocks);
    setActiveDoc({ ...activeDoc, blocks: nextBlocks });
    setActiveDocPage(nextPages.length);
    setSelectedBlockId(heading.id);
  };

  const handleRemovePageBreak = (breakBlockId: string) => {
    if (!activeDoc) return;
    pushUndo();
    const nextBlocks = activeDoc.blocks.filter((b) => b.id !== breakBlockId);
    const nextPages = splitBlocksIntoPages(nextBlocks);
    setActiveDoc({ ...activeDoc, blocks: nextBlocks });
    setActiveDocPage((p) => Math.min(p, nextPages.length));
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
    const el =
      (typeof document !== 'undefined'
        ? document.querySelector<HTMLTextAreaElement>('textarea[data-pdf-active-textarea="true"]')
        : null) || activeTextareaRef.current;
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
    const docPages = splitBlocksIntoPages(activeDoc.blocks);
    const safeDocPage = Math.max(1, Math.min(activeDocPage, docPages.length));
    const visiblePages = showAllPages ? docPages : [docPages[safeDocPage - 1]];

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
                ← Back
              </button>
              <div>
                <span className="micro-label">
                  PDF CREATOR · {getPdfTemplate(activeDoc.template).label.toUpperCase()} ·{' '}
                  {docPages.length} PAGE{docPages.length === 1 ? '' : 'S'} ·{' '}
                  {activeDoc.status === 'published' ? 'POSTED' : 'DRAFT'}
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
                  {previewOnly ? '✏️ Edit' : '👁 Preview'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => openPdfDocumentPrint(activeDoc)}
              >
                ↓ PDF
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
                    {activeDoc.status === 'published' ? '✓ Posted' : 'Post to My Page'}
                  </button>
                </>
              )}
            </div>
          </div>
        </article>

        {/* Compact Collapsible Toolbar & Add-Block Dropdown */}
        {isEditable && (
          <article className="paper-card">
            <div
              className="card-body"
              style={{
                padding: '10px 14px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${stylePanelOpen ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setStylePanelOpen((v) => !v)}
                >
                  ⚙ Style &amp; Layout {stylePanelOpen ? '▴' : '▾'}
                </button>

                <button
                  type="button"
                  className={`btn btn-sm ${inspectorOpen ? 'btn-primary' : 'btn-secondary'}`}
                  title="Toggle side block options panel"
                  onClick={() => setInspectorOpen((v) => !v)}
                >
                  ☰ Options
                </button>

                <select
                  className="saas-select"
                  style={{ width: 'auto', minWidth: '175px', height: '32px', padding: '0 10px', fontSize: '12.5px' }}
                  aria-label="Add block to document"
                  value=""
                  onChange={(e) => {
                    const v = e.target.value as PdfBlockType | '';
                    if (v) insertBlock(v);
                  }}
                >
                  <option value="">+ Add Block…</option>
                  <option value="heading">Heading (H1 / H2 / H3)</option>
                  <option value="paragraph">Paragraph (Rich Text + $LaTeX$)</option>
                  <option value="formula">∑ LaTeX Formula Block</option>
                  <option value="bullets">Bullet List</option>
                  <option value="numbered">Numbered List</option>
                  <option value="image">Image (Small / Large / Full Bleed)</option>
                  <option value="quote">Pull Quote</option>
                  <option value="callout">Callout / Theorem Box</option>
                  <option value="divider">Horizontal Line / Divider</option>
                  <option value="cv-entry">CV / Role Entry</option>
                  <option value="table">Data Table</option>
                  <option value="page-break">📄 Insert New Page</option>
                </select>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  title="Append a new blank page at the end of this document"
                  onClick={handleAddNewPageAtEnd}
                >
                  + New Page
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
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
                  H
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  title="Inline LaTeX Math ($...$)"
                  onClick={() => wrapSelectionWith('$', '$')}
                >
                  $x$
                </button>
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
              </div>
            </div>

            {/* Collapsible Style & Template Controls */}
            {stylePanelOpen && (
              <div
                className="card-body"
                style={{
                  padding: '12px 14px 14px',
                  borderTop: '1px solid var(--border-subtle)',
                  background: 'var(--bg-soft, #fafaf8)',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '10px',
                    marginBottom: '10px',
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

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="micro-label">ACCENT COLOR:</span>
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
              </div>
            )}
          </article>
        )}

        {/* Multi-Page Pagination Bar */}
        <article className="paper-card">
          <div
            className="card-body"
            style={{
              padding: '9px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={showAllPages || safeDocPage <= 1}
                onClick={() => setActiveDocPage((p) => Math.max(1, p - 1))}
              >
                ← Prev Page
              </button>
              {docPages.map((p) => (
                <button
                  key={p.pageNumber}
                  type="button"
                  className={`btn btn-sm ${!showAllPages && safeDocPage === p.pageNumber ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setShowAllPages(false);
                    setActiveDocPage(p.pageNumber);
                  }}
                >
                  {p.pageNumber}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={showAllPages || safeDocPage >= docPages.length}
                onClick={() => setActiveDocPage((p) => Math.min(docPages.length, p + 1))}
              >
                Next Page →
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="micro-label">
                {showAllPages
                  ? `ALL ${docPages.length} PAGES`
                  : `PAGE ${safeDocPage} OF ${docPages.length}`}
              </span>
              <button
                type="button"
                className={`btn btn-sm ${showAllPages ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setShowAllPages((v) => !v)}
              >
                {showAllPages ? 'Single Page View' : 'Show All Pages'}
              </button>
            </div>
          </div>
        </article>

        {/* Workspace Split: Paginated Printable Paper Sheet(s) + Optional Side Inspector */}
        <div className={`saas-pdf-workspace ${isEditable && inspectorOpen ? 'has-inspector' : ''}`}>
          <div className="saas-pdf-paper-shell">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {visiblePages.map((pageSlice) => {
                const isFirstPage = pageSlice.pageNumber === 1;
                const prevPageSlice =
                  pageSlice.pageNumber > 1 ? docPages[pageSlice.pageNumber - 2] : null;
                return (
                  <article
                    key={pageSlice.pageNumber}
                    className={`saas-pdf-paper ${resolved.orientation === 'landscape' ? 'is-landscape' : ''}`}
                    style={{
                      fontFamily: fontCss,
                      fontSize: `${resolved.fontSizePt}pt`,
                    }}
                    onClick={() => {
                      if (isEditable) setSelectedBlockId(null);
                    }}
                  >
                    {/* Page 1 Header (Directly Editable on the Page!) or Pages 2+ Running Academic Header */}
                    {isFirstPage ? (
                      resolved.headerStyle === 'dark-banner' ? (
                        <header
                          className="saas-pdf-hdr is-dark-banner"
                          style={{ background: resolved.accentColor }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isEditable ? (
                            <>
                              <div className="saas-pdf-hdr-meta" style={{ color: 'rgba(255,255,255,0.85)' }}>
                                <input
                                  type="text"
                                  className="saas-pdf-inline-meta"
                                  style={{ color: 'rgba(255,255,255,0.9)' }}
                                  placeholder="Category"
                                  value={activeDoc.category}
                                  onChange={(e) => {
                                    pushUndo('doc-cat');
                                    setActiveDoc((p) => (p ? { ...p, category: e.target.value } : p));
                                  }}
                                />
                                <span>·</span>
                                <input
                                  type="text"
                                  className="saas-pdf-inline-meta"
                                  style={{ color: 'rgba(255,255,255,0.9)', flex: 1 }}
                                  placeholder="Author or publication"
                                  value={activeDoc.author}
                                  onChange={(e) => {
                                    pushUndo('doc-author');
                                    setActiveDoc((p) => (p ? { ...p, author: e.target.value } : p));
                                  }}
                                />
                              </div>
                              <AutoGrowTextarea
                                className="saas-pdf-doc-title"
                                style={{ color: '#fff', fontWeight: 700 }}
                                placeholder="Document Title…"
                                value={activeDoc.title}
                                onChange={(val) => {
                                  pushUndo('doc-title');
                                  setActiveDoc((p) => (p ? { ...p, title: val } : p));
                                }}
                              />
                              <AutoGrowTextarea
                                className="saas-pdf-doc-sub"
                                style={{ color: 'rgba(255,255,255,0.88)' }}
                                placeholder="Add a subtitle or deck…"
                                value={activeDoc.subtitle}
                                onChange={(val) => {
                                  pushUndo('doc-subtitle');
                                  setActiveDoc((p) => (p ? { ...p, subtitle: val } : p));
                                }}
                              />
                            </>
                          ) : (
                            <>
                              <div className="saas-pdf-hdr-meta" style={{ color: 'rgba(255,255,255,0.82)' }}>
                                {[activeDoc.category, activeDoc.author].filter(Boolean).join(' · ')}
                              </div>
                              <h1
                                className="saas-pdf-doc-title"
                                style={{ color: '#fff' }}
                                dangerouslySetInnerHTML={{ __html: formatPdfInlineHtml(activeDoc.title) }}
                              />
                              {activeDoc.subtitle && (
                                <p
                                  className="saas-pdf-doc-sub"
                                  style={{ color: 'rgba(255,255,255,0.88)' }}
                                  dangerouslySetInnerHTML={{ __html: formatPdfInlineHtml(activeDoc.subtitle) }}
                                />
                              )}
                            </>
                          )}
                        </header>
                      ) : (
                        <div className="saas-pdf-band" onClick={(e) => e.stopPropagation()}>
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
                            {isEditable ? (
                              <>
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
                                  <input
                                    type="text"
                                    className="saas-pdf-inline-meta"
                                    style={{
                                      color: resolved.accentColor,
                                      textAlign:
                                        resolved.headerStyle === 'centered' || resolved.headerStyle === 'academic'
                                          ? 'right'
                                          : 'left',
                                    }}
                                    placeholder="Category"
                                    value={activeDoc.category}
                                    onChange={(e) => {
                                      pushUndo('doc-cat');
                                      setActiveDoc((p) => (p ? { ...p, category: e.target.value } : p));
                                    }}
                                  />
                                  <span>·</span>
                                  <input
                                    type="text"
                                    className="saas-pdf-inline-meta"
                                    style={{ color: resolved.accentColor }}
                                    placeholder="Author"
                                    value={activeDoc.author}
                                    onChange={(e) => {
                                      pushUndo('doc-author');
                                      setActiveDoc((p) => (p ? { ...p, author: e.target.value } : p));
                                    }}
                                  />
                                </div>
                                <AutoGrowTextarea
                                  className="saas-pdf-doc-title"
                                  style={{
                                    fontWeight: 700,
                                    textAlign:
                                      resolved.headerStyle === 'centered' || resolved.headerStyle === 'academic'
                                        ? 'center'
                                        : 'left',
                                  }}
                                  placeholder="Document Title…"
                                  value={activeDoc.title}
                                  onChange={(val) => {
                                    pushUndo('doc-title');
                                    setActiveDoc((p) => (p ? { ...p, title: val } : p));
                                  }}
                                />
                                <AutoGrowTextarea
                                  className="saas-pdf-doc-sub"
                                  style={{
                                    textAlign:
                                      resolved.headerStyle === 'centered' || resolved.headerStyle === 'academic'
                                        ? 'center'
                                        : 'left',
                                  }}
                                  placeholder="Add a subtitle or deck…"
                                  value={activeDoc.subtitle}
                                  onChange={(val) => {
                                    pushUndo('doc-subtitle');
                                    setActiveDoc((p) => (p ? { ...p, subtitle: val } : p));
                                  }}
                                />
                              </>
                            ) : (
                              <>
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
                                <h1
                                  className="saas-pdf-doc-title"
                                  dangerouslySetInnerHTML={{ __html: formatPdfInlineHtml(activeDoc.title) }}
                                />
                                {activeDoc.subtitle && (
                                  <p
                                    className="saas-pdf-doc-sub"
                                    dangerouslySetInnerHTML={{ __html: formatPdfInlineHtml(activeDoc.subtitle) }}
                                  />
                                )}
                              </>
                            )}
                          </header>
                        </div>
                      )
                    ) : (
                      <div className="saas-pdf-running-hdr">
                        <span>{activeDoc.category}</span>
                        <span>{activeDoc.title}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          {isEditable && prevPageSlice?.breakBlockId && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '1px 6px', fontSize: '10px', height: '20px' }}
                              title="Merge this page with previous page"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemovePageBreak(prevPageSlice.breakBlockId!);
                              }}
                            >
                              Merge Up
                            </button>
                          )}
                          <span>{pageSlice.pageNumber}</span>
                        </span>
                      </div>
                    )}

                    {/* Page Body Segments */}
                    <div className="saas-pdf-page-body">
                      {pageSlice.blocks.length === 0 ? (
                        <div
                          className="saas-pdf-band"
                          onClick={(e) => {
                            if (!isEditable) return;
                            e.stopPropagation();
                            handleAddParagraphOnPage(pageSlice.pageNumber);
                          }}
                        >
                          <p
                            className="saas-muted"
                            style={{
                              fontStyle: 'italic',
                              textAlign: 'center',
                              padding: '48px 0',
                              cursor: isEditable ? 'text' : 'default',
                            }}
                          >
                            {isEditable
                              ? 'Click here to start typing on this page, or choose "+ Add Block…" above.'
                              : 'Blank page.'}
                          </p>
                        </div>
                      ) : (
                        (() => {
                          const segments: { kind: 'flow' | 'full-bleed' | 'span'; blocks: PdfBlock[] }[] = [];
                          let buf: PdfBlock[] = [];
                          const flush = () => {
                            if (buf.length > 0) {
                              segments.push({ kind: 'flow', blocks: buf });
                              buf = [];
                            }
                          };
                          for (const b of pageSlice.blocks) {
                            if (b.type === 'image' && b.imageSize === 'full-bleed') {
                              flush();
                              segments.push({ kind: 'full-bleed', blocks: [b] });
                            } else if (b.spanFull && resolved.columns === 2) {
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
                                    {/* Inline Floating Mini-Toolbar directly on the selected block */}
                                    {isSel && (
                                      <div
                                        className="saas-pdf-inline-bar"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <span className="saas-pdf-inline-type">{block.type}</span>
                                        {block.type === 'heading' && (
                                          <select
                                            className="saas-pdf-mini-select"
                                            value={block.level || 2}
                                            onChange={(e) =>
                                              updateBlock(block.id, {
                                                level: Number(e.target.value) as 1 | 2 | 3,
                                              })
                                            }
                                          >
                                            <option value={1}>H1</option>
                                            <option value={2}>H2</option>
                                            <option value={3}>H3</option>
                                          </select>
                                        )}
                                        {block.type === 'paragraph' && (
                                          <button
                                            type="button"
                                            className={`saas-pdf-mini-btn ${block.dropCap ? 'is-on' : ''}`}
                                            title="Toggle editorial Drop Cap"
                                            onClick={() =>
                                              updateBlock(block.id, { dropCap: !block.dropCap })
                                            }
                                          >
                                            Drop Cap
                                          </button>
                                        )}
                                        {block.type === 'formula' && (
                                          <button
                                            type="button"
                                            className={`saas-pdf-mini-btn ${block.boxed ? 'is-on' : ''}`}
                                            title="Toggle Boxed Answer Frame"
                                            onClick={() =>
                                              updateBlock(block.id, { boxed: !block.boxed })
                                            }
                                          >
                                            Boxed
                                          </button>
                                        )}
                                        {block.type === 'image' && (
                                          <>
                                            <label className="saas-pdf-mini-btn" style={{ cursor: 'pointer' }}>
                                              {block.imageUrl ? 'Replace' : 'Upload'}
                                              <input
                                                type="file"
                                                accept="image/*"
                                                style={{ display: 'none' }}
                                                onChange={(e) => {
                                                  const f = e.target.files?.[0];
                                                  if (f) void handleUploadBlockImage(block.id, f);
                                                  e.target.value = '';
                                                }}
                                              />
                                            </label>
                                            <select
                                              className="saas-pdf-mini-select"
                                              value={block.imageSize || 'large'}
                                              onChange={(e) =>
                                                updateBlock(block.id, {
                                                  imageSize: e.target.value as PdfImageSize,
                                                })
                                              }
                                            >
                                              <option value="small">Small</option>
                                              <option value="medium">Medium</option>
                                              <option value="large">Large</option>
                                              <option value="full-bleed">Full Bleed</option>
                                            </select>
                                          </>
                                        )}
                                        {resolved.columns === 2 &&
                                          !(block.type === 'image' && block.imageSize === 'full-bleed') && (
                                            <button
                                              type="button"
                                              className={`saas-pdf-mini-btn ${block.spanFull ? 'is-on' : ''}`}
                                              title="Span across both columns"
                                              onClick={() =>
                                                updateBlock(block.id, { spanFull: !block.spanFull })
                                              }
                                            >
                                              2-Col Span
                                            </button>
                                          )}
                                        <button
                                          type="button"
                                          className="saas-pdf-mini-btn"
                                          title="Move up"
                                          onClick={() => moveBlock(block.id, -1)}
                                        >
                                          ↑
                                        </button>
                                        <button
                                          type="button"
                                          className="saas-pdf-mini-btn"
                                          title="Move down"
                                          onClick={() => moveBlock(block.id, 1)}
                                        >
                                          ↓
                                        </button>
                                        <button
                                          type="button"
                                          className="saas-pdf-mini-btn"
                                          title="Duplicate"
                                          onClick={() => duplicateBlock(block.id)}
                                        >
                                          ⧉
                                        </button>
                                        <button
                                          type="button"
                                          className="saas-pdf-mini-btn is-danger"
                                          title="Delete block"
                                          disabled={activeDoc.blocks.length <= 1}
                                          onClick={() => deleteBlock(block.id)}
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    )}

                                    {/* HEADING — Direct on-page typing when selected */}
                                    {block.type === 'heading' &&
                                      (isSel ? (
                                        <AutoGrowTextarea
                                          autoFocus
                                          isActiveFormatTarget
                                          placeholder="Type heading…"
                                          style={{
                                            ...alignStyle,
                                            fontWeight: 700,
                                            lineHeight: 1.22,
                                            margin: '10px 0 5px',
                                            fontSize: block.fontSizePt
                                              ? `${block.fontSizePt}pt`
                                              : block.level === 1
                                                ? '17pt'
                                                : block.level === 3
                                                  ? '11pt'
                                                  : '13pt',
                                            color: block.level === 2 ? resolved.accentColor : '#111827',
                                          }}
                                          value={block.text || ''}
                                          onChange={(val) =>
                                            updateBlock(block.id, { text: val }, `txt:${block.id}`)
                                          }
                                        />
                                      ) : (
                                        <div
                                          style={{
                                            ...alignStyle,
                                            fontWeight: 700,
                                            lineHeight: 1.22,
                                            margin: '10px 0 5px',
                                            fontSize: block.fontSizePt
                                              ? `${block.fontSizePt}pt`
                                              : block.level === 1
                                                ? '17pt'
                                                : block.level === 3
                                                  ? '11pt'
                                                  : '13pt',
                                            color: block.level === 2 ? resolved.accentColor : '#111827',
                                          }}
                                          dangerouslySetInnerHTML={{
                                            __html: formatPdfInlineHtml(block.text || 'Heading'),
                                          }}
                                        />
                                      ))}

                                    {/* PARAGRAPH — Direct on-page typing when selected */}
                                    {block.type === 'paragraph' &&
                                      (isSel ? (
                                        <AutoGrowTextarea
                                          autoFocus
                                          isActiveFormatTarget
                                          placeholder="Start typing directly on the page… (supports **bold**, *italic*, $LaTeX$)"
                                          style={{
                                            ...alignStyle,
                                            margin: '0 0 9px',
                                            lineHeight: 1.56,
                                          }}
                                          value={block.text || ''}
                                          onChange={(val) =>
                                            updateBlock(block.id, { text: val }, `txt:${block.id}`)
                                          }
                                        />
                                      ) : (
                                        <p
                                          className={block.dropCap ? 'saas-pdf-dropcap' : undefined}
                                          style={{
                                            ...alignStyle,
                                            margin: '0 0 9px',
                                            lineHeight: 1.56,
                                            ['--pdf-accent' as string]: resolved.accentColor,
                                          }}
                                          dangerouslySetInnerHTML={{
                                            __html: formatPdfInlineHtml(
                                              block.text || (isEditable ? '*Click to type…*' : '')
                                            ),
                                          }}
                                        />
                                      ))}

                                    {/* FORMULA — Live KaTeX preview + direct inline LaTeX input */}
                                    {block.type === 'formula' && (
                                      <div>
                                        <div
                                          className={`saas-pdf-formula-box ${block.boxed ? 'is-boxed' : ''}`}
                                          style={alignStyle}
                                        >
                                          <div
                                            dangerouslySetInnerHTML={{
                                              __html: renderLatexSafe(block.text || '\\text{Enter LaTeX}', true),
                                            }}
                                          />
                                          {block.title && (
                                            <span className="saas-pdf-formula-tag">{block.title}</span>
                                          )}
                                        </div>
                                        {isSel && (
                                          <div className="saas-pdf-inline-math-editor">
                                            <AutoGrowTextarea
                                              autoFocus
                                              isActiveFormatTarget
                                              placeholder="Enter LaTeX formula (e.g. \int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2})"
                                              style={{
                                                fontFamily: 'ui-monospace, monospace',
                                                fontSize: '12px',
                                                color: '#18181b',
                                              }}
                                              value={block.text || ''}
                                              onChange={(val) =>
                                                updateBlock(block.id, { text: val }, `math:${block.id}`)
                                              }
                                            />
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                                              {LATEX_SNIPPETS.map((sn) => (
                                                <button
                                                  key={sn.label}
                                                  type="button"
                                                  className="saas-pdf-mini-btn"
                                                  onClick={() =>
                                                    updateBlock(block.id, {
                                                      text: block.text
                                                        ? `${block.text} ${sn.latex}`
                                                        : sn.latex,
                                                    })
                                                  }
                                                >
                                                  + {sn.label}
                                                </button>
                                              ))}
                                              <input
                                                type="text"
                                                className="saas-pdf-mini-input"
                                                placeholder="Label e.g. (1)"
                                                value={block.title || ''}
                                                onChange={(e) =>
                                                  updateBlock(
                                                    block.id,
                                                    { title: e.target.value },
                                                    `eqtag:${block.id}`
                                                  )
                                                }
                                              />
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {/* BULLETS & NUMBERED — Direct inline list editing */}
                                    {(block.type === 'bullets' || block.type === 'numbered') &&
                                      (isSel ? (
                                        <div style={{ margin: '0 0 9px' }}>
                                          {block.type === 'bullets' ? (
                                            <ul style={{ ...alignStyle, margin: 0, paddingLeft: '20px' }}>
                                              {(block.items || ['']).map((it, i) => (
                                                <li key={i} style={{ marginBottom: '3px' }}>
                                                  <input
                                                    type="text"
                                                    className="saas-pdf-inline-input"
                                                    value={it}
                                                    placeholder="List item…"
                                                    onChange={(e) => {
                                                      const next = [...(block.items || [''])];
                                                      next[i] = e.target.value;
                                                      updateBlock(
                                                        block.id,
                                                        { items: next },
                                                        `items:${block.id}`
                                                      );
                                                    }}
                                                    onKeyDown={(e) => {
                                                      if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        const next = [...(block.items || [''])];
                                                        next.splice(i + 1, 0, '');
                                                        updateBlock(block.id, { items: next });
                                                      } else if (
                                                        e.key === 'Backspace' &&
                                                        it === '' &&
                                                        (block.items || []).length > 1
                                                      ) {
                                                        e.preventDefault();
                                                        const next = (block.items || []).filter(
                                                          (_, idx) => idx !== i
                                                        );
                                                        updateBlock(block.id, { items: next });
                                                      }
                                                    }}
                                                  />
                                                </li>
                                              ))}
                                            </ul>
                                          ) : (
                                            <ol style={{ ...alignStyle, margin: 0, paddingLeft: '20px' }}>
                                              {(block.items || ['']).map((it, i) => (
                                                <li key={i} style={{ marginBottom: '3px' }}>
                                                  <input
                                                    type="text"
                                                    className="saas-pdf-inline-input"
                                                    value={it}
                                                    placeholder="Numbered item…"
                                                    onChange={(e) => {
                                                      const next = [...(block.items || [''])];
                                                      next[i] = e.target.value;
                                                      updateBlock(
                                                        block.id,
                                                        { items: next },
                                                        `items:${block.id}`
                                                      );
                                                    }}
                                                    onKeyDown={(e) => {
                                                      if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        const next = [...(block.items || [''])];
                                                        next.splice(i + 1, 0, '');
                                                        updateBlock(block.id, { items: next });
                                                      } else if (
                                                        e.key === 'Backspace' &&
                                                        it === '' &&
                                                        (block.items || []).length > 1
                                                      ) {
                                                        e.preventDefault();
                                                        const next = (block.items || []).filter(
                                                          (_, idx) => idx !== i
                                                        );
                                                        updateBlock(block.id, { items: next });
                                                      }
                                                    }}
                                                  />
                                                </li>
                                              ))}
                                            </ol>
                                          )}
                                        </div>
                                      ) : block.type === 'bullets' ? (
                                        <ul style={{ ...alignStyle, margin: '0 0 9px', paddingLeft: '20px' }}>
                                          {(block.items || []).map((it, i) => (
                                            <li
                                              key={i}
                                              style={{ marginBottom: '3px' }}
                                              dangerouslySetInnerHTML={{ __html: formatPdfInlineHtml(it) }}
                                            />
                                          ))}
                                        </ul>
                                      ) : (
                                        <ol style={{ ...alignStyle, margin: '0 0 9px', paddingLeft: '20px' }}>
                                          {(block.items || []).map((it, i) => (
                                            <li
                                              key={i}
                                              style={{ marginBottom: '3px' }}
                                              dangerouslySetInnerHTML={{ __html: formatPdfInlineHtml(it) }}
                                            />
                                          ))}
                                        </ol>
                                      ))}

                                    {/* QUOTE — Direct on-page editing */}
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
                                        {isSel ? (
                                          <>
                                            <AutoGrowTextarea
                                              autoFocus
                                              isActiveFormatTarget
                                              placeholder="Type pull quote…"
                                              style={{ fontStyle: 'italic' }}
                                              value={block.text || ''}
                                              onChange={(val) =>
                                                updateBlock(block.id, { text: val }, `txt:${block.id}`)
                                              }
                                            />
                                            <input
                                              type="text"
                                              className="saas-pdf-inline-input"
                                              placeholder="— Attribution"
                                              style={{
                                                marginTop: '4px',
                                                fontStyle: 'normal',
                                                fontSize: '0.82em',
                                                fontWeight: 700,
                                                color: resolved.accentColor,
                                              }}
                                              value={block.subtitle || ''}
                                              onChange={(e) =>
                                                updateBlock(
                                                  block.id,
                                                  { subtitle: e.target.value },
                                                  `sub:${block.id}`
                                                )
                                              }
                                            />
                                          </>
                                        ) : (
                                          <>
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
                                          </>
                                        )}
                                      </blockquote>
                                    )}

                                    {/* CALLOUT — Direct on-page editing */}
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
                                        {isSel ? (
                                          <>
                                            <input
                                              type="text"
                                              className="saas-pdf-inline-input"
                                              placeholder="CALLOUT LABEL"
                                              style={{
                                                fontFamily: 'system-ui, sans-serif',
                                                fontSize: '8.5pt',
                                                fontWeight: 800,
                                                letterSpacing: '0.06em',
                                                textTransform: 'uppercase',
                                                color: resolved.accentColor,
                                                marginBottom: '4px',
                                              }}
                                              value={block.title || ''}
                                              onChange={(e) =>
                                                updateBlock(
                                                  block.id,
                                                  { title: e.target.value },
                                                  `title:${block.id}`
                                                )
                                              }
                                            />
                                            <AutoGrowTextarea
                                              autoFocus
                                              isActiveFormatTarget
                                              placeholder="Callout body…"
                                              value={block.text || ''}
                                              onChange={(val) =>
                                                updateBlock(block.id, { text: val }, `txt:${block.id}`)
                                              }
                                            />
                                          </>
                                        ) : (
                                          <>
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
                                          </>
                                        )}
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

                                    {/* CV ENTRY — Direct on-page editing */}
                                    {block.type === 'cv-entry' && (
                                      <div style={{ marginBottom: '10px' }}>
                                        {isSel ? (
                                          <>
                                            <div
                                              style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'baseline',
                                                gap: '8px',
                                              }}
                                            >
                                              <div style={{ flex: 1 }}>
                                                <input
                                                  type="text"
                                                  className="saas-pdf-inline-input"
                                                  style={{ fontWeight: 700, color: '#111827' }}
                                                  placeholder="Role / Degree"
                                                  value={block.title || ''}
                                                  onChange={(e) =>
                                                    updateBlock(
                                                      block.id,
                                                      { title: e.target.value },
                                                      `title:${block.id}`
                                                    )
                                                  }
                                                />
                                                <input
                                                  type="text"
                                                  className="saas-pdf-inline-input"
                                                  style={{
                                                    color: resolved.accentColor,
                                                    fontWeight: 600,
                                                    fontSize: '0.92em',
                                                  }}
                                                  placeholder="Organization"
                                                  value={block.subtitle || ''}
                                                  onChange={(e) =>
                                                    updateBlock(
                                                      block.id,
                                                      { subtitle: e.target.value },
                                                      `sub:${block.id}`
                                                    )
                                                  }
                                                />
                                              </div>
                                              <input
                                                type="text"
                                                className="saas-pdf-inline-input"
                                                style={{
                                                  width: '170px',
                                                  textAlign: 'right',
                                                  fontSize: '0.85em',
                                                  color: '#52525b',
                                                }}
                                                placeholder="Dates · Location"
                                                value={block.meta || ''}
                                                onChange={(e) =>
                                                  updateBlock(
                                                    block.id,
                                                    { meta: e.target.value },
                                                    `meta:${block.id}`
                                                  )
                                                }
                                              />
                                            </div>
                                            <AutoGrowTextarea
                                              isActiveFormatTarget
                                              placeholder="Role summary…"
                                              style={{ marginTop: '4px' }}
                                              value={block.text || ''}
                                              onChange={(val) =>
                                                updateBlock(block.id, { text: val }, `txt:${block.id}`)
                                              }
                                            />
                                          </>
                                        ) : (
                                          <>
                                            <div
                                              style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'baseline',
                                                gap: '8px',
                                              }}
                                            >
                                              <div>
                                                <strong
                                                  style={{ color: '#111827' }}
                                                  dangerouslySetInnerHTML={{
                                                    __html: formatPdfInlineHtml(block.title || ''),
                                                  }}
                                                />
                                                {block.subtitle && (
                                                  <div
                                                    style={{
                                                      color: resolved.accentColor,
                                                      fontWeight: 600,
                                                      fontSize: '0.92em',
                                                    }}
                                                    dangerouslySetInnerHTML={{
                                                      __html: formatPdfInlineHtml(block.subtitle),
                                                    }}
                                                  />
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
                                          </>
                                        )}
                                      </div>
                                    )}

                                    {/* TABLE — Direct inline cell editing */}
                                    {block.type === 'table' && (
                                      <div style={{ margin: '10px 0' }}>
                                        {isSel ? (
                                          <input
                                            type="text"
                                            className="saas-pdf-inline-input"
                                            style={{ fontSize: '9pt', fontWeight: 700, marginBottom: '4px', color: '#374151' }}
                                            placeholder="Table title (optional)"
                                            value={block.title || ''}
                                            onChange={(e) =>
                                              updateBlock(
                                                block.id,
                                                { title: e.target.value },
                                                `title:${block.id}`
                                              )
                                            }
                                          />
                                        ) : (
                                          block.title && (
                                            <div
                                              style={{
                                                fontSize: '9pt',
                                                fontWeight: 700,
                                                marginBottom: '4px',
                                                color: '#374151',
                                              }}
                                              dangerouslySetInnerHTML={{
                                                __html: formatPdfInlineHtml(block.title),
                                              }}
                                            />
                                          )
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
                                                    {isSel ? (
                                                      <input
                                                        type="text"
                                                        className="saas-pdf-inline-input"
                                                        style={{ color: '#fff', fontWeight: 700 }}
                                                        value={c}
                                                        onChange={(e) => {
                                                          const cols = [...(block.columns || [])];
                                                          cols[i] = e.target.value;
                                                          updateBlock(
                                                            block.id,
                                                            { columns: cols },
                                                            `cols:${block.id}`
                                                          );
                                                        }}
                                                      />
                                                    ) : (
                                                      <span
                                                        dangerouslySetInnerHTML={{
                                                          __html: formatPdfInlineHtml(c),
                                                        }}
                                                      />
                                                    )}
                                                  </th>
                                                ))}
                                              </tr>
                                            </thead>
                                          )}
                                          <tbody>
                                            {(block.rows || []).map((r, rIdx) => (
                                              <tr key={rIdx}>
                                                {r.map((cell, cIdx) => (
                                                  <td key={cIdx}>
                                                    {isSel ? (
                                                      <input
                                                        type="text"
                                                        className="saas-pdf-inline-input"
                                                        value={cell}
                                                        onChange={(e) => {
                                                          const nextRows = (block.rows || []).map(
                                                            (row, idx) =>
                                                              idx === rIdx
                                                                ? row.map((v, j) =>
                                                                    j === cIdx ? e.target.value : v
                                                                  )
                                                                : row
                                                          );
                                                          updateBlock(
                                                            block.id,
                                                            { rows: nextRows },
                                                            `rows:${block.id}`
                                                          );
                                                        }}
                                                      />
                                                    ) : (
                                                      <span
                                                        dangerouslySetInnerHTML={{
                                                          __html: formatPdfInlineHtml(cell),
                                                        }}
                                                      />
                                                    )}
                                                  </td>
                                                ))}
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                        {isSel && (
                                          <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                            <button
                                              type="button"
                                              className="saas-pdf-mini-btn"
                                              onClick={() => {
                                                const colCount = Math.max(
                                                  1,
                                                  (block.columns || []).length
                                                );
                                                updateBlock(block.id, {
                                                  rows: [
                                                    ...(block.rows || []),
                                                    Array(colCount).fill(''),
                                                  ],
                                                });
                                              }}
                                            >
                                              + Add Row
                                            </button>
                                            <button
                                              type="button"
                                              className="saas-pdf-mini-btn"
                                              onClick={() => {
                                                const cols = [
                                                  ...(block.columns || []),
                                                  `Col ${(block.columns || []).length + 1}`,
                                                ];
                                                const rows = (block.rows || []).map((r) => [
                                                  ...r,
                                                  '',
                                                ]);
                                                updateBlock(block.id, { columns: cols, rows });
                                              }}
                                            >
                                              + Add Column
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {/* IMAGE — Direct inline caption editing */}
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
                                                'Click Upload above to attach a photo from your computer.'}
                                            </span>
                                            <span className="saas-pdf-size-pill">
                                              {(block.imageSize || 'large').toUpperCase()}
                                            </span>
                                          </div>
                                        )}
                                        {isSel ? (
                                          <figcaption className="saas-pdf-figcap">
                                            <input
                                              type="text"
                                              className="saas-pdf-inline-input"
                                              style={{ fontSize: '11px', color: '#52525b' }}
                                              placeholder="Add an image caption…"
                                              value={block.caption || ''}
                                              onChange={(e) =>
                                                updateBlock(
                                                  block.id,
                                                  { caption: e.target.value },
                                                  `cap:${block.id}`
                                                )
                                              }
                                            />
                                          </figcaption>
                                        ) : (
                                          block.caption && (
                                            <figcaption
                                              className="saas-pdf-figcap"
                                              dangerouslySetInnerHTML={{
                                                __html: formatPdfInlineHtml(block.caption),
                                              }}
                                            />
                                          )
                                        )}
                                      </figure>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          ));
                        })()
                      )}

                      {/* Direct Click-to-Type Ghost Area at the bottom of every page */}
                      {isEditable && pageSlice.blocks.length > 0 && (
                        <div
                          className="saas-pdf-band"
                          style={{ paddingTop: '4px', paddingBottom: '12px' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddParagraphOnPage(pageSlice.pageNumber);
                          }}
                        >
                          <div className="saas-pdf-click-to-type">
                            + Click here to continue typing on Page {pageSlice.pageNumber}…
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Running Page Footer */}
                    <footer className="saas-pdf-running-ftr">
                      <span>{activeDoc.author || activeDoc.category}</span>
                      <span>
                        Page {pageSlice.pageNumber} of {docPages.length}
                      </span>
                    </footer>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Optional Right-Side Document & Selected Block Inspector */}
          {isEditable && inspectorOpen && (
            <aside className="saas-pdf-inspector">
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

              <article className="paper-card">
                <div className="card-band">
                  <span className="micro-label">
                    {selectedBlock
                      ? `EDIT · ${selectedBlock.type.toUpperCase()}`
                      : 'SELECT A BLOCK'}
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
                      {selectedBlock.type === 'formula' && (
                        <>
                          <label className="saas-field">
                            <span className="micro-label">LATEX FORMULA</span>
                            <textarea
                              ref={activeTextareaRef}
                              className="saas-textarea"
                              style={{ minHeight: '95px', fontFamily: 'ui-monospace, monospace', fontSize: '12px' }}
                              value={selectedBlock.text || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { text: e.target.value },
                                  `math:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <div>
                            <span className="micro-label" style={{ display: 'block', marginBottom: '5px' }}>
                              QUICK LATEX SNIPPETS
                            </span>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {LATEX_SNIPPETS.map((sn) => (
                                <button
                                  key={sn.label}
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  style={{ fontSize: '11px', padding: '2px 7px' }}
                                  onClick={() =>
                                    updateBlock(selectedBlock.id, {
                                      text: selectedBlock.text
                                        ? `${selectedBlock.text} ${sn.latex}`
                                        : sn.latex,
                                    })
                                  }
                                >
                                  + {sn.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <label className="saas-field">
                            <span className="micro-label">EQUATION LABEL / NUMBER (OPTIONAL)</span>
                            <input
                              type="text"
                              className="saas-input"
                              placeholder="e.g. (1) or Theorem 2.1"
                              value={selectedBlock.title || ''}
                              onChange={(e) =>
                                updateBlock(
                                  selectedBlock.id,
                                  { title: e.target.value },
                                  `eqtag:${selectedBlock.id}`
                                )
                              }
                            />
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px' }}>
                            <input
                              type="checkbox"
                              checked={Boolean(selectedBlock.boxed)}
                              onChange={(e) =>
                                updateBlock(selectedBlock.id, { boxed: e.target.checked })
                              }
                            />
                            Boxed Final Answer Frame
                          </label>
                        </>
                      )}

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
                            <span className="micro-label">HEADING TEXT (SUPPORTS $LATEX$)</span>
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
                            <span className="micro-label">PARAGRAPH TEXT (SUPPORTS $LATEX$)</span>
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
                          <span className="micro-label">LIST ITEMS (ONE PER LINE · SUPPORTS $LATEX$)</span>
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
                            <span className="micro-label">CALLOUT BODY (SUPPORTS $LATEX$)</span>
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
                        </>
                      )}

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
                              <span className="micro-label">SIZE (PT)</span>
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
                                Span across both columns
                              </label>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="card-body">
                    <p className="saas-muted" style={{ fontSize: '13px', margin: 0 }}>
                      Click any block on the page to edit its text, LaTeX formulas, or images.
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
              placeholder='Paste the JSON returned by your AI chat here ({ "title": "...", "template": "math-guide", "blocks": [...] })'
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
                <div>
                  <span className="micro-label">VALIDATED DOCUMENT PREVIEW</span>
                  <strong style={{ display: 'block', fontSize: '15px' }}>{parsedImport.title}</strong>
                  <span className="saas-muted" style={{ fontSize: '12.5px' }}>
                    {getPdfTemplate(parsedImport.template).icon}{' '}
                    {getPdfTemplate(parsedImport.template).label} ·{' '}
                    {splitBlocksIntoPages(parsedImport.blocks).length} page(s) ·{' '}
                    {parsedImport.blocks.length} blocks · {importImageSlots.length} photo slot(s)
                  </span>
                </div>

                {importImageSlots.length > 0 && (
                  <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                    <span className="micro-label" style={{ display: 'block', marginBottom: '8px' }}>
                      DETECTED PHOTO SLOTS — UPLOAD IMAGES NOW (OPTIONAL)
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
              {canCreate ? 'MY PRIVATE PDF STUDIO · EDITORIAL, MATH & RESEARCH PUBLISHER' : 'PUBLISHED PDF POSTS · READ-ONLY VIEWER'}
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
          {/* Side-by-Side Search + Compact Template Dropdown (matching Scripts!) */}
          <div className="saas-toolbar">
            <input
              type="search"
              className="saas-input"
              placeholder="Search PDFs by title, subtitle, category, or author…"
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
          </div>

          {pagedDocs.length === 0 ? (
            <p className="saas-muted" style={{ padding: '18px 0', margin: 0 }}>
              {canCreate
                ? 'No PDF documents yet. Click any template above or "+ Import JSON" to create your first magazine, booklet, math paper, or CV.'
                : 'No published PDF documents are available yet.'}
            </p>
          ) : (
            <div className="saas-table-wrap">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Template</th>
                    <th>Pages</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedDocs.map((doc) => {
                    const preset = getPdfTemplate(doc.template);
                    const s = resolvePdfSettings(doc.template, doc.doc_settings);
                    const pageCount = splitBlocksIntoPages(doc.blocks || []).length;
                    const owns = canCreate && doc.created_by === currentUserId;
                    return (
                      <tr key={doc.id}>
                        <td>
                          <strong style={{ display: 'block' }}>{doc.title}</strong>
                          <span className="saas-muted" style={{ fontSize: '12px' }}>
                            {doc.subtitle || doc.category}
                          </span>
                        </td>
                        <td>
                          <span className="saas-tag">
                            {preset.icon} {preset.label}
                          </span>
                        </td>
                        <td>
                          <span className="saas-muted" style={{ fontSize: '12.5px' }}>
                            {pageCount} pg · {s.columns}-Col
                          </span>
                        </td>
                        <td>
                          <span
                            className={`saas-status-pill saas-status-${doc.status}`}
                          >
                            {doc.status === 'published' ? 'Posted' : 'Draft'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="saas-row-actions" style={{ justifyContent: 'flex-end' }}>
                            {/* Edit / View Icon Button */}
                            <button
                              type="button"
                              className="saas-icon-btn saas-icon-btn-primary"
                              data-tooltip={owns ? 'Edit Document' : 'View Document'}
                              aria-label={owns ? 'Edit Document' : 'View Document'}
                              onClick={() => openDocument(doc, !owns)}
                            >
                              {owns ? (
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                </svg>
                              ) : (
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                              )}
                            </button>

                            {/* Download PDF Icon Button */}
                            <button
                              type="button"
                              className="saas-icon-btn"
                              data-tooltip="Download Print-Ready PDF"
                              aria-label="Download Print-Ready PDF"
                              onClick={() => openPdfDocumentPrint(doc)}
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                            </button>

                            {owns && (
                              <>
                                {/* Post / Unpost Icon Button */}
                                <button
                                  type="button"
                                  className="saas-icon-btn"
                                  disabled={busyId === doc.id}
                                  data-tooltip={
                                    doc.status === 'published'
                                      ? 'Move to Private Draft'
                                      : 'Post to My Page'
                                  }
                                  aria-label={
                                    doc.status === 'published'
                                      ? 'Move to Private Draft'
                                      : 'Post to My Page'
                                  }
                                  onClick={() => handleQuickTogglePost(doc)}
                                >
                                  {doc.status === 'published' ? (
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                  ) : (
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                      <polyline points="17 8 12 3 7 8" />
                                      <line x1="12" y1="3" x2="12" y2="15" />
                                    </svg>
                                  )}
                                </button>

                                {/* Delete Icon Button */}
                                <button
                                  type="button"
                                  className="saas-icon-btn saas-icon-btn-danger"
                                  disabled={busyId === doc.id}
                                  data-tooltip="Delete Document"
                                  aria-label="Delete Document"
                                  onClick={() => handleDeleteDoc(doc)}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                    <path d="M10 11v6" />
                                    <path d="M14 11v6" />
                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                  </svg>
                                </button>
                              </>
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
