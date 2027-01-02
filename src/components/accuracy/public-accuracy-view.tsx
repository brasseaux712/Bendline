"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { PublicSiteFrame } from "@/components/landing/public-site-chrome";

import { StudyRoute } from "@/components/providers/study-route";
import type { AccuracyMetricsSnapshot } from "@/lib/accuracy/compute";

const AccuracyLedgerPage = dynamic(() =>
  import("@/components/accuracy/accuracy-ledger-page").then(
    (mod) => mod.AccuracyLedgerPage
  )
);

export function PublicAccuracyView({
  snapshot,
}: {
  snapshot: AccuracyMetricsSnapshot;
}) {
  return (
    <PublicSiteFrame>
      <StudyRoute>
        <Suspense fallback={<p className="text-sm text-ink-secondary">Loading ledger…</p>}>
          <AccuracyLedgerPage snapshot={snapshot} />
        </Suspense>
      </StudyRoute>
    </PublicSiteFrame>
  );
}
