"use client";

import dynamic from "next/dynamic";
import { AuthCard } from "@/components/auth/auth-card";
import { useAuthSession } from "@/components/providers/auth-session-provider";
import { StudyRoute } from "@/components/providers/study-route";
import { AppShell } from "@/components/shell/app-shell";

const AdminExerciseEditor = dynamic(() =>
  import("@/components/draw/admin-exercise-editor").then(
    (mod) => mod.AdminExerciseEditor
  )
);

export default function DrawAdminPage() {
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
        <AdminExerciseEditor />
      </AppShell>
    </StudyRoute>
  );
}
