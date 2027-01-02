"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  CloudUpload,
  LogOut,
  SlidersHorizontal,
  Sparkles,
  User,
  WifiOff,
} from "lucide-react";
import { BendlineWordmark } from "@/components/brand/bendline-mark";
import { useGlobalModal } from "@/components/modals/global-modal-provider";
import { useAppState } from "@/components/providers/app-state-provider";
import { AFFILIATION_DISCLAIMER } from "@/lib/legal/constants";
import { formatEditionLabel } from "@/lib/domain/types";
import { BottomNav } from "./bottom-nav";
import { SideNav } from "./side-nav";
import { ThemeToggleButton } from "./theme-toggle";

export function AppShell({ children }: { children: ReactNode }) {
  const {
    activeJurisdiction,
    isOnline,
    pendingOutboxCount,
    reduceMotion,
    toggleReduceMotion,
    signOut,
  } = useAppState();
  const { openModal } = useGlobalModal();
  const editionLabel = formatEditionLabel(
    activeJurisdiction.code_family,
    activeJurisdiction.edition,
    activeJurisdiction.state
  );

  return (
    <div className="min-h-dvh bg-canvas text-ink-primary lg:flex">
      <SideNav />

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line-subtle/80 bg-glass/90 backdrop-blur-xl">
          <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:flex-nowrap sm:gap-3 sm:px-6 sm:py-0">
            <div className="flex min-w-0 flex-1 basis-[min(100%,12rem)] flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
              <Link href="/" className="shrink-0 lg:hidden" aria-label="Bendline home">
                <BendlineWordmark compact />
              </Link>

              <Link
                href="/onboarding"
                className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full border border-line-strong bg-elevated/80 px-3 text-sm text-ink-primary transition-colors hover:border-primary"
              >
                <span className="font-medium text-primary">
                  {activeJurisdiction.state}
                </span>
                <span className="whitespace-nowrap text-ink-secondary">{editionLabel}</span>
                <SlidersHorizontal
                  className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>

              {activeJurisdiction.open_book && (
                <Link
                  href="/navigate"
                  className="hidden min-h-12 items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-3 text-sm text-ink sm:inline-flex"
                >
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Code Nav
                </Link>
              )}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => openModal("account")}
                data-testid="sync-status-badge"
                aria-label={`Sync status: ${
                  !isOnline
                    ? `Offline, ${pendingOutboxCount} pending`
                    : pendingOutboxCount > 0
                      ? `Syncing, ${pendingOutboxCount} pending`
                      : "Synced"
                }`}
                className={`inline-flex min-h-12 items-center gap-1.5 rounded-xl border px-3 text-sm tabular-nums transition-colors ${
                  !isOnline
                    ? "border-primary/50 bg-primary/10 text-ink-primary"
                    : pendingOutboxCount > 0
                      ? "border-accent/50 bg-accent/10 text-ink-primary"
                      : "border-line-subtle bg-elevated/70 text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {!isOnline ? (
                  <WifiOff className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
                ) : pendingOutboxCount > 0 ? (
                  <CloudUpload className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-success" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {!isOnline
                    ? pendingOutboxCount > 0
                      ? `Offline · ${pendingOutboxCount} pending`
                      : "Offline"
                    : pendingOutboxCount > 0
                      ? `Syncing · ${pendingOutboxCount}`
                      : "Synced"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => openModal("account")}
                aria-label="Account and billing"
                className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-line-strong bg-elevated/70 text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <User className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <ThemeToggleButton />

              <button
                type="button"
                onClick={toggleReduceMotion}
                aria-label="Toggle reduced motion"
                aria-pressed={reduceMotion}
                className={`hidden min-h-12 min-w-12 items-center justify-center rounded-xl border px-3 text-ink-secondary transition-colors md:inline-flex ${
                  reduceMotion
                    ? "border-success/50 bg-success/10 text-ink-primary"
                    : "border-line-strong bg-elevated/70 hover:text-ink-primary"
                }`}
              >
                <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={signOut}
                aria-label="Sign out"
                className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-line-strong bg-elevated/70 text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-5 sm:px-6 sm:pt-6">
          {children}
        </main>

        <footer className="mx-auto w-full max-w-6xl border-t border-line-subtle/60 px-4 pb-28 pt-4 text-sm text-ink-secondary lg:pb-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{AFFILIATION_DISCLAIMER}</span>
            <nav aria-label="Legal and trust links" className="flex flex-wrap items-center gap-4">
              <Link
                href="/accuracy"
                className="inline-flex min-h-12 items-center text-ink-secondary transition-colors hover:text-ink-primary"
              >
                Accuracy Ledger
              </Link>
              <button
                type="button"
                onClick={() => openModal("account")}
                className="inline-flex min-h-12 items-center text-ink-secondary transition-colors hover:text-ink-primary"
              >
                Account &amp; Billing
              </button>
              <Link
                href="/terms"
                className="inline-flex min-h-12 items-center text-ink-secondary transition-colors hover:text-ink-primary"
              >
                Terms
              </Link>
              <Link
                href="/privacy"
                className="inline-flex min-h-12 items-center text-ink-secondary transition-colors hover:text-ink-primary"
              >
                Privacy
              </Link>
            </nav>
          </div>
        </footer>

        <BottomNav />
      </div>
    </div>
  );
}
