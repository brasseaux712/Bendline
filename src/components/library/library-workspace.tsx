"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookMarked, Brain, Languages, Package } from "lucide-react";
import { JurisdictionBriefingCard } from "@/components/jurisdiction/jurisdiction-briefing";
import { SlidingIndicator } from "@/components/motion/sliding-indicator";
import { useAuthSession } from "@/components/providers/auth-session-provider";
import type {
  CodeTableRecord,
  DrainSizingTableData,
  VentSizingTableData,
} from "@/lib/calc/types";
import { articlesForFamily, TRANSLATOR_CARDS } from "@/lib/library/atlas";
import { getJurisdictionBriefing } from "@/lib/jurisdiction/briefing";

type LibraryTab = "articles" | "packet" | "memory" | "translator";

export function LibraryWorkspace() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as LibraryTab | null) ?? "articles";
  const { activeJurisdiction } = useAuthSession();
  const [tab, setTab] = useState<LibraryTab>(
    ["articles", "packet", "memory", "translator"].includes(initialTab)
      ? initialTab
      : "articles"
  );
  const articles = useMemo(
    () => articlesForFamily(activeJurisdiction.code_family),
    [activeJurisdiction.code_family]
  );
  const briefing = getJurisdictionBriefing(activeJurisdiction);

  return (
    <div className="space-y-5">
      <div>
        <p className="page-kicker">Knowledgebase · {activeJurisdiction.state}</p>
        <h1 className="text-h1 text-ink">Library</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Original study notes for your adopted edition. These articles paraphrase
          field ideas. They are not code-book text.
        </p>
      </div>

      <div role="tablist" aria-label="Library sections" className="flex flex-wrap gap-2">
        {(
          [
            ["articles", "Topic articles", BookMarked],
            ["packet", "Exam-day packet", Package],
            ["memory", "Table memory", Brain],
            ["translator", "IPC / UPC translator", Languages],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative inline-flex min-h-12 items-center gap-2 rounded-xl border px-3 text-sm ${
              tab === id
                ? "border-primary text-ink"
                : "border-line-subtle bg-card text-ink-secondary"
            }`}
          >
            {tab === id ? (
              <SlidingIndicator
                layoutId="workspace-mode-tab-library"
                className="absolute inset-0 rounded-xl bg-elevated"
              />
            ) : null}
            <Icon className="relative z-10 h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="relative z-10">{label}</span>
          </button>
        ))}
      </div>

      {tab === "articles" && (
        <div className="grid gap-4 lg:grid-cols-2">
          {articles.map((article) => (
            <article key={article.slug} className="bento-card space-y-3">
              <p className="page-kicker">{article.topicSlug.replaceAll("-", " ")}</p>
              <h2 className="text-h2 text-ink">{article.title}</h2>
              <p className="text-sm text-ink-secondary">{article.summary}</p>
              <div className="font-reading space-y-3 text-base leading-relaxed text-ink">
                {article.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <p className="text-sm text-ink-secondary">{article.examCue}</p>
              <Link
                href={`/practice?mode=topic_drill&topic=${article.topicSlug}`}
                className="btn-secondary"
              >
                Drill this domain
              </Link>
            </article>
          ))}
        </div>
      )}

      {tab === "packet" && (
        <div className="space-y-4">
          <JurisdictionBriefingCard jurisdiction={activeJurisdiction} />
          <section className="bento-card space-y-3">
            <h2 className="text-h2 text-ink">Practice under exam conditions</h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {briefing.bookPolicy}. Provided references stay available. Tables you
              must memorize stay hidden unless you open the memory trainer.
            </p>
            {briefing.examParts && (
              <ul className="space-y-2 text-sm text-ink">
                {briefing.examParts.map((part) => (
                  <li key={part.id} className="rounded-xl border border-line-subtle bg-elevated/60 p-3">
                    <strong>{part.title}</strong>
                    <span className="mt-1 block text-ink-secondary">
                      {part.questionCount} questions · {part.passPct}% · {part.notes}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-3">
              <Link href="/mock" className="btn-primary">
                Start packet sitting
              </Link>
              <Link href="/library?tab=memory" className="btn-secondary">
                Train withheld tables
              </Link>
            </div>
          </section>
        </div>
      )}

      {tab === "memory" && <TableMemoryTrainer />}

      {tab === "translator" && (
        <div className="grid gap-4">
          {TRANSLATOR_CARDS.map((card) => (
            <article key={card.id} className="bento-card space-y-3">
              <h2 className="text-h3 text-ink">{card.concept}</h2>
              <div className="grid gap-3 md:grid-cols-2">
                <p className="rounded-xl border border-line-subtle bg-elevated/50 p-3 text-sm text-ink">
                  <span className="page-kicker block">IPC</span>
                  {card.ipc}
                </p>
                <p className="rounded-xl border border-line-subtle bg-elevated/50 p-3 text-sm text-ink">
                  <span className="page-kicker block">UPC</span>
                  {card.upc}
                </p>
              </div>
              <p className="text-sm text-ink-secondary">{card.studyNote}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

type MemoryRow = {
  prompt: string;
  answer: number;
  unit: string;
  citation: string;
};

function TableMemoryTrainer() {
  const { activeJurisdiction } = useAuthSession();
  const briefing = getJurisdictionBriefing(activeJurisdiction);
  const [rows, setRows] = useState<MemoryRow[]>([]);
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(
          `/api/calc/tables?codeFamily=${encodeURIComponent(activeJurisdiction.code_family)}&edition=${encodeURIComponent(activeJurisdiction.edition)}`
        );
        const data = (await res.json()) as { tables?: CodeTableRecord[] };
        const drain = data.tables?.find((table) => table.table_key === "drain_sizing");
        const vent = data.tables?.find((table) => table.table_key === "vent_sizing");
        if (!active) return;
        const nextRows: MemoryRow[] = [];
        if (drain) {
          for (const entry of (drain.data as DrainSizingTableData).entries) {
            if (
              entry.system_kind !== "horizontal_branch" &&
              entry.system_kind !== "building_drain"
            ) {
              continue;
            }
            nextRows.push({
              prompt: `What is the maximum DFU for a ${entry.pipe_size_in}-inch ${entry.system_kind.replaceAll("_", " ")}${
                entry.slope_in_per_ft === null
                  ? " (this row is not slope-keyed)"
                  : ` at ${entry.slope_in_per_ft} in/ft`
              }?`,
              answer: entry.max_dfu,
              unit: "DFU",
              citation: drain.code_ref,
            });
          }
        }
        if (vent) {
          for (const entry of (vent.data as VentSizingTableData).entries) {
            nextRows.push({
              prompt: `What vent size in inches serves up to ${entry.max_dfu} DFU with a developed length of ${entry.max_developed_length_ft} ft${
                entry.soil_stack_size_in === null
                  ? ""
                  : ` on a ${entry.soil_stack_size_in}-inch stack`
              }?`,
              answer: entry.vent_size_in,
              unit: "in",
              citation: vent.code_ref,
            });
          }
        }
        if (nextRows.length === 0) {
          setError("No verified drain or vent table is loaded for this edition.");
          return;
        }
        setRows(nextRows);
        setIndex(0);
        setError(null);
      } catch {
        if (active) setError("Could not load the verified sizing tables.");
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [activeJurisdiction.code_family, activeJurisdiction.edition]);

  const row = rows[index];
  const withhold =
    briefing.memorizeTables.length > 0 || activeJurisdiction.state === "WA";

  function check() {
    if (!row) return;
    const value = Number(guess);
    if (value === row.answer) {
      setFeedback(`Correct. ${row.citation} lists ${row.answer} ${row.unit}.`);
    } else {
      setFeedback(`Not yet. ${row.citation} lists ${row.answer} ${row.unit} for that row.`);
    }
  }

  return (
    <section className="bento-card space-y-4">
      <h2 className="text-h2 text-ink">Table-memory trainer</h2>
      <p className="text-sm leading-relaxed text-ink-secondary">
        {withhold
          ? "This drill hides the tables a closed-book or Washington packet sitting withholds, especially Table 703.2. Values come only from the verified seed."
          : "Use this to rehearse drain and vent rows even when your exam is open book."}
      </p>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      {row && (
        <>
          <p className="text-base text-ink">{row.prompt}</p>
          <label className="block text-sm text-ink-secondary" htmlFor="memory-guess">
            Your recalled value ({row.unit})
          </label>
          <input
            id="memory-guess"
            inputMode="decimal"
            value={guess}
            onChange={(event) => setGuess(event.target.value)}
            className="min-h-12 w-full max-w-xs rounded-xl border border-line-strong bg-elevated px-3 text-ink"
          />
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={check}>
              Check recall
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setIndex((current) => (current + 1) % Math.max(rows.length, 1));
                setGuess("");
                setFeedback(null);
              }}
            >
              Next row
            </button>
          </div>
          {feedback && <p role="status" className="text-sm text-ink">{feedback}</p>}
        </>
      )}
    </section>
  );
}
