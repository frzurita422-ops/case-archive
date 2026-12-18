import { NextResponse } from 'next/server';
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';

const LEAD_COLUMNS =
  'id, status, website, map, email, phone, notes, country, city, job_summary, tags, video_link, linkedin_link, other_links, created_by, created_by_email, created_at, updated_at';

function toCleanString(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (Array.isArray(val)) return val.map((v) => String(v ?? '').trim()).filter(Boolean).join(', ');
  return String(val).trim();
}

function normalizeLeadInput(
  raw: Record<string, unknown>,
  userId: string,
  userEmail: string
) {
  return {
    status: toCleanString(raw.status ?? raw.Status ?? raw.study ?? raw.Study),
    website: toCleanString(raw.website ?? raw.Website),
    map: toCleanString(raw.map ?? raw.Map ?? raw.maps ?? raw.map_link),
    email: toCleanString(raw.email ?? raw.Email ?? raw.emails),
    phone: toCleanString(raw.phone ?? raw.Phone ?? raw.phones ?? raw.phone_number),
    notes: toCleanString(raw.notes ?? raw.Notes ?? raw.note),
    country: toCleanString(raw.country ?? raw.Country),
    city: toCleanString(raw.city ?? raw.City),
    job_summary: toCleanString(
      raw.job_summary ?? raw['Job Summary'] ?? raw.jobSummary ?? raw.summary
    ),
    tags: toCleanString(raw.tags ?? raw.Tags),
    video_link: toCleanString(
      raw.video_link ?? raw['Video Link'] ?? raw['Video liks'] ?? raw.videoLink ?? raw.video
    ),
    linkedin_link: toCleanString(
      raw.linkedin_link ?? raw['LinkedIn Link'] ?? raw.linkedin ?? raw.LinkedIn ?? raw.linkedinLink
    ),
    other_links: toCleanString(
      raw.other_links ?? raw['Other Links'] ?? raw.otherLinks ?? raw.links
    ),
    created_by: userId,
    created_by_email: userEmail,
  };
}

export async function GET() {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Free Users (Learners) only receive Status + Tags (all contact/link fields redacted server-side)
  if (auth.profile.role === 'user') {
    const adminClient = createSupabaseAdminClient();
    const client = adminClient ?? (await createSupabaseServerClient());
    const { data, error } = await client
      .from('outreach_leads')
      .select('id, status, tags, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const masked = (data ?? []).map((row) => ({
      id: row.id,
      status: row.status || '',
      tags: row.tags || '',
      website: '',
      map: '',
      email: '',
      phone: '',
      notes: '',
      country: '',
      city: '',
      job_summary: '',
      video_link: '',
      linkedin_link: '',
      other_links: '',
      created_by: null,
      created_by_email: '',
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));

    return NextResponse.json({ items: masked });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('outreach_leads')
    .select(LEAD_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can add Outreach rows.' },
      { status: 403 }
    );
  }

  let body: { items?: Record<string, unknown>[]; isBatchImport?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0) {
    return NextResponse.json(
      { error: 'Provide at least one outreach entry to insert.' },
      { status: 400 }
    );
  }

  // Only Admins may batch-import JSON; Instructors & Users may add rows one at a time
  if ((body.isBatchImport || rawItems.length > 1) && auth.profile.role !== 'admin') {
    return NextResponse.json(
      { error: 'Only Admins can batch-import Outreach entries via JSON.' },
      { status: 403 }
    );
  }

  const rows = rawItems.map((item) =>
    normalizeLeadInput(item || {}, auth.userId, auth.profile.email)
  );
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('outreach_leads')
    .insert(rows)
    .select(LEAD_COLUMNS);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Upgrade to Premium or Admin/Instructor access to modify Outreach entries.' },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  if (!id) {
    return NextResponse.json({ error: 'Row id is required.' }, { status: 400 });
  }

  const allowedKeys = [
    'status',
    'website',
    'map',
    'email',
    'phone',
    'notes',
    'country',
    'city',
    'job_summary',
    'tags',
    'video_link',
    'linkedin_link',
    'other_links',
  ] as const;

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  for (const key of allowedKeys) {
    if (key in body) {
      patch[key] = toCleanString(body[key]);
    }
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('outreach_leads')
    .update(patch)
    .eq('id', id)
    .select(LEAD_COLUMNS)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json(
      { error: 'Only Admins and Instructors can delete Outreach rows.' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Row id is required.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('outreach_leads').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
