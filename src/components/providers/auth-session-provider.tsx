"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import {
  resolveEntitlement,
  type ServerEntitlement,
} from "@/lib/billing/entitlements";
import {
  SEED_BLUEPRINTS,
  SEED_JURISDICTIONS,
  SEED_TOPICS,
} from "@/lib/domain/seed-meta";
import type {
  BlueprintWeight,
  Jurisdiction,
  PlanTier,
  Profile,
  Topic,
} from "@/lib/domain/types";
import { loadOfflineDb } from "@/lib/offline/load-db";
import {
  OUTBOX_UPDATED_EVENT,
  type ReplayOutboxResult,
} from "@/lib/offline/outbox";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loadBrowserSupabaseClient } from "@/lib/supabase/load-client";
import { generateUuid } from "@/lib/utils";

export type AuthMode = "logged_out" | "authenticated";

export interface AuthSessionContextValue {
  isHydrated: boolean;
  isSupabaseReady: boolean;
  isOnline: boolean;
  pendingOutboxCount: number;
  lastSyncedAt: string | null;
  entitlement: ServerEntitlement;
  authMode: AuthMode;
  userEmail: string | null;
  planTier: PlanTier;
  profile: Profile;
  jurisdictions: Jurisdiction[];
  activeJurisdiction: Jurisdiction;
  topics: Topic[];
  blueprints: BlueprintWeight[];
  reduceMotion: boolean;
  persistProfile: (next: Profile) => Promise<void>;
  setPlanTier: (tier: PlanTier) => void;
  setEntitlement: (entitlement: ServerEntitlement) => void;
  setAuthMode: (mode: AuthMode) => void;
  setUserEmail: (email: string | null) => void;
  setProfile: (profile: Profile) => void;
  setPendingOutboxCount: (count: number) => void;
  setLastSyncedAt: (iso: string | null) => void;
  refreshPendingOutboxCount: () => Promise<void>;
  flushOutbox: () => Promise<ReplayOutboxResult | null>;
  refreshEntitlement: () => Promise<ServerEntitlement | null>;
  toggleReduceMotion: () => Promise<void>;
  signInWithMagicLink: (
    email: string
  ) => Promise<{ ok: boolean; message: string }>;
  signInWithOAuth: (
    provider: "google" | "apple"
  ) => Promise<{ ok: boolean; message: string }>;
  enterLocalPreview: (email?: string, skipOnboarding?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  submitStateWaitlist: (input: {
    email: string;
    state: string;
  }) => Promise<{ ok: boolean; message: string }>;
  completeOnboarding: (input: {
    jurisdictionId: string;
    examDate?: string;
  }) => Promise<void>;
  selectJurisdiction: (jurisdictionId: string) => Promise<void>;
  updateExamDate: (examDate: string | null) => Promise<void>;
}

const DEFAULT_PROFILE_ID = "local-journeyman-profile";
export const STORAGE_AUTH_KEY = "bendline_auth_preview_v1";

export function createInitialProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: DEFAULT_PROFILE_ID,
    role: "user",
    display_name: "Journeyman Candidate",
    target_jurisdiction_id: SEED_JURISDICTIONS[0].id,
    exam_date: null,
    onboarding_completed_at: null,
    reduce_motion: false,
    ...overrides,
  };
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingOutboxCount, setPendingOutboxCount] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [entitlement, setEntitlement] = useState<ServerEntitlement>(() =>
    resolveEntitlement(null)
  );
  const [authMode, setAuthMode] = useState<AuthMode>("logged_out");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [planTier, setPlanTier] = useState<PlanTier>("free");
  const [profile, setProfile] = useState<Profile>(() => createInitialProfile());
  const [jurisdictions, setJurisdictions] = useState<Jurisdiction[]>(
    SEED_JURISDICTIONS
  );
  const [topics, setTopics] = useState<Topic[]>(SEED_TOPICS);
  const [blueprints] = useState<BlueprintWeight[]>(SEED_BLUEPRINTS);

  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(
      profile.reduce_motion
    );
  }, [profile.reduce_motion]);

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "development" ||
      typeof window === "undefined"
    ) {
      return;
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(registrations.map((reg) => reg.unregister()))
        )
        .catch(() => undefined);
    }

    if ("caches" in window) {
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter(
                (k) =>
                  k.includes("serwist") ||
                  k.includes("bendline-pages") ||
                  k === "pages" ||
                  k === "others" ||
                  k.startsWith("pages-rsc")
              )
              .map((k) => caches.delete(k))
          )
        )
        .catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const db = await loadOfflineDb();
      const supabase = await loadBrowserSupabaseClient();

      if (typeof window !== "undefined") {
        setIsOnline(navigator.onLine);
      }

      if (db) {
        try {
          const [{ loadCachedSession, getPendingOutboxCount }] =
            await Promise.all([import("@/lib/offline/outbox")]);
          const dexieLoad = Promise.all([
            loadCachedSession(db),
            db.profiles.toArray(),
            getPendingOutboxCount(db),
          ]);
          const timeoutFallback = new Promise<null>((resolve) =>
            setTimeout(() => resolve(null), 2500)
          );
          const loaded = await Promise.race([dexieLoad, timeoutFallback]);

          if (loaded && active) {
            const [cachedSession, cachedProfiles, outboxPendingCount] = loaded;
            if (cachedSession && cachedSession.authMode === "authenticated") {
              setAuthMode("authenticated");
              setUserEmail(cachedSession.userEmail);
              setProfile(cachedSession.profile);
              setPlanTier(cachedSession.planTier);
              if (cachedSession.entitlement) {
                setEntitlement(cachedSession.entitlement);
              }
            } else if (cachedProfiles[0]) {
              setProfile(cachedProfiles[0]);
            }
            setPendingOutboxCount(outboxPendingCount);
          }
        } catch {
          // IndexedDB may be disabled in strict private contexts
        }
      }

      if (typeof window !== "undefined") {
        const storedAuth = window.localStorage.getItem(STORAGE_AUTH_KEY);
        if (storedAuth) {
          try {
            const parsed = JSON.parse(storedAuth) as {
              authMode?: AuthMode;
              userEmail?: string | null;
            };
            if (active && parsed.authMode === "authenticated") {
              setAuthMode("authenticated");
              setUserEmail(parsed.userEmail ?? "candidate@bendline.local");
            }
          } catch {
            // Ignore malformed local storage
          }
        }
      }

      if (supabase) {
        try {
          const [{ data: jurRows }, { data: topicRows }, { data: authData }] =
            await Promise.all([
              supabase
                .from("jurisdictions")
                .select("*")
                .order("state", { ascending: true }),
              supabase
                .from("topics")
                .select("*")
                .order("display_order", { ascending: true }),
              supabase.auth.getUser(),
            ]);

          if (active && jurRows && jurRows.length > 0) {
            setJurisdictions(jurRows as Jurisdiction[]);
          }
          if (active && topicRows && topicRows.length > 0) {
            setTopics(topicRows as Topic[]);
          }

          const user = authData?.user;
          if (active && user) {
            setAuthMode("authenticated");
            setUserEmail(user.email ?? null);

            const [{ data: remoteProfile }, { data: remoteSub }] =
              await Promise.all([
                supabase
                  .from("profiles")
                  .select("*")
                  .eq("id", user.id)
                  .maybeSingle(),
                supabase
                  .from("subscriptions")
                  .select("plan_tier, status")
                  .eq("user_id", user.id)
                  .maybeSingle(),
              ]);

            if (active && remoteProfile) {
              const mappedProfile: Profile = {
                id: remoteProfile.id,
                role: remoteProfile.role,
                display_name: remoteProfile.display_name,
                target_jurisdiction_id: remoteProfile.target_jurisdiction_id,
                exam_date: remoteProfile.exam_date ?? null,
                onboarding_completed_at:
                  remoteProfile.onboarding_completed_at ?? null,
                reduce_motion: Boolean(remoteProfile.reduce_motion),
              };
              setProfile(mappedProfile);
              if (db) await db.profiles.put(mappedProfile);
            }

            if (active && remoteSub) {
              const isPaidActive = ["active", "trialing"].includes(
                remoteSub.status
              );
              setPlanTier(
                isPaidActive ? (remoteSub.plan_tier as PlanTier) : "free"
              );
            }
          }
        } catch {
          // Keep offline/seed state if network fails
        }
      }

      if (active) setIsHydrated(true);
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const persistProfile = useCallback(async (next: Profile) => {
    setProfile(next);
    const db = await loadOfflineDb();
    if (db) {
      await db.profiles.put(next);
    }
    const supabase = await loadBrowserSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        await supabase
          .from("profiles")
          .update({
            target_jurisdiction_id: next.target_jurisdiction_id,
            exam_date: next.exam_date,
            onboarding_completed_at: next.onboarding_completed_at,
            reduce_motion: next.reduce_motion,
          })
          .eq("id", data.user.id);
      }
    }
  }, []);

  const toggleReduceMotion = useCallback(async () => {
    await persistProfile({
      ...profile,
      reduce_motion: !profile.reduce_motion,
    });
  }, [persistProfile, profile]);

  const signInWithMagicLink = useCallback(async (email: string) => {
    const supabase = await loadBrowserSupabaseClient();
    if (!supabase) {
      return {
        ok: false,
        message:
          "Supabase environment variables are not configured. Use Local Preview below or add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      };
    }

    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/callback?next=/onboarding`
        : undefined;

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo },
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    return {
      ok: true,
      message: `Magic link sent to ${email}. Open the email on this device to continue.`,
    };
  }, []);

  const signInWithOAuth = useCallback(async (provider: "google" | "apple") => {
    const supabase = await loadBrowserSupabaseClient();
    if (!supabase) {
      return {
        ok: false,
        message:
          "Supabase environment variables are not configured for OAuth redirect. Use Local Preview below or configure Supabase Auth.",
      };
    }

    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/callback?next=/onboarding`
        : undefined;

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    return { ok: true, message: `Redirecting to ${provider}...` };
  }, []);

  const enterLocalPreview = useCallback(
    async (email = "journeyman@bendline.local", skipOnboarding = false) => {
      setAuthMode("authenticated");
      setUserEmail(email);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          STORAGE_AUTH_KEY,
          JSON.stringify({ authMode: "authenticated", userEmail: email })
        );
      }

      if (skipOnboarding && !profile.onboarding_completed_at) {
        await persistProfile({
          ...profile,
          target_jurisdiction_id:
            profile.target_jurisdiction_id ?? jurisdictions[0]?.id ?? null,
          onboarding_completed_at: new Date().toISOString(),
        });
      }
    },
    [jurisdictions, persistProfile, profile]
  );

  const signOut = useCallback(async () => {
    const supabase = await loadBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_AUTH_KEY);
    }
    const db = await loadOfflineDb();
    if (db) {
      const { clearCachedSession } = await import("@/lib/offline/outbox");
      await clearCachedSession(db).catch(() => undefined);
    }
    setAuthMode("logged_out");
    setUserEmail(null);
    setPlanTier("free");
    setEntitlement(resolveEntitlement(null));
  }, []);

  const submitStateWaitlist = useCallback(
    async ({ email, state }: { email: string; state: string }) => {
      const normalizedState = state.trim().toUpperCase();
      const entry = {
        id: generateUuid(),
        email: email.trim().toLowerCase(),
        state: normalizedState,
        license_level: "journeyman" as const,
        created_at: new Date().toISOString(),
      };

      const db = await loadOfflineDb();
      if (db) {
        await db.stateWaitlist.put(entry);
      }

      const supabase = await loadBrowserSupabaseClient();
      if (supabase) {
        const { data: userData } = await supabase.auth.getUser();
        const { error } = await supabase.from("state_waitlist").insert({
          email: entry.email,
          state: entry.state,
          license_level: "journeyman",
          user_id: userData.user?.id ?? null,
        });
        if (error && error.code !== "23505") {
          return { ok: false, message: error.message };
        }
      }

      return {
        ok: true,
        message: `Added ${entry.email} to the ${normalizedState} Journeyman release list.`,
      };
    },
    []
  );

  const activeJurisdiction = useMemo(() => {
    return (
      jurisdictions.find((j) => j.id === profile.target_jurisdiction_id) ??
      jurisdictions[0]
    );
  }, [jurisdictions, profile.target_jurisdiction_id]);

  const completeOnboarding = useCallback(
    async ({
      jurisdictionId,
      examDate,
    }: {
      jurisdictionId: string;
      examDate?: string;
    }) => {
      await persistProfile({
        ...profile,
        target_jurisdiction_id: jurisdictionId,
        exam_date: examDate && examDate.length > 0 ? examDate : null,
        onboarding_completed_at: new Date().toISOString(),
      });
    },
    [persistProfile, profile]
  );

  const selectJurisdiction = useCallback(
    async (jurisdictionId: string) => {
      const target = jurisdictions.find((j) => j.id === jurisdictionId);
      if (!target) return;
      await persistProfile({
        ...profile,
        target_jurisdiction_id: target.id,
        onboarding_completed_at:
          profile.onboarding_completed_at ?? new Date().toISOString(),
      });
    },
    [jurisdictions, persistProfile, profile]
  );

  const updateExamDate = useCallback(
    async (examDate: string | null) => {
      await persistProfile({
        ...profile,
        exam_date: examDate && examDate.length > 0 ? examDate : null,
      });
    },
    [persistProfile, profile]
  );

  const refreshEntitlement = useCallback(async (): Promise<ServerEntitlement | null> => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return null;
    }
    try {
      const res = await fetch("/api/billing/entitlement", { cache: "no-store" });
      if (!res.ok) return null;
      const body = (await res.json()) as { entitlement?: ServerEntitlement };
      if (!body.entitlement) return null;
      setEntitlement(body.entitlement);
      setPlanTier(body.entitlement.effectivePlan);
      return body.entitlement;
    } catch {
      return null;
    }
  }, []);

  const refreshPendingOutboxCount = useCallback(async () => {
    const db = await loadOfflineDb();
    if (!db) return;
    const { getPendingOutboxCount } = await import("@/lib/offline/outbox");
    setPendingOutboxCount(await getPendingOutboxCount(db));
  }, []);

  const flushOutbox = useCallback(async (): Promise<ReplayOutboxResult | null> => {
    const db = await loadOfflineDb();
    if (!db) return null;
    const { getPendingOutboxCount, replayPendingOutbox } = await import(
      "@/lib/offline/outbox"
    );
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const count = await getPendingOutboxCount(db);
      setPendingOutboxCount(count);
      return null;
    }

    const result = await replayPendingOutbox(db);
    setPendingOutboxCount(result.remainingPending);
    if (result.synced > 0) {
      setLastSyncedAt(new Date().toISOString());
    }
    return result;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOnline = () => {
      setIsOnline(true);
      void flushOutbox();
      void refreshEntitlement();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    const handleOutboxUpdate = () => {
      void refreshPendingOutboxCount().catch(() => undefined);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener(OUTBOX_UPDATED_EVENT, handleOutboxUpdate);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener(OUTBOX_UPDATED_EVENT, handleOutboxUpdate);
    };
  }, [flushOutbox, refreshEntitlement, refreshPendingOutboxCount]);

  useEffect(() => {
    if (!isHydrated) return;

    void (async () => {
      const db = await loadOfflineDb();
      if (!db) return;
      const { clearCachedSession, saveCachedSession } = await import(
        "@/lib/offline/outbox"
      );

      if (authMode === "authenticated") {
        await saveCachedSession(db, {
          authMode,
          userEmail,
          profile,
          planTier,
          entitlement,
        }).catch(() => undefined);
      } else {
        await clearCachedSession(db).catch(() => undefined);
      }
    })();
  }, [authMode, entitlement, isHydrated, planTier, profile, userEmail]);

  useEffect(() => {
    if (!isHydrated || authMode !== "authenticated") return;
    if (isOnline) {
      void flushOutbox();
      void refreshEntitlement();
    }
  }, [authMode, flushOutbox, isHydrated, isOnline, refreshEntitlement]);

  const value = useMemo<AuthSessionContextValue>(
    () => ({
      isHydrated,
      isSupabaseReady: supabaseReady,
      isOnline,
      pendingOutboxCount,
      lastSyncedAt,
      entitlement,
      authMode,
      userEmail,
      planTier,
      profile,
      jurisdictions,
      activeJurisdiction,
      topics,
      blueprints,
      reduceMotion: profile.reduce_motion,
      persistProfile,
      setPlanTier,
      setEntitlement,
      setAuthMode,
      setUserEmail,
      setProfile,
      setPendingOutboxCount,
      setLastSyncedAt,
      refreshPendingOutboxCount,
      flushOutbox,
      refreshEntitlement,
      toggleReduceMotion,
      signInWithMagicLink,
      signInWithOAuth,
      enterLocalPreview,
      signOut,
      submitStateWaitlist,
      completeOnboarding,
      selectJurisdiction,
      updateExamDate,
    }),
    [
      isHydrated,
      supabaseReady,
      isOnline,
      pendingOutboxCount,
      lastSyncedAt,
      entitlement,
      authMode,
      userEmail,
      planTier,
      profile,
      jurisdictions,
      activeJurisdiction,
      topics,
      blueprints,
      persistProfile,
      refreshPendingOutboxCount,
      flushOutbox,
      refreshEntitlement,
      toggleReduceMotion,
      signInWithMagicLink,
      signInWithOAuth,
      enterLocalPreview,
      signOut,
      submitStateWaitlist,
      completeOnboarding,
      selectJurisdiction,
      updateExamDate,
    ]
  );

  return (
    <AuthSessionContext.Provider value={value}>
      <MotionConfig reducedMotion={profile.reduce_motion ? "always" : "user"}>
        {children}
      </MotionConfig>
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession(): AuthSessionContextValue {
  const ctx = useContext(AuthSessionContext);
  if (!ctx) {
    throw new Error("useAuthSession must be used inside AuthSessionProvider");
  }
  return ctx;
}
