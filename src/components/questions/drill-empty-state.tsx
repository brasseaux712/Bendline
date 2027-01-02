"use client";

export function DrillEmptyState({
  title,
  detail,
  actionLabel,
  onAction,
}: {
  title: string;
  detail: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <section
      className="space-y-3 border-y border-line-subtle py-8"
      data-testid="drill-empty-state"
    >
      <h2 className="text-h3 text-ink-primary">{title}</h2>
      <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
        {detail}
      </p>
      {actionLabel && onAction ? (
        <button type="button" onClick={onAction} className="btn-secondary text-sm">
          {actionLabel}
        </button>
      ) : null}
    </section>
  );
}

export function DrillLoadingState({ label }: { label: string }) {
  return (
    <p
      className="border-y border-line-subtle py-8 font-mono text-sm text-ink-secondary"
      data-testid="drill-loading-state"
    >
      {label}
    </p>
  );
}
