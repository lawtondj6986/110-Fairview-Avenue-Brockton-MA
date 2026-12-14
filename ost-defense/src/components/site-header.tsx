"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/catalog", label: "Catalog" },
  { href: "/transfers", label: "Transfers & Compliance" },
  { href: "/about", label: "About" },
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
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname; // closes automatically on navigation

  const linkClass = (href: string) =>
    `font-display text-[1.05rem] font-semibold uppercase tracking-[0.14em] transition-colors hover:text-white ${
      pathname.startsWith(href) ? "text-khaki" : "text-khaki-dim"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/95 backdrop-blur">
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        {lockup}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={linkClass(n.href)} aria-current={pathname.startsWith(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-4 lg:flex">
          <a href={phoneHref} className="font-display text-lg font-semibold tracking-wider text-olive hover:text-khaki">
            {phone}
          </a>
          {staff && (
            <Link href="/command" className="btn btn-sm btn-primary">
              Command
            </Link>
          )}
          <Link href={account.href} className="btn btn-sm btn-outline">
            {account.label}
          </Link>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-carbon lg:hidden">
          <ul className="container-x flex flex-col py-2">
            {NAV.map((n) => (
              <li key={n.href} className="border-b border-line">
                <Link href={n.href} className={`block py-3 ${linkClass(n.href)}`}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="flex flex-wrap items-center gap-3 py-4">
              <a href={phoneHref} className="btn btn-sm btn-primary">
                Call {phone}
              </a>
              <Link href={account.href} className="btn btn-sm btn-outline">
                {account.label}
              </Link>
              {staff && (
                <Link href="/command" className="btn btn-sm btn-outline">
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
