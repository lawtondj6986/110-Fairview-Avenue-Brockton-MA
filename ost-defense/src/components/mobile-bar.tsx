"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconGrid, IconPhone, IconPin, IconUser } from "./icons";

/** Thumb-reach shortcuts on phones: the four things a visitor most often wants. */
export function MobileBar({ phoneHref, mapsUrl, accountHref }: { phoneHref: string; mapsUrl: string; accountHref: string }) {
  const pathname = usePathname();
  const item = "flex flex-1 flex-col items-center justify-center gap-1 py-2 font-display text-[0.7rem] font-semibold uppercase tracking-[0.14em] transition-colors";
  const tone = (active: boolean) => (active ? "text-khaki" : "text-khaki-dim hover:text-white");
  return (
    <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-30 border-t border-line-2 bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <div className="flex">
        <Link href="/catalog" className={`${item} ${tone(pathname.startsWith("/catalog"))}`}>
          <IconGrid /> Catalog
        </Link>
        <a href={phoneHref} className={`${item} text-olive hover:text-khaki`}>
          <IconPhone /> Call
        </a>
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={`${item} ${tone(false)}`}>
          <IconPin /> Directions
        </a>
        <Link href={accountHref} className={`${item} ${tone(pathname.startsWith("/account") || pathname === "/login")}`}>
          <IconUser /> Account
        </Link>
      </div>
    </nav>
  );
}
