"use client";

import { CO_EDITION_WARNING } from "@/lib/jurisdiction/briefing";

export function CoEditionWarning({
  className = "",
}: {
  className?: string;
}) {
  return (
    <p
      role="note"
      className={`border-y border-line-subtle py-3 text-sm leading-relaxed text-ink-secondary ${className}`.trim()}
    >
      {CO_EDITION_WARNING}
    </p>
  );
}
