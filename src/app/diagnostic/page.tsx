import { Suspense } from "react";
import dynamic from "next/dynamic";
import { StudyRoute } from "@/components/providers/study-route";

const DiagnosticWorkspace = dynamic(() =>
  import("@/components/diagnostic/diagnostic-workspace").then(
    (mod) => mod.DiagnosticWorkspace
  )
);

export default function DiagnosticPage() {
  return (
    <StudyRoute>
      <Suspense
        fallback={
          <main className="min-h-dvh bg-canvas px-4 py-12 text-ink-secondary">
            <div className="mx-auto max-w-5xl rounded-2xl border border-ink/[0.08] bg-card p-6 font-mono text-sm">
              Loading diagnostic workspace...
            </div>
          </main>
        }
      >
        <DiagnosticWorkspace />
      </Suspense>
    </StudyRoute>
  );
}
