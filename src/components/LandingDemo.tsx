'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SAMPLE_INPUT, SAMPLE_PUBLIC_REPORT } from '@/lib/sample-data';
import { ReportSkeleton } from './ReportSkeleton';
import { ReportView } from './ReportView';

interface LandingDemoProps {
  isSignedIn: boolean;
}

export function LandingDemo({ isSignedIn }: LandingDemoProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>('idle');

  function handleTrySample() {
    setStatus('loading');
    const el = document.getElementById('demo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => setStatus('ready'), 420);
  }

  return (
    <>
      {/* Hero CTAs */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl pt-12 md:pt-20 pb-10 md:pb-14">
        <div className="max-w-3xl flex flex-col gap-gutter-lg">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface-variant">
            <span className="w-2 h-2 rounded-full bg-secondary" />
            <span>Resume-to-JD Gap Calibration &amp; Interview Prep</span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface tracking-tight">
            Know your exact fit before you hit apply.
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
            Paste a target job description and your resume. RoleFit AI scores your match, surfaces
            missing competencies, rewrites weak bullets into quantified impact, and prepares 5
            role-specific interview questions.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleTrySample}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 active:scale-95 transition-all duration-state-change min-h-[46px]"
            >
              <span>Try Sample Analysis</span>
            </button>
            <Link
              href={isSignedIn ? '/dashboard' : '/signup'}
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-surface-container border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary transition-colors duration-state-change min-h-[46px]"
            >
              {isSignedIn ? 'Open Analyzer' : 'Analyze Your Resume'}
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive 1-Click Demo Workspace */}
      <section
        id="demo"
        className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl pb-16 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Read-Only Sample Inputs */}
          <div className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-primary uppercase">
                Sample Calibration Input
              </span>
              <span className="px-2.5 py-0.5 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface-variant">
                No login required
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-on-surface">Role Title</span>
              <div className="rounded bg-surface-container-lowest recessed-well border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface">
                {SAMPLE_INPUT.jobTitle}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-on-surface">Job Description</span>
              <div className="rounded bg-surface-container-lowest recessed-well border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface-variant line-clamp-5">
                {SAMPLE_INPUT.jobDescription}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-on-surface">Resume (.txt / .md)</span>
              <pre className="rounded bg-surface-container-lowest recessed-well border border-outline-variant px-3.5 py-2.5 font-mono text-mono-sm text-on-surface-variant whitespace-pre-wrap overflow-hidden max-h-40">
                {SAMPLE_INPUT.resumeText}
              </pre>
            </div>

            <button
              type="button"
              onClick={handleTrySample}
              className="w-full inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 active:scale-95 transition-all duration-state-change min-h-[44px]"
            >
              {status === 'ready' ? 'Re-run Sample Calibration' : 'Run Sample Analysis'}
            </button>
          </div>

          {/* Right Output Preview */}
          <div className="lg:col-span-7">
            {status === 'loading' ? (
              <ReportSkeleton />
            ) : (
              <ReportView
                jobTitle={SAMPLE_PUBLIC_REPORT.job_title}
                matchScore={SAMPLE_PUBLIC_REPORT.match_score}
                summary={SAMPLE_PUBLIC_REPORT.summary_json}
                isSample
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
