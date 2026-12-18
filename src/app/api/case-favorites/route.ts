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
    .from('case_favorites')
    .select('case_study_id')
    .eq('user_id', auth.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    favoriteIds: (data ?? []).map((row) => row.case_study_id),
  });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { case_study_id?: string; favorited?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const caseStudyId = (body.case_study_id ?? '').trim();
  if (!caseStudyId) {
    return NextResponse.json({ error: 'case_study_id is required.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (body.favorited === false) {
    const { error } = await supabase
      .from('case_favorites')
      .delete()
      .eq('user_id', auth.userId)
      .eq('case_study_id', caseStudyId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ favorited: false, case_study_id: caseStudyId });
  }

  const { error } = await supabase
    .from('case_favorites')
    .upsert(
      { user_id: auth.userId, case_study_id: caseStudyId },
      { onConflict: 'user_id,case_study_id' }
    );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ favorited: true, case_study_id: caseStudyId });
}
