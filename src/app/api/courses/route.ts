import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import type { CourseModule } from '@/types/saas';

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'course'}-${suffix}`;
}

function sanitizeModules(raw: unknown): CourseModule[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((m, idx) => {
      if (!m || typeof m !== 'object') return null;
      const obj = m as Record<string, unknown>;
      const title = typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim() : `Module ${idx + 1}`;
      const description = typeof obj.description === 'string' ? obj.description.trim() : '';
      const ids = Array.isArray(obj.case_study_ids)
        ? obj.case_study_ids.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        : [];
      const id =
        typeof obj.id === 'string' && obj.id.trim()
          ? obj.id.trim()
          : `mod-${idx + 1}-${Math.random().toString(36).slice(2, 6)}`;
      return { id, title, description, case_study_ids: ids };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get('status');

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from('courses')
    .select(
      'id, slug, title, subtitle, category, level, length_tier, emoji, tags, estimated_time, module_count, activity_count, modules, status, is_public_demo, created_by, created_at, updated_at'
    )
    .order('created_at', { ascending: false });

  if (statusFilter === 'published' || statusFilter === 'draft') {
    query = query.eq('status', statusFilter);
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
      { error: 'Only Admins and Instructors can create Courses.' },
      { status: 403 }
    );
  }

  let body: {
    title?: string;
    subtitle?: string;
    category?: string;
    level?: string;
    length_tier?: string;
    emoji?: string;
    tags?: string[];
    estimated_time?: string;
    modules?: CourseModule[];
    status?: 'draft' | 'published';
    is_public_demo?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const title = (body.title ?? '').trim();
  if (!title) {
    return NextResponse.json({ error: 'Course title is required.' }, { status: 400 });
  }

  const modules = sanitizeModules(body.modules);
  if (modules.length === 0) {
    return NextResponse.json(
      { error: 'Add at least one module to the course.' },
      { status: 400 }
    );
  }

  const activityCount = modules.reduce((sum, m) => sum + m.case_study_ids.length, 0);
  const category = (body.category ?? '').trim() || 'General';
  const level = (body.level ?? '').trim() || 'Intermediate';
  const lengthTier = (body.length_tier ?? '').trim() || 'Long';
  const emoji = (body.emoji ?? '').trim() || '🎓';
  const status = body.status === 'published' ? 'published' : 'draft';
  const isPublicDemo = body.is_public_demo !== false;
  const tags =
    Array.isArray(body.tags) && body.tags.length > 0
      ? body.tags
      : [category, level, lengthTier, `${modules.length} Modules`];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('courses')
    .insert({
      slug: slugify(title),
      title,
      subtitle: (body.subtitle ?? '').trim(),
      category,
      level,
      length_tier: lengthTier,
      emoji,
      tags,
      estimated_time: (body.estimated_time ?? '').trim(),
      module_count: modules.length,
      activity_count: activityCount,
      modules,
      status,
      is_public_demo: isPublicDemo,
      created_by: auth.userId,
    })
    .select(
      'id, slug, title, subtitle, category, level, length_tier, emoji, tags, estimated_time, module_count, activity_count, modules, status, is_public_demo, created_by, created_at, updated_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
}
