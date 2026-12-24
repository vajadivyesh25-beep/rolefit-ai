'use client';

import { useRef, useState } from 'react';
import { SAMPLE_INPUT } from '@/lib/sample-data';
import type { AnalysisListItem, AnalysisSummary } from '@/lib/types';
import { AnalyticsIcon, UploadIcon } from './Icons';
import { ReportSkeleton } from './ReportSkeleton';
import { ReportView } from './ReportView';

interface AnalyzerClientProps {
  initialAnalysis?: {
    id: string;
    job_title: string;
    job_description?: string;
    resume_text?: string;
    match_score: number;
    summary_json: AnalysisSummary;
    is_public: boolean;
    created_at: string;
  } | null;
}

type ViewState = 'empty' | 'loading' | 'ready' | 'error';

const MAX_UPLOAD_BYTES = 250 * 1024; // 250 KB

export function AnalyzerClient({ initialAnalysis = null }: AnalyzerClientProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [jobTitle, setJobTitle] = useState(initialAnalysis?.job_title ?? '');
  const [jobDescription, setJobDescription] = useState(initialAnalysis?.job_description ?? '');
  const [resumeText, setResumeText] = useState(initialAnalysis?.resume_text ?? '');

  const [viewState, setViewState] = useState<ViewState>(initialAnalysis ? 'ready' : 'empty');
  const [report, setReport] = useState<AnalysisListItem | null>(
    initialAnalysis
      ? {
          id: initialAnalysis.id,
          job_title: initialAnalysis.job_title,
          match_score: initialAnalysis.match_score,
          summary_json: initialAnalysis.summary_json,
          is_public: initialAnalysis.is_public,
          created_at: initialAnalysis.created_at,
        }
      : null
  );
  const [previewOnly, setPreviewOnly] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [togglingPublic, setTogglingPublic] = useState(false);

  function loadSampleInputs() {
    setJobTitle(SAMPLE_INPUT.jobTitle);
    setJobDescription(SAMPLE_INPUT.jobDescription);
    setResumeText(SAMPLE_INPUT.resumeText);
    setFieldErrors({});
    setFormError(null);
    setUploadNotice('Loaded sample role & resume. Click "Run Gap Analysis" to calibrate.');
  }

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    setUploadNotice(null);
    setFormError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.txt') && !lowerName.endsWith('.md')) {
      setFieldErrors((prev) => ({
        ...prev,
        resumeText: ['Only plain text (.txt) or Markdown (.md) files are supported in v1.'],
      }));
      event.target.value = '';
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        resumeText: ['File exceeds 250 KB limit. Paste a trimmed plain-text resume instead.'],
      }));
      event.target.value = '';
      return;
    }

    try {
      const text = await file.text();
      if (text.includes('\u0000')) {
        setFieldErrors((prev) => ({
          ...prev,
          resumeText: ['This file appears to be binary. Upload a UTF-8 .txt or .md resume.'],
        }));
        event.target.value = '';
        return;
      }

      setResumeText(text.slice(0, 30000));
      setFieldErrors((prev) => ({ ...prev, resumeText: undefined }));
      setUploadNotice(`Loaded ${file.name} (${Math.round(file.size / 1024) || 1} KB).`);
    } catch {
      setFieldErrors((prev) => ({
        ...prev,
        resumeText: ['Could not read file contents. Please paste your resume text instead.'],
      }));
    } finally {
      event.target.value = '';
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setPreviewOnly(false);

    const nextFieldErrors: Record<string, string[] | undefined> = {};
    if (jobTitle.trim().length < 2) {
      nextFieldErrors.jobTitle = ['Enter a target role title before running calibration.'];
    }
    if (jobDescription.trim().length < 50) {
      nextFieldErrors.jobDescription = [
        'Paste at least 50 characters from the job description for accurate skill extraction.',
      ];
    }
    if (resumeText.trim().length < 50) {
      nextFieldErrors.resumeText = ['Paste or upload at least 50 characters of resume content.'];
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setViewState('error');
      return;
    }

    setViewState('loading');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: jobTitle.trim(),
          jobDescription: jobDescription.trim(),
          resumeText: resumeText.trim(),
        }),
      });

      const payload = (await response.json()) as {
        analysis?: AnalysisListItem;
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
        preview?: {
          job_title: string;
          match_score: number;
          summary_json: AnalysisSummary;
        };
      };

      if (!response.ok) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setFormError(payload.error || 'Could not complete analysis. Please try again.');

        // If the DB migration hasn't been pushed yet, still show the preview gracefully
        if (payload.preview) {
          setReport({
            id: '',
            job_title: payload.preview.job_title,
            match_score: payload.preview.match_score,
            summary_json: payload.preview.summary_json,
            is_public: false,
            created_at: new Date().toISOString(),
          });
          setPreviewOnly(true);
          setViewState('ready');
          return;
        }

        setViewState('error');
        return;
      }

      if (payload.analysis) {
        setReport(payload.analysis);
        setViewState('ready');
      } else {
        setFormError('Received an empty response from the analyzer.');
        setViewState('error');
      }
    } catch {
      setFormError('Network error while reaching /api/analyze. Check your connection and retry.');
      setViewState('error');
    }
  }

  async function handleTogglePublic() {
    if (!report?.id || previewOnly) return;
    setTogglingPublic(true);
    setFormError(null);

    try {
      const nextValue = !report.is_public;
      const response = await fetch(`/api/analyses/${report.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: nextValue }),
      });

      const payload = (await response.json()) as { isPublic?: boolean; error?: string };
      if (!response.ok) {
        setFormError(payload.error || 'Failed to update sharing visibility.');
        return;
      }

      setReport((prev) => (prev ? { ...prev, is_public: Boolean(payload.isPublic) } : prev));
    } catch {
      setFormError('Network error while updating public sharing toggle.');
    } finally {
      setTogglingPublic(false);
    }
  }

  const stateBadgeLabel =
    viewState === 'loading'
      ? 'Analyzing'
      : viewState === 'ready'
        ? 'Ready'
        : viewState === 'error'
          ? 'Needs input'
          : 'Empty';

  return (
    <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Gap Analyzer</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Calibrate your resume against a target job description.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={loadSampleInputs}
            className="px-3.5 py-2 rounded-full bg-surface-container border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary transition-colors duration-state-change min-h-[38px]"
          >
            Load Sample
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-lowest recessed-well border border-outline-variant font-mono text-mono-sm text-on-surface-variant">
            <span
              className={`w-2 h-2 rounded-full ${
                viewState === 'ready'
                  ? 'bg-success'
                  : viewState === 'loading'
                    ? 'bg-secondary'
                    : viewState === 'error'
                      ? 'bg-error'
                      : 'bg-outline'
              }`}
            />
            {stateBadgeLabel}
          </span>
        </div>
      </div>

      {/* Global Error / Preview Banner */}
      {formError && (
        <div
          role="alert"
          className="rounded-sm bg-error-container border border-error/30 px-4 py-3 font-body text-body-md text-on-error-container"
        >
          {formError}
        </div>
      )}

      {/* Two-Column Analyzer Grid (5 / 7 split matching Stitch reference) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <form
          onSubmit={handleSubmit}
          aria-label="Analysis inputs"
          noValidate
          className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-gutter-md"
        >
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-on-surface">Role Title</span>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => {
                setJobTitle(e.target.value);
                if (fieldErrors.jobTitle) {
                  setFieldErrors((prev) => ({ ...prev, jobTitle: undefined }));
                }
              }}
              maxLength={160}
              placeholder="e.g. Staff Platform Engineer — Stripe"
              className={`w-full rounded bg-surface-container-lowest recessed-well border px-3.5 py-2.5 font-body text-base sm:text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none min-h-[44px] ${
                fieldErrors.jobTitle?.length ? 'border-error' : 'border-outline-variant'
              }`}
            />
            {fieldErrors.jobTitle?.[0] && (
              <span role="alert" className="font-body text-body-md text-error">
                {fieldErrors.jobTitle[0]}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-on-surface">Job Description</span>
            <textarea
              rows={5}
              value={jobDescription}
              onChange={(e) => {
                setJobDescription(e.target.value);
                if (fieldErrors.jobDescription) {
                  setFieldErrors((prev) => ({ ...prev, jobDescription: undefined }));
                }
              }}
              maxLength={20000}
              placeholder="Paste the full job description..."
              className={`w-full rounded bg-surface-container-lowest recessed-well border px-3.5 py-2.5 font-body text-base sm:text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none ${
                fieldErrors.jobDescription?.length ? 'border-error' : 'border-outline-variant'
              }`}
            />
            {fieldErrors.jobDescription?.[0] && (
              <span role="alert" className="font-body text-body-md text-error">
                {fieldErrors.jobDescription[0]}
              </span>
            )}
          </label>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label htmlFor="resume-textarea" className="font-label text-label-lg text-on-surface">
                Resume (.txt / .md)
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:underline min-h-[32px]"
              >
                <UploadIcon className="w-4 h-4" />
                <span>Upload file</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFileUpload}
                className="hidden"
                aria-label="Upload resume text or markdown file"
              />
            </div>

            <textarea
              id="resume-textarea"
              rows={6}
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                if (fieldErrors.resumeText) {
                  setFieldErrors((prev) => ({ ...prev, resumeText: undefined }));
                }
              }}
              maxLength={30000}
              placeholder="Paste your resume text or Markdown..."
              className={`w-full rounded bg-surface-container-lowest recessed-well border px-3.5 py-2.5 font-mono text-base sm:text-mono-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none ${
                fieldErrors.resumeText?.length ? 'border-error' : 'border-outline-variant'
              }`}
            />

            {uploadNotice && (
              <span className="font-mono text-mono-sm text-on-surface-variant">{uploadNotice}</span>
            )}
            {fieldErrors.resumeText?.[0] && (
              <span role="alert" className="font-body text-body-md text-error">
                {fieldErrors.resumeText[0]}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={viewState === 'loading'}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg transition-transform duration-state-change ease-state-change hover:opacity-90 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary min-h-[46px] disabled:opacity-60"
          >
            <span>{viewState === 'loading' ? 'Running Calibration…' : 'Run Gap Analysis'}</span>
          </button>
        </form>

        {/* Right Structured Report Workspace */}
        <section aria-label="Structured report" className="lg:col-span-7 flex flex-col gap-gutter-lg">
          {viewState === 'loading' && <ReportSkeleton />}

          {viewState === 'ready' && report && (
            <ReportView
              jobTitle={report.job_title}
              matchScore={report.match_score}
              summary={report.summary_json}
              reportId={previewOnly ? null : report.id}
              isPublic={report.is_public}
              createdAt={report.created_at}
              onTogglePublic={previewOnly ? undefined : handleTogglePublic}
              togglingPublic={togglingPublic}
            />
          )}

          {(viewState === 'empty' || (viewState === 'error' && !report)) && (
            <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-xl editorial-shadow flex flex-col items-center text-center gap-gutter-md">
              <span className="w-12 h-12 rounded-full bg-surface-container-lowest recessed-well border border-outline-variant flex items-center justify-center text-primary">
                <AnalyticsIcon className="w-6 h-6" />
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                {viewState === 'error' ? 'Fix highlighted fields to continue' : 'No active calibration yet'}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-md">
                Add a target role title, job description, and resume on the left to compute your
                match score, missing signals, bullet rewrites, and 5 tailored interview questions.
              </p>
              <button
                type="button"
                onClick={loadSampleInputs}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-sm text-primary hover:border-primary transition-colors duration-state-change min-h-[42px]"
              >
                Try with sample inputs
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
