import { redirect } from 'next/navigation';
import { AnalyzerClient } from '@/components/AnalyzerClient';
import { AppHeader } from '@/components/AppHeader';
import { analysisSummarySchema, uuidSchema } from '@/lib/schemas';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface DashboardPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/dashboard');
  }

  const { id } = await searchParams;
  let initialAnalysis = null;

  if (id && uuidSchema.safeParse(id).success) {
    const { data } = await supabase
      .from('analyses')
      .select('id, job_title, job_description, resume_text, match_score, summary_json, is_public, created_at')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      const parsedSummary = analysisSummarySchema.safeParse(data.summary_json);
      if (parsedSummary.success) {
        initialAnalysis = {
          id: data.id,
          job_title: data.job_title,
          job_description: data.job_description,
          resume_text: data.resume_text,
          match_score: data.match_score,
          summary_json: parsedSummary.data,
          is_public: data.is_public,
          created_at: data.created_at,
        };
      }
    }
  }

  const userName = (user.user_metadata?.full_name as string | undefined) ?? null;

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader userEmail={user.email} userName={userName} mode="workspace" />
      <AnalyzerClient initialAnalysis={initialAnalysis} />
    </div>
  );
}
