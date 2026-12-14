"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; badge?: number; adminOnly?: boolean };

export function CommandNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Command Center" className="flex gap-1 overflow-x-auto px-2 py-2 lg:flex-col lg:overflow-visible lg:px-3 lg:py-4">
      {items.map((item) => {
        const active = item.href === "/command" ? pathname === "/command" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`font-display flex shrink-0 items-center justify-between gap-3 border-l-2 px-3 py-2 text-[1.02rem] font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-colors ${
              active ? "border-signal bg-panel-2 text-khaki" : "border-transparent text-muted hover:bg-panel hover:text-khaki"
            }`}
          >
            {item.label}
            {item.badge ? <span className="min-w-6 bg-signal px-1.5 text-center font-mono text-xs leading-5 text-white">{item.badge}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
