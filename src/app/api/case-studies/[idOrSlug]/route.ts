import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  const { idOrSlug } = await context.params;
  const supabase = await createSupabaseServerClient();

  const col = UUID_RE.test(idOrSlug) ? 'id' : 'slug';
  const { data, error } = await supabase
    .from('case_studies')
    .select(
      'id, slug, title, subtitle, category, level, emoji, tags, stats, estimated_time, record_count, payload, status, is_public_demo, created_by, created_at, updated_at'
    )
    .eq(col, idOrSlug)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Case study not found' }, { status: 404 });
  }

  return NextResponse.json({ item: data });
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
    return NextResponse.json({ error: 'Admin or Instructor access required' }, { status: 403 });
  }

  const { idOrSlug } = await context.params;
  let body: {
    status?: 'draft' | 'published';
    is_public_demo?: boolean;
    title?: string;
    category?: string;
    level?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.status === 'draft' || body.status === 'published') updates.status = body.status;
  if (typeof body.is_public_demo === 'boolean') updates.is_public_demo = body.is_public_demo;
  if (typeof body.title === 'string' && body.title.trim()) updates.title = body.title.trim();
  if (typeof body.category === 'string' && body.category.trim())
    updates.category = body.category.trim();
  if (typeof body.level === 'string' && body.level.trim()) updates.level = body.level.trim();

  const supabase = await createSupabaseServerClient();
  const col = UUID_RE.test(idOrSlug) ? 'id' : 'slug';
  let updateQuery = supabase.from('case_studies').update(updates).eq(col, idOrSlug);
  if (auth.profile.role === 'instructor') {
    updateQuery = updateQuery.eq('created_by', auth.userId);
  }
  const { data, error } = await updateQuery
    .select(
      'id, slug, title, subtitle, category, level, emoji, tags, stats, estimated_time, record_count, status, is_public_demo, created_by, created_at, updated_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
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
    return NextResponse.json({ error: 'Admin or Instructor access required' }, { status: 403 });
  }

  const { idOrSlug } = await context.params;
  const supabase = await createSupabaseServerClient();
  const col = UUID_RE.test(idOrSlug) ? 'id' : 'slug';

  let deleteQuery = supabase.from('case_studies').delete().eq(col, idOrSlug);
  if (auth.profile.role === 'instructor') {
    deleteQuery = deleteQuery.eq('created_by', auth.userId);
  }
  const { error } = await deleteQuery;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
