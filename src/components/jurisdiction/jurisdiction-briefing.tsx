"use client";

import { AlertTriangle } from "lucide-react";
import type { Jurisdiction } from "@/lib/domain/types";
import { getJurisdictionBriefing } from "@/lib/jurisdiction/briefing";

export function JurisdictionBriefingCard({
  jurisdiction,
}: {
  jurisdiction: Jurisdiction;
}) {
  const briefing = getJurisdictionBriefing(jurisdiction);

  return (
    <section className="bento-card space-y-3" aria-labelledby="jurisdiction-briefing-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="jurisdiction-briefing-heading" className="text-h3 text-ink">
          {jurisdiction.name}
        </h2>
        <p className="font-mono text-sm tabular-nums text-ink-secondary">
          {briefing.editionLabel}
        </p>
      </div>
      <p className="text-sm text-ink-secondary">
        {jurisdiction.question_count} questions · {jurisdiction.time_limit_min} min ·{" "}
        {jurisdiction.pass_pct}% · {briefing.bookPolicy} · {jurisdiction.exam_vendor}
      </p>
      {briefing.providedTables.length > 0 && (
        <p className="text-sm text-ink">
          Provided references: {briefing.providedTables.join(" · ")}
        </p>
      )}
      {briefing.memorizeTables.length > 0 && (
        <p className="text-sm text-ink">
          Memorize: {briefing.memorizeTables.join(" · ")}
        </p>
      )}
      <p className="text-sm leading-relaxed text-ink-secondary">
        {briefing.amendmentWatch}
      </p>
      {briefing.editionWarning && (
        <p
          role="note"
          className="flex gap-2 rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm leading-relaxed text-ink"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{briefing.editionWarning}</span>
        </p>
      )}
    </section>
  );
}
