import fs from "node:fs";
import { execSync } from "node:child_process";

const original = execSync(
  "git show HEAD:src/components/providers/app-state-provider.tsx",
  { encoding: "utf8" }
);

const hydrateStart = original.indexOf("  const dismissMigratedDiagnosticNotice");
const valueStart = original.indexOf("  const allowance = useMemo(");
if (hydrateStart < 0 || valueStart < 0) {
  throw new Error("Could not find method block in original provider");
}

let methods = original.slice(hydrateStart, valueStart);

// Drop auth-only methods that now live on AuthSessionProvider.
const dropRanges = [
  ["  const persistProfile = useCallback", "  const recordNavAttempt = useCallback"],
  ["  const refreshEntitlement = useCallback", "  const syncQuestionPack = useCallback"],
  ["  const flushOutbox = useCallback", "  // Track online/offline state"],
];

for (const [startMarker, endMarker] of dropRanges) {
  const start = methods.indexOf(startMarker);
  const end = methods.indexOf(endMarker);
  if (start < 0 || end < 0 || end <= start) {
    throw new Error(`Failed to drop ${startMarker}`);
  }
  methods = methods.slice(0, start) + methods.slice(end);
}

methods = methods.replace(
  `      await persistProfile({
        ...profile,
        target_jurisdiction_id: anon.jurisdiction_id,
      });`,
  `      await persistProfile({
        ...profile,
        target_jurisdiction_id: anon.jurisdiction_id,
      });`
);

methods = methods.replace(
  `      setPendingOutboxCount(0);
    const db = getOfflineDb();
    if (db) {
      await Promise.all([
        db.attempts.clear(),`,
  `      setPendingOutboxCount(0);
    const db = getOfflineDb();
    if (db) {
      await Promise.all([
        db.attempts.clear(),`
);

methods = methods.replace(
  `      if (typeof window !== "undefined") {
        window.localStorage.removeItem(STORAGE_AUTH_KEY);
      }

      setAttempts([]);
      setSrsStates([]);
      setMockSessions([]);
      setPracticeSessions([]);
      setNavAttempts([]);
      setDrawingSubmissions([]);
      setPendingOutboxCount(0);
      setPlanTier("free");
      setEntitlement(resolveEntitlement(null));
      setProfile(createInitialProfile());
      setAuthMode("logged_out");
      setUserEmail(null);`,
  `      if (typeof window !== "undefined") {
        window.localStorage.removeItem(STORAGE_AUTH_KEY);
      }

      setAttempts([]);
      setSrsStates([]);
      setMockSessions([]);
      setPracticeSessions([]);
      setNavAttempts([]);
      setDrawingSubmissions([]);
      setPendingOutboxCount(0);
      setPlanTier("free");
      setEntitlement(resolveEntitlement(null));
      setProfile(createInitialProfile());
      setAuthMode("logged_out");
      setUserEmail(null);`
);

