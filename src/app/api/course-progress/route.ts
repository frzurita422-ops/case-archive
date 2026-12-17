import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import type { CourseProgressStatus } from '@/types/saas';

const VALID_STATUSES = new Set<CourseProgressStatus>(['pending', 'in_progress', 'completed']);

export async function GET() {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('course_progress')
    .select('id, course_id, user_id, status, opened_at, completed_at, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ progress: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: {
    course_id?: string;
    status?: CourseProgressStatus;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const courseId = (body.course_id ?? '').trim();
  const status = body.status;
  if (!courseId || !status || !VALID_STATUSES.has(status)) {
    return NextResponse.json(
      { error: 'Valid course_id and status (pending | in_progress | completed) are required.' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('course_progress')
    .upsert(
      {
        course_id: courseId,
        user_id: auth.userId,
        status,
        opened_at: status === 'pending' ? null : now,
        completed_at: status === 'completed' ? now : null,
        updated_at: now,
      },
      { onConflict: 'course_id,user_id' }
    )
    .select('id, course_id, user_id, status, opened_at, completed_at, updated_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}
