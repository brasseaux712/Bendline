import { describe, expect, it } from "vitest";
import { SEED_DRILL_QUESTIONS } from "@/lib/domain/seed-catalog";
import {
  buildWorkedMathFromCalcSteps,
  buildWorkedMathFromQuestion,
  formatCalcResult,
} from "@/lib/study/worked-math";
import { resolveQuestionAttachment } from "@/lib/study/question-attachment";

describe("worked-math strips", () => {
  it("parses 45° offset, rolling offset, static head, and drainage fall items", () => {
    const offset = SEED_DRILL_QUESTIONS.find((q) => q.id.endsWith("000010"));
    const rolling = SEED_DRILL_QUESTIONS.find((q) => q.id.endsWith("000012"));
    const head = SEED_DRILL_QUESTIONS.find((q) => q.id.endsWith("000004"));
    const fall = SEED_DRILL_QUESTIONS.find((q) => q.id.endsWith("000006"));
    const slope = SEED_DRILL_QUESTIONS.find((q) => q.id.endsWith("000227"));

    expect(offset).toBeDefined();
    expect(rolling).toBeDefined();
    expect(head).toBeDefined();
    expect(fall).toBeDefined();
    expect(slope).toBeDefined();

    const offsetStrip = buildWorkedMathFromQuestion(offset!);
    expect(offsetStrip?.kind).toBe("offset45");
    expect(offsetStrip?.rows[0]?.formula).toContain("1.414");
    expect(offsetStrip?.rows[0]?.substituted).toContain("14");
    expect(offsetStrip?.rows[0]?.result).toContain("19.80");

    const offsetOf = SEED_DRILL_QUESTIONS.find((q) => q.id.endsWith("000110"));
    expect(offsetOf).toBeDefined();
    const offsetOfStrip = buildWorkedMathFromQuestion(offsetOf!);
    expect(offsetOfStrip?.kind).toBe("offset45");
    expect(offsetOfStrip?.rows[0]?.substituted).toContain("20");
    expect(offsetOfStrip?.rows[0]?.result).toContain("28.28");

    const rollingStrip = buildWorkedMathFromQuestion(rolling!);
    expect(rollingStrip?.kind).toBe("rolling");
    expect(rollingStrip?.rows.length).toBeGreaterThanOrEqual(2);
    expect(rollingStrip?.rows[0]?.result).toContain("15");

    const headStrip = buildWorkedMathFromQuestion(head!);
    expect(headStrip?.kind).toBe("static_head");
    expect(headStrip?.rows[0]?.formula).toContain("0.433");
    expect(headStrip?.rows[0]?.result).toContain("17.32");

    const fallStrip = buildWorkedMathFromQuestion(fall!);
    expect(fallStrip?.kind).toBe("drainage_fall");
    expect(fallStrip?.rows[0]?.result).toContain("12");

    const slopeStrip = buildWorkedMathFromQuestion(slope!);
    expect(slopeStrip?.kind).toBe("slope");
    expect(slopeStrip?.rows[0]?.result).toContain("0.25");
  });

  it("leaves conceptual items without a worked-math strip", () => {
    const conceptual = SEED_DRILL_QUESTIONS.find((q) => q.type === "mcq");
    expect(conceptual).toBeDefined();
    expect(buildWorkedMathFromQuestion(conceptual!)).toBeNull();
  });

  it("maps calculator steps onto aligned worked-math rows", () => {
    const strip = buildWorkedMathFromCalcSteps(
      [
        {
          step: 1,
          label: "Lavatory",
          formula: "2 x 1 DFU",
          value: "2 DFU",
        },
      ],
      "IPC Table 709.1"
    );
    expect(strip.rows[0]?.formula).toBe("Lavatory");
    expect(strip.rows[0]?.substituted).toBe("2 x 1 DFU");
    expect(strip.rows[0]?.result).toBe("2 DFU");
    expect(strip.rows[0]?.governingRef).toBe("IPC Table 709.1");
  });

  it("formats calculator results without dumping JSON", () => {
    expect(
      formatCalcResult({
        result: { total_dfu: 12, min_trap_size_in: 2, item_breakdown: [] },
        steps: [],
        assumptions: [],
        edition: {
          code_family: "IPC",
          edition: "2021",
          table_key: "dfu_fixtures",
          code_ref: "IPC Table 709.1",
          calc_version: "1.0.0",
        },
      })
    ).toBe("12 DFU");
  });

  it("attaches a compact diagram for isometric math items", () => {
    const offset = SEED_DRILL_QUESTIONS.find((q) => q.id.endsWith("000010"));
    expect(resolveQuestionAttachment(offset!)?.kind).toBe("offset45");
  });
});
