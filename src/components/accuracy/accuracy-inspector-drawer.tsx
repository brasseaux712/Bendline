"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { SlidingIndicator } from "@/components/motion/sliding-indicator";
import type { PublicLedgerItem } from "@/lib/accuracy/compute";
import {
  formatLedgerEdition,
  hasRecordedLicense,
  ledgerDomainLabel,
  ledgerStatusLabel,
} from "@/lib/accuracy/ledger";
import { DRAWER, SETTLE } from "@/lib/motion";

function formatShortDate(iso: string | null): string {
  if (!iso) return "Date not recorded";
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return "Date not recorded";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(parsed));
}

export function AccuracyInspectorDrawer({
  item,
  onClose,
}: {
  item: PublicLedgerItem | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const [inspectorTab, setInspectorTab] = useState<"record" | "review">("record");
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setInspectorTab("record");
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = [
        ...panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        ),
      ].filter((el) => !el.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus?.();
    };
  }, [item, onClose]);

  const domainLabel = item ? ledgerDomainLabel(item) : null;

  return (
    <AnimatePresence>
      {item && domainLabel ? (
        <>
          <motion.button
            key="accuracy-inspector-backdrop"
            type="button"
            aria-label="Close item inspector"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={SETTLE}
            className="fixed inset-0 z-[60] bg-black/55"
            onClick={onClose}
          />
          <motion.aside
            key="accuracy-inspector-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={DRAWER}
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col border-l border-ink/[0.1] bg-canvas shadow-[-24px_0_60px_rgba(0,0,0,0.35)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-ink/[0.08] px-5 py-4">
              <div className="min-w-0">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-muted">
                  {item.code}
                </p>
                <h2 id={titleId} className="mt-1 text-lg font-semibold text-ink-primary">
                  Item inspector
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-ink/[0.1] text-ink-secondary hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
              <div
                role="tablist"
                aria-label="Inspector sections"
                className="flex gap-1 border-b border-line-subtle"
              >
                {(
                  [
                    ["record", "Record"],
                    ["review", "Review"],
                  ] as const
                ).map(([id, label]) => {
                  const active = inspectorTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setInspectorTab(id)}
                      className={`relative min-h-[40px] px-3 text-sm ${
                        active ? "text-ink-primary" : "text-ink-secondary"
                      }`}
                    >
                      {active ? (
                        <SlidingIndicator
                          layoutId="inspector-tab"
                          className="absolute inset-x-2 bottom-0 h-px bg-primary"
                        />
                      ) : null}
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              {inspectorTab === "record" ? (
                <>
              <p className="text-sm leading-relaxed text-ink-primary">{item.stem}</p>

              <dl className="grid grid-cols-1 gap-3 border-y border-ink/[0.08] py-4 text-sm">
                <div>
                  <dt className="text-xs text-ink-muted">Domain</dt>
                  <dd className="mt-0.5 text-ink-primary">{domainLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Code reference</dt>
                  <dd className="mt-0.5 font-mono text-xs text-ink-primary">{item.codeRef}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Edition</dt>
                  <dd className="mt-0.5 text-ink-primary">
                    {formatLedgerEdition(item.codeFamily, item.edition)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Review status</dt>
                  <dd className="mt-0.5 text-ink-primary">{ledgerStatusLabel(item)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">License sign-off</dt>
                  <dd className="mt-0.5 text-ink-primary">
                    {hasRecordedLicense(item)
                      ? `${item.reviewerLicenseNo} · ${formatShortDate(item.reviewedAt)}`
                      : "Awaiting external license sign-off"}
                  </dd>
                </div>
              </dl>
                </>
              ) : (
                <>
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-ink-primary">
                  8-point review scores
                </h3>
                <ul className="space-y-2.5">
                  {item.criteria.map((criterion) => (
                    <li key={criterion.key} className="space-y-1">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="text-ink-secondary">{criterion.label}</span>
                        <span className="font-sans tabular-nums text-ink-primary">
                          {criterion.score === null ? "Unscored" : `${criterion.score}/5`}
                        </span>
                      </div>
                      <div className="h-px bg-ink/[0.08]">
                        <div
                          className="h-px bg-ink/40"
                          style={{
                            width:
                              criterion.score === null
                                ? "0%"
                                : `${(criterion.score / 5) * 100}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-ink-primary">
                  Version history
                </h3>
                <ol className="space-y-3 border-l border-ink/[0.1] pl-4">
                  {item.versionHistory.map((entry) => (
                    <li key={`${item.id}-v${entry.version}`} className="space-y-1">
                      <p className="font-mono text-xs text-ink-primary">
                        v{entry.version} · {formatShortDate(entry.date)}
                      </p>
                      <p className="text-xs leading-relaxed text-ink-secondary">
                        {entry.summary}
                      </p>
                      <p className="font-mono text-xs text-ink-muted">
                        {entry.reviewerLicenseNo ?? "No license recorded"}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
                </>
              )}
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
