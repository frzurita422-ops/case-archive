import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';

const LEAD_COLUMNS =
  'id, name, company_name, role_title, priority, deal_value, next_follow_up, status, website, map, email, phone, notes, country, city, job_summary, tags, video_link, linkedin_link, other_links, created_by, created_by_email, created_at, updated_at';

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
    name: toCleanString(raw.name ?? raw.Name ?? raw.contact_name ?? raw.contactName),
    company_name: toCleanString(raw.company_name ?? raw.company ?? raw.Company),
    role_title: toCleanString(raw.role_title ?? raw.title ?? raw.role ?? raw.Role),
    priority: toCleanString(raw.priority ?? raw.Priority) || 'Medium',
    deal_value: toCleanString(raw.deal_value ?? raw.dealValue ?? raw.value ?? raw.Value),
    next_follow_up: toCleanString(raw.next_follow_up ?? raw.nextFollowUp ?? raw.follow_up),
    status: toCleanString(raw.status ?? raw.Status ?? raw.study ?? raw.Study) || 'New',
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

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('outreach_leads')
    .select(LEAD_COLUMNS)
    .eq('created_by', auth.userId)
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
    'name',
    'company_name',
    'role_title',
    'priority',
    'deal_value',
    'next_follow_up',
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
    .eq('created_by', auth.userId)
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

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Row id is required.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('outreach_leads')
    .delete()
    .eq('id', id)
    .eq('created_by', auth.userId);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
