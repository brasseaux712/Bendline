import { describe, expect, it } from "vitest";
import seedTables from "@/lib/calc/code-tables.seed.json";
import type { CodeTableRecord } from "@/lib/calc/types";
import {
  SEED_JURISDICTIONS,
  SEED_TOPICS,
} from "@/lib/domain/seed-catalog";
import {
  buildCalcDrillQuestions,
  calcTypesForJurisdiction,
  isCalcDrillQuestionId,
} from "../calc-drills";

const tables = seedTables as unknown as CodeTableRecord[];

describe("daily calc drills from live tables", () => {
  it("omits gas for Washington and keeps WSFU calculator-only", () => {
    const wa = SEED_JURISDICTIONS.find((row) => row.state === "WA")!;
    const tx = SEED_JURISDICTIONS.find((row) => row.state === "TX")!;
    expect(calcTypesForJurisdiction(wa)).toEqual(["dfu", "drain", "vent"]);
    expect(calcTypesForJurisdiction(tx)).toContain("gas");
  });

  it("builds gradeable DFU, drain, and vent drills for every listed edition", () => {
    for (const jurisdiction of SEED_JURISDICTIONS) {
      const drills = buildCalcDrillQuestions({
        jurisdiction,
        topics: SEED_TOPICS,
        tables: tables.filter(
          (table) =>
            table.code_family === jurisdiction.code_family &&
            table.edition === jurisdiction.edition
        ),
        seed: 42,
        count: 3,
      });
      expect(drills).toHaveLength(3);
      expect(drills.every((question) => isCalcDrillQuestionId(question.id))).toBe(
        true
      );
      expect(drills.every((question) => question.type === "calc")).toBe(true);
      expect(
        drills.every(
          (question) =>
            question.edition === jurisdiction.edition &&
            question.code_family === jurisdiction.code_family
        )
      ).toBe(true);
    }
  });
});
