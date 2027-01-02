"use client";

import { Suspense } from "react";
import { AccuracyLedgerPage } from "@/components/accuracy/accuracy-ledger-page";
import { PublicSiteFrame } from "@/components/landing/public-site-chrome";
import type { AccuracyMetricsSnapshot } from "@/lib/accuracy/metrics";

export function PublicAccuracyView({
  snapshot,
}: {
  snapshot: AccuracyMetricsSnapshot;
}) {
  return (
    <PublicSiteFrame>
      <Suspense fallback={<p className="text-sm text-ink-secondary">Loading ledger…</p>}>
        <AccuracyLedgerPage snapshot={snapshot} />
      </Suspense>
    </PublicSiteFrame>
  );
}
