import { describe, expect, it } from "vitest";
import { SEED_DRILL_QUESTIONS, SEED_TOPICS } from "@/lib/domain/seed-catalog";
import {
  buildPracticeRecallQueue,
  buildRecallItemsFromLedger,
  buildRecallItemsFromQuestions,
} from "@/lib/study/recall-queue";
import { buildPublicLedgerItems } from "@/lib/accuracy/compute";

describe("Precision Recall Deck queue", () => {
  it("builds real review items with ledger codes, editions, and domains", () => {
    const items = buildRecallItemsFromQuestions(SEED_DRILL_QUESTIONS.slice(0, 4), SEED_TOPICS);
    expect(items).toHaveLength(4);
    expect(items[0]?.itemCode).toMatch(/IPC-2021-|UPC-2024-|UPC-2015-/);
    expect(items[0]?.prompt.length).toBeGreaterThan(12);
    expect(items[0]?.options.length).toBeGreaterThan(1);
    expect(items[0]?.explanation.length).toBeGreaterThan(8);
  });

  it("joins public ledger rows to keyed questions and returns an empty queue when nothing matches", () => {
    const ledger = buildPublicLedgerItems(SEED_DRILL_QUESTIONS, SEED_TOPICS, true);
    const joined = buildRecallItemsFromLedger(ledger.slice(0, 3), SEED_DRILL_QUESTIONS, SEED_TOPICS);
    expect(joined).toHaveLength(3);
    expect(joined[0]?.itemCode).toBe(ledger[0]?.code);

    expect(buildRecallItemsFromLedger([], SEED_DRILL_QUESTIONS, SEED_TOPICS)).toEqual([]);
  });

  it("prefers due and missed study items, then falls back to the servable bank", () => {
    const due = buildPracticeRecallQueue({
      questions: SEED_DRILL_QUESTIONS,
      topics: SEED_TOPICS,
      srsStates: [
        {
          id: "srs-1",
          question_id: SEED_DRILL_QUESTIONS[2]!.id,
          due_at: "2020-01-01T00:00:00Z",
          interval_days: 1,
          repetitions: 0,
        },
      ],
      attempts: [],
      now: new Date("2026-01-01T00:00:00Z"),
    });
    expect(due[0]?.id).toBe(SEED_DRILL_QUESTIONS[2]?.id);

    const fallback = buildPracticeRecallQueue({
      questions: SEED_DRILL_QUESTIONS.slice(0, 5),
      topics: SEED_TOPICS,
      srsStates: [],
      attempts: [],
    });
    expect(fallback).toHaveLength(5);

    expect(
      buildPracticeRecallQueue({
        questions: [],
        topics: SEED_TOPICS,
        srsStates: [],
        attempts: [],
      })
    ).toEqual([]);
  });
});
