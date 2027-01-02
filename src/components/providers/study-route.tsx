"use client";

import type { ReactNode } from "react";
import { StudyStateProvider } from "@/components/providers/study-state-provider";

export function StudyRoute({ children }: { children: ReactNode }) {
  return <StudyStateProvider>{children}</StudyStateProvider>;
}
