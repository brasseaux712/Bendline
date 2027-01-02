import type { Jurisdiction, ServableQuestion } from "@/lib/domain/types";
import { loadBrowserSupabaseClient } from "@/lib/supabase/load-client";

const SERVABLE_SELECT =
  "id, stem, type, options, correct_index, topic_id, jurisdiction_id, difficulty, code_family, edition, code_ref, explanation_seed, status, review_verdict, approval_reviewed_at, reviewed_at, reviewer_license_no, version";

function normalizeQuestion(
  row: ServableQuestion & { approval_reviewed_at?: string | null }
): ServableQuestion {
  return {
    ...row,
    reviewed_at: row.approval_reviewed_at ?? row.reviewed_at ?? null,
  };
}

export async function fetchRemoteServableQuestions(): Promise<
  ServableQuestion[] | null
> {
  const supabase = await loadBrowserSupabaseClient();
  if (!supabase) return null;
  try {
    const { data } = await supabase.from("servable_questions").select(SERVABLE_SELECT);
    if (!data || data.length === 0) return null;
    return (
      data as Array<ServableQuestion & { approval_reviewed_at?: string | null }>
    ).map(normalizeQuestion);
  } catch {
    return null;
  }
}

/**
 * Loads the jurisdiction pack from the existing offline pack route.
 * The pack endpoint is currently unauthenticated and returns correct_index;
 * callers should use it only for an active study/offline session.
 */
export async function fetchJurisdictionQuestionPack(
  jurisdiction: Jurisdiction
): Promise<{ questions: ServableQuestion[]; syncedAt: string } | null> {
  try {
    const res = await fetch(
      `/api/offline/question-pack?jurisdictionId=${encodeURIComponent(jurisdiction.id)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const payload = (await res.json()) as {
      questions?: ServableQuestion[];
      syncedAt?: string;
    };
    if (!payload.questions || payload.questions.length === 0) return null;
    return {
      questions: payload.questions,
      syncedAt: payload.syncedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
