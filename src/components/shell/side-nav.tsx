"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookMarked,
  BookOpenCheck,
  ClipboardCheck,
  Compass,
  Home,
  Calculator,
} from "lucide-react";
import { BendlineWordmark } from "@/components/brand/bendline-mark";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/practice", label: "Practice", icon: BookOpenCheck },
  { href: "/mock", label: "Mock exam", icon: ClipboardCheck },
  { href: "/draw", label: "Drawing lab", icon: Compass },
  { href: "/tools", label: "Tools", icon: Calculator },
  { href: "/library", label: "Library", icon: BookMarked },
  { href: "/progress", label: "Progress", icon: BarChart3 },
] as const;

export function SideNav() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line-subtle bg-card/80 px-4 py-5 lg:flex">
      <Link href="/" className="mb-8 inline-flex min-h-12 items-center" aria-label="Bendline home">
        <BendlineWordmark />
      </Link>
      <nav aria-label="Primary navigation" className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm transition-colors ${
                isActive
                  ? "bg-elevated font-medium text-ink-primary"
                  : "text-ink-secondary hover:bg-elevated/70 hover:text-ink-primary"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isActive ? "text-primary" : "text-ink-secondary"}`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
