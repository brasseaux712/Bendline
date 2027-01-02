"use client";

import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { NavigationTrainerWorkspace } from "@/components/nav/navigation-trainer-workspace";
import { useAppState } from "@/components/providers/app-state-provider";
import { AppShell } from "@/components/shell/app-shell";

export default function NavigatePage() {
  const { authMode } = useAppState();

  if (authMode === "logged_out") {
    return (
      <main className="blueprint-grid-bg flex min-h-dvh items-center justify-center px-4 py-10">
        <AuthCard />
      </main>
    );
  }

  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="space-y-3" role="status" aria-label="Loading code navigation trainer">
            <div className="h-8 w-64 max-w-full rounded-md bg-elevated" />
            <div className="h-24 w-full rounded-md bg-elevated" />
            <div className="h-12 w-full rounded-md bg-elevated" />
          </div>
        }
      >
        <NavigationTrainerWorkspace />
      </Suspense>
    </AppShell>
  );
}
