import { describe, expect, it } from "vitest";
import { SEED_JURISDICTIONS } from "@/lib/domain/seed-catalog";
import { getJurisdictionBriefing, scaleExamParts } from "../briefing";
import { buildStudyPlan } from "@/lib/study/plan";
import { SEED_BLUEPRINTS, SEED_TOPICS } from "@/lib/domain/seed-catalog";

describe("jurisdiction briefings and study plan", () => {
  it("keeps CO on IPC 2021 and surfaces the 2024 transition warning", () => {
    const co = SEED_JURISDICTIONS.find((row) => row.state === "CO")!;
    expect(co.edition).toBe("2021");
    const briefing = getJurisdictionBriefing(co);
    expect(briefing.editionWarning).toMatch(/2024 IPC/);
    expect(briefing.editionWarning).toBe(
      "Colorado adopted the 2024 IPC/IFGC effective 2026-08-14, and PSI exams moved to the 2024 IPC from 2026-11-01, with 2021 books available on request until 2027-02-01. Bendline’s Colorado track still uses IPC 2021 because the verified table set in this product is IPC 2021. Confirm the edition printed on your PSI authorization before exam day."
    );
    expect(briefing.editionLabel).toBe("IPC 2021");
  });

  it("labels California as 2025 CPC and models WA as three parts", () => {
    const ca = SEED_JURISDICTIONS.find((row) => row.state === "CA")!;
    const wa = SEED_JURISDICTIONS.find((row) => row.state === "WA")!;
    expect(getJurisdictionBriefing(ca).editionLabel).toBe("2025 CPC (2024 UPC)");
    const parts = getJurisdictionBriefing(wa).examParts;
    expect(parts).toHaveLength(3);
    expect(parts?.map((part) => part.questionCount)).toEqual([100, 25, 25]);
    expect(scaleExamParts(parts!, 60).reduce((sum, part) => sum + part.questionCount, 0)).toBe(60);
  });

  it("builds a four-block study plan from blueprint weights", () => {
    const tx = SEED_JURISDICTIONS[0];
    const plan = buildStudyPlan({
      examDate: "2027-02-01",
      topics: SEED_TOPICS,
      blueprints: SEED_BLUEPRINTS,
      jurisdictionId: tx.id,
      openBook: false,
      now: new Date("2027-01-01T00:00:00Z"),
    });
    expect(plan.blocks).toHaveLength(4);
    expect(plan.daysRemaining).toBeGreaterThan(0);
  });
});
