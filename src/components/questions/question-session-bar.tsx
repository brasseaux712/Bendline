"use client";

export function QuestionSessionBar({
  editionLabel,
  topicLabel,
  current,
  total,
  progressPct,
  onReference,
  onExit,
  extraTrigger,
}: {
  editionLabel: string;
  topicLabel: string;
  current: number;
  total: number;
  progressPct: number;
  onReference: () => void;
  onExit: () => void;
  extraTrigger?: { label: string; onClick: () => void; pressed?: boolean };
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line-subtle bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-2.5 sm:px-6">
        <div className="flex flex-col gap-1 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-2">
          <p className="min-w-0 text-sm text-ink-secondary sm:truncate">{topicLabel}</p>
          <span className="edition-tag min-h-[28px] max-w-full px-0 font-mono text-[11px] text-ink-primary sm:px-1">
            {editionLabel}
          </span>
          <div className="flex flex-wrap items-center justify-end gap-1">
            <span className="mr-1 font-mono text-xs tabular-nums text-ink-secondary sm:mr-2">
              {current} / {total}
            </span>
            {extraTrigger ? (
              <button
                type="button"
                onClick={extraTrigger.onClick}
                aria-pressed={extraTrigger.pressed}
                className="inline-flex min-h-[44px] items-center rounded-md px-2.5 text-sm text-ink-secondary hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {extraTrigger.label}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onReference}
              className="inline-flex min-h-[44px] items-center rounded-md px-2.5 text-sm text-ink-secondary hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Reference
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-md px-2.5 text-sm text-ink-secondary hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Exit
            </button>
          </div>
        </div>
        <div
          className="h-px w-full bg-line-subtle"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
          aria-label="Session progress"
        >
          <div
            className="h-px bg-ink-primary/70 transition-[width] duration-200"
            style={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
          />
        </div>
      </div>
    </header>
  );
}
