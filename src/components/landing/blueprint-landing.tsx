"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowRight, Plus } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { SlidingIndicator } from "@/components/motion/sliding-indicator";
import { PublicSiteFooter, PublicSiteHeader } from "@/components/landing/public-site-chrome";
import { useGlobalModal } from "@/components/modals/global-modal-provider";
import { SETTLE } from "@/lib/motion";
import { useAppState } from "@/components/providers/app-state-provider";
import { formatEditionLabel } from "@/lib/domain/types";
import { getJurisdictionBriefing } from "@/lib/jurisdiction/briefing";
import { AFFILIATION_DISCLAIMER } from "@/lib/legal/constants";
import { HeroIsoSchematic } from "@/components/landing/hero-iso-schematic";

const FAQ_ITEMS = [
  {
    question: "Is this affiliated with my state board?",
    answer: `No. ${AFFILIATION_DISCLAIMER} Bendline is an independent exam-prep workspace using originally authored questions, calculators, and paraphrases. Always verify rules against your adopted code book and state bulletin.`,
  },
  {
    question: "Why doesn't Bendline advertise a pass-rate guarantee?",
    answer:
      "Passing depends on knowing your state's adopted code and timing under pressure — not marketing slogans. Bendline locks your readiness score until you log at least 15 verified correct answers in each of the 10 exam domains.",
  },
  {
    question: "Can I start a diagnostic offline on the job site?",
    answer:
      "Yes, after you have loaded Bendline once while online. Your authenticated session, active jurisdiction pack, calculators, and drawing drafts save locally on your device and sync automatically the moment you have signal.",
  },
] as const;

const FEATURES = [
  {
    index: "01",
    title: "Math that shows its work",
    body: "Every DFU, WSFU, drain, vent, and gas-line drill is computed from the tables for your state's adopted edition. Every miss is tagged by cause — concept, lookup, arithmetic, misread, edition confusion, or unit error — so you know what to fix.",
  },
  {
    index: "02",
    title: "An isometric lab, scored by rule",
    body: "Lay out traps, wet vents, fittings, slope, and cleanouts by touch, keyboard, or list view. Scoring is rule-based and points at the exact node that breaks code, not just a percentage.",
  },
  {
    index: "03",
    title: "Reviewed content, ready offline",
    body: "Items are reviewed against the adopted edition and state bulletins. A recorded trade-license sign-off is shown on the accuracy ledger when it exists. Your jurisdiction pack, calculators, and drawing drafts work without reception and sync when you reconnect.",
  },
] as const;

function landingEditionLabel(
  codeFamily: string,
  edition: string,
  state: string
): string {
  if (state === "CA" && codeFamily === "UPC" && edition === "2024") {
    return "2025 CPC / 2024 UPC";
  }
  return formatEditionLabel(codeFamily, edition, state);
}

function formatExamHours(timeLimitMin: number): string {
  return `${timeLimitMin / 60}h`;
}

