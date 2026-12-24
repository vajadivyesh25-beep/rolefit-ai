import { NextRequest, NextResponse } from 'next/server';
import { runGapAnalysis } from '@/lib/analyzer';
import { checkRateLimit } from '@/lib/rate-limit';
import { analyzeInputSchema } from '@/lib/schemas';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const MAX_JSON_BODY_BYTES = 120 * 1024; // 120 KB cap

export async function POST(request: NextRequest) {
  try {
    const contentLength = Number(request.headers.get('content-length') || '0');
    if (contentLength > MAX_JSON_BODY_BYTES) {
      return NextResponse.json(
        { error: 'Request payload is too large. Keep resume and job description concise.' },
        { status: 413 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Please sign in to run and save a gap analysis.' },
        { status: 401 }
      );
    }

    // Sliding-window rate limit per user + IP
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    const userLimit = checkRateLimit(`analyze:user:${user.id}`, 10, 10 * 60 * 1000);
    const ipLimit = checkRateLimit(`analyze:ip:${ip}`, 20, 10 * 60 * 1000);

    if (!userLimit.allowed || !ipLimit.allowed) {
      const retryAfter = Math.max(userLimit.retryAfterSeconds, ipLimit.retryAfterSeconds);
      return NextResponse.json(
        { error: 'Rate limit reached. Please wait a moment before running another analysis.' },
        {
          status: 429,
          headers: { 'Retry-After': String(retryAfter) },
        }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const parsed = analyzeInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      return NextResponse.json(
        {
          error: 'Please fix the highlighted input fields and try again.',
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await runGapAnalysis(parsed.data);

    const { data: inserted, error: dbError } = await supabase
      .from('analyses')
      .insert({
        user_id: user.id,
        job_title: parsed.data.jobTitle,
        job_description: parsed.data.jobDescription,
        resume_text: parsed.data.resumeText,
        match_score: result.matchScore,
        summary_json: result.summary,
        is_public: false,
      })
      .select('id, job_title, match_score, summary_json, is_public, created_at')
      .single();

    if (dbError || !inserted) {
      return NextResponse.json(
        {
          error:
            'Analysis generated, but could not be saved to Supabase yet. Verify the database migration has been applied.',
          preview: {
            job_title: parsed.data.jobTitle,
            match_score: result.matchScore,
            summary_json: result.summary,
          },
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ analysis: inserted }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error while analyzing your resume. Please try again.' },
      { status: 500 }
    );
  }
}
