"use client";

import dynamic from "next/dynamic";
import { StudyRoute } from "@/components/providers/study-route";
import { useAuthSession } from "@/components/providers/auth-session-provider";
import { AppShell } from "@/components/shell/app-shell";

const HomeBento = dynamic(
  () => import("@/components/home/home-bento").then((mod) => mod.HomeBento)
);
const OnboardingWizard = dynamic(() =>
  import("@/components/onboarding/onboarding-wizard").then(
    (mod) => mod.OnboardingWizard
  )
);

export function AuthenticatedHome() {
  const { profile } = useAuthSession();

  return (
    <StudyRoute>
      {!profile.onboarding_completed_at ? (
        <div className="min-h-dvh bg-canvas px-4 py-6 sm:px-6">
          <OnboardingWizard />
        </div>
      ) : (
        <AppShell>
          <HomeBento />
        </AppShell>
      )}
    </StudyRoute>
  );
}
