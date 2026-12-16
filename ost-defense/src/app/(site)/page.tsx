import type { Metadata } from "next";
import Link from "next/link";
import { ShieldMark } from "@/components/brand";
import { IconCheck, IconClock, IconPhone, IconPin, IconSearch, IconShield, ItemGlyph } from "@/components/icons";
import { ProductCard, SoldCard } from "@/components/product-card";
import { cardSelect, publicWhere, soldSelect, soldWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { VideoEmbed } from "@/components/video-embed";
import { slugify } from "@/lib/format";
import { FirstLook } from "@/components/first-look";
import { SERVICES } from "@/lib/services";
import Image from "next/image";
import { getHeroImageKey, getSettings } from "@/lib/settings";
import { ADDRESS_ONE_LINE, MAPS_URL, SITE, appUrl } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const STEPS = [
  ["01", "Request", "Find the item and submit a hold request or inquiry. No payment is taken online."],
  ["02", "Confirm", "Staff confirms availability and that the item can lawfully be transferred to you."],
  ["03", "Appear", "Visit the shop in person with your valid Massachusetts license."],
  ["04", "Transfer", "Form 4473, NICS and the state transaction record. Then, and only then, it is yours."],
];

const CREDENTIALS: [string, string][] = [
  ["07", "Licensed manufacturer and dealer"],
  ["1 : 1", "Private appointments at the counter"],
  ["MA", "Compliance checked on every listing"],
  ["0", "Firearms shipped to individuals"],
];

const STANDARD: [string, string][] = [
  ["Chosen, not stocked", "We would rather show you a short case of pieces we stand behind than a long wall of whatever shipped."],
  ["Straight answers", "What is lawful for you in Massachusetts, what it costs and how long it takes. Before you drive here, not after."],
  ["Done by the book", "Every firearm is transferred in person with the paperwork and background check the law requires. No exceptions."],
];

const TICKER = [
  "FFL Type 07 manufacturer & dealer",
  "In-person transfers only",
  "Massachusetts compliance on every listing",
  "No payment taken online",
  "Form 4473 + NICS on every firearm",
  "Woburn, Massachusetts",
];

const FAQ = [
  [
    "Can you ship a firearm or ammunition to me?",
    "No. We never ship firearms, ammunition or feeding devices to individuals. Every transfer is completed in person at our Woburn counter.",
  ],
  [
    "Is a hold request a purchase?",
    "No. A hold request asks us to set an item aside. No payment is taken online, and the item is only transferred after staff confirms it can lawfully go to you and you complete the paperwork in person.",
  ],
  [
    "What do I need to bring?",
    "Your valid Massachusetts license (LTC or FID, as the item requires) and matching government photo identification. Firearm transfers also require ATF Form 4473 and an approved NICS background check at the counter.",
  ],
  [
    "What do the compliance tags on a listing mean?",
    "Each regulated listing shows a staff-set Massachusetts compliance indicator and the license it requires. Restricted items are clearly marked and are handled by inquiry only.",
  ],
  [
    "I don't see what I'm looking for.",
    "Inventory changes daily and not everything is listed. Send an inquiry or call the shop and we will tell you what we have or can source.",
  ],
];

export default async function HomePage() {
  const [settings, heroKey, featured, categories, arrivals, select, brands, sold] = await Promise.all([
    getSettings(),
    getHeroImageKey(),
    db.product.findMany({
      where: { ...publicWhere, featured: true },
      select: cardSelect,
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    db.category.findMany({
      where: { visible: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } },
    }),
    db.product.findMany({ where: { ...publicWhere, featured: false, premium: false }, select: cardSelect, orderBy: { createdAt: "desc" }, take: 4 }),
    db.product.findMany({ where: { ...publicWhere, premium: true }, select: cardSelect, orderBy: [{ priceCents: { sort: "desc", nulls: "first" } }], take: 4 }),
    db.product.groupBy({ by: ["manufacturer"], where: publicWhere, _count: { _all: true }, orderBy: { manufacturer: "asc" } }),
    db.product.findMany({ where: soldWhere, select: soldSelect, orderBy: { soldAt: "desc" }, take: 4 }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: SITE.name,
    url: appUrl(),
    telephone: settings.phone,
    image: appUrl("/brand/ost-defense-lockup.jpg"),
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.state,
      postalCode: SITE.address.zip,
      addressCountry: "US",
    },
  };

  const phoneHref = `tel:+1${settings.phone.replace(/\D/g, "").slice(-10)}`;
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  const sentences = settings.heroHeadline.split(/(?<=[.!?])\s+/);
  const lead = sentences.length > 1 ? sentences.slice(0, -1).join(" ") : settings.heroHeadline;
  const accent = sentences.length > 1 ? sentences.at(-1) : null;
  const inStock = categories.reduce((n, c) => n + c._count.products, 0);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line">
        {heroKey ? (
          <>
            <Image src={`/media/${heroKey}`} alt="" fill priority sizes="100vw" className="object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/25" aria-hidden />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" aria-hidden />
          </>
        ) : (
          <>
            <div className="keylight pointer-events-none absolute inset-0" aria-hidden />
            <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
          </>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-signal/70 to-transparent" aria-hidden />
        <div className="container-x relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.35fr_1fr] lg:py-24">
          <div>
            <p className="rise eyebrow flex items-center gap-3">
              <span className="pulse-dot size-2 rounded-full bg-signal" aria-hidden />
              Licensed manufacturer &amp; dealer · Woburn, MA
            </p>
            <h1 className="rise display mt-5 text-[2.9rem] leading-[0.95] sm:text-7xl lg:text-[5.25rem] xl:text-[6rem]" style={{ "--i": 1 } as React.CSSProperties}>
              <span className="metal block">{lead}</span>
              {accent && <span className="metal-olive block">{accent}</span>}
            </h1>
            <div className="rise rule-red mt-7 w-24" style={{ "--i": 2 } as React.CSSProperties} />
            <p className="rise mt-6 max-w-xl text-lg text-khaki-dim sm:text-xl" style={{ "--i": 2 } as React.CSSProperties}>{settings.heroSubhead}</p>

            <form action="/catalog" method="get" role="search" className="rise mt-8 flex max-w-xl" style={{ "--i": 3 } as React.CSSProperties}>
              <label htmlFor="hero-q" className="sr-only">Search inventory</label>
              <div className="relative flex-1">
                <IconSearch className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
                <input id="hero-q" name="q" type="search" maxLength={80} autoComplete="off" placeholder="Search make, model or caliber" className="input min-h-14 border-r-0 border-line-2 bg-ink/80 pl-12 text-lg backdrop-blur" />
              </div>
              <button type="submit" className="btn btn-primary min-h-14 px-6">Search</button>
            </form>

            <div className="rise mt-5 flex flex-wrap gap-3" style={{ "--i": 4 } as React.CSSProperties}>
              <Link href="/catalog" className="btn btn-outline btn-arrow">Browse all {inStock > 0 ? `${inStock} items` : "inventory"}</Link>
              <Link href="/services/appointment" className="btn btn-outline">Book a private visit</Link>
            </div>

            <dl className="rise mt-10 grid max-w-xl grid-cols-2 border-t border-line sm:grid-cols-4" style={{ "--i": 5 } as React.CSSProperties}>
              {CREDENTIALS.map(([k, v]) => (
                <div key={v} className="border-line py-4 pr-4 sm:border-l sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
                  <dd className="display text-3xl text-khaki">{k}</dd>
                  <dt className="mt-1 text-xs leading-snug text-muted">{v}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className={`rise relative hidden justify-center ${heroKey ? "" : "lg:flex"}`} style={{ "--i": 3 } as React.CSSProperties} aria-hidden>
            <svg viewBox="0 0 400 400" className="absolute top-1/2 left-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 text-olive-deep">
              <g className="spin-slow" fill="none" stroke="currentColor">
                <circle cx="200" cy="200" r="190" strokeWidth="1" strokeDasharray="2 10" />
                <circle cx="200" cy="200" r="168" strokeWidth="1" opacity=".5" />
                <path d="M200 4v26M200 370v26M4 200h26M370 200h26" strokeWidth="2" />
              </g>
            </svg>
            <ShieldMark className="relative h-[25rem] w-auto drop-shadow-[0_0_70px_rgba(143,144,104,0.18)]" />
          </div>
        </div>
      </section>

      {/* ── Ticker ───────────────────────────────────────────────────── */}
      <div className="ticker overflow-hidden border-b border-line bg-carbon py-3" aria-label="Shop facts">
        <ul className="ticker-track flex w-max">
          {[...TICKER, ...TICKER].map((t, i) => (
            <li key={i} aria-hidden={i >= TICKER.length} className="flex items-center font-display text-base font-semibold uppercase tracking-[0.2em] whitespace-nowrap text-khaki-dim">
              <span className="mx-6 inline-block h-px w-6 bg-signal" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* ── Select collection ────────────────────────────────────────── */}
      {select.length > 0 && (
        <section className="relative overflow-hidden border-b border-line bg-carbon" aria-labelledby="select-h">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,#23261b_0%,transparent_55%)]" aria-hidden />
          <div className="container-x relative py-14 sm:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow flex items-center gap-3"><span className="inline-block h-px w-8 bg-signal" aria-hidden />Hand-picked by the counter</p>
                <h2 id="select-h" className="display mt-2 text-4xl sm:text-6xl">The Select <span className="text-olive">collection</span></h2>
                <p className="mt-3 max-w-xl text-khaki-dim">The finest pieces in the shop right now. Best seen in person.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/catalog?sel=1" className="btn btn-primary btn-arrow">View the collection</Link>
                <Link href="/services/appointment" className="btn btn-outline">Book a private visit</Link>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
              {select.map((p) => (
                <div key={p.id} className="reveal flex [&>article]:w-full"><ProductCard product={p} /></div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Categories ───────────────────────────────────────────────── */}
      <section className="container-x pt-14 sm:pt-16" aria-labelledby="cat-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Shop the counter</p>
            <h2 id="cat-h" className="display mt-2 text-4xl sm:text-5xl">Browse by category</h2>
          </div>
          <Link href="/catalog" className="link font-display text-lg uppercase tracking-widest">Full catalog →</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id} className="reveal">
              <Link href={`/catalog?category=${c.slug}`} className="group panel brackets lift flex h-full flex-col justify-between gap-5 p-4 hover:border-olive-dim hover:bg-panel-2 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <ItemGlyph slug={c.slug} className="h-10 w-auto text-olive-dim transition-colors group-hover:text-olive sm:h-14" />
                  <span className="font-mono text-xs text-muted sm:text-sm">{String(c._count.products).padStart(2, "0")}</span>
                </div>
                <div>
                  <span className="display block text-xl group-hover:text-white sm:text-3xl">{c.name}</span>
                  {c.description && <span className="mt-1.5 hidden text-sm text-muted sm:block">{c.description}</span>}
                  <span className="mt-3 inline-block font-display text-sm font-semibold uppercase tracking-[0.16em] text-olive transition-transform group-hover:translate-x-1">Shop →</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Featured ─────────────────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="container-x py-14 sm:py-16" aria-labelledby="featured-h">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">In the case now</p>
              <h2 id="featured-h" className="display mt-2 text-4xl sm:text-5xl">Featured inventory</h2>
            </div>
            <Link href="/catalog" className="btn btn-outline btn-sm btn-arrow">View all</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
            {featured.map((p) => (
              <div key={p.id} className="reveal flex">
                <div className="flex w-full [&>article]:w-full"><ProductCard product={p} /></div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Brands ───────────────────────────────────────────────────── */}
      {brands.length > 1 && (
        <section className="container-x pb-14 sm:pb-16" aria-labelledby="brands-h">
          <h2 id="brands-h" className="eyebrow">Shop by manufacturer</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {brands.map((b) => (
              <li key={b.manufacturer}>
                <Link href={`/brands/${slugify(b.manufacturer)}`} className="chip">
                  {b.manufacturer} <span className="chip-count">{b._count._all}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── New arrivals ─────────────────────────────────────────────── */}
      {arrivals.length > 0 && (
        <section className="container-x pb-14 sm:pb-16" aria-labelledby="new-h">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Just listed</p>
              <h2 id="new-h" className="display mt-2 text-4xl sm:text-5xl">New arrivals</h2>
            </div>
            <Link href="/catalog?sort=new" className="btn btn-outline btn-sm btn-arrow">Newest first</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
            {arrivals.map((p) => (
              <div key={p.id} className="reveal flex [&>article]:w-full"><ProductCard product={p} /></div>
            ))}
          </div>
        </section>
      )}

      {/* ── Recently sold ────────────────────────────────────────────── */}
      {sold.length > 0 && (
        <section className="container-x pb-14 sm:pb-16" aria-labelledby="sold-h">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Through the counter</p>
              <h2 id="sold-h" className="display mt-2 text-4xl sm:text-5xl">Recently sold</h2>
            </div>
            <Link href="/sold" className="btn btn-outline btn-sm btn-arrow">See the archive</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
            {sold.map((p) => (
              <div key={p.id} className="reveal flex"><SoldCard product={p} /></div>
            ))}
          </div>
        </section>
      )}

      {/* ── Video ────────────────────────────────────────────────────── */}
      {settings.featureVideoUrl && (
        <section className="container-x pb-14 sm:pb-16" aria-labelledby="video-h">
          <p className="eyebrow">From the shop</p>
          <h2 id="video-h" className="display mt-2 text-4xl sm:text-5xl">See it for yourself</h2>
          <div className="mt-8 max-w-5xl"><VideoEmbed url={settings.featureVideoUrl} title="OST Defense video" /></div>
        </section>
      )}

      {/* ── Statement ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-t border-line" aria-labelledby="stmt-h">
        <div className="keylight pointer-events-none absolute inset-0 -scale-x-100 opacity-70" aria-hidden />
        <div className="container-x relative py-16 sm:py-24">
          <p className="eyebrow flex items-center gap-3"><span className="inline-block h-px w-8 bg-signal" aria-hidden />The standard here</p>
          <h2 id="stmt-h" className="reveal display mt-5 max-w-5xl text-4xl leading-[0.98] sm:text-6xl lg:text-7xl">
            <span className="metal">Not a checkout page.</span>{" "}
            <span className="metal-olive">A counter, a conversation and a firearm you are certain about.</span>
          </h2>
          <div className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
            {STANDARD.map(([t, b]) => (
              <div key={t} className="reveal">
                <h3 className="display text-xl">{t}</h3>
                <p className="mt-2 text-sm text-khaki-dim">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services ─────────────────────────────────────────────────── */}
      <section className="border-t border-line" aria-labelledby="svc-h">
        <div className="container-x py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Beyond the case</p>
              <h2 id="svc-h" className="display mt-2 text-4xl sm:text-5xl">Service for serious buyers</h2>
            </div>
            <Link href="/services" className="btn btn-outline btn-sm btn-arrow">All services</Link>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {SERVICES.map((s) => (
              <li key={s.slug} className="reveal">
                <Link href={s.href} className="group panel brackets lift flex h-full flex-col p-6 hover:border-olive-dim hover:bg-panel-2">
                  <span className="eyebrow text-xs">{s.eyebrow}</span>
                  <span className="display mt-3 text-3xl group-hover:text-white">{s.title}</span>
                  <span className="mt-3 text-sm text-khaki-dim">{s.blurb}</span>
                  <span className="mt-5 font-display text-sm font-semibold uppercase tracking-[0.16em] text-olive transition-transform group-hover:translate-x-1">{s.cta} →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Process ──────────────────────────────────────────────────── */}
      <section className="border-y border-line bg-carbon" aria-labelledby="process-h">
        <div className="container-x py-14 sm:py-16">
          <p className="eyebrow">How it works</p>
          <h2 id="process-h" className="display mt-2 text-4xl sm:text-5xl">From request to transfer</h2>
          <ol className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([n, title, body], i) => (
              <li key={n} className="reveal relative border-t-2 border-line-2 pt-5">
                <span className="absolute -top-0.5 left-0 h-0.5 w-12 bg-signal" aria-hidden />
                <span className="display block text-6xl text-olive-deep">{n}</span>
                <h3 className="display mt-3 text-2xl">{title}</h3>
                <p className="mt-2 text-sm text-khaki-dim">{body}</p>
                {i < STEPS.length - 1 && <span className="absolute top-4 right-0 hidden font-display text-2xl text-line-2 lg:block" aria-hidden>→</span>}
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6 text-sm text-khaki-dim">
            {["No payment taken online", "Hold requests are free and are not a sale", "Staff reviews every request"].map((t) => (
              <span key={t} className="flex items-center gap-2"><IconCheck className="size-4 text-ok" />{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Compliance ───────────────────────────────────────────────── */}
      <section aria-labelledby="comp-h">
        <div className="container-x grid gap-10 py-14 sm:py-16 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-signal">Compliance</p>
            <h2 id="comp-h" className="display mt-2 text-4xl sm:text-5xl">No firearm leaves here by mail</h2>
            <div className="rule-red mt-5" />
            <p className="mt-5 text-lg text-khaki-dim">
              We do not ship firearms, ammunition or feeding devices to individuals. Every transfer happens across our
              counter, to a properly licensed person, after ATF Form 4473 and an approved NICS background check.
            </p>
            <Link href="/transfers" className="btn btn-outline btn-arrow mt-6">Read the transfer guide</Link>
          </div>
          <ul className="grid gap-3 self-start sm:grid-cols-2">
            {[
              ["MA Compliant", "Each regulated listing carries a staff-set Massachusetts compliance indicator."],
              ["License required", "LTC or FID as the item requires, verified in person against the physical card."],
              ["Roster aware", "Handgun listings reflect Approved Firearms Roster and Attorney General requirements."],
              ["Restricted items", "LE, agency and dealer-only items are clearly marked and handled by inquiry."],
            ].map(([t, b]) => (
              <li key={t} className="reveal panel p-5">
                <IconShield className="size-6 text-olive" />
                <h3 className="display mt-3 text-xl">{t}</h3>
                <p className="mt-2 text-sm text-khaki-dim">{b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section className="border-y border-line bg-carbon" aria-labelledby="faq-h">
        <div className="container-x grid gap-8 py-14 sm:py-16 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="eyebrow">Before you visit</p>
            <h2 id="faq-h" className="display mt-2 text-4xl sm:text-5xl">Common questions</h2>
            <p className="mt-4 text-khaki-dim">
              Not answered here? <Link href="/contact" className="link">Send us a message</Link> or call{" "}
              <a href={phoneHref} className="link whitespace-nowrap">{settings.phone}</a>.
            </p>
          </div>
          <div className="border-t border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-xl font-semibold uppercase tracking-[0.08em] text-khaki transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="shrink-0 text-2xl leading-none text-olive transition-transform duration-200 group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="pb-5 pr-8 text-khaki-dim">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FirstLook source="home" />

      {/* ── Visit ────────────────────────────────────────────────────── */}
      <section className="container-x py-14 sm:py-16" aria-labelledby="loc-h">
        <div className="panel relative overflow-hidden">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
          <div className="absolute inset-y-0 left-0 w-1 bg-signal" aria-hidden />
          <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <p className="eyebrow">Visit the shop</p>
              <h2 id="loc-h" className="display mt-2 text-4xl sm:text-5xl">{SITE.address.street}<span className="block text-olive">{SITE.address.city}, {SITE.address.state} {SITE.address.zip}</span></h2>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-arrow">Get directions</a>
                <a href={phoneHref} className="btn btn-outline"><IconPhone className="size-4" />{settings.phone}</a>
                <Link href="/contact" className="btn btn-outline">Message us</Link>
              </div>
            </div>
            <dl className="grid gap-5 border-t border-line pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div className="flex gap-3">
                <IconClock className="mt-0.5 size-5 shrink-0 text-olive" />
                <div>
                  <dt className="eyebrow text-xs">Hours</dt>
                  <dd className="mt-1 whitespace-pre-line text-khaki-dim">{settings.hours}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <IconPin className="mt-0.5 size-5 shrink-0 text-olive" />
                <div>
                  <dt className="eyebrow text-xs">Address</dt>
                  <dd className="mt-1 text-khaki-dim">{ADDRESS_ONE_LINE}</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
