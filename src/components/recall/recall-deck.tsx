"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WorkedMathStrip } from "@/components/questions/worked-math-strip";
import { SETTLE } from "@/lib/motion";
import type { RecallDeckItem, RecallGrade } from "@/lib/study/recall-queue";

const GRADE_BUTTONS: { id: RecallGrade; label: string }[] = [
  { id: "missed", label: "Missed" },
  { id: "unsure", label: "Unsure" },
  { id: "got_it", label: "Got it" },
];

export function RecallDeck({
  items,
  onGrade,
}: {
  items: RecallDeckItem[];
  onGrade?: (item: RecallDeckItem, grade: RecallGrade) => void;
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [direction, setDirection] = useState(1);
  const [grades, setGrades] = useState<Record<string, RecallGrade>>({});
  const pointerStartX = useRef<number | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);

  const total = items.length;
  const current = total > 0 ? items[Math.min(index, total - 1)] : null;
  const gradedCount = Object.keys(grades).length;
  const progressPct = total === 0 ? 0 : Math.min(100, ((index + (revealed ? 0.5 : 0)) / total) * 100);

  useEffect(() => {
    setIndex(0);
    setRevealed(false);
    setDirection(1);
    setGrades({});
  }, [items]);

  const step = useCallback(
    (delta: number) => {
      if (total === 0) return;
      setDirection(delta >= 0 ? 1 : -1);
      setIndex((prev) => {
        const next = prev + delta;
        if (next < 0) return 0;
        if (next >= total) return total - 1;
        return next;
      });
      setRevealed(false);
    },
    [total]
  );

  const reveal = useCallback(() => {
    if (!current) return;
    setRevealed(true);
  }, [current]);

  const gradeCurrent = useCallback(
    (grade: RecallGrade) => {
      if (!current || !revealed) return;
      setGrades((prev) => ({ ...prev, [current.id]: grade }));
      onGrade?.(current, grade);
      if (index < total - 1) {
        setDirection(1);
        setIndex((prev) => prev + 1);
        setRevealed(false);
      }
    },
    [current, index, onGrade, revealed, total]
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        reveal();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [reveal, step]);

  const trailing = useMemo(() => {
    if (!current) return [];
    return items.slice(index + 1, index + 3);
  }, [current, index, items]);

  if (total === 0 || !current) {
    return (
      <section
        data-testid="recall-deck-empty"
        className="border-y border-line-subtle py-10"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
          Precision Recall Deck
        </p>
        <h2 className="mt-2 text-h3 text-ink-primary">No items in this queue</h2>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
          Adjust the filter or complete a drill so due and missed code-check items
          can land here. The deck stays empty until a real review item matches.
        </p>
      </section>
    );
  }

  return (
    <section
      ref={deckRef}
      data-testid="recall-deck"
      className="space-y-5"
      aria-label="Precision Recall Deck"
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Precision Recall Deck
          </p>
          <h2 className="mt-1 text-h3 text-ink-primary">Quick review</h2>
        </div>
        <p className="tabular-nums font-sans text-sm text-ink-secondary">
          {index + 1} / {total}
          <span className="ml-2 text-ink-muted">· {gradedCount} graded</span>
        </p>
      </div>

      <div className="h-px w-full bg-line-subtle" aria-hidden="true">
        <motion.div
          className="h-px origin-left bg-primary"
          initial={false}
          animate={{ scaleX: progressPct / 100 }}
          transition={SETTLE}
        />
      </div>

      <div className="relative mx-auto min-h-[28rem] w-full max-w-xl pt-6">
        {trailing
          .slice()
          .reverse()
          .map((item, reverseIndex) => {
            const depth = trailing.length - reverseIndex;
            return (
              <div
                key={`stack-${item.id}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 rounded-xl border border-line-subtle bg-interactive"
                style={{
                  transform: `translateY(${depth * 10}px) scale(${1 - depth * 0.03})`,
                  opacity: 0.42 - (depth - 1) * 0.14,
                  height: "100%",
                }}
              />
            );
          })}

        <AnimatePresence mode="wait" custom={direction}>
          <motion.article
            key={current.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -48 }}
            transition={SETTLE}
            className="relative z-10 rounded-xl border border-line-strong bg-interactive px-5 py-6"
            onPointerDown={(event) => {
              pointerStartX.current = event.clientX;
            }}
            onPointerUp={(event) => {
              if (pointerStartX.current == null) return;
              const delta = event.clientX - pointerStartX.current;
              pointerStartX.current = null;
              if (Math.abs(delta) < 48) return;
              step(delta < 0 ? 1 : -1);
            }}
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <p className="font-mono text-xs tabular-nums text-ink-secondary">
                {current.itemCode}
              </p>
              <span className="pill inline-flex min-h-[28px] items-center rounded-full border border-line-subtle px-3 font-mono text-[11px] text-ink-primary">
                {current.editionLabel}
              </span>
              <p className="text-sm text-ink-secondary">{current.domainLabel}</p>
              <p className="max-w-[42ch] text-base leading-relaxed text-ink-primary">
                {current.prompt}
              </p>
            </div>

            {!revealed ? (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={reveal}
                  className="btn-primary min-h-[44px]"
                >
                  Reveal answer
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SETTLE}
                className="mt-6 space-y-4"
              >
                <div className="border-y border-line-subtle py-4 text-left">
                  <p className="text-caption text-ink-muted">Keyed answer</p>
                  <p className="mt-1 text-sm font-medium text-ink-primary">
                    {current.options[current.correctIndex]}
                  </p>
                  <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
                    {current.explanation}
                  </p>
                </div>

                {current.workedMath ? (
                  <WorkedMathStrip strip={current.workedMath} />
                ) : null}

                <p className="font-mono text-xs text-ink-secondary">
                  Code pointer · {current.codeRef}
                </p>

                <div
                  className="grid grid-cols-3 gap-2"
                  role="group"
                  aria-label="Grade recall"
                >
                  {GRADE_BUTTONS.map((button) => (
                    <button
                      key={button.id}
                      type="button"
                      onClick={() => gradeCurrent(button.id)}
                      className="btn-secondary min-h-[44px] text-sm"
                    >
                      {button.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.article>
        </AnimatePresence>
      </div>

      <p className="text-center font-mono text-[11px] text-ink-muted">
        Space reveal · ← → step · swipe to step
      </p>
    </section>
  );
}
