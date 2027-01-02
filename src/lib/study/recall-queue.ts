import { buildPublicLedgerItems } from "@/lib/accuracy/compute";
import type { PublicLedgerItem } from "@/lib/accuracy/compute";
import {
  formatLedgerEdition,
  ledgerDomainLabel,
} from "@/lib/accuracy/ledger";
import { SEED_DRILL_QUESTIONS, SEED_TOPICS } from "@/lib/domain/seed-catalog";
import type {
  AttemptRecord,
  ServableQuestion,
  SrsStateRecord,
  Topic,
} from "@/lib/domain/types";
import { SEED_REVIEW_QUESTIONS } from "@/lib/review/seed-review-queue";
import { buildWorkedMathFromQuestion } from "@/lib/study/worked-math";
import type { WorkedMathStripModel } from "@/lib/study/worked-math";

export type RecallGrade = "missed" | "unsure" | "got_it";

export interface RecallDeckItem {
  id: string;
  itemCode: string;
  editionLabel: string;
  domainLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  codeRef: string;
  topicId: string;
  workedMath: WorkedMathStripModel | null;
}

const QUESTION_BY_ID = new Map<string, ServableQuestion>(
  [
    ...SEED_DRILL_QUESTIONS,
    ...SEED_REVIEW_QUESTIONS.map(
      (question): ServableQuestion => ({
        id: question.id,
        stem: question.stem,
        type: question.type,
        options: question.options,
        correct_index: question.correct_index,
        topic_id: question.topic_id,
        difficulty: question.difficulty,
        code_family: question.code_family,
        edition: question.edition,
        code_ref: question.code_ref,
        explanation_seed: question.explanation_seed,
        version: question.version,
        status:
          question.status === "published" ||
          question.status === "draft" ||
          question.status === "reviewed" ||
          question.status === "flagged"
            ? question.status
            : "draft",
        reviewed_at: question.reviewed_at,
        reviewer_license_no: question.reviewer_license_no,
      })
    ),
  ].map((question) => [question.id, question])
);

function topicTitle(topicId: string, topics: Topic[]): string {
  return topics.find((topic) => topic.id === topicId)?.title ?? "Code domain";
}

function toRecallItem(
  question: ServableQuestion,
  itemCode: string,
  topics: Topic[]
): RecallDeckItem {
  const domainSource = {
    codeRef: question.code_ref,
    topicTitle: topicTitle(question.topic_id, topics),
  };

  return {
    id: question.id,
    itemCode,
    editionLabel: formatLedgerEdition(question.code_family, question.edition),
    domainLabel: ledgerDomainLabel(domainSource),
    prompt: question.stem,
    options: question.options,
    correctIndex: question.correct_index,
    explanation: question.explanation_seed,
    codeRef: question.code_ref,
    topicId: question.topic_id,
    workedMath: buildWorkedMathFromQuestion(question),
  };
}

function ledgerCodeByQuestionId(
  questions: ServableQuestion[],
  topics: Topic[]
): Map<string, string> {
  const items = buildPublicLedgerItems(questions, topics, true);
  return new Map(items.map((item) => [item.id, item.code]));
}

export function buildRecallItemsFromQuestions(
  questions: ServableQuestion[],
  topics: Topic[] = SEED_TOPICS
): RecallDeckItem[] {
  const codes = ledgerCodeByQuestionId(questions, topics);
  return questions
    .filter((question) => question.options.length > 0)
    .map((question, index) =>
      toRecallItem(
        question,
        codes.get(question.id) ??
          `${question.code_family}-${question.edition}-${String(index + 1).padStart(2, "0")}`,
        topics
      )
    );
}

export function buildRecallItemsFromLedger(
  ledgerItems: PublicLedgerItem[],
  questions: ServableQuestion[] = SEED_DRILL_QUESTIONS,
  topics: Topic[] = SEED_TOPICS
): RecallDeckItem[] {
  const questionById = new Map(questions.map((question) => [question.id, question]));
  for (const [id, question] of QUESTION_BY_ID) {
    if (!questionById.has(id)) questionById.set(id, question);
  }

  const items: RecallDeckItem[] = [];
  for (const ledgerItem of ledgerItems) {
    const question = questionById.get(ledgerItem.id);
    if (!question || question.options.length === 0) continue;
    items.push({
      ...toRecallItem(question, ledgerItem.code, topics),
      domainLabel: ledgerDomainLabel(ledgerItem),
      editionLabel: formatLedgerEdition(ledgerItem.codeFamily, ledgerItem.edition),
      prompt: ledgerItem.stem,
      codeRef: ledgerItem.codeRef,
    });
  }
  return items;
}

export function buildPracticeRecallQueue(input: {
  questions: ServableQuestion[];
  topics: Topic[];
  srsStates: SrsStateRecord[];
  attempts: AttemptRecord[];
  now?: Date;
}): RecallDeckItem[] {
  const nowMs = (input.now ?? new Date()).getTime();
  const questionById = new Map(input.questions.map((question) => [question.id, question]));
  const queuedIds: string[] = [];
  const seen = new Set<string>();

  const push = (questionId: string) => {
    if (seen.has(questionId) || !questionById.has(questionId)) return;
    seen.add(questionId);
    queuedIds.push(questionId);
  };

  for (const srs of input.srsStates) {
    const dueMs = Date.parse(srs.due_at);
    if (Number.isFinite(dueMs) && dueMs <= nowMs) {
      push(srs.question_id);
    }
  }

  for (const attempt of [...input.attempts].reverse()) {
    if (!attempt.is_correct) push(attempt.question_id);
  }

  const queuedQuestions =
    queuedIds.length > 0
      ? queuedIds
          .map((id) => questionById.get(id))
          .filter((question): question is ServableQuestion => Boolean(question))
      : input.questions;

  return buildRecallItemsFromQuestions(queuedQuestions, input.topics);
}
