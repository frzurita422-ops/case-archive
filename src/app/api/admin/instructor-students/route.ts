import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  let body: { instructor_id?: string; student_id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const instructorId = (body.instructor_id ?? '').trim();
  const studentId = (body.student_id ?? '').trim();
  if (!instructorId || !studentId) {
    return NextResponse.json(
      { error: 'Both instructor_id and student_id are required' },
      { status: 400 }
    );
  }
  if (instructorId === studentId) {
    return NextResponse.json(
      { error: 'Instructor and student must be different accounts' },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('instructor_students')
    .upsert(
      {
        instructor_id: instructorId,
        student_id: studentId,
        assigned_by: auth.userId,
      },
      { onConflict: 'instructor_id,student_id' }
    )
    .select('id, instructor_id, student_id, assigned_by, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ link: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  const instructorId = url.searchParams.get('instructor_id');
  const studentId = url.searchParams.get('student_id');

  const supabase = await createSupabaseServerClient();
  let query = supabase.from('instructor_students').delete();
  if (id) {
    query = query.eq('id', id);
  } else if (instructorId && studentId) {
    query = query.eq('instructor_id', instructorId).eq('student_id', studentId);
  } else {
    return NextResponse.json(
      { error: 'Provide id or instructor_id & student_id' },
      { status: 400 }
    );
  }

  const { error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
