import Link from 'next/link';
import { AppHeader } from '@/components/AppHeader';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader mode="public" />
      <main className="flex-1 flex items-center justify-center px-gutter-md py-16">
        <div className="max-w-md w-full bg-surface-container border border-outline-variant rounded-md p-gutter-xl editorial-shadow flex flex-col items-center text-center gap-gutter-md">
          <span className="font-mono text-mono-lg text-primary">404</span>
          <h1 className="font-headline text-headline-md text-on-surface">Report not available</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            This page does not exist or the calibration report is currently set to private.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-sm hover:opacity-90 min-h-[42px]"
            >
              Back to Home
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary min-h-[42px]"
            >
              Open Analyzer
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
