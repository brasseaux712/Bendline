"use client";

import { motion } from "motion/react";
import type { WorkedMathStripModel } from "@/lib/study/worked-math";
import { MISS_TAG_LABEL } from "@/lib/progress/analytics";
import { MOTION_VARIANTS } from "@/lib/motion";

export function WorkedMathStrip({
  strip,
}: {
  strip: WorkedMathStripModel;
}) {
  return (
    <motion.div
      data-testid="worked-math-strip"
      className="worked-math divide-y divide-line-subtle border-y border-line-subtle"
      variants={MOTION_VARIANTS.stepStagger}
      initial="hidden"
      animate="visible"
    >
      {strip.rows.map((entry, index) => (
        <motion.div
          key={`${entry.formula}-${index}`}
          variants={MOTION_VARIANTS.stepRow}
          className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-x-4"
        >
          <StripLine label="Formula" value={entry.formula} mono />
          <StripLine label="Substituted values" value={entry.substituted} mono tabular />
          <StripLine label="Result" value={entry.result} tabular semibold />
          <div className="sm:col-span-2 grid grid-cols-1 gap-2 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-x-4">
            <span className="text-caption text-ink-muted">Governing ref</span>
            <span className="font-mono text-xs tabular-nums text-ink-primary">
              {entry.governingRef}
            </span>
          </div>
          <div className="sm:col-span-2 grid grid-cols-1 gap-2 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-x-4">
            <span className="text-caption text-ink-muted">Field pitfall</span>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-ink-secondary">{entry.fieldPitfall}</p>
              <span className="pill min-h-[24px] rounded-full border border-line-subtle px-2.5 font-mono text-[11px] text-ink-primary">
                {MISS_TAG_LABEL[entry.missTag]}
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

function StripLine({
  label,
  value,
  mono = false,
  tabular = false,
  semibold = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  tabular?: boolean;
  semibold?: boolean;
}) {
  return (
    <>
      <span className="text-caption text-ink-muted">{label}</span>
      <span
        className={`${mono ? "font-mono text-xs" : "font-sans text-sm"} ${
          tabular ? "tabular-nums" : ""
        } ${semibold ? "font-semibold text-ink-primary" : "text-ink-primary"}`}
      >
        {value}
      </span>
    </>
  );
}
