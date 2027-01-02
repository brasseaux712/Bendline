"use client";

import { useState } from "react";
import type { CalcOutput } from "@/lib/calc/types";
import {
  buildWorkedMathFromCalcSteps,
  formatCalcResult,
} from "@/lib/study/worked-math";
import { WorkedMathStrip } from "@/components/questions/worked-math-strip";

export function CalcWorkedOutput({
  output,
}: {
  output: CalcOutput<unknown>;
}) {
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);
  const strip = buildWorkedMathFromCalcSteps(
    output.steps,
    output.edition.code_ref
  );

  return (
    <div className="space-y-4">
      {(output.result as { partial?: boolean }).partial ? (
        <p role="status" className="max-w-[62ch] text-sm text-ink-secondary">
          Partial result: this code does not tabulate every step in Bendline&apos;s
          table form, so missing values stay null rather than invented.
        </p>
      ) : null}

      <div className="border-y border-line-subtle py-3">
        <p className="text-caption text-ink-muted">Result</p>
        <p className="mt-1 font-sans text-xl font-semibold tabular-nums text-ink-primary">
          {formatCalcResult(output)}
        </p>
      </div>

      <WorkedMathStrip strip={strip} />

      <div className="border-t border-line-subtle pt-3">
        <button
          type="button"
          onClick={() => setAssumptionsOpen((prev) => !prev)}
          aria-expanded={assumptionsOpen}
          className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary hover:text-ink-primary"
        >
          {assumptionsOpen ? "Hide assumptions" : "Assumptions"}
        </button>
        {assumptionsOpen ? (
          <ul className="mt-2 max-w-[62ch] list-disc space-y-1 pl-5 text-sm text-ink-secondary">
            {output.assumptions.map((assumption) => (
              <li key={assumption}>{assumption}</li>
            ))}
            <li>Verify against your adopted code. Not legal advice.</li>
          </ul>
        ) : null}
      </div>
    </div>
  );
}
