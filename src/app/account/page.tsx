"use client";

import dynamic from "next/dynamic";
import { useAuthSession } from "@/components/providers/auth-session-provider";
import { StudyRoute } from "@/components/providers/study-route";
import { AppShell } from "@/components/shell/app-shell";

const AccountBillingContent = dynamic(() =>
  import("@/components/modals/account-billing-content").then(
    (mod) => mod.AccountBillingContent
  )
);

export default function AccountPage() {
  const { authMode } = useAuthSession();

  if (authMode === "logged_out") {
    return (
      <StudyRoute>
        <AccountBillingContent inModal={false} />
      </StudyRoute>
    );
  }

  return (
    <StudyRoute>
      <AppShell>
        <AccountBillingContent inModal={false} />
      </AppShell>
    </StudyRoute>
  );
}
