"use client";

import dynamic from "next/dynamic";
import { BlueprintLanding } from "@/components/landing/blueprint-landing";
import { useAuthSession } from "@/components/providers/auth-session-provider";

const AuthenticatedHome = dynamic(
  () =>
    import("@/components/home/authenticated-home").then(
      (mod) => mod.AuthenticatedHome
    ),
  { ssr: false }
);

export default function HomePage() {
  const { isHydrated, authMode } = useAuthSession();

  if (!isHydrated || authMode === "logged_out") {
    return <BlueprintLanding />;
  }

  return <AuthenticatedHome />;
}
