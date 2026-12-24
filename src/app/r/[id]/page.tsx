import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppHeader } from '@/components/AppHeader';
import { ReportView } from '@/components/ReportView';
import { analysisSummarySchema, uuidSchema } from '@/lib/schemas';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface PublicReportPageProps {
  params: Promise<{ id: string }>;
}

export default async function PublicReportPage({ params }: PublicReportPageProps) {
  const { id } = await params;

  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  const supabase = await createSupabaseServerClient();

  // Security-definer RPC exposes ONLY non-PII columns when is_public = true
  const { data: rows, error } = await supabase.rpc('get_public_analysis', {
    report_id: id,
  });

  const report = Array.isArray(rows) ? rows[0] : null;
  if (error || !report) {
    notFound();
  }

  const parsedSummary = analysisSummarySchema.safeParse(report.summary_json);
  if (!parsedSummary.success) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader mode="public" />

      <main className="flex-1 max-w-4xl mx-auto w-full px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
              Public Calibration Sheet · Read-Only
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface">{report.job_title}</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Private resume text and personal contact details are never shared on public reports.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-surface-container border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary transition-colors self-start sm:self-center whitespace-nowrap min-h-[40px]"
          >
            Create your own
          </Link>
        </div>

        <ReportView
          jobTitle={report.job_title}
          matchScore={report.match_score}
          summary={parsedSummary.data}
          reportId={report.id}
          isPublic
          createdAt={report.created_at}
        />
      </main>
    </div>
  );
}