const header = `"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  resolveEntitlement,
  type ServerEntitlement,
} from "@/lib/billing/entitlements";
import {
  SEED_DRAWING_EXERCISES,
  SEED_JURISDICTIONS,
  SEED_TOPICS,
} from "@/lib/domain/seed-meta";
import {
  STORAGE_AUTH_KEY,
  createInitialProfile,
  useAuthSession,
  type AuthMode,
  type AuthSessionContextValue,
} from "@/components/providers/auth-session-provider";
import {
  fetchJurisdictionQuestionPack,
  fetchRemoteServableQuestions,
} from "@/lib/study/session-questions";
import type {
  AiErrorType,
  AttemptRecord,
  DrawingExerciseSummary,
  DrawingSubmissionSummary,
  ErrorReportRecord,
  Jurisdiction,
  MockSessionRecord,
  PracticeMode,
  PracticeSessionAnswer,
  PracticeSessionRecord,
  ServableQuestion,
  SrsStateRecord,
} from "@/lib/domain/types";
import {
  SEED_OUTLINE_NODES,
  outlineNodeSchema,
  type NavAttemptRecord,
  type OutlineNodeRecord,
} from "@/lib/nav";
import { getOfflineDb } from "@/lib/offline/db";
import type { CodeTableRecord } from "@/lib/calc/types";
import {
  buildCalcDrillQuestions,
  isCalcDrillQuestionId,
} from "@/lib/study/calc-drills";
import {
  loadQuestionPack,
  rollbackAttemptAndOutbox,
  saveQuestionPack,
  writeAttemptAndEnqueueOutbox,
} from "@/lib/offline/outbox";
import {
  convertDiagnosticToMigrationRecords,
  loadAnonymousDiagnostic,
  markAnonymousDiagnosticMigrated,
} from "@/lib/diagnostic";
import { inferAttemptErrorType } from "@/lib/progress/analytics";
import {
  checkFreeTierAllowance,
  computeSm2Update,
  filterServableQuestionsForJurisdiction,
  selectAdaptiveQuestions,
} from "@/lib/srs";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { generateUuid } from "@/lib/utils";

export type { AuthMode };

export interface RecordAttemptOutcome {
  ok: boolean;
  capReached: boolean;
  attemptId?: string;
  message?: string;
  srsState?: SrsStateRecord;
}

interface StudyStateContextValue {
  isStudyHydrated: boolean;
  questionPackSyncedAt: string | null;
  questions: ServableQuestion[];
  servableQuestionsForJurisdiction: ServableQuestion[];
  drawingExercises: DrawingExerciseSummary[];
  drawingSubmissions: DrawingSubmissionSummary[];
  outlineNodes: OutlineNodeRecord[];
  navAttempts: NavAttemptRecord[];
  attempts: AttemptRecord[];
  srsStates: SrsStateRecord[];
  mockSessions: MockSessionRecord[];
  practiceSessions: PracticeSessionRecord[];
  freeTierRemaining: number;
  freeTierUsedToday: number;
  migratedDiagnosticCount: number;
  dismissMigratedDiagnosticNotice: () => void;
  syncQuestionPack: (jurisdiction?: Jurisdiction) => Promise<void>;
  exportAccountData: () => Promise<Record<string, unknown>>;
  deleteAccount: (
    confirmation: "DELETE"
  ) => Promise<{ ok: boolean; message?: string }>;
  recordNavAttempt: (
    attempt: NavAttemptRecord
  ) => Promise<{ ok: boolean; message?: string }>;
  saveCustomOutlineNode: (node: OutlineNodeRecord) => Promise<void>;
  recordAttempt: (input: {
    questionId: string;
    topicId: string;
    selectedIndex?: number;
    isCorrect: boolean;
    timeMs?: number;
    mode?: AttemptRecord["mode"];
    errorType?: AiErrorType | null;
  }) => Promise<RecordAttemptOutcome>;
  updateAttemptErrorType: (
    attemptId: string,
    errorType: AiErrorType
  ) => Promise<void>;
  recordDrawingSubmission: (submission: DrawingSubmissionSummary) => Promise<void>;
  startOrResumePracticeSession: (input: {
    mode: PracticeMode;
    topicId?: string | null;
    errorType?: AiErrorType | null;
    forceRestart?: boolean;
  }) => Promise<{ session: PracticeSessionRecord | null; resumed: boolean }>;
  savePracticeSessionProgress: (
    sessionId: string,
    patch: {
      current_index?: number;
      answers?: PracticeSessionAnswer[];
      flagged_question_ids?: string[];
      elapsed_ms?: number;
      status?: PracticeSessionRecord["status"];
    }
  ) => Promise<void>;
  submitErrorReport: (input: {
    questionId: string;
    category: ErrorReportRecord["category"];
    description: string;
  }) => Promise<{ ok: boolean; message: string }>;
  completeSrsReview: (questionId: string) => Promise<void>;
  recordMockCompletion: (input: {
    session: MockSessionRecord;
    gradedAttempts: AttemptRecord[];
  }) => Promise<void>;
  resetLocalSessionData: () => Promise<void>;
}

export interface AppStateContextValue
  extends AuthSessionContextValue,
    Omit<StudyStateContextValue, "isStudyHydrated"> {}

function getBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const StudyStateContext = createContext<StudyStateContextValue | null>(null);

export function StudyStateProvider({ children }: { children: ReactNode }) {
  const auth = useAuthSession();
  const {
    isHydrated: isAuthHydrated,
    authMode,
    isOnline,
    planTier,
    profile,
    jurisdictions,
    activeJurisdiction,
    topics,
    blueprints,
    userEmail,
    entitlement,
    persistProfile,
    flushOutbox,
    setPendingOutboxCount,
    setAuthMode,
    setUserEmail,
    setPlanTier,
    setEntitlement,
    setProfile,
  } = auth;
  const [isStudyHydrated, setIsStudyHydrated] = useState(false);
  const [questionPackSyncedAt, setQuestionPackSyncedAt] = useState<string | null>(
    null
  );
  const lastPackJurRef = useRef<string | null>(null);
  const [questions, setQuestions] = useState<ServableQuestion[]>([]);
  const [drawingExercises, setDrawingExercises] = useState<
    DrawingExerciseSummary[]
  >(SEED_DRAWING_EXERCISES);
  const [drawingSubmissions, setDrawingSubmissions] = useState<
    DrawingSubmissionSummary[]
  >([]);
  const [outlineNodes, setOutlineNodes] =
    useState<OutlineNodeRecord[]>(SEED_OUTLINE_NODES);
  const [navAttempts, setNavAttempts] = useState<NavAttemptRecord[]>([]);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [srsStates, setSrsStates] = useState<SrsStateRecord[]>([]);
  const [mockSessions, setMockSessions] = useState<MockSessionRecord[]>([]);
  const [practiceSessions, setPracticeSessions] = useState<
    PracticeSessionRecord[]
  >([]);
  const [migratedDiagnosticCount, setMigratedDiagnosticCount] = useState(0);
  const attemptsRef = useRef<AttemptRecord[]>([]);
  const srsStatesRef = useRef<SrsStateRecord[]>([]);
  const migratingDiagnosticRef = useRef(false);

  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);

  useEffect(() => {
    srsStatesRef.current = srsStates;
  }, [srsStates]);

  useEffect(() => {
    let active = true;

    async function hydrateStudy() {
      const db = getOfflineDb();
      const supabase = createBrowserSupabaseClient();
      const hydratedJurisdictionId =
        profile.target_jurisdiction_id ?? SEED_JURISDICTIONS[0].id;
      const hydratedJurisdiction =
        jurisdictions.find((j) => j.id === hydratedJurisdictionId) ??
        jurisdictions[0];

      if (db) {
        try {
          const dexieLoad = Promise.all([
            db.attempts.toArray(),
            db.srsState.toArray(),
            db.mockSessions.toArray(),
            db.practiceSessions.toArray(),
            db.outlineNodes.toArray(),
            db.navAttempts.toArray(),
            db.drawingSubmissions.toArray(),
          ]);
          const timeoutFallback = new Promise<null>((resolve) =>
            setTimeout(() => resolve(null), 2500)
          );
          const loaded = await Promise.race([dexieLoad, timeoutFallback]);

          if (loaded && active) {
            const [
              cachedAttempts,
              cachedSrs,
              cachedMocks,
              cachedPractice,
              cachedOutlineNodes,
              cachedNavAttempts,
              cachedDrawingSubs,
            ] = loaded;
            if (cachedAttempts.length > 0) setAttempts(cachedAttempts);
            if (cachedSrs.length > 0) setSrsStates(cachedSrs);
            if (cachedMocks.length > 0) setMockSessions(cachedMocks);
            if (cachedPractice.length > 0) setPracticeSessions(cachedPractice);
            if (cachedDrawingSubs.length > 0) {
              setDrawingSubmissions(
                [...cachedDrawingSubs].sort((a, b) =>
                  b.created_at.localeCompare(a.created_at)
                )
              );
            }
            if (cachedOutlineNodes.length > 0) {
              setOutlineNodes((prev) => {
                const map = new Map(prev.map((n) => [n.id, n]));
                for (const node of cachedOutlineNodes) {
                  map.set(node.id, node);
                }
                return [...map.values()];
              });
            }
            if (cachedNavAttempts.length > 0) {
              setNavAttempts(
                [...cachedNavAttempts].sort((a, b) =>
                  b.completed_at.localeCompare(a.completed_at)
                )
              );
            }

            const cachedPack = await Promise.race([
              loadQuestionPack(db, hydratedJurisdictionId),
              new Promise<undefined>((resolve) =>
                setTimeout(() => resolve(undefined), 1500)
              ),
            ]);
            if (active && cachedPack && cachedPack.questions.length > 0) {
              setQuestionPackSyncedAt(cachedPack.synced_at);
              setQuestions(cachedPack.questions);
            }
          }
        } catch {
          // IndexedDB may be disabled in strict private contexts
        }
      }

      if (supabase) {
        try {
          const [{ data: outlineRows }, { data: authData }] = await Promise.all([
            supabase
              .from("outline_nodes")
              .select("*")
              .order("display_order", { ascending: true }),
            supabase.auth.getUser(),
          ]);

          if (active && outlineRows && outlineRows.length > 0) {
            const parsedNodes: OutlineNodeRecord[] = [];
            for (const row of outlineRows) {
              const check = outlineNodeSchema.safeParse(row);
              if (check.success) parsedNodes.push(check.data);
            }
            if (parsedNodes.length > 0) {
              setOutlineNodes((prev) => {
                const map = new Map(prev.map((n) => [n.id, n]));
                for (const n of parsedNodes) {
                  map.set(n.id, n);
                }
                return [...map.values()];
              });
              if (db) {
                await db.outlineNodes.bulkPut(parsedNodes);
              }
            }
          }

          const user = authData?.user;
          if (active && user) {
            const [
              { data: remoteAttempts },
              { data: remoteSrs },
              { data: remoteMocks },
              { data: remoteExercises },
              { data: remotePractice },
              { data: remoteNavAttempts },
              { data: remoteDrawingSubs },
            ] = await Promise.all([
              supabase
                .from("attempts")
                .select(
                  "id, question_id, is_correct, time_ms, mode, error_type, attempted_at, questions(topic_id)"
                )
                .eq("user_id", user.id)
                .order("attempted_at", { ascending: false }),
              supabase
                .from("srs_state")
                .select(
                  "id, question_id, due_at, interval_days, repetitions, ease_factor, lapses, last_reviewed_at"
                )
                .eq("user_id", user.id),
              supabase
                .from("mock_sessions")
                .select("id, jurisdiction_id, status, started_at, score_pct, passed")
                .eq("user_id", user.id)
                .order("started_at", { ascending: false }),
              supabase
                .from("drawing_exercises")
                .select(
                  "id, jurisdiction_id, title, prompt_md, pipe_system, code_family, edition"
                ),
              supabase
                .from("practice_sessions")
                .select("*")
                .eq("user_id", user.id)
                .eq("status", "in_progress")
                .order("updated_at", { ascending: false }),
              supabase
                .from("navigation_attempts")
                .select(
                  "id, jurisdiction_id, outline_node_id, chapter_node_id, drill_type, elapsed_ms, target_time_ms, met_target_time, first_try_correct, attempt_count, completed_at"
                )
                .eq("user_id", user.id)
                .order("completed_at", { ascending: false }),
              supabase
                .from("drawing_submissions")
                .select("id, exercise_id, score, mode, time_ms, created_at")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false }),
            ]);

            const remoteQuestions = await fetchRemoteServableQuestions();

            if (active && remoteAttempts && remoteAttempts.length > 0) {
              const normalized: AttemptRecord[] = remoteAttempts.map((row) => {
                const qRel = row.questions as
                  | { topic_id?: string }
                  | { topic_id?: string }[]
                  | null;
                const topicId = Array.isArray(qRel)
                  ? (qRel[0]?.topic_id ?? SEED_TOPICS[0].id)
                  : (qRel?.topic_id ?? SEED_TOPICS[0].id);
                return {
                  id: row.id,
                  question_id: row.question_id,
                  topic_id: topicId,
                  is_correct: row.is_correct,
                  time_ms: row.time_ms,
                  mode: row.mode,
                  error_type: (row.error_type as AiErrorType | null | undefined) ?? null,
                  attempted_at: row.attempted_at,
                };
              });
              setAttempts(normalized);
            }

            if (active && remoteSrs) {
              setSrsStates(remoteSrs as SrsStateRecord[]);
            }
            if (active && remoteMocks) {
              setMockSessions(remoteMocks as MockSessionRecord[]);
            }
            if (active && remoteQuestions && remoteQuestions.length > 0) {
              setQuestions(remoteQuestions);
            }
            if (active && remoteExercises && remoteExercises.length > 0) {
              setDrawingExercises(remoteExercises as DrawingExerciseSummary[]);
            }
            if (active && remotePractice && remotePractice.length > 0) {
              setPracticeSessions(remotePractice as PracticeSessionRecord[]);
            }
            if (active && remoteNavAttempts && remoteNavAttempts.length > 0) {
              setNavAttempts(remoteNavAttempts as NavAttemptRecord[]);
            }
            if (active && remoteDrawingSubs && remoteDrawingSubs.length > 0) {
              setDrawingSubmissions(
                (remoteDrawingSubs as DrawingSubmissionSummary[]).map((s) => ({
                  ...s,
                  score: Number(s.score),
                }))
              );
            }
          }
        } catch {
          // Keep offline/cached pack if network fails
        }
      }

      if (active && hydratedJurisdiction) {
        const pack = await fetchJurisdictionQuestionPack(hydratedJurisdiction);
        if (pack && pack.questions.length > 0) {
          setQuestions((prev) => (prev.length > 0 ? prev : pack.questions));
          setQuestionPackSyncedAt(pack.syncedAt);
          if (db) {
            await saveQuestionPack(db, {
              jurisdiction_id: hydratedJurisdiction.id,
              code_family: hydratedJurisdiction.code_family,
              edition: hydratedJurisdiction.edition,
              questions: pack.questions,
              synced_at: pack.syncedAt,
            });
          }
        }
      }

      if (active) setIsStudyHydrated(true);
    }

    if (isAuthHydrated) {
      void hydrateStudy();
    }
    return () => {
      active = false;
    };
  }, [isAuthHydrated, jurisdictions, profile.target_jurisdiction_id]);

`;

