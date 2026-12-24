'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { AnalysisListItem } from '@/lib/types';
import {
  AnalyticsIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  GlobeIcon,
  LockIcon,
  TrashIcon,
} from './Icons';

interface HistoryClientProps {
  initialItems: AnalysisListItem[];
  dbNotice?: string | null;
}

export function HistoryClient({ initialItems, dbNotice = null }: HistoryClientProps) {
  const [items, setItems] = useState<AnalysisListItem[]>(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(dbNotice);

  async function togglePublic(item: AnalysisListItem) {
    setBusyId(item.id);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/analyses/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: !item.is_public }),
      });

      const payload = (await response.json()) as { isPublic?: boolean; error?: string };
      if (!response.ok) {
        setErrorMessage(payload.error || 'Could not update visibility.');
        return;
      }

      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, is_public: Boolean(payload.isPublic) } : row
        )
      );
    } catch {
      setErrorMessage('Network error while updating visibility.');
    } finally {
      setBusyId(null);
    }
  }

  async function deleteItem(item: AnalysisListItem) {
    if (!window.confirm(`Delete calibration for "${item.job_title}"?`)) return;
    setBusyId(item.id);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/analyses/${item.id}`, { method: 'DELETE' });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setErrorMessage(payload.error || 'Could not delete calibration.');
        return;
      }

      setItems((prev) => prev.filter((row) => row.id !== item.id));
    } catch {
      setErrorMessage('Network error while deleting calibration.');
    } finally {
      setBusyId(null);
    }
  }

  async function copyShareLink(id: string) {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/r/${id}`);
    } catch {
      // Ignore clipboard permission errors
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  }

  return (
    <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Calibration History</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage saved resume calibrations and control public report links.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-sm hover:opacity-90 active:scale-95 transition-all duration-state-change self-start sm:self-center min-h-[42px]"
        >
          New Calibration
        </Link>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-sm bg-error-container border border-error/30 px-4 py-3 font-body text-body-md text-on-error-container"
        >
          {errorMessage}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-xl editorial-shadow flex flex-col items-center text-center gap-gutter-md">
          <span className="w-12 h-12 rounded-full bg-surface-container-lowest recessed-well border border-outline-variant flex items-center justify-center text-primary">
            <AnalyticsIcon className="w-6 h-6" />
          </span>
          <h2 className="font-headline text-headline-md text-on-surface">
            No saved calibrations yet
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Run your first resume-to-JD calibration in the analyzer. Every run saves privately here
            until you choose to share it publicly.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity min-h-[44px]"
          >
            Open Gap Analyzer
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {items.map((item) => {
            const matchedCount = item.summary_json?.matchedSkills?.length ?? 0;
            const missingCount = item.summary_json?.missingSkills?.length ?? 0;
            const dateStr = new Date(item.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const isBusy = busyId === item.id;

            return (
              <article
                key={item.id}
                className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div className="w-14 h-14 rounded-full bg-surface-container-lowest recessed-well border border-outline-variant flex items-center justify-center shrink-0">
                    <span className="font-mono text-title-md text-primary tabular-nums">
                      {item.match_score}%
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-title text-title-lg text-on-surface truncate">
                        {item.job_title}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border font-label text-label-sm ${
                          item.is_public
                            ? 'bg-success-container border-success/30 text-on-success-container'
                            : 'bg-surface-container-high border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        {item.is_public ? <GlobeIcon /> : <LockIcon />}
                        <span>{item.is_public ? 'Public' : 'Private'}</span>
                      </span>
                    </div>
                    <p className="font-mono text-mono-sm text-on-surface-variant">
                      {matchedCount} matched · {missingCount} missing · {dateStr}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => togglePublic(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary transition-colors min-h-[38px] disabled:opacity-60"
                  >
                    {item.is_public ? <LockIcon /> : <GlobeIcon />}
                    <span>{item.is_public ? 'Make Private' : 'Make Public'}</span>
                  </button>

                  {item.is_public && (
                    <>
                      <button
                        type="button"
                        onClick={() => copyShareLink(item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary transition-colors min-h-[38px]"
                      >
                        {copiedId === item.id ? (
                          <CheckIcon className="w-3.5 h-3.5 text-success" />
                        ) : (
                          <CopyIcon />
                        )}
                        <span>{copiedId === item.id ? 'Copied' : 'Copy Link'}</span>
                      </button>
                      <Link
                        href={`/r/${item.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary transition-colors min-h-[38px]"
                      >
                        <ExternalLinkIcon />
                        <span>View</span>
                      </Link>
                    </>
                  )}

                  <Link
                    href={`/dashboard?id=${item.id}`}
                    className="inline-flex items-center justify-center px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:opacity-90 transition-opacity min-h-[38px]"
                  >
                    Open
                  </Link>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => deleteItem(item)}
                    aria-label={`Delete ${item.job_title}`}
                    className="inline-flex items-center justify-center p-2 rounded border border-outline-variant text-on-surface-variant hover:text-error hover:border-error transition-colors min-h-[38px] min-w-[38px] disabled:opacity-60"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
