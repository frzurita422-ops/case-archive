import { NextResponse } from 'next/server';
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import type { VideoScriptSlide, VideoScriptStudioSettings } from '@/types/saas';

const SCRIPT_COLUMNS =
  'id, slug, title, subtitle, category, case_study_id, tone, language, slide_count, estimated_duration, slides, studio_settings, status, created_by, created_by_email, created_at, updated_at';

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'script'}-${suffix}`;
}

function sanitizeSlides(raw: unknown): VideoScriptSlide[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (typeof item === 'string' && item.trim()) {
        return { id: `s${idx + 1}`, text: item.trim() };
      }
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const text =
        typeof obj.text === 'string'
          ? obj.text.trim()
          : typeof obj.line === 'string'
            ? obj.line.trim()
            : typeof obj.content === 'string'
              ? obj.content.trim()
              : '';
      if (!text) return null;
      const id =
        typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `s${idx + 1}`;
      const slide: VideoScriptSlide = { id, text };
      if (typeof obj.section === 'string' && obj.section.trim()) slide.section = obj.section.trim();
      if (typeof obj.pause === 'string' && obj.pause.trim()) slide.pause = obj.pause.trim();
      if (typeof obj.bg === 'string' && obj.bg.trim()) slide.bg = obj.bg.trim();
      if (typeof obj.overlay === 'string' && obj.overlay.trim()) {
        slide.overlay = obj.overlay.trim() as VideoScriptSlide['overlay'];
      }
      if (typeof obj.transition === 'string' && obj.transition.trim()) {
        slide.transition = obj.transition.trim() as VideoScriptSlide['transition'];
      }
      if (typeof obj.reveal === 'string' && obj.reveal.trim()) {
        slide.reveal = obj.reveal.trim() as VideoScriptSlide['reveal'];
      }
      if (typeof obj.speedMs === 'number' && Number.isFinite(obj.speedMs)) {
        slide.speedMs = Math.max(20, Math.min(400, Math.round(obj.speedMs)));
      }
      return slide;
    })
    .filter((s): s is VideoScriptSlide => s !== null);
}

export async function GET() {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Free Users (Learners) see published script metadata only (slides redacted server-side)
  if (auth.profile.role === 'user') {
    const adminClient = createSupabaseAdminClient();
    const client = adminClient ?? (await createSupabaseServerClient());
    const { data, error } = await client
      .from('video_scripts')
      .select(
        'id, slug, title, subtitle, category, case_study_id, tone, language, slide_count, estimated_duration, status, created_at, updated_at'
      )
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const redacted = (data ?? []).map((row) => ({
      ...row,
      slides: [],
      studio_settings: {},
      created_by: null,
      created_by_email: '',
    }));
    return NextResponse.json({ items: redacted });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('video_scripts')
    .select(SCRIPT_COLUMNS)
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
      { error: 'Only Admins and Instructors can create Video Scripts.' },
      { status: 403 }
    );
  }

  let body: {
    title?: string;
    subtitle?: string;
    category?: string;
    case_study_id?: string | null;
    tone?: string;
    language?: string;
    estimated_duration?: string;
    slides?: unknown[];
    studio_settings?: VideoScriptStudioSettings;
    status?: 'draft' | 'published';
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const slides = sanitizeSlides(body.slides);
  if (slides.length === 0) {
    return NextResponse.json(
      { error: 'Script JSON must include at least one slide in "slides".' },
      { status: 400 }
    );
  }

  const title = (body.title ?? '').trim() || 'Untitled YouTube Script';
  const estMinutes = Math.max(1, Math.round(slides.length / 18));
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('video_scripts')
    .insert({
      slug: slugify(title),
      title,
      subtitle: (body.subtitle ?? '').trim(),
      category: (body.category ?? '').trim() || 'General',
      case_study_id: body.case_study_id || null,
      tone: (body.tone ?? '').trim() || 'Explanatory',
      language: (body.language ?? '').trim() || 'English',
      slide_count: slides.length,
      estimated_duration: (body.estimated_duration ?? '').trim() || `~${estMinutes} min`,
      slides,
      studio_settings: body.studio_settings || {
        bg: 'editorial-ivory',
        transition: 'fade',
        reveal: 'word-fade',
        speedMs: 95,
        fontSize: 'lg',
      },
      status: body.status === 'published' ? 'published' : 'draft',
      created_by: auth.userId,
      created_by_email: auth.profile.email,
    })
    .select(SCRIPT_COLUMNS)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (auth.profile.role !== 'admin' && auth.profile.role !== 'instructor') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let body: {
    id?: string;
    title?: string;
    subtitle?: string;
    category?: string;
    status?: 'draft' | 'published';
    slides?: unknown[];
    studio_settings?: VideoScriptStudioSettings;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const id = (body.id ?? '').trim();
  if (!id) {
    return NextResponse.json({ error: 'Script id is required.' }, { status: 400 });
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.title === 'string' && body.title.trim()) patch.title = body.title.trim();
  if (typeof body.subtitle === 'string') patch.subtitle = body.subtitle.trim();
  if (typeof body.category === 'string' && body.category.trim()) patch.category = body.category.trim();
  if (body.status === 'draft' || body.status === 'published') patch.status = body.status;
  if (body.studio_settings && typeof body.studio_settings === 'object') {
    patch.studio_settings = body.studio_settings;
  }
  if (Array.isArray(body.slides)) {
    const slides = sanitizeSlides(body.slides);
    patch.slides = slides;
    patch.slide_count = slides.length;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('video_scripts')
    .update(patch)
    .eq('id', id)
    .select(SCRIPT_COLUMNS)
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
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Script id is required.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('video_scripts').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
