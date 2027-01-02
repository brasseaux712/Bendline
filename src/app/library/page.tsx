"use client";

import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { LibraryWorkspace } from "@/components/library/library-workspace";
import { useAppState } from "@/components/providers/app-state-provider";
import { AppShell } from "@/components/shell/app-shell";

export default function LibraryPage() {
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
          <div className="space-y-3" role="status" aria-label="Loading library">
            <div className="h-8 w-48 rounded-md bg-elevated" />
            <div className="h-24 w-full rounded-md bg-elevated" />
            <div className="h-12 w-full rounded-md bg-elevated" />
          </div>
        }
      >
        <LibraryWorkspace />
      </Suspense>
    </AppShell>
  );
}
