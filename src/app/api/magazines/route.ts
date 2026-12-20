import { NextResponse } from 'next/server';
import {
  createSupabaseServerClient,
  getAuthenticatedProfile,
} from '@/lib/supabase/server';
import {
  normalizeMagazineContent,
  normalizeMagazineSettings,
  slugifyTitle,
} from '@/lib/magazineUtils';

export async function GET() {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('pdf_documents')
    .select('*')
    .eq('created_by', auth.userId)
    .order('updated_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const items = (data ?? [])
    .filter((row) => row.template === 'magazine-studio')
    .map((row) => ({
      ...row,
      doc_settings: normalizeMagazineSettings(row.doc_settings),
      blocks: normalizeMagazineContent(row.blocks),
    }));

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title =
      typeof body.title === 'string' && body.title.trim()
        ? body.title.trim()
        : 'Untitled Magazine';
    const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim() : '';
    const category =
      typeof body.category === 'string' && body.category.trim()
        ? body.category.trim()
        : 'Editorial';
    const settings = normalizeMagazineSettings(
      (body.doc_settings as Record<string, unknown>) ||
        (body.settings as Record<string, unknown>) ||
        {}
    );
    const content = normalizeMagazineContent(
      body.blocks ?? { manuscript: body.manuscript ?? '', images: body.images ?? [] }
    );
    const slug = `${slugifyTitle(title)}-${Date.now().toString(36)}`;

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('pdf_documents')
      .insert({
        slug,
        title,
        subtitle,
        author: auth.profile.full_name || auth.profile.email.split('@')[0],
        category,
        template: 'magazine-studio',
        doc_settings: settings,
        blocks: content,
        status: 'published',
        created_by: auth.userId,
        created_by_email: auth.profile.email,
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      {
        item: {
          ...data,
          doc_settings: normalizeMagazineSettings(data.doc_settings),
          blocks: normalizeMagazineContent(data.blocks),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid payload' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Magazine id is required.' }, { status: 400 });
    }

    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (typeof body.title === 'string') patch.title = body.title.trim() || 'Untitled Magazine';
    if (typeof body.subtitle === 'string') patch.subtitle = body.subtitle.trim();
    if (typeof body.category === 'string') patch.category = body.category.trim() || 'Editorial';
    if (body.doc_settings || body.settings) {
      patch.doc_settings = normalizeMagazineSettings(
        (body.doc_settings as Record<string, unknown>) ||
          (body.settings as Record<string, unknown>)
      );
    }
    if (body.blocks !== undefined) {
      patch.blocks = normalizeMagazineContent(body.blocks);
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('pdf_documents')
      .update(patch)
      .eq('id', id)
      .eq('created_by', auth.userId)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      item: {
        ...data,
        doc_settings: normalizeMagazineSettings(data.doc_settings),
        blocks: normalizeMagazineContent(data.blocks),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid payload' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedProfile();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ error: 'Magazine id is required.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('pdf_documents')
    .delete()
    .eq('id', id)
    .eq('created_by', auth.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
