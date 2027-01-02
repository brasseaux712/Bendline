"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  BarChart3,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  ClipboardCheck,
  Compass,
  Home,
  MoreHorizontal,
  User,
  Wrench,
} from "lucide-react";
import { useGlobalModal } from "@/components/modals/global-modal-provider";
import { useAppState } from "@/components/providers/app-state-provider";
import { MOTION_SPRING } from "@/lib/motion";

const PRIMARY_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/practice", label: "Practice", icon: BookOpenCheck },
  { href: "/mock", label: "Mock", icon: ClipboardCheck },
  { href: "/tools", label: "Tools", icon: Wrench },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { openModal } = useGlobalModal();
  const { activeJurisdiction } = useAppState();
  const [moreOpen, setMoreOpen] = useState(false);

  const moreActive =
    pathname.startsWith("/library") ||
    pathname.startsWith("/draw") ||
    pathname.startsWith("/progress") ||
    pathname.startsWith("/navigate") ||
    pathname.startsWith("/account");

  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-40 bg-bg/50 lg:hidden" onClick={() => setMoreOpen(false)}>
          <div
            role="dialog"
            aria-label="More destinations"
            className="absolute inset-x-3 bottom-20 rounded-2xl border border-line-subtle bg-card p-3 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="grid grid-cols-2 gap-2">
              <Link href="/draw" className="btn-secondary" onClick={() => setMoreOpen(false)}>
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Drawing lab
              </Link>
              <Link href="/library" className="btn-secondary" onClick={() => setMoreOpen(false)}>
                <BookMarked className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Library
              </Link>
              <Link href="/progress" className="btn-secondary" onClick={() => setMoreOpen(false)}>
                <BarChart3 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Progress
              </Link>
              {activeJurisdiction.open_book && (
                <Link href="/navigate" className="btn-secondary" onClick={() => setMoreOpen(false)}>
                  <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  Code Nav
                </Link>
              )}
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setMoreOpen(false);
                  openModal("account");
                }}
              >
                <User className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Account
              </button>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line-subtle/90 bg-glass/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid max-w-4xl grid-cols-5 gap-0.5 px-1.5 py-1.5">
          {PRIMARY_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/" ? pathname === "/" : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                prefetch={true}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-caption transition-colors duration-150 ${
                  isActive
                    ? "font-medium text-ink-primary"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-active"
                    transition={MOTION_SPRING.snappy}
                    className="absolute inset-1 -z-10 rounded-xl border border-primary/35 bg-elevated/90"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`h-5 w-5 ${isActive ? "text-primary" : "text-ink-secondary"}`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            aria-expanded={moreOpen}
            aria-label="More destinations"
            onClick={() => setMoreOpen((open) => !open)}
            className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-caption ${
              moreActive || moreOpen
                ? "font-medium text-ink-primary"
                : "text-ink-secondary"
            }`}
          >
            <MoreHorizontal
              className={`h-5 w-5 ${moreActive || moreOpen ? "text-primary" : "text-ink-secondary"}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
