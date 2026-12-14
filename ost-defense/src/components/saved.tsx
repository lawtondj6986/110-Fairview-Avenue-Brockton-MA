"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { LIST_MAX, RECENT_COOKIE, SAVED_COOKIE, parseList } from "@/lib/lists";

const EVENT = "ost-lists";
const YEAR = 60 * 60 * 24 * 365;

function read(name: string): string {
  if (typeof document === "undefined") return "";
  return document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? "";
}
function write(name: string, list: string[]) {
  document.cookie = `${name}=${encodeURIComponent(list.slice(0, LIST_MAX).join(","))}; path=/; max-age=${YEAR}; samesite=lax`;
  window.dispatchEvent(new Event(EVENT));
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
/** Raw cookie string is the snapshot (stable between changes); empty on the server. */
function useCookie(name: string): string {
  return useSyncExternalStore(subscribe, () => read(name), () => "");
}

export const IconBookmark = ({ className = "size-5", filled = false }: { className?: string; filled?: boolean }) => (
  <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} aria-hidden>
    <path d="M6 3h12v18l-6-4.500L6 21Z" />
  </svg>
);

export function SaveButton({ slug, name, variant = "icon" }: { slug: string; name: string; variant?: "icon" | "full" }) {
  const saved = parseList(useCookie(SAVED_COOKIE)).includes(slug);
  const router = useRouter();
  const toggle = () => {
    const list = parseList(read(SAVED_COOKIE));
    write(SAVED_COOKIE, saved ? list.filter((s) => s !== slug) : [slug, ...list]);
    if (window.location.pathname === "/saved") router.refresh();
  };
  if (variant === "full") {
    return (
      <button type="button" onClick={toggle} aria-pressed={saved} className={`btn btn-sm min-h-11 ${saved ? "border-olive text-olive" : "btn-outline"}`}>
        <IconBookmark className="size-4" filled={saved} /> {saved ? "Saved" : "Save"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved items` : `Save ${name}`}
      title={saved ? "Saved — click to remove" : "Save for later"}
      className={`relative z-10 inline-flex size-10 items-center justify-center border bg-ink/85 backdrop-blur transition-colors ${saved ? "border-olive text-olive" : "border-line-2 text-khaki-dim hover:border-olive hover:text-white"}`}
    >
      <IconBookmark className="size-[1.1rem]" filled={saved} />
    </button>
  );
}

export function SavedCount({ className = "" }: { className?: string }) {
  const n = parseList(useCookie(SAVED_COOKIE)).length;
  if (n === 0) return null;
  return <span className={`inline-flex min-w-5 items-center justify-center bg-signal px-1 font-mono text-[0.7rem] leading-5 text-white ${className}`}>{n}</span>;
}

export function SavedLink({ className }: { className: string }) {
  return (
    <Link href="/saved" className={`relative ${className}`} aria-label="Saved items">
      <IconBookmark />
      <SavedCount className="absolute -top-1.5 -right-1.5" />
    </Link>
  );
}

/** Records a product view so "Recently viewed" can be rendered on later pages. */
export function TrackView({ slug }: { slug: string }) {
  useEffect(() => {
    const list = parseList(read(RECENT_COOKIE)).filter((s) => s !== slug);
    document.cookie = `${RECENT_COOKIE}=${encodeURIComponent([slug, ...list].slice(0, 8).join(","))}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
  }, [slug]);
  return null;
}

export function ShareButton({ title }: { title: string }) {
  const share = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const url = window.location.href;
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      const label = btn.querySelector("span");
      if (label) {
        label.textContent = "Link copied";
        setTimeout(() => (label.textContent = "Share"), 1800);
      }
    } catch {
      /* dismissed */
    }
  };
  return (
    <button type="button" onClick={share} className="btn btn-sm btn-outline min-h-11">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M12 15V3m0 0L7.5 7.500M12 3l4.5 4.500M5 12v8h14v-8" /></svg>
      <span>Share</span>
    </button>
  );
}
