import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import type { CourseModule } from '@/types/saas';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

export async function GET(
  _request: Request,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  const { idOrSlug } = await context.params;
  const supabase = await createSupabaseServerClient();

  const filterCol = UUID_REGEX.test(idOrSlug) ? 'id' : 'slug';
  const { data: course, error } = await supabase
    .from('courses')
    .select(
      'id, slug, title, subtitle, category, level, length_tier, emoji, tags, estimated_time, module_count, activity_count, modules, status, is_public_demo, created_by, created_at, updated_at'
    )
    .eq(filterCol, idOrSlug)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!course) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 });
  }

  // Resolve all referenced case studies in one batch query
  const mods = Array.isArray(course.modules) ? (course.modules as CourseModule[]) : [];
  const allCaseIds = Array.from(
    new Set(mods.flatMap((m) => (Array.isArray(m.case_study_ids) ? m.case_study_ids : [])))
  );

  let caseStudies: Record<string, unknown>[] = [];
  if (allCaseIds.length > 0) {
    const { data: csRows } = await supabase
      .from('case_studies')
      .select(
        'id, slug, title, subtitle, category, level, emoji, tags, stats, estimated_time, record_count, status'
      )
      .in('id', allCaseIds);
    caseStudies = csRows ?? [];
  }

  return NextResponse.json({ item: course, caseStudies });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can update Courses.' },
      { status: 403 }
    );
  }

  const { idOrSlug } = await context.params;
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

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (typeof body.title === 'string' && body.title.trim()) patch.title = body.title.trim();
  if (typeof body.subtitle === 'string') patch.subtitle = body.subtitle.trim();
  if (typeof body.category === 'string' && body.category.trim()) patch.category = body.category.trim();
  if (typeof body.level === 'string' && body.level.trim()) patch.level = body.level.trim();
  if (typeof body.length_tier === 'string' && body.length_tier.trim()) patch.length_tier = body.length_tier.trim();
  if (typeof body.emoji === 'string' && body.emoji.trim()) patch.emoji = body.emoji.trim();
  if (typeof body.estimated_time === 'string') patch.estimated_time = body.estimated_time.trim();
  if (Array.isArray(body.tags)) patch.tags = body.tags;
  if (body.status === 'draft' || body.status === 'published') patch.status = body.status;
  if (typeof body.is_public_demo === 'boolean') patch.is_public_demo = body.is_public_demo;

  if (Array.isArray(body.modules)) {
    const modules = sanitizeModules(body.modules);
    patch.modules = modules;
    patch.module_count = modules.length;
    patch.activity_count = modules.reduce((sum, m) => sum + m.case_study_ids.length, 0);
  }

  const supabase = await createSupabaseServerClient();
  const filterCol = UUID_REGEX.test(idOrSlug) ? 'id' : 'slug';
  let updateQuery = supabase.from('courses').update(patch).eq(filterCol, idOrSlug);
  if (auth.profile.role === 'instructor') {
    updateQuery = updateQuery.eq('created_by', auth.userId);
  }
  const { data, error } = await updateQuery
    .select(
      'id, slug, title, subtitle, category, level, length_tier, emoji, tags, estimated_time, module_count, activity_count, modules, status, is_public_demo, created_by, created_at, updated_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can delete Courses.' },
      { status: 403 }
    );
  }

  const { idOrSlug } = await context.params;
  const supabase = await createSupabaseServerClient();
  const filterCol = UUID_REGEX.test(idOrSlug) ? 'id' : 'slug';
  let deleteQuery = supabase.from('courses').delete().eq(filterCol, idOrSlug);
  if (auth.profile.role === 'instructor') {
    deleteQuery = deleteQuery.eq('created_by', auth.userId);
  }
  const { error } = await deleteQuery;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
