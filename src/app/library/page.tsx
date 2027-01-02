"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { AuthCard } from "@/components/auth/auth-card";
import { useAuthSession } from "@/components/providers/auth-session-provider";
import { AppShell } from "@/components/shell/app-shell";

const LibraryWorkspace = dynamic(() =>
  import("@/components/library/library-workspace").then(
    (mod) => mod.LibraryWorkspace
  )
);

export default function LibraryPage() {
  const { authMode } = useAuthSession();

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
