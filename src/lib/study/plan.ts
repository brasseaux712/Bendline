import type { BlueprintWeight, Topic } from "@/lib/domain/types";

export interface StudyPlanBlock {
  id: string;
  title: string;
  detail: string;
  href: string;
  minutes: number;
}

export interface StudyPlan {
  daysRemaining: number | null;
  dailyMinutes: number;
  blocks: StudyPlanBlock[];
}

export function buildStudyPlan(params: {
  examDate: string | null;
  topics: Topic[];
  blueprints: BlueprintWeight[];
  jurisdictionId: string;
  openBook: boolean;
  now?: Date;
}): StudyPlan {
  const now = params.now ?? new Date();
  let daysRemaining: number | null = null;
  if (params.examDate) {
    const exam = new Date(`${params.examDate}T00:00:00`);
    if (!Number.isNaN(exam.getTime())) {
      daysRemaining = Math.max(
        0,
        Math.ceil((exam.getTime() - now.getTime()) / 86_400_000)
      );
    }
  }

  const weights = params.blueprints.filter(
    (row) => row.jurisdiction_id === params.jurisdictionId
  );
  const ranked = [...params.topics].sort((a, b) => {
    const wa = weights.find((row) => row.topic_id === a.id)?.weight_pct ?? 0;
    const wb = weights.find((row) => row.topic_id === b.id)?.weight_pct ?? 0;
    return wb - wa;
  });
  const focus = ranked.slice(0, 3);
  const dailyMinutes =
    daysRemaining === null ? 45 : daysRemaining <= 14 ? 90 : daysRemaining <= 45 ? 70 : 50;

  const blocks: StudyPlanBlock[] = [
    {
      id: "focus-drill",
      title: `Focus drill · ${focus[0]?.title ?? "Highest-weight domain"}`,
      detail: `Blueprint-weighted practice on ${focus
        .map((topic) => topic.title)
        .join(", ")}.`,
      href: focus[0] ? `/practice?mode=topic_drill&topic=${focus[0].slug}` : "/practice",
      minutes: Math.round(dailyMinutes * 0.4),
    },
    {
      id: "calc",
      title: "Sizing worksheet",
      detail: "One DFU, drain, or vent calculation from your adopted tables.",
      href: "/tools",
      minutes: Math.round(dailyMinutes * 0.2),
    },
    {
      id: "draw",
      title: "Isometric lab",
      detail: "One drawing pass with slope, trap, and vent checks.",
      href: "/draw",
      minutes: Math.round(dailyMinutes * 0.2),
    },
    {
      id: params.openBook ? "nav" : "recall",
      title: params.openBook ? "Open-book lookup" : "Closed-book recall",
      detail: params.openBook
        ? "Timed index and tabbing reps for the permitted code book."
        : "Library recall plus table-memory work for values you cannot look up.",
      href: params.openBook ? "/navigate" : "/library?tab=memory",
      minutes: Math.round(dailyMinutes * 0.2),
    },
  ];

  return { daysRemaining, dailyMinutes, blocks };
}
