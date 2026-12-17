import { NextResponse } from 'next/server';
import { getAuthenticatedProfile } from '@/lib/supabase/server';

export async function GET() {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ user: null, profile: null, emailConfirmed: false });
  }
  return NextResponse.json({
    user: { id: auth.userId, email: auth.profile.email },
    emailConfirmed: auth.emailConfirmed,
    profile: auth.profile,
  });
}
