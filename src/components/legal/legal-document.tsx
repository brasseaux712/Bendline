"use client";

import type { ReactNode } from "react";
import Link from "next/link";

export type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

export function LegalDocument({
  kicker,
  title,
  lastUpdated,
  sections,
  related,
}: {
  kicker: string;
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
  related: { href: string; label: string }[];
}) {
  return (
    <div className="mx-auto flex w-full max-w-5xl min-w-0 gap-12 px-0 lg:gap-16">
      <nav
        aria-label="On this page"
        className="sticky top-24 hidden h-fit w-40 shrink-0 lg:block"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
          On this page
        </p>
        <ul className="mt-4 space-y-2">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="block rounded-sm text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {section.title.replace(/^\d+\.\s*/, "")}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article className="min-w-0 max-w-[65ch] flex-1">
        <p>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-sm text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            ← Back to Bendline
          </Link>
        </p>

        <header className="border-b border-line-subtle pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            {kicker}
          </p>
          <h1 className="mt-3 font-sans text-[clamp(1.75rem,3vw,2.25rem)] font-semibold not-italic leading-[1.15] tracking-[-0.02em] text-ink-primary">
            {title}
          </h1>
          <p className="mt-3 font-sans text-sm text-ink-muted">
            Last updated {lastUpdated}
          </p>
        </header>

        <div>
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 border-b border-line-subtle py-8"
            >
              <h2 className="font-sans text-lg font-semibold not-italic tracking-tight text-ink-primary">
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-secondary">
                {section.content}
              </div>
            </section>
          ))}
        </div>

        <p className="flex flex-wrap gap-x-5 gap-y-2 py-8 text-sm">
          {related.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center rounded-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {item.label}
            </Link>
          ))}
        </p>
      </article>
    </div>
  );
}
