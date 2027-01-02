"use client";

import Link from "next/link";
import { BendlineMark, BendlineWordmark } from "@/components/brand/bendline-mark";
import { useGlobalModal } from "@/components/modals/global-modal-provider";
import { ThemeToggleButton } from "@/components/shell/theme-toggle";
import { AFFILIATION_DISCLAIMER } from "@/lib/legal/constants";

export function PublicSiteHeader({
  onSignIn,
}: {
  onSignIn?: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/[0.07] bg-canvas/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <BendlineWordmark />
        </Link>

        <nav
          aria-label="Primary utilities"
          className="flex shrink-0 items-center gap-1 sm:gap-2"
        >
          <Link
            href="/accuracy"
            className="hidden min-h-[44px] items-center rounded-md px-3 text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent min-[420px]:inline-flex"
          >
            Accuracy
          </Link>
          {onSignIn ? (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Sign in
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Sign in
            </Link>
          )}
          <ThemeToggleButton variant="icon" />
        </nav>
      </div>
    </header>
  );
}

export function PublicSiteFooter() {
  const { openModal } = useGlobalModal();

  return (
    <footer className="border-t border-ink/[0.07]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-8 sm:px-8">
        <span className="flex min-w-0 items-center gap-2.5 text-sm text-ink-secondary">
          <BendlineMark className="h-8 w-8 shrink-0" />
          <span className="min-w-0">{AFFILIATION_DISCLAIMER}</span>
        </span>
        <nav
          aria-label="Footer legal links"
          className="flex flex-wrap items-center gap-x-6"
        >
          <Link
            href="/accuracy"
            className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Accuracy ledger
          </Link>
          <button
            type="button"
            onClick={() => openModal("account")}
            className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Account &amp; billing
          </button>
          <Link
            href="/terms"
            className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Terms
          </Link>
          <Link
            href="/privacy"
            className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export function PublicSiteFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas text-ink-primary">
      <PublicSiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        {children}
      </main>
      <PublicSiteFooter />
    </div>
  );
}