const footer = `  const isHydrated = isAuthHydrated && isStudyHydrated;

  const allowance = useMemo(
    () =>
      checkFreeTierAllowance({
        planTier,
        attempts,
        nowIso: new Date().toISOString(),
        timeZone: getBrowserTimeZone(),
      }),
    [attempts, planTier]
  );

  const value = useMemo<StudyStateContextValue>(
    () => ({
      isStudyHydrated,
      questionPackSyncedAt,
      questions,
      servableQuestionsForJurisdiction,
      drawingExercises,
      drawingSubmissions,
      outlineNodes,
      navAttempts,
      attempts,
      srsStates,
      mockSessions,
      practiceSessions,
      freeTierRemaining: allowance.remaining,
      freeTierUsedToday: allowance.usedToday,
      migratedDiagnosticCount,
      dismissMigratedDiagnosticNotice,
      syncQuestionPack,
      exportAccountData,
      deleteAccount,
      recordNavAttempt,
      saveCustomOutlineNode,
      recordAttempt,
      updateAttemptErrorType,
      recordDrawingSubmission,
      startOrResumePracticeSession,
      savePracticeSessionProgress,
      submitErrorReport,
      completeSrsReview,
      recordMockCompletion,
      resetLocalSessionData,
    }),
    [
      isStudyHydrated,
      questionPackSyncedAt,
      questions,
      servableQuestionsForJurisdiction,
      drawingExercises,
      drawingSubmissions,
      outlineNodes,
      navAttempts,
      attempts,
      srsStates,
      mockSessions,
      practiceSessions,
      allowance.remaining,
      allowance.usedToday,
      migratedDiagnosticCount,
      dismissMigratedDiagnosticNotice,
      syncQuestionPack,
      exportAccountData,
      deleteAccount,
      recordNavAttempt,
      saveCustomOutlineNode,
      recordAttempt,
      updateAttemptErrorType,
      recordDrawingSubmission,
      startOrResumePracticeSession,
      savePracticeSessionProgress,
      submitErrorReport,
      completeSrsReview,
      recordMockCompletion,
      resetLocalSessionData,
    ]
  );

  return (
    <StudyStateContext.Provider value={value}>{children}</StudyStateContext.Provider>
  );
}

export function useStudyState(): StudyStateContextValue {
  const ctx = useContext(StudyStateContext);
  if (!ctx) {
    throw new Error("useStudyState must be used inside StudyStateProvider");
  }
  return ctx;
}

export function useAppState(): AppStateContextValue {
  const auth = useAuthSession();
  const study = useStudyState();
  return {
    ...auth,
    ...study,
    isHydrated: auth.isHydrated && study.isStudyHydrated,
  };
}
`;

