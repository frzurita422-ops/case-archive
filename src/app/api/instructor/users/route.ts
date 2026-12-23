import { NextResponse } from 'next/server';
import {
  createSupabaseAdminClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';

/**
 * POST /api/instructor/users
 * Allows an Instructor (or Admin) to create a Learner ('user') account
 * and automatically link that learner to the Instructor's roster.
 */
export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'instructor' && auth.profile.role !== 'admin') {
    return NextResponse.json(
      { error: 'Instructor or Admin access required.' },
      { status: 403 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: 'Server admin key (SUPABASE_SECRET_KEY) is not configured.' },
      { status: 500 }
    );
  }

  let body: { email?: string; password?: string; fullName?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';
  const fullName = (body.fullName || '').trim();

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: 'Password must be at least 6 characters.' },
      { status: 400 }
    );
  }

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
    },
  });

  if (createErr || !created.user) {
    return NextResponse.json(
      { error: createErr?.message || 'Could not create user account.' },
      { status: 400 }
    );
  }

  const newUserId = created.user.id;

  // Ensure profile row exists with role = 'user'
  await admin.from('profiles').upsert(
    {
      id: newUserId,
      email,
      full_name: fullName,
      role: 'user',
    },
    { onConflict: 'id' }
  );

  // Automatically link this new learner to the creating Instructor
  await admin.from('instructor_students').upsert(
    {
      instructor_id: auth.userId,
      student_id: newUserId,
    },
    { onConflict: 'instructor_id,student_id' }
  );

  return NextResponse.json(
    {
      user: {
        id: newUserId,
        email,
        full_name: fullName,
        role: 'user',
      },
    },
    { status: 201 }
  );
}
