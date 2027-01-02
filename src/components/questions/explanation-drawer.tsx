"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { SlidingIndicator } from "@/components/motion/sliding-indicator";
import type { AiErrorType, ServableQuestion } from "@/lib/domain/types";
import { AI_ERROR_TYPES, MISS_TAG_LABEL } from "@/lib/progress/analytics";
import { buildWorkedMathFromQuestion } from "@/lib/study/worked-math";
import type { WorkedMathStripModel } from "@/lib/study/worked-math";
import { DRAWER, SETTLE } from "@/lib/motion";
import { QuestionReviewBar } from "@/components/questions/question-review-bar";
import { WorkedMathStrip } from "@/components/questions/worked-math-strip";

export function ExplanationDrawer({
  open,
  question,
  missTag,
  onRetag,
  showReviewLink,
  extra,
  workedMath,
}: {
  open: boolean;
  question: ServableQuestion;
  missTag?: AiErrorType | null;
  onRetag?: (tag: AiErrorType) => void;
  showReviewLink: boolean;
  extra?: ReactNode;
  workedMath?: WorkedMathStripModel | null;
}) {
  const strip = workedMath ?? buildWorkedMathFromQuestion(question);
  const [drawerTab, setDrawerTab] = useState<"explanation" | "worked">("explanation");

  useEffect(() => {
    setDrawerTab("explanation");
  }, [question.id]);

  useEffect(() => {
    if (!open) return;
    const node = document.getElementById("explanation-drawer");
    node?.scrollIntoView({ block: "nearest" });
  }, [open, question.id]);

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <>
        <motion.button
          key="explanation-drawer-backdrop"
          type="button"
          aria-label="Dismiss explanation overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={SETTLE}
          className="fixed inset-0 z-30 bg-black/35 lg:hidden"
        />
        <motion.aside
          key="explanation-drawer-panel"
          id="explanation-drawer"
          data-testid="explanation-drawer"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={DRAWER}
          className="fixed inset-x-0 bottom-0 z-40 max-h-[70dvh] overflow-y-auto border-t border-line-strong bg-overlay px-4 py-4 shadow-[0_-16px_40px_rgba(0,0,0,0.28)] lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[min(28rem,100%)] lg:border-l lg:border-t-0 lg:shadow-[-24px_0_60px_rgba(0,0,0,0.28)]"
        >
          <div className="mx-auto max-w-3xl space-y-4 lg:max-w-none">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink-primary">Explanation</h2>
              <p className="font-mono text-[11px] text-ink-muted">E to toggle · Esc to close</p>
            </div>

            <div
              role="tablist"
              aria-label="Explanation drawer sections"
              className="flex gap-1 border-b border-line-subtle"
            >
              {(
                [
                  ["explanation", "Explanation"],
                  ["worked", "Worked steps"],
                ] as const
              ).map(([id, label]) => {
                const active = drawerTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDrawerTab(id)}
                    className={`relative min-h-[40px] px-3 text-sm ${
                      active ? "text-ink-primary" : "text-ink-secondary"
                    }`}
                  >
                    {active ? (
                      <SlidingIndicator
                        layoutId="inspector-tab-study"
                        className="absolute inset-x-2 bottom-0 h-px bg-primary"
                      />
                    ) : null}
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            {drawerTab === "worked" && strip ? (
              <WorkedMathStrip strip={strip} />
            ) : (
              <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
                {question.explanation_seed}
              </p>
            )}

            <p className="font-mono text-xs text-ink-secondary">
              Code pointer · {question.code_ref}
            </p>

            {onRetag && missTag !== undefined ? (
              <div className="space-y-2 border-t border-line-subtle pt-3">
                <p className="text-caption text-ink-muted">Miss tag</p>
                <div className="flex flex-wrap gap-1.5">
                  {AI_ERROR_TYPES.map((tag) => {
                    const active = missTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onRetag(tag)}
                        aria-pressed={active}
                        className={`min-h-[36px] rounded-full border px-2.5 font-mono text-[11px] ${
                          active
                            ? "border-primary bg-primary/10 text-ink-primary"
                            : "border-line-subtle text-ink-secondary hover:text-ink-primary"
                        }`}
                      >
                        {MISS_TAG_LABEL[tag]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {extra}

            <QuestionReviewBar
              questionId={question.id}
              reviewedAt={question.reviewed_at}
              codeFamily={question.code_family}
              edition={question.edition}
              codeRef={question.code_ref}
              compact
            />

            {showReviewLink ? (
              <Link
                href={`/accuracy?item=${encodeURIComponent(question.id)}`}
                data-testid="view-review-record"
                className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary hover:text-ink-primary"
              >
                View review record →
              </Link>
            ) : null}
          </div>
        </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
