"use client";

import { SEED_JURISDICTIONS } from "@/lib/domain/seed-catalog";
import { getJurisdictionBriefing } from "@/lib/jurisdiction/briefing";

const CO_JURISDICTION = SEED_JURISDICTIONS.find((jur) => jur.state === "CO");

export function CoEditionWarning({
  className = "",
}: {
  className?: string;
}) {
  if (!CO_JURISDICTION) return null;
  const warning = getJurisdictionBriefing(CO_JURISDICTION).editionWarning;
  if (!warning) return null;

  return (
    <p
      role="note"
      className={`border-y border-line-subtle py-3 text-sm leading-relaxed text-ink-secondary ${className}`.trim()}
    >
      {warning}
    </p>
  );
}
