type BendlineMarkProps = {
  className?: string;
  title?: string;
};

export function BendlineMark({
  className = "h-8 w-8",
  title = "Bendline",
}: BendlineMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="11"
        fill="rgb(var(--bg-elevated))"
        stroke="rgb(var(--border-strong))"
        strokeWidth="1.25"
      />
      <path
        d="M15 13.1v14.1c0 6.6 5.3 11.9 11.9 11.9h8"
        fill="none"
        stroke="rgb(var(--primary))"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BendlineWordmark({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <span className="flex shrink-0 items-center gap-2.5">
      <BendlineMark className={compact ? "h-8 w-8" : "h-9 w-9"} />
      <span className="whitespace-nowrap text-[1.05rem] font-medium tracking-[-0.02em] text-ink-primary">
        Bendline
      </span>
    </span>
  );
}
