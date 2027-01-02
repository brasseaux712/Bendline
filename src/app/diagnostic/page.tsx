import { Suspense } from "react";
import { DiagnosticWorkspace } from "@/components/diagnostic/diagnostic-workspace";

export default function DiagnosticPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh bg-canvas px-4 py-12">
          <div className="mx-auto max-w-5xl space-y-3" role="status" aria-label="Loading diagnostic workspace">
            <div className="h-4 w-40 rounded-md bg-elevated" />
            <div className="h-8 w-72 max-w-full rounded-md bg-elevated" />
            <div className="h-24 w-full rounded-md bg-elevated" />
            <div className="h-12 w-full rounded-md bg-elevated" />
          </div>
        </main>
      }
    >
      <DiagnosticWorkspace />
    </Suspense>
  );
}
