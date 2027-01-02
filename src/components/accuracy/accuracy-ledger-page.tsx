"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, Search } from "lucide-react";
import { AccuracyInspectorDrawer } from "@/components/accuracy/accuracy-inspector-drawer";
import { SlidingIndicator } from "@/components/motion/sliding-indicator";
import { RecallDeck } from "@/components/recall/recall-deck";
import { useAppState } from "@/components/providers/app-state-provider";
import type { AccuracyMetricsSnapshot } from "@/lib/accuracy/compute";
import { buildRecallItemsFromLedger } from "@/lib/study/recall-queue";
import {
  filterLedgerItems,
  formatLedgerEdition,
  latestVerifiedAt,
  ledgerReviewStatus,
  ledgerStatusLabel,
  selectLedgerDataset,
  ledgerDomainLabel,
  type LedgerEditionFilter,
  type LedgerStatusFilter,
} from "@/lib/accuracy/ledger";
import { RUBRIC_CRITERIA } from "@/lib/review/types";

const PAGE_SIZE = 25;

function formatShortDate(iso: string | null): string {
  if (!iso) return "Pending verification";
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return "Pending verification";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(parsed));
}

function parseEdition(value: string | null): LedgerEditionFilter {
  if (value === "IPC-2021" || value === "UPC-2024" || value === "UPC-2015") {
    return value;
  }
  return "ALL";
}

function parseStatus(value: string | null): LedgerStatusFilter {
  if (value === "licensed" || value === "pending" || value === "revise") {
    return value;
  }
  return "ALL";
}

function statusDotClass(status: ReturnType<typeof ledgerReviewStatus>): string {
  if (status === "licensed") return "bg-ink-primary";
  if (status === "revise") return "bg-accent-amber";
  return "bg-ink-muted";
}

