import type { CodeTableRecord, CodeTableStore } from "@/lib/calc/types";
import { createCodeTableStore } from "@/lib/calc/types";
import {
  generateCalcPracticeQuestion,
  type CalcType,
} from "@/lib/calc/generator";
import type { Jurisdiction, ServableQuestion, Topic } from "@/lib/domain/types";

const CALC_TOPIC_SLUG: Record<Exclude<CalcType, "wsfu">, string> = {
  dfu: "sanitary-drainage-dwv",
  drain: "sanitary-drainage-dwv",
  vent: "vents-venting",
  gas: "isometric-math-special",
};

export function isCalcDrillQuestionId(id: string): boolean {
  return id.startsWith("calc-gen-");
}

export function calcTypesForJurisdiction(
  jurisdiction: Jurisdiction
): Array<Exclude<CalcType, "wsfu">> {
  const types: Array<Exclude<CalcType, "wsfu">> = ["dfu", "drain", "vent"];
  if (jurisdiction.state !== "WA") {
    types.push("gas");
  }
  return types;
}

export function toServableCalcQuestion(params: {
  generated: ReturnType<typeof generateCalcPracticeQuestion>;
  jurisdiction: Jurisdiction;
  topics: Topic[];
}): ServableQuestion | null {
  const slug =
    params.generated.calcType === "wsfu"
      ? "water-supply-distribution"
      : CALC_TOPIC_SLUG[params.generated.calcType];
  const topic = params.topics.find((row) => row.slug === slug);
  if (!topic) return null;

  return {
    id: params.generated.id,
    stem: params.generated.stem,
    type: "calc",
    options: params.generated.options,
    correct_index: params.generated.correct_index,
    topic_id: topic.id,
    difficulty: 3,
    code_family: params.jurisdiction.code_family,
    edition: params.jurisdiction.edition,
    code_ref: params.generated.code_ref,
    explanation_seed: `Authoritative result: ${
      params.generated.options[params.generated.correct_index]
    }. Work the loaded ${params.generated.code_ref} table; do not invent missing cells.`,
    version: 1,
    jurisdiction_id: params.jurisdiction.id,
    status: "published",
    review_verdict: "approved",
    reviewed_at: params.jurisdiction.last_verified_at,
    reviewer_license_no: null,
  };
}

export function buildCalcDrillQuestions(params: {
  jurisdiction: Jurisdiction;
  topics: Topic[];
  tables: CodeTableRecord[];
  seed?: number;
  count?: number;
}): ServableQuestion[] {
  const store: CodeTableStore = createCodeTableStore(params.tables);
  const types = calcTypesForJurisdiction(params.jurisdiction);
  const seed = params.seed ?? Date.now();
  const wanted = params.count ?? 3;
  const built: ServableQuestion[] = [];

  for (let index = 0; index < types.length && built.length < wanted; index += 1) {
    const calcType = types[index];
    try {
      const generated = generateCalcPracticeQuestion({
        calcType,
        code_family: params.jurisdiction.code_family,
        edition: params.jurisdiction.edition,
        store,
        seed: seed + index * 17,
      });
      const servable = toServableCalcQuestion({
        generated,
        jurisdiction: params.jurisdiction,
        topics: params.topics,
      });
      if (servable) built.push(servable);
    } catch {
      // Fail closed for any calc type whose live table cannot grade an item.
    }
  }

  return built;
}
