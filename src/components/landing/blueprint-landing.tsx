"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowRight, Plus } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { BendlineMark, BendlineWordmark } from "@/components/brand/bendline-mark";
import { useGlobalModal } from "@/components/modals/global-modal-provider";
import { useAppState } from "@/components/providers/app-state-provider";
import { ThemeToggleButton } from "@/components/shell/theme-toggle";
import { formatEditionLabel } from "@/lib/domain/types";
import { getJurisdictionBriefing } from "@/lib/jurisdiction/briefing";
import { AFFILIATION_DISCLAIMER } from "@/lib/legal/constants";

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
    body: "Questions publish only after an 8-point review by a licensed plumber. Your jurisdiction pack, calculators, and drawing drafts work without reception and sync when you reconnect.",
  },
] as const;

function BendMark() {
  return <BendlineMark className="h-8 w-8 shrink-0" />;
}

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
  const { openModal } = useGlobalModal();
  const disableParallax = Boolean(prefersReducedMotion || reduceMotion);

  const [selectedJurisdictionId, setSelectedJurisdictionId] = useState<string>(
    () => jurisdictions[0]?.id ?? ""
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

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

  function scrollToAuth() {
    authRef.current?.scrollIntoView({
      behavior: disableParallax ? "auto" : "smooth",
    });
  }

  return (
    <div className="min-h-dvh bg-canvas text-ink-primary">
      <header className="sticky top-0 z-30 border-b border-ink/[0.07] bg-canvas/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <BendlineWordmark />
          </Link>

          <nav
            aria-label="Primary utilities"
            className="flex shrink-0 items-center gap-1 sm:gap-2"
          >
            <button
              type="button"
              onClick={() => openModal("accuracy")}
              className="hidden min-h-[44px] items-center rounded-md px-3 text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent min-[420px]:inline-flex"
            >
              Accuracy
            </button>
            <button
              type="button"
              onClick={scrollToAuth}
              className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Sign in
            </button>
            <ThemeToggleButton variant="icon" />
          </nav>
        </div>
      </header>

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
                <button
                  type="button"
                  onClick={() => openModal("accuracy")}
                  className="group inline-flex min-h-[44px] items-center gap-1.5 font-sans text-sm font-medium text-ink underline decoration-ink/40 underline-offset-4 transition-colors hover:text-ink-primary hover:decoration-ink/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  How questions are reviewed
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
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
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 top-[-1px] h-px ${
                            isActive ? "bg-primary" : "bg-transparent"
                          }`}
                        />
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

                  <svg
                                    viewBox="0 0 460 320"
                                    className="relative mt-3 block h-auto w-full"
                                    role="img"
                                    aria-label="Isometric plumbing drainage and vent riser diagram"
                                  >
                                    <defs>
                                      <pattern
                                        id="iso-dots"
                                        width="24"
                                        height="24"
                                        patternUnits="userSpaceOnUse"
                                      >
                                        <circle
                                          cx="2"
                                          cy="2"
                                          r="1.1"
                                          fill="rgb(var(--ink) / 0.18)"
                                        />
                                      </pattern>
                    
                    
                                    </defs>

                                    <rect width="460" height="320" fill="url(#iso-dots)" rx="12" />

                  

                                    {/* Dry Vent Stack (Cyan) */}
                                    <path
                                      d="M 195 50 V 144"
                                      stroke="rgb(var(--accent))"
                                      strokeWidth="4.25"
                                      strokeDasharray="7 5"
                                      strokeLinecap="round"
                                      fill="none"
                                    />

                                    {/* Upper Vent Header Tie-in (Cyan) */}
                                    <path
                                      d="M 265 92 L 195 132"
                                      stroke="rgb(var(--accent))"
                                      strokeWidth="4.25"
                                      strokeDasharray="6 4"
                                      strokeLinecap="round"
                                      fill="none"
                                    />

                                    {/* Wet Vent Stack (Cyan) */}
                                    <path
                                      d="M 195 144 V 245"
                                      stroke="rgb(var(--accent))"
                                      strokeWidth="4.25"
                                      strokeLinecap="round"
                                      fill="none"
                                    />

                                    {/* Lavatory Trap Arm (Cyan) */}
                                    <path
                                      d="M 195 148 L 152 123"
                                      stroke="rgb(var(--accent))"
                                      strokeWidth="3.75"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      fill="none"
                                    />

                                    {/* Main Soil Stack + Long-Sweep Sanitary Elbow + 3" Building Drain (Amber) */}
                                    <path
                                      d="M 265 92 V 188 Q 265 204 251 212 L 145 273"
                                      stroke="rgb(var(--primary))"
                                      strokeWidth="3.75"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      fill="none"
                                    />

                                    {/* WC 3" Branch with Closet Sweep (Amber) */}
                                    <path
                                      d="M 325 140 V 150 Q 325 158 318 162 L 265 192"
                                      stroke="rgb(var(--primary))"
                                      strokeWidth="4.25"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      fill="none"
                                    />

                                    {/* Geometric Fitting Hubs & Ports */}
                                    <circle
                                      cx="195"
                                      cy="50"
                                      r="5.5"
                                      fill="rgb(var(--card))"
                                      stroke="rgb(var(--accent))"
                                      strokeWidth="3"
                                    />
                                    <circle
                                      cx="152"
                                      cy="123"
                                      r="5"
                                      fill="rgb(var(--card))"
                                      stroke="rgb(var(--accent))"
                                      strokeWidth="3"
                                    />
                                    <circle
                                      cx="195"
                                      cy="148"
                                      r="4.5"
                                      fill="rgb(var(--accent))"
                                    />
                                    <circle
                                      cx="195"
                                      cy="245"
                                      r="4.5"
                                      fill="rgb(var(--primary))"
                                      stroke="rgb(var(--card))"
                                      strokeWidth="2"
                                    />
                                    <circle
                                      cx="265"
                                      cy="192"
                                      r="5"
                                      fill="rgb(var(--primary))"
                                      stroke="rgb(var(--card))"
                                      strokeWidth="2"
                                    />
                                    <circle
                                      cx="325"
                                      cy="140"
                                      r="5.5"
                                      fill="rgb(var(--card))"
                                      stroke="rgb(var(--primary))"
                                      strokeWidth="3"
                                    />
                                    <circle
                                      cx="145"
                                      cy="273"
                                      r="4.5"
                                      fill="rgb(var(--primary))"
                                    />

                                    {/* CAD 45-degree Leader Lines & Anchor Dots */}
                                    <g>
                                      <path
                                        d="M 195 60 L 165 30 L 108 30"
                                        stroke="rgb(var(--ink) / 0.5)"
                                        strokeWidth="1.25"
                                        fill="none"
                                      />
                                      <circle cx="195" cy="60" r="2.5" fill="rgb(var(--accent))" />
                                      <text
                                        x="102"
                                        y="34"
                                        textAnchor="end"
                                        fill="rgb(var(--accent))"
                                        fontSize="12.5"
                                        fontWeight="700"
                                        fontFamily="var(--font-mono), ui-monospace, monospace"
                                        className="diagram-callout"
                                        letterSpacing="0.04em"
                                      >
                                        VTR 2&quot;
                                      </text>

                                      <path
                                        d="M 195 186 L 169 160 L 122 160"
                                        stroke="rgb(var(--ink) / 0.5)"
                                        strokeWidth="1.25"
                                        fill="none"
                                      />
                                      <circle cx="195" cy="186" r="2.5" fill="rgb(var(--accent))" />
                                      <text
                                        x="116"
                                        y="164"
                                        textAnchor="end"
                                        fill="rgb(var(--ink))"
                                        fontSize="12.5"
                                        fontWeight="700"
                                        fontFamily="var(--font-mono), ui-monospace, monospace"
                                        className="diagram-callout"
                                        letterSpacing="0.04em"
                                      >
                                        LAV WET VENT
                                      </text>

                                      <path
                                        d="M 312 165 L 348 129 L 386 129"
                                        stroke="rgb(var(--ink) / 0.5)"
                                        strokeWidth="1.25"
                                        fill="none"
                                      />
                                      <circle cx="312" cy="165" r="2.5" fill="rgb(var(--primary))" />
                                      <text
                                        x="392"
                                        y="133"
                                        textAnchor="start"
                                        fill="rgb(var(--ink))"
                                        fontSize="12.5"
                                        fontWeight="700"
                                        fontFamily="var(--font-mono), ui-monospace, monospace"
                                        className="diagram-callout"
                                        letterSpacing="0.04em"
                                      >
                                        WC 3&quot;
                                      </text>

                                      <path
                                        d="M 225 227 L 265 267 L 316 267"
                                        stroke="rgb(var(--ink) / 0.5)"
                                        strokeWidth="1.25"
                                        fill="none"
                                      />
                                      <circle cx="225" cy="227" r="2.5" fill="rgb(var(--primary))" />
                                      <text
                                        x="322"
                                        y="271"
                                        textAnchor="start"
                                        fill="rgb(var(--primary))"
                                        fontSize="12.5"
                                        fontWeight="700"
                                        fontFamily="var(--font-mono), ui-monospace, monospace"
                                        className="diagram-callout"
                                        letterSpacing="0.04em"
                                      >
                                        BLDG DRAIN 3&quot;
                                      </text>
                                    </g>
                                  </svg>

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
                          <Plus
                            className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-200 ${
                              isOpen ? "rotate-45" : ""
                            }`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </button>
                      </h3>
                      {isOpen && (
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          className="max-w-prose pb-6 pr-8 text-[15px] leading-relaxed text-ink-secondary"
                        >
                          {item.answer}
                        </div>
                      )}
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

      <footer className="border-t border-ink/[0.07]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-8 sm:px-8">
          <span className="flex min-w-0 items-center gap-2.5 text-sm text-ink-secondary">
            <BendMark />
            <span className="min-w-0">{AFFILIATION_DISCLAIMER}</span>
          </span>
          <nav
            aria-label="Footer legal links"
            className="flex flex-wrap items-center gap-x-6"
          >
            <button
              type="button"
              onClick={() => openModal("accuracy")}
              className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Accuracy ledger
            </button>
            <button
              type="button"
              onClick={() => openModal("account")}
              className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Account &amp; billing
            </button>
            <button
              type="button"
              onClick={() => openModal("terms")}
              className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => openModal("privacy")}
              className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Privacy
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
