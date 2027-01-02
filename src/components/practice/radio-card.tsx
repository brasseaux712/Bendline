"use client";

import { cn } from "@/lib/utils";

interface RadioCardProps {
  label: string;
  optionIndex: number;
  selected: boolean;
  revealed: boolean;
  isCorrectOption: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

export function RadioCard({
  label,
  optionIndex,
  selected,
  revealed,
  isCorrectOption,
  disabled = false,
  onSelect,
}: RadioCardProps) {
  const letter = OPTION_LETTERS[optionIndex] ?? String(optionIndex + 1);
  const showSuccess = revealed && isCorrectOption;
  const showError = revealed && selected && !isCorrectOption;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex min-h-[44px] w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-default sm:min-h-12",
        showSuccess && "border-success/70 bg-success/10 text-ink",
        showError && "border-error/70 bg-error/10 text-ink",
        !revealed && selected && "border-primary bg-elevated text-ink",
        !revealed &&
          !selected &&
          "border-line-subtle bg-transparent text-ink hover:border-line-strong hover:bg-elevated/50",
        revealed &&
          !showSuccess &&
          !showError &&
          "border-line-subtle/70 bg-transparent text-ink-secondary"
      )}
    >
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border font-mono text-sm font-semibold tabular-nums",
          showSuccess && "border-success/60 bg-success/15 text-success",
          showError && "border-error/60 bg-error/15 text-error",
          !revealed && selected && "border-primary bg-primary/15 text-primary",
          !revealed && !selected && "border-line-subtle bg-card text-ink-secondary",
          revealed &&
            !showSuccess &&
            !showError &&
            "border-line-subtle bg-card text-ink-muted"
        )}
      >
        {letter}
      </span>
      <span className="min-w-0 flex-1 leading-snug">{label}</span>
    </button>
  );
}
