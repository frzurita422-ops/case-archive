import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';

export async function GET() {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('course_assignments')
    .select(
      `
      id, course_id, assignee_id, assigned_by, due_date, notes, created_at,
      course:courses (
        id, slug, title, subtitle, category, level, length_tier, emoji, tags, estimated_time, module_count, activity_count, modules, status, is_public_demo, created_by, created_at
      ),
      assignee:profiles!course_assignments_assignee_id_fkey (id, email, full_name, role),
      assigner:profiles!course_assignments_assigned_by_fkey (id, email, full_name, role)
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ courseAssignments: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can assign Courses.' },
      { status: 403 }
    );
  }

  let body: {
    course_id?: string;
    assignee_ids?: string[];
    assignee_id?: string;
    due_date?: string | null;
    notes?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const courseId = (body.course_id ?? '').trim();
  const targets = Array.isArray(body.assignee_ids)
    ? body.assignee_ids.filter(Boolean)
    : body.assignee_id
      ? [body.assignee_id]
      : [];

  if (!courseId || targets.length === 0) {
    return NextResponse.json(
      { error: 'course_id and at least one assignee_id are required.' },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const rows = targets.map((assigneeId) => ({
    course_id: courseId,
    assignee_id: assigneeId,
    assigned_by: auth.userId,
    due_date: body.due_date || null,
    notes: (body.notes ?? '').trim(),
  }));

  const { data, error } = await supabase
    .from('course_assignments')
    .upsert(rows, { onConflict: 'course_id,assignee_id' })
    .select('id, course_id, assignee_id, assigned_by, due_date, notes, created_at');

  if (error) {
    return NextResponse.json(
      {
        error: error.message.includes('row-level security')
          ? 'Permission denied: Instructors can only assign Courses that were assigned to them by an Admin, and only to their linked students.'
          : error.message,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ courseAssignments: data ?? [] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Assignment id is required.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('course_assignments').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