// Keep completeOnboarding on the study provider so jurisdiction switches still
// abandon in-progress practice sessions, matching previous behavior.
const completeOnboarding = `
  const completeOnboarding = useCallback(
    async ({
      jurisdictionId,
      examDate,
    }: {
      jurisdictionId: string;
      examDate?: string;
    }) => {
      const switchingJurisdiction =
        jurisdictionId !== profile.target_jurisdiction_id;
      await auth.completeOnboarding({ jurisdictionId, examDate });

      if (switchingJurisdiction) {
        setPracticeSessions((prev) =>
          prev.map((s) =>
            s.status === "in_progress" && s.jurisdiction_id !== jurisdictionId
              ? { ...s, status: "abandoned" }
              : s
          )
        );
      }
    },
    [auth, profile.target_jurisdiction_id]
  );

  const servableQuestionsForJurisdiction = useMemo(
    () => filterServableQuestionsForJurisdiction(questions, activeJurisdiction),
    [questions, activeJurisdiction]
  );

`;

let output = header + completeOnboarding + methods;

// Replace leftover online/session effects with study pack sync.
const onlineStart = output.indexOf("  // Track online/offline state");
const migrateStart = output.indexOf("  // Migrate unauthenticated /diagnostic");
if (onlineStart < 0 || migrateStart < 0) {
  throw new Error("Could not find leftover auth effects in copied methods");
}
output =
  output.slice(0, onlineStart) +
  `  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => {
      void syncQuestionPack();
    };
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [syncQuestionPack]);

  useEffect(() => {
    if (!isStudyHydrated) return;
    if (lastPackJurRef.current !== activeJurisdiction.id) {
      lastPackJurRef.current = activeJurisdiction.id;
      void syncQuestionPack(activeJurisdiction);
    }
  }, [activeJurisdiction, isStudyHydrated, syncQuestionPack]);

` +
  output.slice(migrateStart);

output = output.replace(
  "    if (!isHydrated || authMode !== \"authenticated\" || migratingDiagnosticRef.current) {",
  "    if (!isStudyHydrated || !isAuthHydrated || authMode !== \"authenticated\" || migratingDiagnosticRef.current) {"
);
output = output.replace(
  `    isHydrated,
    isOnline,
    jurisdictions,
    persistProfile,
    profile,
  ]);`,
  `    isAuthHydrated,
    isOnline,
    isStudyHydrated,
    jurisdictions,
    persistProfile,
    profile,
  ]);`
);

fs.writeFileSync(
  "src/components/providers/study-state-provider.tsx",
  output + footer
);

fs.writeFileSync(
  "src/components/providers/app-state-provider.tsx",
  `"use client";

export {
  useAppState,
  type AppStateContextValue,
  type AuthMode,
  type RecordAttemptOutcome,
} from "@/components/providers/study-state-provider";
export { StudyStateProvider as AppStateProvider } from "@/components/providers/study-state-provider";
`
);

console.log("generated study-state-provider.tsx");
