"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { AuthCard } from "@/components/auth/auth-card";
import { useAuthSession } from "@/components/providers/auth-session-provider";
import { StudyRoute } from "@/components/providers/study-route";
import { AppShell } from "@/components/shell/app-shell";

const NavigationTrainerWorkspace = dynamic(() =>
  import("@/components/nav/navigation-trainer-workspace").then(
    (mod) => mod.NavigationTrainerWorkspace
  )
);

export default function NavigatePage() {
  const { authMode } = useAuthSession();

  if (authMode === "logged_out") {
    return (
      <main className="blueprint-grid-bg flex min-h-dvh items-center justify-center px-4 py-10">
        <AuthCard />
      </main>
    );
  }

  return (
    <StudyRoute>
      <AppShell>
        <Suspense
          fallback={
            <div className="bento-card text-sm text-muted">
              Loading Open-Book Code Navigation Trainer...
            </div>
          }
        >
          <NavigationTrainerWorkspace />
        </Suspense>
      </AppShell>
    </StudyRoute>
  );
}
