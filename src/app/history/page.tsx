import { redirect } from 'next/navigation';
import { AppHeader } from '@/components/AppHeader';
import { HistoryClient } from '@/components/HistoryClient';
import { analysisSummarySchema } from '@/lib/schemas';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { AnalysisListItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/history');
  }

  const { data, error } = await supabase
    .from('analyses')
    .select('id, job_title, match_score, summary_json, is_public, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  const items: AnalysisListItem[] = [];
  if (Array.isArray(data)) {
    for (const row of data) {
      const parsedSummary = analysisSummarySchema.safeParse(row.summary_json);
      if (parsedSummary.success) {
        items.push({
          id: row.id,
          job_title: row.job_title,
          match_score: row.match_score,
          summary_json: parsedSummary.data,
          is_public: row.is_public,
          created_at: row.created_at,
        });
      }
    }
  }

  const dbNotice = error
    ? 'Could not load saved history yet. Verify the Supabase schema migration has been applied.'
    : null;

  const userName = (user.user_metadata?.full_name as string | undefined) ?? null;

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader userEmail={user.email} userName={userName} mode="workspace" />
      <HistoryClient initialItems={items} dbNotice={dbNotice} />
    </div>
  );
}
