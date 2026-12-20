import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import type {
  PdfBlock,
  PdfBlockType,
  PdfDocumentSettings,
  PdfImageSize,
  PdfTemplateId,
} from '@/types/saas';

const PDF_COLUMNS =
  'id, slug, title, subtitle, author, category, template, doc_settings, blocks, status, created_by, created_by_email, created_at, updated_at';

const VALID_TEMPLATES = new Set<PdfTemplateId>([
  'magazine',
  'research',
  'math-guide',
  'booklet',
  'cv',
  'whitepaper',
  'monograph',
]);

const VALID_BLOCK_TYPES = new Set<PdfBlockType>([
  'heading',
  'paragraph',
  'bullets',
  'numbered',
  'quote',
  'callout',
  'formula',
  'image',
  'divider',
  'cv-entry',
  'table',
  'page-break',
]);

const VALID_IMAGE_SIZES = new Set<PdfImageSize>(['small', 'medium', 'large', 'full-bleed']);

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'document'}-${suffix}`;
}

function sanitizeBlocks(raw: unknown): PdfBlock[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const rawType = typeof obj.type === 'string' ? obj.type.trim().toLowerCase() : 'paragraph';
      const type: PdfBlockType = VALID_BLOCK_TYPES.has(rawType as PdfBlockType)
        ? (rawType as PdfBlockType)
        : 'paragraph';
      const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `b${idx + 1}`;
      const block: PdfBlock = { id, type };

      if (typeof obj.level === 'number' && (obj.level === 1 || obj.level === 2 || obj.level === 3)) {
        block.level = obj.level;
      }
      if (typeof obj.text === 'string') block.text = obj.text;
      if (typeof obj.title === 'string') block.title = obj.title;
      if (typeof obj.subtitle === 'string') block.subtitle = obj.subtitle;
      if (typeof obj.meta === 'string') block.meta = obj.meta;
      if (Array.isArray(obj.items)) {
        block.items = obj.items.map((x) => String(x ?? '')).filter((x) => x.length > 0);
      }
      if (
        obj.align === 'left' ||
        obj.align === 'center' ||
        obj.align === 'right' ||
        obj.align === 'justify'
      ) {
        block.align = obj.align;
      }
      if (typeof obj.fontSizePt === 'number' && Number.isFinite(obj.fontSizePt)) {
        block.fontSizePt = Math.max(8, Math.min(48, Math.round(obj.fontSizePt)));
      }
      if (typeof obj.dropCap === 'boolean') block.dropCap = obj.dropCap;
      if (typeof obj.boxed === 'boolean') block.boxed = obj.boxed;
      if (typeof obj.spanFull === 'boolean') block.spanFull = obj.spanFull;
      if (
        obj.dividerStyle === 'solid' ||
        obj.dividerStyle === 'double' ||
        obj.dividerStyle === 'dotted' ||
        obj.dividerStyle === 'accent-short'
      ) {
        block.dividerStyle = obj.dividerStyle;
      }
      if (typeof obj.imageUrl === 'string') block.imageUrl = obj.imageUrl;
      if (typeof obj.imageSize === 'string' && VALID_IMAGE_SIZES.has(obj.imageSize as PdfImageSize)) {
        block.imageSize = obj.imageSize as PdfImageSize;
      }
      if (typeof obj.imageDescription === 'string') block.imageDescription = obj.imageDescription;
      if (typeof obj.caption === 'string') block.caption = obj.caption;
      if (Array.isArray(obj.columns)) {
        block.columns = obj.columns.map((x) => String(x ?? ''));
      }
      if (Array.isArray(obj.rows)) {
        block.rows = obj.rows
          .filter((r) => Array.isArray(r))
          .map((r) => (r as unknown[]).map((c) => String(c ?? '')));
      }
      return block;
    })
    .filter((b): b is PdfBlock => b !== null);
}

export async function GET() {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('pdf_documents')
    .select(PDF_COLUMNS)
    .order('updated_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can create PDF documents.' },
      { status: 403 }
    );
  }

  let body: {
    title?: string;
    subtitle?: string;
    author?: string;
    category?: string;
    template?: PdfTemplateId;
    doc_settings?: PdfDocumentSettings;
    blocks?: unknown[];
    status?: 'draft' | 'published';
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const title = (body.title ?? '').trim() || 'Untitled Document';
  const template: PdfTemplateId =
    body.template && VALID_TEMPLATES.has(body.template) ? body.template : 'magazine';
  const blocks = sanitizeBlocks(body.blocks);
  const finalBlocks: PdfBlock[] =
    blocks.length > 0
      ? blocks
      : [
          {
            id: 'b1',
            type: 'paragraph',
            text: 'Start writing your document here. Use **bold**, *italic*, __underline__, and ==highlight==.',
          },
        ];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('pdf_documents')
    .insert({
      slug: slugify(title),
      title,
      subtitle: (body.subtitle ?? '').trim(),
      author: (body.author ?? '').trim() || auth.profile.full_name || auth.profile.email,
      category: (body.category ?? '').trim() || 'Editorial',
      template,
      doc_settings: body.doc_settings ?? {},
      blocks: finalBlocks,
      status: body.status === 'published' ? 'published' : 'draft',
      created_by: auth.userId,
      created_by_email: auth.profile.email,
    })
    .select(PDF_COLUMNS)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can edit PDF documents.' },
      { status: 403 }
    );
  }

  let body: {
    id?: string;
    title?: string;
    subtitle?: string;
    author?: string;
    category?: string;
    template?: PdfTemplateId;
    doc_settings?: PdfDocumentSettings;
    blocks?: unknown[];
    status?: 'draft' | 'published';
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: 'Missing document id' }, { status: 400 });
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (typeof body.title === 'string') updatePayload.title = body.title.trim() || 'Untitled Document';
  if (typeof body.subtitle === 'string') updatePayload.subtitle = body.subtitle.trim();
  if (typeof body.author === 'string') updatePayload.author = body.author.trim();
  if (typeof body.category === 'string') updatePayload.category = body.category.trim() || 'Editorial';
  if (body.template && VALID_TEMPLATES.has(body.template)) updatePayload.template = body.template;
  if (body.doc_settings && typeof body.doc_settings === 'object') {
    updatePayload.doc_settings = body.doc_settings;
  }
  if (Array.isArray(body.blocks)) {
    updatePayload.blocks = sanitizeBlocks(body.blocks);
  }
  if (body.status === 'draft' || body.status === 'published') {
    updatePayload.status = body.status;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('pdf_documents')
    .update(updatePayload)
    .eq('id', body.id)
    .eq('created_by', auth.userId)
    .select(PDF_COLUMNS)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can delete PDF documents.' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing document id' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('pdf_documents')
    .delete()
    .eq('id', id)
    .eq('created_by', auth.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
