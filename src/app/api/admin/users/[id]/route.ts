import { NextResponse } from 'next/server';
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import type { UserRole } from '@/types/saas';

const VALID_ROLES: readonly UserRole[] = ['admin', 'instructor', 'user'];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { id } = await context.params;
  let body: { role?: string; full_name?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const updates: Record<string, string> = { updated_at: new Date().toISOString() };
  if (typeof body.full_name === 'string') {
    updates.full_name = body.full_name.trim();
  }
  if (typeof body.role === 'string') {
    if (!VALID_ROLES.includes(body.role as UserRole)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }
    if (id === auth.userId && body.role !== 'admin') {
      return NextResponse.json(
        { error: 'You cannot demote your own admin account.' },
        { status: 400 }
      );
    }
    updates.role = body.role;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', id)
    .select('id, email, full_name, role, created_at, updated_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Keep auth.users app_metadata.role in sync if admin secret key is available
  if (updates.role) {
    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      await adminClient.auth.admin
        .updateUserById(id, { app_metadata: { role: updates.role } })
        .catch(() => undefined);
    }
  }

  return NextResponse.json({ user: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === auth.userId) {
    return NextResponse.json(
      { error: 'You cannot delete your own active admin account.' },
      { status: 400 }
    );
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          'SUPABASE_SECRET_KEY is not configured in .env.local. Add it from your Supabase Project API Keys page to delete Auth users.',
      },
      { status: 503 }
    );
  }

  const { error } = await adminClient.auth.admin.deleteUser(id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true, id });
}
