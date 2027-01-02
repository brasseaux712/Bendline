import fs from "node:fs";

const path = "src/components/providers/app-state-provider.tsx";
const src = fs.readFileSync(path, "utf8");
const start = src.indexOf("const AppStateContext = createContext");
const end = src.indexOf("  const dismissMigratedDiagnosticNotice");
if (start < 0 || end < 0) {
  throw new Error(`markers not found start=${start} end=${end}`);
}

const replacement = `const StudyStateContext = createContext<StudyStateContextValue | null>(null);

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
    persistProfile,
    flushOutbox,
    refreshEntitlement,
    setPendingOutboxCount,
    setAuthMode,
    setUserEmail,
    setPlanTier,
    setEntitlement,
    setProfile,
  } = auth;
  const isHydrated = isAuthHydrated && true;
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
      let hydratedJurisdictionId =
        profile.target_jurisdiction_id ?? SEED_JURISDICTIONS[0].id;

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
              { data: remoteQuestions },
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
              supabase.from("servable_questions").select(
                "id, stem, type, options, correct_index, topic_id, jurisdiction_id, difficulty, code_family, edition, code_ref, explanation_seed, status, review_verdict, approval_reviewed_at, reviewed_at, reviewer_license_no, version"
              ),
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
              const normalizedQuestions = (
                remoteQuestions as Array<
                  ServableQuestion & { approval_reviewed_at?: string | null }
                >
              ).map((row) => ({
                ...row,
                reviewed_at: row.approval_reviewed_at ?? row.reviewed_at ?? null,
              }));
              setQuestions(normalizedQuestions);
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

      if (active) {
        setQuestions((prev) => prev);
      }

      if (active) setIsStudyHydrated(true);
    }

    if (isAuthHydrated) {
      void hydrateStudy();
    }
    return () => {
      active = false;
    };
  }, [isAuthHydrated, profile.target_jurisdiction_id]);

`;

fs.writeFileSync(path, src.slice(0, start) + replacement + src.slice(end));
console.log("spliced study provider start");
