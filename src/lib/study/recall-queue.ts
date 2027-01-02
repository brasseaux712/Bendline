import { buildPublicLedgerItems } from "@/lib/accuracy/compute";
import type { PublicLedgerItem } from "@/lib/accuracy/compute";
import {
  formatLedgerEdition,
  ledgerDomainLabel,
} from "@/lib/accuracy/ledger";
import { SEED_TOPICS } from "@/lib/domain/seed-meta";
import type {
  AttemptRecord,
  ServableQuestion,
  SrsStateRecord,
  Topic,
} from "@/lib/domain/types";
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
  const items = buildPublicLedgerItems(questions, topics, false);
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
  questions: ServableQuestion[],
  topics: Topic[] = SEED_TOPICS
): RecallDeckItem[] {
  const questionById = new Map(questions.map((question) => [question.id, question]));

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
