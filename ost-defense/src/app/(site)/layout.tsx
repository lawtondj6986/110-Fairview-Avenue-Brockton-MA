import { cookies } from "next/headers";
import { Spotlight } from "@/components/spotlight";
import Link from "next/link";
import { AgeGate } from "@/components/age-gate";
import { Lockup, ShieldMark } from "@/components/brand";
import { MobileBar } from "@/components/mobile-bar";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser, isStaff } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { ADDRESS_ONE_LINE, MAPS_URL, SITE } from "@/lib/site";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, settings, cookieStore] = await Promise.all([getCurrentUser(), getSettings(), cookies()]);
  const ageConfirmed = cookieStore.get("ost_age")?.value === "1";
  const phoneHref = `tel:+1${settings.phone.replace(/\D/g, "").slice(-10)}`;

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-olive focus:p-2 focus:text-ink">
        Skip to content
      </a>
      <div className="border-b border-line bg-carbon">
        <div className="container-x flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5 text-xs tracking-wide text-muted">
          <p className="hidden sm:block">
            <span className="text-olive">FFL Type 07</span> · Woburn, Massachusetts
          </p>
          <p className="text-khaki-dim">
            <span className="mr-2 inline-block h-px w-4 bg-signal align-middle" aria-hidden />
            Firearms are never shipped to individuals. In-person transfers only.
          </p>
        </div>
      </div>
      {settings.announcement && (
        <div className="border-b border-signal-dim bg-panel-2">
          <p className="container-x py-2 text-center text-sm text-khaki">{settings.announcement}</p>
        </div>
      )}
      <SiteHeader
        lockup={<Lockup />}
        phone={settings.phone}
        phoneHref={phoneHref}
        staff={isStaff(user)}
        account={user ? { label: "My Account", href: "/account" } : { label: "Sign in", href: "/login" }}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="relative mt-20 overflow-hidden border-t border-line bg-carbon pb-16 lg:pb-0">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-signal/60 to-transparent" aria-hidden />
        <div className="container-x grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <ShieldMark className="h-12 w-auto" />
              <div>
                <p className="display text-xl tracking-[0.12em] text-olive">OST Defense</p>
                <div className="mt-1 h-0.5 bg-signal" />
              </div>
            </div>
            <p className="mt-4 text-sm text-muted">
              Licensed firearms manufacturer and dealer. {SITE.fflType.split(" — ")[0]}.
            </p>
          </div>
          <div>
            <p className="eyebrow text-xs">Visit</p>
            <address className="mt-3 text-sm not-italic text-khaki-dim">
              {SITE.address.street}
              <br />
              {SITE.address.city}, {SITE.address.state} {SITE.address.zip}
              <br />
              <a href={phoneHref} className="link mt-2 inline-block">
                {settings.phone}
              </a>
              <br />
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="link">
                Directions
              </a>
            </address>
            <p className="mt-3 text-sm whitespace-pre-line text-muted">{settings.hours}</p>
          </div>
          <nav aria-label="Footer">
            <p className="eyebrow text-xs">Site</p>
            <ul className="mt-3 space-y-2 text-sm text-khaki-dim">
              {[
                ["/catalog", "Catalog"],
                ["/brands", "Brands"],
                ["/services", "Services"],
                ["/services/appointment", "Book an appointment"],
                ["/services/special-order", "Special orders"],
                ["/services/sell", "Sell, trade or consign"],
                ["/sold", "Recently sold"],
                ["/transfers", "Transfers & Compliance"],
                ["/about", "About"],
                ["/location", "Location & Hours"],
                ["/contact", "Contact"],
                ["/account", "My Account"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href!} className="hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Legal">
            <p className="eyebrow text-xs">Legal</p>
            <ul className="mt-3 space-y-2 text-sm text-khaki-dim">
              <li><Link href="/legal/terms" className="hover:text-white">Terms of Use</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-white">Privacy & Data Retention</Link></li>
              <li><Link href="/transfers" className="hover:text-white">Massachusetts Compliance</Link></li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-line">
          <div className="container-x space-y-2 py-6 text-xs leading-relaxed text-muted">
            <p>
              All firearm transfers are conducted in person at {ADDRESS_ONE_LINE}, in compliance with federal and
              Massachusetts law, including verification of a valid Massachusetts license, ATF Form 4473 and a NICS
              background check. No firearm, ammunition or feeding device is shipped to an individual. Online hold
              requests are not sales. Listings are subject to prior sale and to compliance review; we reserve the
              right to decline any transaction.
            </p>
            <p>
              © {new Date().getFullYear()} {SITE.legalName}. FFL {SITE.fflNumberMasked}.
            </p>
          </div>
        </div>
        <p className="outline-text sheen pointer-events-none -mb-[0.1em] text-center font-display text-[16.5vw] leading-[0.85] font-bold tracking-wide whitespace-nowrap uppercase select-none" aria-hidden>
          OST Defense
        </p>
      </footer>
      <div className="scroll-progress" aria-hidden />
      <Spotlight />
      <MobileBar phoneHref={phoneHref} mapsUrl={MAPS_URL} accountHref={user ? "/account" : "/login"} />
      {!ageConfirmed && <AgeGate />}
    </>
  );
}
