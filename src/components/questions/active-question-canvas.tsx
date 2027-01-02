"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { RadioCard } from "@/components/practice/radio-card";
import { ExplanationDrawer } from "@/components/questions/explanation-drawer";
import { QuestionAttachmentPane } from "@/components/questions/question-attachment-pane";
import { QuestionSessionBar } from "@/components/questions/question-session-bar";
import { ReferencePanel } from "@/components/questions/reference-panel";
import { useQuestionShortcuts } from "@/components/questions/use-question-shortcuts";
import { VerdictBar } from "@/components/questions/verdict-bar";
import type { AiErrorType, ServableQuestion } from "@/lib/domain/types";
import { SEED_DRILL_QUESTIONS } from "@/lib/domain/seed-catalog";
import {
  loadExplanationDrawerPreference,
  saveExplanationDrawerPreference,
} from "@/lib/study/explanation-pref";
import { resolveQuestionAttachment } from "@/lib/study/question-attachment";
import type { WorkedMathStripModel } from "@/lib/study/worked-math";

const LEDGER_IDS = new Set(SEED_DRILL_QUESTIONS.map((question) => question.id));

export function ActiveQuestionCanvas({
  editionLabel,
  topicLabel,
  current,
  total,
  progressPct,
  question,
  selectedIndex,
  revealed,
  missTag,
  onSelect,
  onSubmit,
  onAdvance,
  onExit,
  onRetag,
  extraDrawer,
  workedMath,
  extraTrigger,
  referenceNote,
  submitLabel = "Check answer",
  advanceLabel = "Next question",
  canSubmit = true,
}: {
  editionLabel: string;
  topicLabel: string;
  current: number;
  total: number;
  progressPct: number;
  question: ServableQuestion;
  selectedIndex: number | null;
  revealed: boolean;
  missTag?: AiErrorType | null;
  onSelect: (index: number) => void;
  onSubmit: () => void;
  onAdvance: () => void;
  onExit: () => void;
  onRetag?: (tag: AiErrorType) => void;
  extraDrawer?: ReactNode;
  workedMath?: WorkedMathStripModel | null;
  extraTrigger?: { label: string; onClick: () => void; pressed?: boolean };
  referenceNote?: string | null;
  submitLabel?: string;
  advanceLabel?: string;
  canSubmit?: boolean;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const attachment = useMemo(
    () => resolveQuestionAttachment(question),
    [question]
  );

  useEffect(() => {
    setDrawerOpen(revealed ? loadExplanationDrawerPreference() : false);
    setReferenceOpen(false);
  }, [question.id, revealed]);

  function toggleDrawer() {
    if (!revealed) return;
    setDrawerOpen((prev) => {
      const next = !prev;
      saveExplanationDrawerPreference(next);
      return next;
    });
  }

  function closeOverlays() {
    if (referenceOpen) {
      setReferenceOpen(false);
      return;
    }
    if (drawerOpen) {
      setDrawerOpen(false);
      saveExplanationDrawerPreference(false);
    }
  }

  useQuestionShortcuts({
    optionCount: question.options.length,
    revealed,
    onSelect,
    onSubmitOrAdvance: () => {
      if (!revealed) {
        if (selectedIndex !== null && canSubmit) onSubmit();
        return;
      }
      onAdvance();
    },
    onToggleExplanation: toggleDrawer,
    onEscape: closeOverlays,
  });

  return (
    <div className="min-h-dvh bg-canvas text-ink-primary">
      <QuestionSessionBar
        editionLabel={editionLabel}
        topicLabel={topicLabel}
        current={current}
        total={total}
        progressPct={progressPct}
        onReference={() => setReferenceOpen(true)}
        onExit={onExit}
        extraTrigger={extraTrigger}
      />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-muted">
          <span className="tabular-nums">{question.id}</span>
          <span>{editionLabel}</span>
          <span className="tabular-nums">Diff {question.difficulty}/5</span>
        </div>

        <div
          className={
            attachment
              ? "grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,62ch)_minmax(220px,1fr)]"
              : ""
          }
        >
          <div className="min-w-0 space-y-5">
            <h1
              data-testid="question-stem"
              className="max-w-[62ch] font-sans text-lg font-medium leading-relaxed text-ink-primary sm:text-xl"
            >
              {question.stem}
            </h1>

            <div role="radiogroup" aria-label="Answer choices" className="space-y-2">
              {question.options.map((option, index) => (
                <RadioCard
                  key={`${question.id}-${index}`}
                  label={option}
                  optionIndex={index}
                  selected={selectedIndex === index}
                  revealed={revealed}
                  isCorrectOption={index === question.correct_index}
                  disabled={revealed}
                  onSelect={() => onSelect(index)}
                />
              ))}
            </div>
          </div>

          {attachment ? <QuestionAttachmentPane attachment={attachment} /> : null}
        </div>

        {revealed ? (
          <VerdictBar
            isCorrect={selectedIndex === question.correct_index}
            missTag={missTag}
          />
        ) : null}

        {revealed ? (
          <button
            type="button"
            onClick={toggleDrawer}
            aria-expanded={drawerOpen}
            className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary hover:text-ink-primary"
          >
            {drawerOpen ? "Hide explanation" : "Explanation"}
          </button>
        ) : null}

        <div className="flex justify-end border-t border-line-subtle pt-4">
          {!revealed ? (
            <button
              type="button"
              disabled={selectedIndex === null || !canSubmit}
              onClick={onSubmit}
              className="btn-primary"
            >
              {submitLabel}
            </button>
          ) : (
            <button type="button" onClick={onAdvance} className="btn-primary">
              {advanceLabel}
            </button>
          )}
        </div>
      </main>

      {revealed ? (
        <ExplanationDrawer
          open={drawerOpen}
          question={question}
          missTag={missTag ?? null}
          onRetag={
            selectedIndex === question.correct_index ? undefined : onRetag
          }
          showReviewLink={LEDGER_IDS.has(question.id)}
          extra={extraDrawer}
          workedMath={workedMath}
        />
      ) : null}

      <ReferencePanel
        open={referenceOpen}
        codeRef={question.code_ref}
        editionLabel={editionLabel}
        note={referenceNote}
        onClose={() => setReferenceOpen(false)}
      />
    </div>
  );
}

