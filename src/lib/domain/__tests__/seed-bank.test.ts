import { describe, expect, it } from "vitest";
import {
  SEED_DRILL_QUESTIONS,
  SEED_JURISDICTIONS,
  SEED_TOPICS,
} from "../seed-catalog";
import { filterServableQuestionsForJurisdiction } from "@/lib/srs";
import { SAMPLE_DRAWING_EXERCISES } from "@/lib/draw/sample-exercises";

describe("expanded jurisdiction seed banks", () => {
  it("gives every listed state a servable pool covering all 10 domains", () => {
    for (const jurisdiction of SEED_JURISDICTIONS) {
      const pool = filterServableQuestionsForJurisdiction(
        SEED_DRILL_QUESTIONS,
        jurisdiction
      );
      expect(pool.length).toBeGreaterThanOrEqual(60);
      expect(new Set(pool.map((question) => question.topic_id)).size).toBe(
        SEED_TOPICS.length
      );
      for (const topic of SEED_TOPICS) {
        expect(
          pool.filter((question) => question.topic_id === topic.id).length
        ).toBeGreaterThanOrEqual(6);
      }
    }
  });

  it("does not stamp new preview items with invented license numbers", () => {
    const extras = SEED_DRILL_QUESTIONS.filter(
      (question) => Number(question.id.slice(-12)) >= 201
    );
    expect(extras.length).toBeGreaterThan(0);
    expect(extras.every((question) => !question.reviewer_license_no)).toBe(true);
  });

  it("ships playable Washington drawing exercises", () => {
    const wa = SAMPLE_DRAWING_EXERCISES.filter(
      (exercise) => exercise.jurisdiction_id.endsWith("111104")
    );
    expect(wa).toHaveLength(2);
    expect(wa.every((exercise) => exercise.edition === "2015")).toBe(true);
  });
});
