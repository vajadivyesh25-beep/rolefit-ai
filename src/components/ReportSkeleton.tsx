export function ReportSkeleton() {
  return (
    <div
      className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-gutter-lg"
      role="status"
      aria-label="Analyzing resume against job description"
    >
      <div className="flex items-center gap-gutter-md border-b border-outline-variant pb-gutter-md">
        <div className="w-24 h-24 rounded-full bg-surface-container-high animate-pulse shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="h-3 w-28 rounded bg-surface-container-high animate-pulse" />
          <div className="h-6 w-56 max-w-full rounded bg-surface-container-high animate-pulse" />
          <div className="h-4 w-44 max-w-full rounded bg-surface-container-high animate-pulse" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="h-7 w-28 rounded-sm bg-surface-container-high animate-pulse" />
        <div className="h-7 w-24 rounded-sm bg-surface-container-high animate-pulse" />
        <div className="h-7 w-32 rounded-sm bg-surface-container-high animate-pulse" />
        <div className="h-7 w-28 rounded-sm bg-surface-container-high animate-pulse" />
      </div>
      <div className="h-28 rounded bg-surface-container-lowest border border-outline-variant animate-pulse" />
      <div className="h-28 rounded bg-surface-container-lowest border border-outline-variant animate-pulse" />
      <span className="sr-only">Running calibration analysis…</span>
    </div>
  );
}
