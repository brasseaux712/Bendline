"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { ServableQuestion } from "@/lib/domain/types";
import { SEED_DRILL_QUESTIONS } from "@/lib/domain/seed-catalog";
import { buildWorkedMathFromQuestion } from "@/lib/study/worked-math";
import { WorkedMathStrip } from "@/components/questions/worked-math-strip";

const LEDGER_IDS = new Set(SEED_DRILL_QUESTIONS.map((question) => question.id));

export function PostSubmitExplanation({
  question,
  extra,
}: {
  question: Pick<
    ServableQuestion,
    "id" | "stem" | "explanation_seed" | "code_ref" | "type"
  >;
  extra?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const strip = buildWorkedMathFromQuestion(question);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary hover:text-ink-primary"
      >
        {open ? "Hide explanation" : "Explanation"}
      </button>
      {open ? (
        <div className="space-y-3">
          {strip ? (
            <WorkedMathStrip strip={strip} />
          ) : (
            <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
              {question.explanation_seed}
            </p>
          )}
          <p className="font-mono text-xs text-ink-muted">{question.code_ref}</p>
          {LEDGER_IDS.has(question.id) ? (
            <Link
              href={`/accuracy?item=${encodeURIComponent(question.id)}`}
              data-testid="view-review-record"
              className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary hover:text-ink-primary"
            >
              View review record →
            </Link>
          ) : null}
          {extra}
        </div>
      ) : null}
    </div>
  );
}