export function AccuracyLedgerPage({
  snapshot,
}: {
  snapshot: AccuracyMetricsSnapshot;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const ledger = useMemo(() => selectLedgerDataset(snapshot), [snapshot]);
  const { questions } = useAppState();
  const [recallOpen, setRecallOpen] = useState(false);

  const edition = parseEdition(searchParams.get("edition"));
  const status = parseStatus(searchParams.get("status"));
  const query = searchParams.get("q") ?? "";
  const itemCode = searchParams.get("item");

  const [draftQuery, setDraftQuery] = useState(query);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setDraftQuery(query);
  }, [query]);

  const replaceParams = useCallback(
    (next: {
      edition?: LedgerEditionFilter;
      status?: LedgerStatusFilter;
      q?: string;
      item?: string | null;
    }) => {
      const params = new URLSearchParams(searchParams.toString());
      const editionValue = next.edition ?? edition;
      const statusValue = next.status ?? status;
      const queryValue = next.q ?? query;
      const itemValue = next.item === undefined ? itemCode : next.item;

      if (editionValue === "ALL") params.delete("edition");
      else params.set("edition", editionValue);
      if (statusValue === "ALL") params.delete("status");
      else params.set("status", statusValue);
      if (!queryValue.trim()) params.delete("q");
      else params.set("q", queryValue.trim());
      if (!itemValue) params.delete("item");
      else params.set("item", itemValue);

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [edition, itemCode, pathname, query, router, searchParams, status]
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      if (draftQuery !== query) replaceParams({ q: draftQuery });
    }, 200);
    return () => window.clearTimeout(handle);
  }, [draftQuery, query, replaceParams]);

  const filteredItems = useMemo(
    () =>
      filterLedgerItems(ledger.items, {
        edition,
        status,
        query,
      }),
    [edition, ledger.items, query, status]
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [edition, query, status]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const recallItems = useMemo(
    () => buildRecallItemsFromLedger(filteredItems, questions),
    [filteredItems, questions]
  );
  const selectedItem =
    ledger.items.find(
      (item) => item.code === itemCode || item.id === itemCode
    ) ?? null;

  const editionPills = (
    [
      { id: "ALL", label: "All", count: ledger.totalCount },
      { id: "IPC-2021", label: "IPC 2021", count: ledger.editionCounts["IPC-2021"] ?? 0 },
      {
        id: "UPC-2024",
        label: "2025 CPC / 2024 UPC",
        count: ledger.editionCounts["UPC-2024"] ?? 0,
      },
      { id: "UPC-2015", label: "UPC 2015", count: ledger.editionCounts["UPC-2015"] ?? 0 },
    ] as const
  ).filter((pill) => pill.id === "ALL" || pill.count > 0);

  const statusPills = [
    { id: "ALL" as const, label: "All", count: ledger.totalCount },
    { id: "licensed" as const, label: "Licensed", count: ledger.signedCount },
    { id: "pending" as const, label: "Pending sign-off", count: ledger.pendingCount },
    { id: "revise" as const, label: "In revision", count: ledger.reviseCount },
  ].filter((pill) => pill.id === "ALL" || pill.count > 0);

  const sourceDate = formatShortDate(latestVerifiedAt(snapshot));
  const closeInspector = useCallback(() => {
    replaceParams({ item: null });
  }, [replaceParams]);

  return (
    <div className="space-y-12">
      <header className="flex flex-col gap-4 border-b border-ink/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-secondary">
            Verified Technical Accuracy Ledger
          </p>
          <h1 className="max-w-3xl font-sans text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
            Public Content Review &amp; Jurisdiction Verification
          </h1>
          <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
            Published items stay in the study bank after internal review against
            adopted editions and state bulletins.{" "}
            {ledger.signedCount} of {ledger.publishedCount} published items carry
            a recorded trade-license sign-off. The rest are awaiting external
            license sign-off.
          </p>
        </div>
        <p className="shrink-0 font-mono text-xs text-ink-muted lg:text-right">
          Source: Verified Ledger · {sourceDate}
        </p>
      </header>

      <section
        aria-label="Published question accuracy metrics"
        className="grid grid-cols-2 border-y border-ink/[0.08] lg:grid-cols-4"
      >
        <article className="min-w-0 border-b border-ink/[0.08] p-4 lg:border-b-0 lg:border-r lg:p-5">
          <p className="text-xs uppercase tracking-wider text-ink-secondary">
            Published questions
          </p>
          <p
            data-testid="accuracy-published-count"
            className="kpi-figure mt-2 text-3xl font-semibold tabular-nums text-ink-primary"
          >
            {ledger.publishedCount}
          </p>
          <p className="mt-2 text-xs text-ink-secondary">
            {ledger.totalCount} ledger items including in-revision records
          </p>
        </article>
        <article className="min-w-0 border-b border-l border-ink/[0.08] p-4 lg:border-b-0 lg:border-r lg:p-5">
          <p className="text-xs uppercase tracking-wider text-ink-secondary">
            Licensed reviewer rate
          </p>
          <p
            data-testid="accuracy-licensed-pct"
            className="kpi-figure mt-2 text-3xl font-semibold tabular-nums text-ink-primary"
          >
            {ledger.licensedRatePct}%
          </p>
          <div className="mt-3 h-px w-full bg-ink/[0.08]" aria-hidden="true">
            <div
              className="h-px bg-accent-amber"
              style={{
                width: `${ledger.publishedCount ? (ledger.signedCount / ledger.publishedCount) * 100 : 0}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs tabular-nums text-ink-secondary">
            {ledger.signedCount} of {ledger.publishedCount} signed
          </p>
        </article>
        <article className="min-w-0 border-b border-ink/[0.08] p-4 lg:border-b-0 lg:border-r lg:p-5">
          <p className="text-xs uppercase tracking-wider text-ink-secondary">
            Median review age
          </p>
          <p
            data-testid="accuracy-median-age"
            className="kpi-figure mt-2 text-3xl font-semibold tabular-nums text-ink-primary"
          >
            {snapshot.medianReviewAgeDays}d
          </p>
          <p className="mt-2 text-xs text-ink-secondary">
            Median days since a recorded license sign-off
          </p>
        </article>
        <article className="min-w-0 border-l border-ink/[0.08] p-4 lg:p-5">
          <p className="text-xs uppercase tracking-wider text-ink-secondary">
            Confirmed error rate
          </p>
          <p
            data-testid="accuracy-error-rate"
            className="kpi-figure mt-2 text-3xl font-semibold tabular-nums text-ink-primary"
          >
            {snapshot.confirmedErrorRatePer1000}
          </p>
          <p className="mt-2 text-xs tabular-nums text-ink-secondary">
            {snapshot.confirmedErrorCount} resolved / {snapshot.totalAttemptsCount}{" "}
            attempts
          </p>
        </article>
      </section>

      <section aria-labelledby="jurisdiction-verification-heading" className="space-y-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary">
            State Licensing Board Sync
          </p>
          <h2
            id="jurisdiction-verification-heading"
            className="mt-1 text-xl font-semibold text-ink-primary"
          >
            Last-Verified Dates per Jurisdiction
          </h2>
        </div>
        <div className="grid grid-cols-1 divide-y divide-ink/[0.08] border-y border-ink/[0.08] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          {snapshot.jurisdictionVerifications.map((jur) => (
            <article
              key={jur.id}
              data-testid={`accuracy-jur-${jur.state}`}
              className="flex min-w-0 flex-col items-center gap-2 px-4 py-5 text-center"
            >
              <span className="font-mono text-sm font-semibold text-ink-primary">
                {jur.state}
              </span>
              <span className="inline-flex min-h-[28px] items-center justify-center rounded-full border border-ink/[0.12] px-2.5 font-mono text-[11px] text-ink-primary">
                {jur.state === "CA"
                  ? "2025 CPC / 2024 UPC"
                  : formatLedgerEdition(jur.code_family, jur.edition)}
              </span>
              <p className="text-xs text-ink-secondary">
                {jur.exam_vendor} · {jur.open_book ? "Open book" : "Closed book"}
              </p>
              <p className="text-xs tabular-nums text-ink-secondary">
                Last verified{" "}
                <span className="text-ink-primary">
                  {formatShortDate(jur.last_verified_at)}
                </span>
              </p>
              {jur.bulletin_url ? (
                <a
                  href={jur.bulletin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-primary hover:underline"
                >
                  Bulletin
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="rubric-standard-heading" className="space-y-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary">
            Publication Gate
          </p>
          <h2 id="rubric-standard-heading" className="mt-1 text-xl font-semibold text-ink-primary">
            8-Point Licensed Plumber Review Standard
          </h2>
        </div>
        <div className="grid grid-cols-1 divide-y divide-ink/[0.08] border-y border-ink/[0.08] sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
          {RUBRIC_CRITERIA.map((criterion, idx) => (
            <article key={criterion.key} className="min-w-0 space-y-2 px-4 py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-ink-muted">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                {criterion.isHardGate ? (
                  <span className="inline-flex min-h-[24px] items-center justify-center rounded-full border border-ink/[0.12] px-2 font-mono text-[11px] text-ink-secondary">
                    Hard gate ≥ {criterion.minForApproval}
                  </span>
                ) : null}
              </div>
              <h3 className="text-sm font-semibold text-ink-primary">{criterion.label}</h3>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {criterion.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="item-ledger-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary">
              Item-by-Item Audit Trail
            </p>
            <h2 id="item-ledger-heading" className="mt-1 text-xl font-semibold text-ink-primary">
              Question Review Status &amp; Version History
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-xs tabular-nums text-ink-muted">
              Showing {filteredItems.length} of {ledger.totalCount} items
            </p>
            <button
              type="button"
              onClick={() => setRecallOpen((open) => !open)}
              className="btn-secondary min-h-[40px] px-3 text-xs"
            >
              {recallOpen ? "Close recall deck" : "Quick review"}
            </button>
          </div>
        </div>

        {recallOpen ? <RecallDeck items={recallItems} /> : null}

        <div className="flex flex-col gap-3 border-y border-ink/[0.08] py-3 xl:flex-row xl:items-center xl:gap-2">
          <label className="relative min-w-0 xl:w-[22rem] xl:shrink-0">
            <span className="sr-only">
              Filter by item ID, domain, code ref, or license #
            </span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={draftQuery}
              onChange={(event) => setDraftQuery(event.target.value)}
              placeholder="Filter by item ID, domain, code ref, or license #"
              className="min-h-[44px] w-full rounded-md border border-ink/[0.12] bg-transparent pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-ink/40 focus:outline-none"
            />
          </label>

          <div
            role="group"
            aria-label="Filter ledger by code edition"
            className="flex flex-wrap gap-1 xl:flex-nowrap"
          >
            {editionPills.map((pill) => {
              const active = edition === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => replaceParams({ edition: pill.id })}
                  className={`relative inline-flex min-h-[40px] items-center justify-center rounded-md px-2 text-xs ${
                    active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {active ? (
                    <SlidingIndicator
                      layoutId="accuracy-edition-pill"
                      className="absolute inset-0 rounded-md bg-elevated"
                    />
                  ) : null}
                  <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
                    {pill.label}
                    <span className="tabular-nums text-ink-muted">{pill.count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter ledger by review status"
            className="flex flex-wrap gap-1 xl:ml-auto xl:flex-nowrap"
          >
            {statusPills.map((pill) => {
              const active = status === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => replaceParams({ status: pill.id })}
                  className={`relative inline-flex min-h-[40px] items-center justify-center rounded-md px-2 text-xs ${
                    active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {active ? (
                    <SlidingIndicator
                      layoutId="accuracy-status-pill"
                      className="absolute inset-0 rounded-md bg-elevated"
                    />
                  ) : null}
                  <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
                    {pill.label}
                    <span className="tabular-nums text-ink-muted">{pill.count}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden md:block">
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[8.5rem]" />
              <col />
              <col className="w-[13.5rem]" />
              <col className="w-[11.5rem]" />
              <col className="w-[11.5rem]" />
              <col className="w-[7.5rem]" />
            </colgroup>
            <thead>
              <tr className="border-b border-ink/[0.1] text-xs uppercase tracking-wider text-ink-muted">
                <th className="sticky top-16 z-20 bg-canvas px-3 py-3 font-medium">ID</th>
                <th className="sticky top-16 z-20 bg-canvas px-3 py-3 font-medium">Question</th>
                <th className="sticky top-16 z-20 bg-canvas px-3 py-3 font-medium">Domain / Code Ref</th>
                <th className="sticky top-16 z-20 bg-canvas px-3 py-3 text-center font-medium">Edition</th>
                <th className="sticky top-16 z-20 bg-canvas px-3 py-3 text-center font-medium">Review Status</th>
                <th className="sticky top-16 z-20 bg-canvas px-3 py-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => {
                const domainLabel = ledgerDomainLabel(item);
                const reviewStatus = ledgerReviewStatus(item);
                return (
                  <tr
                    key={item.id}
                    data-testid="ledger-item-row"
                    tabIndex={0}
                    onClick={() => replaceParams({ item: item.code })}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        replaceParams({ item: item.code });
                      }
                    }}
                    className="cursor-pointer border-b border-ink/[0.08] align-top hover:bg-elevated/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-ink-primary">
                      {item.code}
                    </td>
                    <td className="px-3 py-3 text-sm text-ink-primary">
                      <span className="line-clamp-2">{item.stem}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="block truncate text-sm text-ink-primary">
                        {domainLabel}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[11px] text-ink-muted">
                        {item.codeRef}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className="inline-flex min-h-[26px] items-center justify-center rounded-full border border-ink/[0.12] px-2 font-mono text-[11px] text-ink-primary">
                        {formatLedgerEdition(item.codeFamily, item.edition)}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-xs text-ink-secondary">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDotClass(reviewStatus)}`}
                          aria-hidden="true"
                        />
                        {ledgerStatusLabel(item)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs tabular-nums text-ink-secondary">
                      {formatShortDate(item.reviewedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <ul className="divide-y divide-ink/[0.08] border-y border-ink/[0.08] md:hidden">
          {visibleItems.map((item) => {
            const domainLabel = ledgerDomainLabel(item);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  data-testid="ledger-item-row-mobile"
                  onClick={() => replaceParams({ item: item.code })}
                  className="flex w-full flex-col gap-1.5 px-1 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-ink-primary">{item.code}</span>
                    <span className="text-xs text-ink-secondary">
                      {ledgerStatusLabel(item)}
                    </span>
                  </span>
                  <span className="line-clamp-2 text-sm text-ink-primary">{item.stem}</span>
                  <span className="text-xs text-ink-secondary">
                    {domainLabel} · {formatLedgerEdition(item.codeFamily, item.edition)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {filteredItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-secondary">
            No ledger items match your current filter.
          </p>
        ) : null}

        {visibleCount < filteredItems.length ? (
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-ink/[0.12] px-4 text-sm text-ink-primary hover:bg-elevated"
          >
            Show more
          </button>
        ) : null}
      </section>

      <section aria-labelledby="errata-log-heading" className="space-y-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary">
            Errata &amp; Transparency
          </p>
          <h2 id="errata-log-heading" className="mt-1 text-xl font-semibold text-ink-primary">
            Reported Errata &amp; Resolutions
          </h2>
        </div>
        <div className="divide-y divide-ink/[0.08] border-y border-ink/[0.08]">
          {snapshot.errata.map((entry) => (
            <article key={entry.id} data-testid="errata-entry" className="space-y-2 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-ink-primary">{entry.itemCode}</span>
                <span className="font-mono text-xs text-ink-muted">{entry.codeRef}</span>
                <span className="text-xs text-ink-secondary">
                  {entry.status === "resolved"
                    ? `Resolved in v${entry.resolvedInVersion ?? 2}`
                    : "In revision"}
                </span>
              </div>
              <p className="text-sm text-ink-primary">{entry.summary}</p>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {entry.resolution}
              </p>
            </article>
          ))}
        </div>
      </section>

      <AccuracyInspectorDrawer item={selectedItem} onClose={closeInspector} />
    </div>
  );
}
