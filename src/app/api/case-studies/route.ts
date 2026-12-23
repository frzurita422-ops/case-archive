import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import { sanitizeAndParseAiJson, validateDictionary } from '@/lib/caseParser';
import type { CaseDictionary } from '@/types/case';

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `cs-${base || 'case-study'}-${suffix}`;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const statusFilter = url.searchParams.get('status'); // 'published' | 'draft' | 'all'
  const category = url.searchParams.get('category');
  const queryText = (url.searchParams.get('q') ?? '').trim();

  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from('case_studies')
    .select(
      'id, slug, title, subtitle, category, level, emoji, tags, stats, estimated_time, record_count, status, is_public_demo, created_by, created_at, updated_at'
    )
    .order('created_at', { ascending: false });

  if (statusFilter === 'published' || statusFilter === 'draft') {
    query = query.eq('status', statusFilter);
  }
  if (category && category !== 'All Topics') {
    query = query.eq('category', category);
  }
  if (queryText) {
    const safe = queryText.replace(/[,%()]/g, ' ').trim();
    if (safe) {
      query = query.or(
        `title.ilike.%${safe}%,subtitle.ilike.%${safe}%,category.ilike.%${safe}%,level.ilike.%${safe}%`
      );
    }
  }

  const { data, error } = await query;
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
      { error: 'Only Admins and Instructors can create or publish Case Studies.' },
      { status: 403 }
    );
  }

  let body: {
    rawJson?: string;
    payload?: unknown;
    slug?: string;
    title?: string;
    subtitle?: string;
    category?: string;
    level?: string;
    emoji?: string;
    tags?: string[];
    stats?: string;
    estimated_time?: string;
    status?: 'draft' | 'published';
    is_public_demo?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  let parsed: Partial<CaseDictionary> | null = (body.payload as Partial<CaseDictionary>) ?? null;
  if (!parsed && typeof body.rawJson === 'string') {
    try {
      const res = sanitizeAndParseAiJson(body.rawJson);
      parsed = res.parsed;
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Invalid Case Study JSON' },
        { status: 400 }
      );
    }
  }

  const validationErrors = validateDictionary(parsed);
  if (validationErrors.length > 0 || !parsed) {
    return NextResponse.json(
      { error: `Case Study validation failed: ${validationErrors.join(' · ')}` },
      { status: 400 }
    );
  }

  const dict = parsed as CaseDictionary;
  const recordCount = dict.records.length;
  const recordMcqTotal = dict.records.reduce((sum, r) => sum + (r.quiz?.length || 0), 0);
  const totalMcqs =
    recordMcqTotal +
    (dict.presentation?.quiz ? 1 : 0) +
    (dict.forum?.quiz ? 1 : 0) +
    (dict.evidence_drawer?.quiz?.length || 0) +
    dict.atlas.quiz.length +
    dict.final_quiz.questions.length;

  const title = (body.title || dict.case_briefing.title || 'Untitled Case Study').trim();
  const subtitle = (body.subtitle || dict.case_briefing.subtitle || '').trim();
  const category = (body.category || dict.archive_meta?.domain || 'General').trim();
  const level = (body.level || dict.archive_meta?.difficulty || 'Intermediate').trim();
  const emoji = (body.emoji || '🔎').trim();
  const tags =
    Array.isArray(body.tags) && body.tags.length > 0
      ? body.tags.slice(0, 6)
      : [category, level, `${recordCount} Records`];
  const stats = (body.stats || `${recordCount} Records · ${totalMcqs} Qs`).trim();
  const estimatedTime = (
    body.estimated_time ||
    dict.archive_meta?.estimated_time ||
    (recordCount >= 10 ? '45–60 min' : '25–35 min')
  ).trim();
  const slug = (body.slug || slugifyTitle(title)).trim().toLowerCase();
  const status = body.status === 'draft' ? 'draft' : 'published';
  const isPublicDemo = body.is_public_demo !== false;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('case_studies')
    .insert({
      slug,
      title,
      subtitle,
      category,
      level,
      emoji,
      tags,
      stats,
      estimated_time: estimatedTime,
      record_count: recordCount,
      payload: dict,
      status,
      is_public_demo: isPublicDemo,
      created_by: auth.userId,
    })
    .select(
      'id, slug, title, subtitle, category, level, emoji, tags, stats, estimated_time, record_count, status, is_public_demo, created_by, created_at, updated_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
}
