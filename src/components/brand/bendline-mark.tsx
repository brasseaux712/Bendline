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
        d="M8 12.5h32M8 35.5h32M12.5 8v32M35.5 8v32"
        stroke="rgb(var(--ink) / 0.12)"
        strokeWidth="0.7"
      />
      <path
        d="M16 12.5v14.2c0 5.4 4.4 9.8 9.8 9.8H36"
        fill="none"
        stroke="rgb(var(--primary))"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 12.5v8.4c0 5.4 4.4 9.8 9.8 9.8H32.5"
        fill="none"
        stroke="rgb(var(--accent))"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeDasharray="2.2 2.4"
        opacity="0.85"
      />
      <circle cx="16" cy="12.5" r="2.15" fill="rgb(var(--primary))" />
      <circle cx="36" cy="36.5" r="2.15" fill="rgb(var(--primary))" />
    </svg>
  );
}

export function BendlineWordmark({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BendlineMark className={compact ? "h-8 w-8" : "h-9 w-9"} />
      <span className="truncate text-[1.05rem] font-medium tracking-[-0.02em] text-ink-primary">
        Bendline
      </span>
    </span>
  );
}
