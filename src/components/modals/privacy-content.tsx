"use client";

import Link from "next/link";
import { LegalDocument } from "@/components/legal/legal-document";

export function PrivacyContent({
  onSwitchModal,
  standalone = false,
}: {
  onSwitchModal?: (id: "account") => void;
  standalone?: boolean;
}) {
  const accountControl =
    standalone || !onSwitchModal ? (
      <Link
        href="/account"
        className="font-medium text-ink-primary underline underline-offset-4"
      >
        Account &amp; Billing
      </Link>
    ) : (
      <button
        type="button"
        onClick={() => onSwitchModal("account")}
        className="font-medium text-ink-primary underline underline-offset-4"
      >
        Account &amp; Billing
      </button>
    );

  return (
    <LegalDocument
      kicker="Privacy Policy"
      title="Bendline Privacy Policy"
      lastUpdated="November 2026"
      related={[
        { href: "/terms", label: "Terms of Service" },
        { href: "/account", label: "Account & Billing" },
      ]}
      sections={[
        {
          id: "data-we-store",
          title: "1. Data We Store & Local Offline Caching",
          content: (
            <p>
              Bendline stores your target jurisdiction, exam date, study
              attempts, spaced-repetition intervals, isometric drawing drafts,
              and navigation drill timings in Supabase (protected by PostgreSQL
              Row-Level Security) and in your device&apos;s local offline
              storage so the app launches and operates without signal.
            </p>
          ),
        },
        {
          id: "payment-data",
          title: "2. Payment Data & Billing Privacy",
          content: (
            <p>
              Card numbers and payment credentials are collected directly by
              Stripe during Checkout and Customer Portal sessions. Bendline
              stores only opaque Stripe customer, subscription, and price
              identifiers alongside webhook event IDs required for idempotent
              billing and 3-day grace enforcement.
            </p>
          ),
        },
        {
          id: "export-deletion",
          title: "3. Export & Account Deletion",
          content: (
            <p>
              You can download a complete JSON archive of your local and server
              study records or permanently delete your account at any time from{" "}
              {accountControl}. Account deletion clears local offline caches and
              deletes user-owned rows.
            </p>
          ),
        },
      ]}
    />
  );
}