export function BlueprintLanding() {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const authRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { jurisdictions, reduceMotion } = useAppState();
  const disableParallax = Boolean(prefersReducedMotion || reduceMotion);

  const [selectedJurisdictionId, setSelectedJurisdictionId] = useState<string>(
    () => jurisdictions[0]?.id ?? ""
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const { openModal } = useGlobalModal();

  const activeSelectionId = jurisdictions.some(
    (j) => j.id === selectedJurisdictionId
  )
    ? selectedJurisdictionId
    : (jurisdictions[0]?.id ?? "");

  const activeSelectionState =
    jurisdictions.find((j) => j.id === activeSelectionId)?.state ?? "TX";

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const schematicY = useTransform(
    scrollYProgress,
    [0, 1],
    disableParallax ? [0, 0] : [0, -16]
  );
  const schematicOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    disableParallax ? [1, 1] : [1, 0.85]
  );

  return (
    <div className="min-h-dvh bg-canvas text-ink-primary">
      <PublicSiteHeader onSignIn={() => openModal("signin")} />

      <main>
        <section ref={heroRef} className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="blueprint-grid-masked pointer-events-none absolute inset-0"
          />

          <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-5 pb-20 pt-6 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-6 lg:pb-16 lg:pt-8">
            <div className="min-w-0 lg:col-span-7">
              <p className="font-mono text-[11px] uppercase tabular-nums tracking-[0.18em] text-ink-secondary sm:text-xs">
                Journeyman licensing
                <span className="mx-2 text-ink-muted" aria-hidden="true">
                  ·
                </span>
                {jurisdictions.map((j) => j.state).join(" / ")}
              </p>

              <h1 className="hero-display mt-5 max-w-[36rem] text-ink-primary">
                <span className="sm:whitespace-nowrap">Journeyman plumber exam</span>{" "}
                prep, built to code.
              </h1>

              <p className="mt-5 max-w-[58ch] font-sans text-base leading-relaxed text-ink-secondary">
                Drills matched to your state&apos;s adopted code edition,
                pipe-sizing math that shows its work, and an isometric drawing
                lab. It runs offline after your first load, on the job site or at
                the kitchen table.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={`/diagnostic?state=${activeSelectionState}`}
                  className="btn-primary font-semibold"
                >
                  Start the free diagnostic
                  <ArrowRight
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/accuracy"
                  className="group inline-flex min-h-[44px] items-center gap-1.5 font-sans text-sm font-medium text-ink underline decoration-ink/40 underline-offset-4 transition-colors hover:text-ink-primary hover:decoration-ink/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  How questions are reviewed
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="mt-9">
                <p
                  id="jurisdiction-label"
                  className="font-mono text-[11px] uppercase tabular-nums tracking-[0.18em] text-ink-secondary sm:text-xs"
                >
                  Choose your exam
                </p>
                <div
                  role="group"
                  aria-labelledby="jurisdiction-label"
                  className="mt-4 grid grid-cols-1 border-t border-line-subtle min-[420px]:grid-cols-2 lg:grid-cols-4"
                >
                  {jurisdictions.map((jur, index) => {
                    const isActive = jur.id === activeSelectionId;
                    const editionLabel = landingEditionLabel(
                      jur.code_family,
                      jur.edition,
                      jur.state
                    );
                    return (
                      <button
                        key={jur.id}
                        type="button"
                        onClick={() => setSelectedJurisdictionId(jur.id)}
                        aria-pressed={isActive}
                        className={`relative min-h-[44px] w-full min-w-0 border-b border-line-subtle px-2.5 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary min-[420px]:border-b-0 lg:px-3 ${
                          index % 2 === 1
                            ? "min-[420px]:border-l min-[420px]:border-line-subtle"
                            : ""
                        } ${
                          index >= 2
                            ? "min-[420px]:border-t min-[420px]:border-line-subtle lg:border-t-0"
                            : ""
                        } ${
                          index > 0
                            ? "lg:border-l lg:border-line-subtle"
                            : "lg:border-l-0"
                        } ${isActive ? "" : "opacity-80 hover:opacity-100"}`}
                      >
                        {isActive ? (
                          <SlidingIndicator
                            layoutId="exam-jurisdiction-pill"
                            className="absolute inset-x-0 top-[-1px] h-px bg-primary"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-[-1px] h-px bg-transparent"
                          />
                        )}
                        <span className="block font-sans text-2xl font-semibold not-italic tracking-tight text-ink-primary">
                          {jur.state}
                        </span>
                        <span className="mt-1 block min-h-[1.15rem] font-mono text-[11px] font-medium tabular-nums leading-none text-fg-muted lg:whitespace-nowrap">
                          {editionLabel}
                        </span>
                        <span className="mt-2.5 block whitespace-nowrap font-mono text-[11px] tabular-nums leading-snug text-ink-secondary">
                          {jur.question_count} Qs · {formatExamHours(jur.time_limit_min)}
                        </span>
                        <span className="mt-0.5 block whitespace-nowrap font-mono text-[11px] tabular-nums leading-snug text-ink-secondary">
                          {jur.pass_pct}% pass
                        </span>
                        <span className="mt-0.5 block whitespace-nowrap font-mono text-[11px] tabular-nums leading-snug text-ink-secondary">
                          {jur.open_book ? "Open book" : "Closed book"} ·{" "}
                          {jur.exam_vendor}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {(() => {
                const selected = jurisdictions.find((j) => j.id === activeSelectionId);
                if (!selected) return null;
                const briefing = getJurisdictionBriefing(selected);
                return (
                  <p className="mt-4 max-w-[58ch] font-sans text-sm leading-relaxed text-ink-secondary" role="note">
                    {briefing.amendmentWatch}
                    {briefing.editionWarning ? ` ${briefing.editionWarning}` : ""}
                    {selected.state === "WA"
                      ? " Eligibility is through WA L&I; Bendline is not affiliated with L&I or PSI."
                      : ""}
                  </p>
                );
              })()}
            </div>

            <motion.div
              style={{ y: schematicY, opacity: schematicOpacity }}
              className="relative min-w-0 lg:col-span-5"
            >
              <div aria-hidden="true" className="hero-diagram-glow pointer-events-none absolute -inset-10" />
              <figure className="relative rounded-2xl border border-ink/[0.14] bg-card p-2.5 shadow-[0_32px_80px_rgba(0,0,0,0.45)]">
                <div className="relative overflow-hidden rounded-xl border border-ink/[0.10] bg-canvas px-4 pb-4 pt-3.5">
                  <div aria-hidden="true" className="hero-diagram-glow pointer-events-none absolute inset-0" />
                  <figcaption className="relative flex min-w-0 items-center justify-between gap-3">
                    <span className="truncate font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary">
                      Isometric riser · DWV-01
                    </span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-ink-secondary">
                      1/4 in/ft grade
                    </span>
                  </figcaption>

                  <HeroIsoSchematic />

                  <div className="hero-stats-bar relative -mx-4 mt-1 grid grid-cols-3 divide-x divide-line-subtle border-t border-line-subtle px-4 pb-1 pt-3.5">
                    <div className="flex min-h-[4.25rem] min-w-0 flex-col pr-3">
                      <span className="block font-sans text-[11px] text-ink-muted">
                        Readiness gate
                      </span>
                      <span className="mt-1 block whitespace-nowrap font-sans text-lg font-semibold tabular-nums leading-none text-ink-primary">
                        15
                      </span>
                      <span className="mt-1 block whitespace-nowrap font-sans text-[11px] font-normal leading-none text-ink-muted">
                        correct/topic
                      </span>
                    </div>
                    <div className="flex min-h-[4.25rem] min-w-0 flex-col px-3">
                      <span className="block font-sans text-[11px] text-ink-muted">
                        Exam domains
                      </span>
                      <span className="mt-1 block whitespace-nowrap font-sans text-lg font-semibold tabular-nums leading-none text-ink-primary">
                        10
                      </span>
                      <span className="mt-1 block whitespace-nowrap font-sans text-[11px] font-normal leading-none text-ink-muted">
                        topics
                      </span>
                    </div>
                    <div className="flex min-h-[4.25rem] min-w-0 flex-col pl-3">
                      <span className="block font-sans text-[11px] text-ink-muted">
                        Offline
                      </span>
                      <span className="mt-1 block whitespace-nowrap font-sans text-lg font-semibold leading-none text-ink-primary">
                        Ready
                      </span>
                      <span className="mt-1 block whitespace-nowrap font-sans text-[11px] font-normal leading-none text-ink-muted">
                        after 1st load
                      </span>
                    </div>
                  </div>
                </div>
              </figure>
              <p className="mt-4 px-1 font-sans text-sm leading-relaxed text-ink-muted">
                The drawing lab scores traps, vents, and slope against the
                same rules the exam tests.
              </p>
            </motion.div>
          </div>
        </section>

        <section
          aria-labelledby="features-heading"
          className="border-t border-ink/[0.07]"
        >
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-secondary">
              How it works
            </p>
            <h2
              id="features-heading"
              className="mt-4 max-w-[24ch] text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-ink-primary"
            >
              Built like a field gauge, not a flashcard gimmick.
            </h2>

            <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
              {FEATURES.map((feature) => (
                <article
                  key={feature.index}
                  className="border-t border-ink/[0.12] pt-6"
                >
                  <p className="font-mono text-xs tabular-nums text-primary">
                    {feature.index}
                  </p>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-ink-primary">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
                    {feature.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          ref={authRef}
          id="sign-in"
          className="border-t border-ink/[0.07]"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-14 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-24">
            <div className="min-w-0 lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-secondary">
                Straight answers
              </p>
              <h2 className="mt-4 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-ink-primary">
                Before you open the book
              </h2>

              <div className="mt-10 divide-y divide-ink/[0.09] border-y border-ink/[0.09]">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  const triggerId = `faq-trigger-${idx}`;
                  const panelId = `faq-panel-${idx}`;

                  return (
                    <div key={item.question}>
                      <h3>
                        <button
                          id={triggerId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() =>
                            setOpenFaqIndex((prev) =>
                              prev === idx ? null : idx
                            )
                          }
                          className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                        >
                          <span className="min-w-0 text-base font-medium text-ink-primary">
                            {item.question}
                          </span>
                          <motion.span
                            animate={{ rotate: isOpen ? 45 : 0 }}
                            transition={SETTLE}
                            className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-ink-secondary"
                          >
                            <Plus
                              className="h-4 w-4"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </motion.span>
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.div
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={SETTLE}
                            className="max-w-prose pb-6 pr-8 text-[15px] leading-relaxed text-ink-secondary"
                          >
                            {item.answer}
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <AuthCard primarySubmit={false} />
            </div>
          </div>
        </section>
      </main>

      <PublicSiteFooter />
    </div>
  );
}
