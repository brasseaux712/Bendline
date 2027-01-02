import fs from "node:fs";

const path = "src/components/providers/app-state-provider.tsx";
let src = fs.readFileSync(path, "utf8");

function cutBetween(startMarker, endMarker, replacement) {
  const start = src.indexOf(startMarker);
  const end = src.indexOf(endMarker);
  if (start < 0 || end < 0 || end <= start) {
    throw new Error(`cut failed: ${startMarker} -> ${endMarker} (${start}, ${end})`);
  }
  src = src.slice(0, start) + replacement + src.slice(end);
}

cutBetween(
  "  const persistProfile = useCallback(async (next: Profile) => {",
  "  const servableQuestionsForJurisdiction = useMemo(",
  `  const completeOnboarding = useCallback(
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

`
);

cutBetween(
  "  const selectJurisdiction = useCallback(",
  "  const recordNavAttempt = useCallback(",
  ""
);

cutBetween(
  "  const refreshEntitlement = useCallback(async (): Promise<ServerEntitlement | null> => {",
  "  const syncQuestionPack = useCallback(",
  ""
);

cutBetween(
  "  const flushOutbox = useCallback(async (): Promise<ReplayOutboxResult | null> => {",
  "  // Track online/offline state, outbox events, and trigger reconnect replay",
  ""
);

fs.writeFileSync(path, src);
console.log("trimmed duplicate auth methods");
