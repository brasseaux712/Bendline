"use client";

import dynamic from "next/dynamic";
import { StudyRoute } from "@/components/providers/study-route";

const PracticeWorkspace = dynamic(
  () =>
    import("@/components/practice/practice-workspace").then(
      (mod) => mod.PracticeWorkspace
    ),
  {
    loading: () => (
      <div className="min-h-dvh bg-bg px-4 py-12 text-muted">
        Loading adaptive practice...
      </div>
    ),
  }
);

export default function PracticePage() {
  return (
    <StudyRoute>
      <PracticeWorkspace />
    </StudyRoute>
  );
}
