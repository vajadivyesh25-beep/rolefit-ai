'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { AnalysisSummary } from '@/lib/types';
import {
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  ExternalLinkIcon,
  MissingCircleIcon,
} from './Icons';

interface ReportViewProps {
  jobTitle?: string;
  matchScore: number;
  summary: AnalysisSummary;
  reportId?: string | null;
  isPublic?: boolean;
  isSample?: boolean;
  createdAt?: string;
  onTogglePublic?: () => void;
  togglingPublic?: boolean;
}

const CIRCLE_RADIUS = 33;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

export function ReportView({
  jobTitle,
  matchScore,
  summary,
  reportId,
  isPublic = false,
  isSample = false,
  createdAt,
  onTogglePublic,
  togglingPublic = false,
}: ReportViewProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const clampedScore = Math.max(0, Math.min(100, Math.round(matchScore)));
  const dashOffset = CIRCLE_CIRCUMFERENCE * (1 - clampedScore / 100);

  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  async function copyText(text: string, index: number) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex((prev) => (prev === index ? null : prev)), 1500);
  }

  async function copyPublicLink() {
    if (!reportId || typeof window === 'undefined') return;
    const url = `${window.location.origin}/r/${reportId}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard failures
    }
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 1600);
  }

  const engineLabel =
    summary.engine === 'openai'
      ? 'OpenAI live calibration'
      : summary.engine === 'gemini'
        ? 'Gemini live calibration'
        : isSample
          ? 'Sample calibration sheet'
          : 'Built-in heuristic calibration';

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Match Score + Signal Chips Card */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div
              className="relative w-24 h-24 flex items-center justify-center shrink-0 rounded-full bg-surface-container-lowest recessed-well border border-outline-variant"
              aria-label={`Match score ${clampedScore} out of 100`}
            >
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle
                  cx="40"
                  cy="40"
                  r={CIRCLE_RADIUS}
                  fill="none"
                  stroke="#E2E6EE"
                  strokeWidth="6"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={CIRCLE_RADIUS}
                  fill="none"
                  stroke="#F7D02C"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={CIRCLE_CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
              </svg>
              <span className="absolute font-mono text-title-lg text-primary tabular-nums">
                {clampedScore}%
              </span>
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Calibration Score
                </span>
                {formattedDate && (
                  <span className="font-mono text-mono-sm text-outline">· {formattedDate}</span>
                )}
              </div>
              <h2 className="font-headline text-headline-md text-on-surface leading-tight">
                {summary.fitLabel}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {summary.fitSummary}
              </p>
              {jobTitle && (
                <p className="font-mono text-mono-sm text-outline truncate" title={jobTitle}>
                  {jobTitle} · {engineLabel}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
            {reportId && !isSample && onTogglePublic && (
              <button
                type="button"
                onClick={onTogglePublic}
                disabled={togglingPublic}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded border font-label text-label-sm transition-colors duration-state-change min-h-[38px] disabled:opacity-60 ${
                  isPublic
                    ? 'bg-success-container border-success/30 text-on-success-container hover:opacity-90'
                    : 'bg-surface-container-high border-outline-variant text-on-surface hover:border-primary hover:text-primary'
                }`}
              >
                <span>{togglingPublic ? 'Updating…' : isPublic ? 'Public: On' : 'Make Public'}</span>
              </button>
            )}

            {reportId && !isSample && isPublic && (
              <>
                <button
                  type="button"
                  onClick={copyPublicLink}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary hover:text-primary transition-colors duration-state-change min-h-[38px]"
                >
                  {linkCopied ? <CheckIcon className="w-3.5 h-3.5 text-success" /> : <CopyIcon />}
                  <span>{linkCopied ? 'Copied' : 'Copy URL'}</span>
                </button>
                <Link
                  href={`/r/${reportId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary hover:text-primary transition-colors duration-state-change min-h-[38px]"
                >
                  <ExternalLinkIcon />
                  <span>Public Sheet</span>
                </Link>
              </>
            )}

            {isSample && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant font-mono text-mono-sm text-on-surface-variant">
                SAMPLE PREVIEW
              </span>
            )}
          </div>
        </div>

        {/* Matched vs Missing Signals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Matched Signals ({summary.matchedSkills.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {summary.matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-success-container text-on-success-container border border-outline-variant font-label text-label-sm"
                >
                  <CheckCircleIcon className="w-4 h-4 text-success shrink-0" />
                  <span>{skill}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Missing Signals ({summary.missingSkills.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {summary.missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-error-container text-on-error-container border border-outline-variant font-label text-label-sm"
                >
                  <MissingCircleIcon className="w-4 h-4 text-error shrink-0" />
                  <span>{skill}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Before / After Bullet Rewrites */}
      <div className="flex flex-col gap-gutter-md">
        <h3 className="font-title text-title-lg text-on-surface">
          Before / After Bullet Rewrites
        </h3>
        {summary.bulletRewrites.map((item, idx) => (
          <article
            key={`${item.category}-${idx}`}
            className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-gutter-sm transition-transform duration-card-tilt ease-card-tilt hover:-translate-y-0.5"
          >
            <header className="flex items-center justify-between gap-gutter-md">
              <span className="font-mono text-mono-sm text-primary uppercase">
                REWRITE {String(idx + 1).padStart(2, '0')} · {item.category}
              </span>
              <button
                type="button"
                onClick={() => copyText(item.after, idx)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border font-label text-label-sm transition-colors duration-state-change min-h-[34px] shrink-0 ${
                  copiedIndex === idx
                    ? 'bg-success-container border-success/40 text-on-success-container'
                    : 'bg-surface-container-high border-outline-variant text-on-surface-variant hover:text-primary hover:border-outline'
                }`}
              >
                {copiedIndex === idx ? <CheckIcon className="w-3.5 h-3.5 text-success" /> : <CopyIcon />}
                <span>{copiedIndex === idx ? 'Copied' : 'Copy'}</span>
              </button>
            </header>
            <p className="font-body text-body-md text-on-surface-variant line-through">
              {item.before}
            </p>
            <p className="font-body text-body-md text-on-surface">{item.after}</p>
          </article>
        ))}
      </div>

      {/* Targeted Interview Questions (5) */}
      <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-gutter-md">
        <h3 className="font-title text-title-lg text-on-surface">
          Targeted Interview Questions ({summary.interviewQuestions.length})
        </h3>
        <div className="divide-y divide-outline-variant">
          {summary.interviewQuestions.map((item, idx) => (
            <details key={idx} className="py-gutter-sm group" open={idx === 0}>
              <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none font-title text-title-md text-on-surface hover:text-primary transition-colors duration-state-change py-1 min-h-[40px]">
                <span>
                  {idx + 1}. {item.question}
                </span>
                <ChevronDownIcon className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform duration-state-change" />
              </summary>
              <p className="pt-2 pb-1 font-body text-body-md text-on-surface-variant">
                {item.focus}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
