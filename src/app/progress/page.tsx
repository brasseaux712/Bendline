"use client";

import dynamic from "next/dynamic";
import { AuthCard } from "@/components/auth/auth-card";
import { useAuthSession } from "@/components/providers/auth-session-provider";
import { StudyRoute } from "@/components/providers/study-route";
import { AppShell } from "@/components/shell/app-shell";

const ProgressBento = dynamic(() =>
  import("@/components/progress/progress-bento").then((mod) => mod.ProgressBento)
);

export default function ProgressPage() {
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
        <ProgressBento />
      </AppShell>
    </StudyRoute>
  );
}
