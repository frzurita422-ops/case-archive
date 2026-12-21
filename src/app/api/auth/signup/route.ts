import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      fullName?: string;
    };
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

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json({ fallbackClientSignup: true }, { status: 501 });
    }

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (error || !data.user) {
      const msg = error?.message || 'Could not create account.';
      const status = msg.toLowerCase().includes('already') ? 409 : 400;
      return NextResponse.json({ error: msg }, { status });
    }

    // Ensure profile row exists immediately so /dashboard loads cleanly on first login
    await admin.from('profiles').upsert(
      {
        id: data.user.id,
        email,
        full_name: fullName,
        role: 'user',
      },
      { onConflict: 'id' }
    );

    return NextResponse.json({ ok: true, userId: data.user.id }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Signup failed.' },
      { status: 400 }
    );
  }
}
