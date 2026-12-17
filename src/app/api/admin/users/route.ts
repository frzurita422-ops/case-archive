import { NextResponse } from 'next/server';
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import type { UserRole } from '@/types/saas';

const VALID_ROLES: readonly UserRole[] = ['admin', 'instructor', 'user'];

export async function GET() {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  const [profilesRes, linksRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, email, full_name, role, created_at, updated_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('instructor_students')
      .select('id, instructor_id, student_id, assigned_by, created_at')
      .order('created_at', { ascending: false }),
  ]);

  if (profilesRes.error) {
    return NextResponse.json({ error: profilesRes.error.message }, { status: 500 });
  }
  if (linksRes.error) {
    return NextResponse.json({ error: linksRes.error.message }, { status: 500 });
  }

  return NextResponse.json({
    users: profilesRes.data ?? [],
    instructorLinks: linksRes.data ?? [],
    hasAdminSecretKey: Boolean(
      process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
    ),
  });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          'SUPABASE_SECRET_KEY is not configured in .env.local. Add it from your Supabase Project API Keys page to create or delete Auth users.',
      },
      { status: 503 }
    );
  }

  let body: { email?: string; password?: string; full_name?: string; role?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const email = (body.email ?? '').trim().toLowerCase();
  const password = (body.password ?? '').trim();
  const fullName = (body.full_name ?? '').trim();
  const role = (body.role ?? 'user') as UserRole;

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: 'Password must be at least 6 characters' },
      { status: 400 }
    );
  }
  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  const { data: created, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
    app_metadata: { role },
  });

  if (createError || !created.user) {
    return NextResponse.json(
      { error: createError?.message ?? 'Failed to create user' },
      { status: 400 }
    );
  }

  // Ensure profile row reflects the chosen role & full_name immediately
  const { data: profile, error: upsertError } = await adminClient
    .from('profiles')
    .upsert(
      {
        id: created.user.id,
        email,
        full_name: fullName,
        role,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
    .select('id, email, full_name, role, created_at, updated_at')
    .single();

  if (upsertError) {
    return NextResponse.json({ error: upsertError.message }, { status: 500 });
  }

  return NextResponse.json({ user: profile }, { status: 201 });
}
