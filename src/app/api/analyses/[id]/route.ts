import { NextRequest, NextResponse } from 'next/server';
import { togglePublicSchema, uuidSchema } from '@/lib/schemas';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid analysis ID.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: ownRow } = await supabase
      .from('analyses')
      .select('id, job_title, job_description, resume_text, match_score, summary_json, is_public, created_at')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (ownRow) {
      return NextResponse.json({ analysis: ownRow, isOwner: true });
    }
  }

  // Non-owners only ever receive safe non-PII columns through the security-definer RPC
  const { data: publicRows, error } = await supabase.rpc('get_public_analysis', {
    report_id: id,
  });

  const publicRow = Array.isArray(publicRows) ? publicRows[0] : null;
  if (error || !publicRow) {
    return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
  }

  return NextResponse.json({ analysis: publicRow, isOwner: false });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid analysis ID.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = togglePublicSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Provide { isPublic: boolean }.' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('analyses')
    .update({ is_public: parsed.data.isPublic })
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id, is_public')
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: 'Report not found or update failed.' }, { status: 404 });
  }

  return NextResponse.json({ id: data.id, isPublic: data.is_public });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid analysis ID.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('analyses')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: 'Report not found or delete failed.' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id: data.id });
}
