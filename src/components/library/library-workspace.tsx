"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookMarked, Brain, Languages, Package } from "lucide-react";
import { JurisdictionBriefingCard } from "@/components/jurisdiction/jurisdiction-briefing";
import { useAppState } from "@/components/providers/app-state-provider";
import type { CodeTableRecord, DrainSizingTableData } from "@/lib/calc/types";
import { articlesForFamily, TRANSLATOR_CARDS } from "@/lib/library/atlas";
import { getJurisdictionBriefing } from "@/lib/jurisdiction/briefing";

type LibraryTab = "articles" | "packet" | "memory" | "translator";

export function LibraryWorkspace() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as LibraryTab | null) ?? "articles";
  const { activeJurisdiction } = useAppState();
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
            className={`inline-flex min-h-12 items-center gap-2 rounded-xl border px-3 text-sm ${
              tab === id
                ? "border-primary bg-elevated text-ink"
                : "border-line-subtle bg-card text-ink-secondary"
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            {label}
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
                Start timed mock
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

function TableMemoryTrainer() {
  const { activeJurisdiction } = useAppState();
  const briefing = getJurisdictionBriefing(activeJurisdiction);
  const [rows, setRows] = useState<DrainSizingTableData["entries"]>([]);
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
        if (!active) return;
        if (!drain) {
          setError("No verified drain table is loaded for this edition.");
          return;
        }
        const entries = (drain.data as DrainSizingTableData).entries.filter(
          (entry) => entry.system_kind === "horizontal_branch" || entry.system_kind === "building_drain"
        );
        setRows(entries);
        setIndex(0);
        setError(null);
      } catch {
        if (active) setError("Could not load the verified drain table.");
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
    if (value === row.max_dfu) {
      setFeedback(`Correct. ${row.pipe_size_in}-inch ${row.system_kind.replaceAll("_", " ")} holds ${row.max_dfu} DFU.`);
    } else {
      setFeedback(`Not yet. The loaded table lists ${row.max_dfu} DFU for that row.`);
    }
  }

  return (
    <section className="bento-card space-y-4">
      <h2 className="text-h2 text-ink">Table-memory trainer</h2>
      <p className="text-sm leading-relaxed text-ink-secondary">
        {withhold
          ? "This drill hides the drain-loading table the way a closed-book or WA packet sitting would. Values come only from the verified seed."
          : "Use this to rehearse drain-loading rows even when your exam is open book."}
      </p>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      {row && (
        <>
          <p className="text-base text-ink">
            What is the maximum DFU for a {row.pipe_size_in}-inch{" "}
            {row.system_kind.replaceAll("_", " ")}
            {row.slope_in_per_ft === null
              ? " (this row is not slope-keyed)"
              : ` at ${row.slope_in_per_ft} in/ft`}
            ?
          </p>
          <label className="block text-sm text-ink-secondary" htmlFor="memory-guess">
            Your recalled DFU
          </label>
          <input
            id="memory-guess"
            inputMode="numeric"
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
