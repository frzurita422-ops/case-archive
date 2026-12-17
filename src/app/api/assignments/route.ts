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

  const [assignmentsRes, linksRes, studentsRes] = await Promise.all([
    supabase
      .from('case_assignments')
      .select(
        `
        id, case_study_id, assignee_id, assigned_by, due_date, notes, created_at,
        case_study:case_studies (
          id, slug, title, subtitle, category, level, emoji, tags, stats, estimated_time, record_count, status, is_public_demo, created_by, created_at
        ),
        assignee:profiles!case_assignments_assignee_id_fkey (id, email, full_name, role),
        assigner:profiles!case_assignments_assigned_by_fkey (id, email, full_name, role)
      `
      )
      .order('created_at', { ascending: false }),
    auth.profile.role === 'instructor'
      ? supabase
          .from('instructor_students')
          .select('id, instructor_id, student_id, assigned_by, created_at')
          .eq('instructor_id', auth.userId)
      : Promise.resolve({ data: [], error: null }),
    auth.profile.role === 'instructor'
      ? supabase
          .from('profiles')
          .select('id, email, full_name, role, created_at')
          .neq('id', auth.userId)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (assignmentsRes.error) {
    return NextResponse.json({ error: assignmentsRes.error.message }, { status: 500 });
  }

  return NextResponse.json({
    assignments: assignmentsRes.data ?? [],
    linkedStudents: studentsRes.data ?? [],
    instructorLinks: linksRes.data ?? [],
  });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can assign Case Studies.' },
      { status: 403 }
    );
  }

  let body: {
    case_study_id?: string;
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

  const caseStudyId = (body.case_study_id ?? '').trim();
  const targets = Array.isArray(body.assignee_ids)
    ? body.assignee_ids.filter(Boolean)
    : body.assignee_id
      ? [body.assignee_id]
      : [];

  if (!caseStudyId || targets.length === 0) {
    return NextResponse.json(
      { error: 'case_study_id and at least one assignee_id are required.' },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const rows = targets.map((assigneeId) => ({
    case_study_id: caseStudyId,
    assignee_id: assigneeId,
    assigned_by: auth.userId,
    due_date: body.due_date || null,
    notes: (body.notes ?? '').trim(),
  }));

  const { data, error } = await supabase
    .from('case_assignments')
    .upsert(rows, { onConflict: 'case_study_id,assignee_id' })
    .select('id, case_study_id, assignee_id, assigned_by, due_date, notes, created_at');

  if (error) {
    return NextResponse.json(
      {
        error:
          error.message.includes('row-level security')
            ? 'Permission denied: Instructors can only assign Case Studies that were assigned to them by an Admin, and only to their linked students.'
            : error.message,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ assignments: data ?? [] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Assignment id is required' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('case_assignments').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
