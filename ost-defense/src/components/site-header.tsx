"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SavedLink } from "./saved";
import { IconClose, IconMenu, IconPhone, IconSearch } from "./icons";

const NAV = [
  { href: "/catalog", label: "Catalog" },
  { href: "/services", label: "Services" },
  { href: "/transfers", label: "Transfers" },
  { href: "/location", label: "Location" },
  { href: "/contact", label: "Contact" },
];

type Props = {
  lockup: React.ReactNode;
  phone: string;
  phoneHref: string;
  account: { label: string; href: string };
  staff: boolean;
};

export function SiteHeader({ lockup, phone, phoneHref, account, staff }: Props) {
  const pathname = usePathname();
  // Panels are keyed to the path they were opened on, so they close on navigation.
  const [panel, setPanel] = useState<{ kind: "menu" | "search"; on: string } | null>(null);
  const open = panel?.on === pathname ? panel.kind : null;
  const toggle = (kind: "menu" | "search") => setPanel(open === kind ? null : { kind, on: pathname });
  const searchRef = useRef<HTMLInputElement>(null);
  const [term, setTerm] = useState("");
  const [hits, setHits] = useState<{ slug: string; name: string; manufacturer: string; category: string; price: string }[]>([]);

  useEffect(() => {
    const q = term.trim();
    if (q.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .then((d) => setHits(d.results ?? []))
        .catch(() => undefined);
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);
  const suggestions = term.trim().length >= 2 ? hits : [];
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open === "search") searchRef.current?.focus();
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass = (href: string) =>
    `relative font-display text-[1.05rem] font-semibold uppercase tracking-[0.14em] transition-colors hover:text-white after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:bg-signal after:transition-all after:duration-200 hover:after:w-full ${
      pathname.startsWith(href) ? "text-khaki after:w-full" : "text-khaki-dim after:w-0"
    }`;
  const iconBtn = "inline-flex size-11 items-center justify-center border border-line-2 text-khaki-dim transition-colors hover:border-olive hover:text-white";

  return (
    <header className={`sticky top-0 z-40 border-b bg-ink/90 backdrop-blur-md transition-shadow duration-300 ${scrolled ? "border-line-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)]" : "border-line"}`}>
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-4">
        {lockup}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={linkClass(n.href)} aria-current={pathname.startsWith(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 lg:gap-3">
          <a href={phoneHref} className="hidden items-center gap-2 font-display text-lg font-semibold tracking-wider text-olive hover:text-khaki 2xl:inline-flex">
            <IconPhone className="size-4" />
            {phone}
          </a>
          <Link href="/services/appointment" className="btn btn-sm btn-primary hidden min-h-11 xl:inline-flex">
            Book a visit
          </Link>
          <button type="button" className={iconBtn} aria-label="Search the catalog" aria-expanded={open === "search"} aria-controls="header-search" onClick={() => toggle("search")}>
            {open === "search" ? <IconClose /> : <IconSearch />}
          </button>
          <SavedLink className={iconBtn.replace("inline-flex", "hidden sm:inline-flex")} />
          {staff && (
            <Link href="/command" className="btn btn-sm btn-primary hidden min-h-11 lg:inline-flex">
              Command
            </Link>
          )}
          <Link href={account.href} className="btn btn-sm btn-outline hidden min-h-11 lg:inline-flex">
            {account.label}
          </Link>
          <button type="button" className={`${iconBtn} lg:hidden`} aria-label={open === "menu" ? "Close menu" : "Open menu"} aria-expanded={open === "menu"} aria-controls="mobile-nav" onClick={() => toggle("menu")}>
            {open === "menu" ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      {open === "search" && (
        <div id="header-search" className="rise border-t border-line bg-carbon">
          <form action="/catalog" method="get" role="search" className="container-x flex gap-2 py-3">
            <label htmlFor="hs-q" className="sr-only">Search the catalog</label>
            <div className="relative flex-1">
              <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" />
              <input ref={searchRef} id="hs-q" name="q" type="search" className="input min-h-12 pl-11 text-lg" placeholder="Search make, model, caliber or SKU" maxLength={80} autoComplete="off" value={term} onChange={(e) => setTerm(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary min-h-12">Search</button>
          </form>
          {suggestions.length > 0 && (
            <ul className="container-x pb-3" aria-label="Suggestions">
              {suggestions.map((h) => (
                <li key={h.slug} className="border-t border-line">
                  <Link href={`/catalog/${h.slug}`} className="group flex items-center justify-between gap-4 py-2.5 hover:bg-panel-2 sm:px-3">
                    <span className="min-w-0">
                      <span className="eyebrow block text-[0.7rem]">{h.manufacturer} · {h.category}</span>
                      <span className="display block truncate text-lg group-hover:text-white">{h.name}</span>
                    </span>
                    <span className="display shrink-0 text-lg text-khaki-dim">{h.price}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {open === "menu" && (
        <nav id="mobile-nav" aria-label="Mobile" className="rise border-t border-line bg-carbon lg:hidden">
          <ul className="container-x flex flex-col py-2">
            {NAV.map((n) => (
              <li key={n.href} className="border-b border-line">
                <Link href={n.href} className="flex items-center justify-between py-3.5 font-display text-xl font-semibold uppercase tracking-[0.14em] text-khaki">
                  {n.label}
                  <span className="text-olive" aria-hidden>→</span>
                </Link>
              </li>
            ))}
            <li className="border-b border-line">
              <Link href="/about" className="flex items-center justify-between py-3.5 font-display text-xl font-semibold uppercase tracking-[0.14em] text-khaki">
                About
                <span className="text-olive" aria-hidden>→</span>
              </Link>
            </li>
            <li className="grid grid-cols-2 gap-3 py-4">
              <Link href="/services/appointment" className="btn btn-primary col-span-2">Book a visit</Link>
              <a href={phoneHref} className="btn btn-outline">
                <IconPhone className="size-4" /> Call
              </a>
              <Link href={account.href} className="btn btn-outline">
                {account.label}
              </Link>
              {staff && (
                <Link href="/command" className="btn btn-outline col-span-2">
                  Command Center
                </Link>
              )}
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
