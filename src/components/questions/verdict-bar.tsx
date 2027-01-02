"use client";

import type { AiErrorType } from "@/lib/domain/types";
import { MISS_TAG_LABEL } from "@/lib/progress/analytics";

export function VerdictBar({
  isCorrect,
  missTag,
}: {
  isCorrect: boolean;
  missTag?: AiErrorType | null;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="verdict-bar"
      className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-y border-line-subtle py-3"
    >
      <p
        className={`text-sm font-semibold ${
          isCorrect ? "text-success" : "text-error"
        }`}
      >
        {isCorrect ? "Correct" : "Incorrect"}
      </p>
      <div className="flex justify-center">
        {!isCorrect && missTag ? (
          <span className="pill min-h-[26px] rounded-full border border-line-subtle px-2.5 font-mono text-[11px] text-ink-primary">
            {MISS_TAG_LABEL[missTag]}
          </span>
        ) : (
          <span className="sr-only">No miss tag</span>
        )}
      </div>
      <span aria-hidden="true" />
    </div>
  );
}
