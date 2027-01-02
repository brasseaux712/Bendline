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
      <Suspense fallback={<p className="text-sm text-ink-secondary">Loading library…</p>}>
        <LibraryWorkspace />
      </Suspense>
    </AppShell>
  );
}
