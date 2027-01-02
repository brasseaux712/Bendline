"use client";

import { LegalDocument } from "@/components/legal/legal-document";
import { AFFILIATION_DISCLAIMER } from "@/lib/legal/constants";

export function TermsContent(_props: {
  onSwitchModal?: (id: "account") => void;
  standalone?: boolean;
} = {}) {
  void _props;
  return (
    <LegalDocument
      kicker="Terms of Service"
      title="Bendline Terms of Service"
      lastUpdated="November 2026"
      related={[
        { href: "/privacy", label: "Privacy Policy" },
        { href: "/account", label: "Account & Billing" },
      ]}
      sections={[
        {
          id: "educational-purpose",
          title: "1. Educational Purpose Only",
          content: (
            <>
              <p>{AFFILIATION_DISCLAIMER}</p>
              <p>
                Bendline provides original practice scenarios, plumbing sizing
                calculators, isometric drawing drills, and code navigation
                exercises to prepare for journeyman plumber licensing exams.
                Always verify every rule, amendment, and citation directly
                against your jurisdiction&apos;s legally adopted plumbing code
                and official exam bulletin. Bendline does not provide legal,
                engineering, or licensing board advice.
              </p>
            </>
          ),
        },
        {
          id: "subscriptions",
          title: "2. Subscriptions, Exam Passes & 3-Day Grace Period",
          content: (
            <p>
              Paid plans include a one-time 3-Month Exam Pass and a recurring
              Monthly Pro subscription billed through Stripe. Pricing is
              configured per deployment environment via Stripe Price IDs. If a
              recurring renewal payment fails, Bendline preserves full Pro
              access for a 3-day grace window so you can update your payment
              method in the Stripe Customer Portal without losing study
              continuity. After the 3-day grace window expires without payment
              recovery, the account reverts to the Free tier (12 scored
              practice questions per day).
            </p>
          ),
        },
        {
          id: "acceptable-use",
          title: "3. Acceptable Use & Content Integrity",
          content: (
            <p>
              You may not scrape, redistribute, or attempt to circumvent
              free-tier limits or automated exam timing controls. All practice
              items and explanations in Bendline are independently authored
              educational material and do not reproduce copyrighted model code
              text or confidential examination banks.
            </p>
          ),
        },
      ]}
    />
  );
}
