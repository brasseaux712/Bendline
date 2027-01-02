"use client";

import dynamic from "next/dynamic";

const PracticeWorkspace = dynamic(() =>
  import("@/components/practice/practice-workspace").then(
    (mod) => mod.PracticeWorkspace
  )
);

export default function PracticePage() {
  return <PracticeWorkspace />;
}
