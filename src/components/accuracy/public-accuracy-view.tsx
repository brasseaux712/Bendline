"use client";

import { Suspense } from "react";
import { AccuracyLedgerPage } from "@/components/accuracy/accuracy-ledger-page";
import { PublicSiteFrame } from "@/components/landing/public-site-chrome";
import type { AccuracyMetricsSnapshot } from "@/lib/accuracy/metrics";

export function PublicAccuracyView({
  snapshot,
  coEditionWarning,
}: {
  snapshot: AccuracyMetricsSnapshot;
  coEditionWarning: string;
}) {
  return (
    <PublicSiteFrame>
      <Suspense
        fallback={
          <div className="space-y-3" role="status" aria-label="Loading ledger">
            <div className="h-8 w-64 max-w-full rounded-md bg-elevated" />
            <div className="h-24 w-full rounded-md bg-elevated" />
            <div className="h-12 w-full rounded-md bg-elevated" />
          </div>
        }
      >
        <AccuracyLedgerPage
          snapshot={snapshot}
          coEditionWarning={coEditionWarning}
        />
      </Suspense>
    </PublicSiteFrame>
  );
}
