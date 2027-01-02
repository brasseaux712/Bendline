"use client";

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
import { loadOfflineDb } from "@/lib/offline/load-db";
import type { CodeTableRecord } from "@/lib/calc/types";
import {
  buildCalcDrillQuestions,
  isCalcDrillQuestionId,
} from "@/lib/study/calc-drills";
import {
  getPendingOutboxCount,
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
import { loadBrowserSupabaseClient } from "@/lib/supabase/load-client";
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
  completeOnboarding: (input: {
    jurisdictionId: string;
    examDate?: string;
  }) => Promise<void>;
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
    setLastSyncedAt,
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
      const db = await loadOfflineDb();
      const supabase = await loadBrowserSupabaseClient();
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

  const dismissMigratedDiagnosticNotice = useCallback(() => {
    setMigratedDiagnosticCount(0);
  }, []);

  const recordNavAttempt = useCallback(
    async (
      attempt: NavAttemptRecord
    ): Promise<{ ok: boolean; message?: string }> => {
      const targetJur = jurisdictions.find(
        (j) => j.id === attempt.jurisdiction_id
      );
      if (!targetJur || targetJur.open_book !== true) {
        return {
          ok: false,
          message:
            "Navigation trainer is enabled only when jurisdiction open_book is true.",
        };
      }

      setNavAttempts((prev) => [
        attempt,
        ...prev.filter((a) => a.id !== attempt.id),
      ]);

      const db = await loadOfflineDb();
      if (db) {
        await db.navAttempts.put(attempt);
      }

      const supabase = await loadBrowserSupabaseClient();
      if (supabase) {
        const { data } = await supabase.auth.getUser();
        if (data.user) {
          await supabase.from("navigation_attempts").insert({
            id: attempt.id,
            user_id: data.user.id,
            jurisdiction_id: attempt.jurisdiction_id,
            outline_node_id: attempt.outline_node_id,
            chapter_node_id: attempt.chapter_node_id,
            drill_type: attempt.drill_type,
            elapsed_ms: attempt.elapsed_ms,
            target_time_ms: attempt.target_time_ms,
            met_target_time: attempt.met_target_time,
            first_try_correct: attempt.first_try_correct,
            attempt_count: attempt.attempt_count,
            completed_at: attempt.completed_at,
          });
        }
      }

      return { ok: true };
    },
    [jurisdictions]
  );

  const saveCustomOutlineNode = useCallback(
    async (node: OutlineNodeRecord) => {
      const parsed = outlineNodeSchema.parse(node);
      setOutlineNodes((prev) => [
        ...prev.filter((n) => n.id !== parsed.id),
        parsed,
      ]);
      const db = await loadOfflineDb();
      if (db) {
        await db.outlineNodes.put(parsed);
      }
    },
    []
  );

  const syncQuestionPack = useCallback(
    async (targetJurisdiction?: Jurisdiction) => {
      const jur = targetJurisdiction ?? activeJurisdiction;
      const db = await loadOfflineDb();
      if (!db || !jur) return;

      let packQuestions = filterServableQuestionsForJurisdiction(questions, jur);
      let syncedAt = new Date().toISOString();

      if (typeof navigator === "undefined" || navigator.onLine) {
        try {
          const res = await fetch(
            `/api/offline/question-pack?jurisdictionId=${encodeURIComponent(jur.id)}`,
            { cache: "no-store" }
          );
          if (res.ok) {
            const payload = (await res.json()) as {
              questions?: ServableQuestion[];
              syncedAt?: string;
            };
            if (payload.questions && payload.questions.length > 0) {
              packQuestions = payload.questions;
              syncedAt = payload.syncedAt ?? syncedAt;
              setQuestions((prev) => {
                const map = new Map(prev.map((q) => [q.id, q]));
                for (const q of packQuestions) {
                  map.set(q.id, q);
                }
                return [...map.values()];
              });
            }
          }
        } catch {
          // Offline fallback persists seeded/in-memory pack for jurisdiction
        }
      }

      await saveQuestionPack(db, {
        jurisdiction_id: jur.id,
        code_family: jur.code_family,
        edition: jur.edition,
        questions: packQuestions,
        synced_at: syncedAt,
      });
      setQuestionPackSyncedAt(syncedAt);
    },
    [activeJurisdiction, questions]
  );

  useEffect(() => {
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

  // Migrate unauthenticated /diagnostic answers cleanly on first authenticated hydration
  useEffect(() => {
    if (!isStudyHydrated || !isAuthHydrated || authMode !== "authenticated" || migratingDiagnosticRef.current) {
      return;
    }
    const anon = loadAnonymousDiagnostic();
    if (!anon || anon.answers.length === 0 || anon.migrated_at) {
      return;
    }

    migratingDiagnosticRef.current = true;
    markAnonymousDiagnosticMigrated();

    void (async () => {
      try {
        const timeZone = getBrowserTimeZone();
        const { attempts: migratedAttempts, srsStates: migratedSrs } =
          convertDiagnosticToMigrationRecords(anon, timeZone);

        const existingIds = new Set(attemptsRef.current.map((a) => a.id));
        const newAttempts = migratedAttempts.filter((a) => !existingIds.has(a.id));

        if (newAttempts.length > 0) {
          const db = await loadOfflineDb();
          const srsByQuestion = new Map(
            migratedSrs.map((s) => [s.question_id, s])
          );

          const selectedIndexById = new Map(
            anon.answers.map((a) => [a.id, a.selected_index])
          );

          if (db) {
            for (const att of newAttempts) {
              const srsForQ =
                srsByQuestion.get(att.question_id) ??
                srsStatesRef.current.find((s) => s.question_id === att.question_id) ??
                {
                  id: att.id,
                  question_id: att.question_id,
                  due_at: att.attempted_at,
                  interval_days: 1,
                  repetitions: att.is_correct ? 1 : 0,
                  ease_factor: 2.5,
                  lapses: att.is_correct ? 0 : 1,
                  last_reviewed_at: att.attempted_at,
                };

              await writeAttemptAndEnqueueOutbox(db, {
                attempt: att,
                srsState: srsForQ,
                requestPayload: {
                  questionId: att.question_id,
                  selectedIndex: selectedIndexById.get(att.id) ?? 0,
                  isCorrect: att.is_correct,
                  timeMs: att.time_ms,
                  mode: att.mode,
                  errorType: att.error_type ?? null,
                  clientAttemptId: att.id,
                  timeZone,
                },
                idempotencyKey: att.id,
              });
            }
          }

          setAttempts((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            return [...newAttempts.filter((a) => !seen.has(a.id)), ...prev];
          });

          setSrsStates((prev) => {
            const map = new Map(prev.map((s) => [s.question_id, s]));
            for (const s of migratedSrs) {
              if (!map.has(s.question_id)) {
                map.set(s.question_id, s);
              }
            }
            return [...map.values()];
          });

          setMigratedDiagnosticCount(newAttempts.length);
        }

        if (
          !profile.onboarding_completed_at &&
          jurisdictions.some((j) => j.id === anon.jurisdiction_id) &&
          profile.target_jurisdiction_id !== anon.jurisdiction_id
        ) {
          await persistProfile({
            ...profile,
            target_jurisdiction_id: anon.jurisdiction_id,
          });
        }

        if (isOnline) {
          await flushOutbox();
        }
      } finally {
        migratingDiagnosticRef.current = false;
      }
    })();
  }, [
    authMode,
    flushOutbox,
    isAuthHydrated,
    isOnline,
    isStudyHydrated,
    jurisdictions,
    persistProfile,
    profile,
  ]);

  const recordAttempt = useCallback(
    async ({
      questionId,
      topicId,
      selectedIndex = 0,
      isCorrect,
      timeMs = 4500,
      mode = "practice",
      errorType,
    }: {
      questionId: string;
      topicId: string;
      selectedIndex?: number;
      isCorrect: boolean;
      timeMs?: number;
      mode?: AttemptRecord["mode"];
      errorType?: AiErrorType | null;
    }): Promise<RecordAttemptOutcome> => {
      const nowIso = new Date().toISOString();
      const timeZone = getBrowserTimeZone();

      const localAllowance = checkFreeTierAllowance({
        planTier,
        attempts,
        nowIso,
        timeZone,
      });

      if (!localAllowance.allowed) {
        return {
          ok: false,
          capReached: true,
          message: `Daily free-tier cap reached (${localAllowance.limit} questions/day).`,
        };
      }

      const clientAttemptId = generateUuid();
      const matchedQ = questions.find((q) => q.id === questionId);
      const resolvedErrorType: AiErrorType | null = isCorrect
        ? null
        : errorType ??
          inferAttemptErrorType(matchedQ ?? { type: "mcq" }, timeMs);

      const attempt: AttemptRecord = {
        id: clientAttemptId,
        question_id: questionId,
        topic_id: topicId,
        is_correct: isCorrect,
        time_ms: timeMs,
        mode,
        error_type: resolvedErrorType,
        attempted_at: nowIso,
      };

      const existingSrs =
        srsStates.find((s) => s.question_id === questionId) ?? null;
      const sm2 = computeSm2Update(existingSrs, {
        isCorrect,
        timeMs,
        reviewedAt: nowIso,
        timeZone,
      });

      const nextSrs: SrsStateRecord = {
        id: existingSrs?.id ?? generateUuid(),
        question_id: questionId,
        due_at: sm2.due_at,
        interval_days: sm2.interval_days,
        repetitions: sm2.repetitions,
        ease_factor: sm2.ease_factor,
        lapses: sm2.lapses,
        last_reviewed_at: sm2.last_reviewed_at,
      };

      const requestPayload = {
        questionId,
        selectedIndex,
        isCorrect,
        timeMs,
        mode,
        errorType: resolvedErrorType,
        clientAttemptId,
        timeZone,
      };

      // Optimistically update local memory
      setAttempts((prev) => [attempt, ...prev]);
      setSrsStates((prev) => [
        nextSrs,
        ...prev.filter((s) => s.question_id !== questionId),
      ]);

      // Write attempt + SRS state + outbox item atomically inside one Dexie transaction
      const db = await loadOfflineDb();
      let enqueuedOutboxId: string | null = null;
      if (db) {
        const outboxItem = await writeAttemptAndEnqueueOutbox(db, {
          attempt,
          srsState: nextSrs,
          requestPayload,
          idempotencyKey: clientAttemptId,
        });
        enqueuedOutboxId = outboxItem.id;
        setPendingOutboxCount(await getPendingOutboxCount(db));
      }

      // Attempt immediate sync when online; rollback cleanly if server rejects 429
      if (typeof navigator === "undefined" || navigator.onLine) {
        try {
          const res = await fetch("/api/practice/attempt", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Idempotency-Key": clientAttemptId,
            },
            body: JSON.stringify(requestPayload),
          });
          if (res.status === 429) {
            setAttempts((prev) => prev.filter((a) => a.id !== clientAttemptId));
            setSrsStates((prev) =>
              existingSrs
                ? [existingSrs, ...prev.filter((s) => s.question_id !== questionId)]
                : prev.filter((s) => s.question_id !== questionId)
            );
            if (db && enqueuedOutboxId) {
              await rollbackAttemptAndOutbox(db, {
                attemptId: clientAttemptId,
                outboxId: enqueuedOutboxId,
                previousSrsState: existingSrs,
                newSrsId: nextSrs.id,
              });
              setPendingOutboxCount(await getPendingOutboxCount(db));
            }
            return {
              ok: false,
              capReached: true,
              message: "Daily free-tier cap reached (12 questions/day).",
            };
          }
          if ((res.ok || res.status === 409) && db && enqueuedOutboxId) {
            await db.outbox.update(enqueuedOutboxId, {
              status: "synced",
              synced_at: new Date().toISOString(),
              last_error: null,
            });
            setPendingOutboxCount(await getPendingOutboxCount(db));
            setLastSyncedAt(new Date().toISOString());
          }
        } catch {
          // Offline fallback: pending outbox entry stays queued in Dexie for reconnect replay
        }
      }

      return {
        ok: true,
        capReached: false,
        attemptId: clientAttemptId,
        srsState: nextSrs,
      };
    },
    [attempts, planTier, questions, srsStates]
  );

  const updateAttemptErrorType = useCallback(
    async (attemptId: string, errorType: AiErrorType) => {
      setAttempts((prev) =>
        prev.map((a) =>
          a.id === attemptId ? { ...a, error_type: errorType } : a
        )
      );
      const db = await loadOfflineDb();
      if (db) {
        const existing = await db.attempts.get(attemptId);
        if (existing) {
          await db.attempts.put({ ...existing, error_type: errorType });
        }
      }
      try {
        await fetch("/api/practice/attempt", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attemptId, errorType }),
        });
      } catch {
        // Ignore offline; local Dexie record is updated
      }
    },
    []
  );

  const recordDrawingSubmission = useCallback(
    async (submission: DrawingSubmissionSummary) => {
      setDrawingSubmissions((prev) => [
        submission,
        ...prev.filter((s) => s.id !== submission.id),
      ]);
    },
    []
  );

  const startOrResumePracticeSession = useCallback(
    async ({
      mode,
      topicId = null,
      errorType = null,
      forceRestart = false,
    }: {
      mode: PracticeMode;
      topicId?: string | null;
      errorType?: AiErrorType | null;
      forceRestart?: boolean;
    }): Promise<{ session: PracticeSessionRecord | null; resumed: boolean }> => {
      const db = await loadOfflineDb();
      const supabase = await loadBrowserSupabaseClient();
      const timeZone = getBrowserTimeZone();
      const nowIso = new Date().toISOString();

      const eligibleIds = new Set(
        servableQuestionsForJurisdiction.map((q) => q.id)
      );
      for (const question of questions) {
        if (isCalcDrillQuestionId(question.id)) eligibleIds.add(question.id);
      }

      if (!forceRestart && !errorType) {
        const resumable = practiceSessions.find(
          (s) =>
            s.status === "in_progress" &&
            s.jurisdiction_id === activeJurisdiction.id &&
            s.mode === mode &&
            (mode !== "topic_drill" || s.topic_id === (topicId ?? null)) &&
            s.question_ids.length > 0 &&
            s.current_index < s.question_ids.length &&
            s.question_ids.every((id) => eligibleIds.has(id))
        );

        if (resumable) {
          return { session: resumable, resumed: true };
        }
      }

      // Mark older in-progress sessions for same mode/jurisdiction as abandoned
      if (forceRestart || errorType) {
        setPracticeSessions((prev) =>
          prev.map((s) =>
            s.status === "in_progress" &&
            s.jurisdiction_id === activeJurisdiction.id &&
            s.mode === mode
              ? { ...s, status: "abandoned", updated_at: nowIso }
              : s
          )
        );
      }

      let calcDrills: ServableQuestion[] = [];
      if (mode === "daily_12") {
        try {
          const tableRes = await fetch(
            `/api/calc/tables?codeFamily=${encodeURIComponent(
              activeJurisdiction.code_family
            )}&edition=${encodeURIComponent(activeJurisdiction.edition)}`
          );
          if (tableRes.ok) {
            const payload = (await tableRes.json()) as {
              tables?: CodeTableRecord[];
            };
            calcDrills = buildCalcDrillQuestions({
              jurisdiction: activeJurisdiction,
              topics,
              tables: payload.tables ?? [],
              seed: Date.now(),
              count: activeJurisdiction.state === "WA" ? 3 : 4,
            });
          }
        } catch {
          calcDrills = [];
        }
        if (calcDrills.length > 0) {
          setQuestions((prev) => {
            const map = new Map(prev.map((question) => [question.id, question]));
            for (const drill of calcDrills) map.set(drill.id, drill);
            return [...map.values()];
          });
        }
      }

      const scheduled = selectAdaptiveQuestions({
        mode,
        jurisdiction: activeJurisdiction,
        topics,
        questions: questions.filter(
          (question) => !isCalcDrillQuestionId(question.id)
        ),
        attempts,
        srsStates,
        blueprints,
        topicId,
        errorTypeFilter: errorType,
        count:
          mode === "daily_12"
            ? Math.max(8, 12 - calcDrills.length)
            : 10,
        nowIso,
        timeZone,
      });

      if (scheduled.length === 0 && calcDrills.length === 0) {
        return { session: null, resumed: false };
      }

      const newSession: PracticeSessionRecord = {
        id: generateUuid(),
        jurisdiction_id: activeJurisdiction.id,
        mode,
        topic_id: topicId ?? null,
        question_ids: [
          ...scheduled.map((s) => s.question.id),
          ...calcDrills.map((question) => question.id),
        ],
        current_index: 0,
        answers: [],
        flagged_question_ids: [],
        elapsed_ms: 0,
        status: "in_progress",
        started_at: nowIso,
        updated_at: nowIso,
      };

      setPracticeSessions((prev) => [newSession, ...prev]);

      if (db) {
        await db.practiceSessions.put(newSession);
      }

      if (supabase) {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) {
          await supabase.from("practice_sessions").insert({
            id: newSession.id,
            user_id: userData.user.id,
            jurisdiction_id: newSession.jurisdiction_id,
            mode: newSession.mode,
            topic_id: newSession.topic_id,
            question_ids: newSession.question_ids,
            current_index: 0,
            answers: [],
            flagged_question_ids: [],
            elapsed_ms: 0,
            status: "in_progress",
          });
        }
      }

      return { session: newSession, resumed: false };
    },
    [
      activeJurisdiction,
      attempts,
      blueprints,
      practiceSessions,
      questions,
      servableQuestionsForJurisdiction,
      srsStates,
      topics,
    ]
  );

  const savePracticeSessionProgress = useCallback(
    async (
      sessionId: string,
      patch: {
        current_index?: number;
        answers?: PracticeSessionAnswer[];
        flagged_question_ids?: string[];
        elapsed_ms?: number;
        status?: PracticeSessionRecord["status"];
      }
    ) => {
      const nowIso = new Date().toISOString();
      let updatedRecord: PracticeSessionRecord | null = null;

      setPracticeSessions((prev) =>
        prev.map((s) => {
          if (s.id !== sessionId) return s;
          updatedRecord = {
            ...s,
            ...patch,
            updated_at: nowIso,
          };
          return updatedRecord;
        })
      );

      const db = await loadOfflineDb();
      if (db) {
        const existing = await db.practiceSessions.get(sessionId);
        if (existing) {
          await db.practiceSessions.put({
            ...existing,
            ...patch,
            updated_at: nowIso,
          });
        }
      }

      const supabase = await loadBrowserSupabaseClient();
      if (supabase) {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) {
          await supabase
            .from("practice_sessions")
            .update({
              ...patch,
              completed_at: patch.status === "completed" ? nowIso : null,
            })
            .eq("id", sessionId)
            .eq("user_id", userData.user.id);
        }
      }
    },
    []
  );

  const submitErrorReport = useCallback(
    async ({
      questionId,
      category,
      description,
    }: {
      questionId: string;
      category: ErrorReportRecord["category"];
      description: string;
    }) => {
      const report: ErrorReportRecord = {
        id: generateUuid(),
        question_id: questionId,
        category,
        description: description.trim(),
        created_at: new Date().toISOString(),
      };

      const db = await loadOfflineDb();
      if (db) {
        await db.errorReports.put(report);
      }

      const supabase = await loadBrowserSupabaseClient();
      if (supabase) {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) {
          const { error } = await supabase.from("error_reports").insert({
            user_id: userData.user.id,
            question_id: questionId,
            jurisdiction_id: activeJurisdiction.id,
            category,
            description: report.description,
          });
          if (error) {
            return { ok: false, message: error.message };
          }
        }
      }

      return {
        ok: true,
        message: "Error report submitted for licensed reviewer inspection.",
      };
    },
    [activeJurisdiction.id]
  );

  const completeSrsReview = useCallback(
    async (questionId: string) => {
      const nowIso = new Date().toISOString();
      const timeZone = getBrowserTimeZone();
      const existing =
        srsStates.find((item) => item.question_id === questionId) ?? null;
      const sm2 = computeSm2Update(existing, {
        isCorrect: true,
        quality: 4,
        reviewedAt: nowIso,
        timeZone,
      });

      setSrsStates((prev) =>
        prev.map((item) =>
          item.question_id === questionId
            ? {
                ...item,
                due_at: sm2.due_at,
                interval_days: sm2.interval_days,
                repetitions: sm2.repetitions,
                ease_factor: sm2.ease_factor,
                lapses: sm2.lapses,
                last_reviewed_at: sm2.last_reviewed_at,
              }
            : item
        )
      );

      const db = await loadOfflineDb();
      if (db) {
        const row = await db.srsState
          .where("question_id")
          .equals(questionId)
          .first();
        if (row) {
          await db.srsState.put({
            ...row,
            ...sm2,
          });
        }
      }
    },
    [srsStates]
  );

  const recordMockCompletion = useCallback(
    async ({
      session,
      gradedAttempts,
    }: {
      session: MockSessionRecord;
      gradedAttempts: AttemptRecord[];
    }) => {
      setMockSessions((prev) => [
        session,
        ...prev.filter((s) => s.id !== session.id),
      ]);
      if (gradedAttempts.length > 0) {
        setAttempts((prev) => [...gradedAttempts, ...prev]);
      }

      const db = await loadOfflineDb();
      if (db) {
        await db.mockSessions.put(session);
        if (gradedAttempts.length > 0) {
          await db.attempts.bulkPut(gradedAttempts);
        }
      }
    },
    []
  );

  const resetLocalSessionData = useCallback(async () => {
    setAttempts([]);
    setSrsStates([]);
    setMockSessions([]);
    setPracticeSessions([]);
    setNavAttempts([]);
    setDrawingSubmissions([]);
    setPendingOutboxCount(0);
    const db = await loadOfflineDb();
    if (db) {
      await Promise.all([
        db.attempts.clear(),
        db.srsState.clear(),
        db.mockSessions.clear(),
        db.practiceSessions.clear(),
        db.mockDrafts.clear(),
        db.drawingDrafts.clear(),
        db.outbox.clear(),
        db.navAttempts.clear(),
        db.drawingSubmissions.clear(),
      ]);
    }
    try {
      await fetch("/api/practice/attempt", { method: "DELETE" });
    } catch {
      // Ignore offline
    }
  }, []);

  const exportAccountData = useCallback(async (): Promise<
    Record<string, unknown>
  > => {
    const db = await loadOfflineDb();
    let localBundle: Record<string, unknown> = {
      profile,
      planTier,
      entitlement,
      attempts,
      srsStates,
      mockSessions,
      practiceSessions,
      drawingSubmissions,
      navAttempts,
    };

    if (db) {
      const [drawingDrafts, outboxItems, questionPacks] = await Promise.all([
        db.drawingDrafts.toArray(),
        db.outbox.toArray(),
        db.questionPacks.toArray(),
      ]);
      localBundle = {
        ...localBundle,
        drawingDrafts,
        outboxItems,
        questionPacks: questionPacks.map((p) => ({
          jurisdiction_id: p.jurisdiction_id,
          code_family: p.code_family,
          edition: p.edition,
          question_count: p.questions.length,
          synced_at: p.synced_at,
        })),
      };
    }

    let serverBundle: Record<string, unknown> | null = null;
    try {
      const res = await fetch("/api/account/export", { cache: "no-store" });
      if (res.ok) {
        serverBundle = (await res.json()) as Record<string, unknown>;
      }
    } catch {
      // Offline export still delivers complete Dexie archive
    }

    return {
      schemaVersion: "bendline.export.v1",
      exportedAt: new Date().toISOString(),
      disclaimer:
        "Not affiliated with any code body, exam vendor, or state board.",
      userEmail,
      local: localBundle,
      server: serverBundle,
    };
  }, [
    attempts,
    drawingSubmissions,
    entitlement,
    mockSessions,
    navAttempts,
    planTier,
    practiceSessions,
    profile,
    srsStates,
    userEmail,
  ]);

  const deleteAccount = useCallback(
    async (
      confirmation: "DELETE"
    ): Promise<{ ok: boolean; message?: string }> => {
      if (confirmation !== "DELETE") {
        return {
          ok: false,
          message: 'Type "DELETE" to confirm account deletion.',
        };
      }

      try {
        const res = await fetch("/api/account", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmation }),
        });
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as {
            message?: string;
          };
          return {
            ok: false,
            message: errBody.message ?? "Server account deletion failed.",
          };
        }
      } catch {
        return {
          ok: false,
          message:
            "Account deletion requires an internet connection to remove server records.",
        };
      }

      const db = await loadOfflineDb();
      if (db) {
        await Promise.all([
          db.profiles.clear(),
          db.attempts.clear(),
          db.srsState.clear(),
          db.mockSessions.clear(),
          db.stateWaitlist.clear(),
          db.practiceSessions.clear(),
          db.errorReports.clear(),
          db.mockDrafts.clear(),
          db.drawingDrafts.clear(),
          db.drawingSubmissions.clear(),
          db.navAttempts.clear(),
          db.questionPacks.clear(),
          db.outbox.clear(),
          db.cachedSession.clear(),
        ]);
      }

      if (typeof window !== "undefined") {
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
      setUserEmail(null);

      return { ok: true };
    },
    []
  );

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
      completeOnboarding,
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
      completeOnboarding,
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
