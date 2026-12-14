import Link from "next/link";
import { ShieldMark } from "@/components/brand";
import { ProductCard } from "@/components/product-card";
import { cardSelect, publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { ADDRESS_ONE_LINE, MAPS_URL, SITE, appUrl } from "@/lib/site";

const STEPS = [
  ["01", "Request", "Find the item and submit a hold request or inquiry. No payment is taken online."],
  ["02", "Confirm", "Staff confirms availability and that the item can lawfully be transferred to you."],
  ["03", "Appear", "Visit the shop in person with your valid Massachusetts license."],
  ["04", "Transfer", "Form 4473, NICS and the state transaction record. Then, and only then, it is yours."],
];

export default async function HomePage() {
  const [settings, featured, categories] = await Promise.all([
    getSettings(),
    db.product.findMany({
      where: { ...publicWhere, featured: true },
      select: cardSelect,
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
    db.category.findMany({
      where: { visible: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } },
    }),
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,#1a1d15_0%,transparent_60%)]" aria-hidden />
        <div className="container-x relative grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="eyebrow">Licensed manufacturer &amp; dealer · Woburn, MA</p>
            <h1 className="display mt-4 text-5xl sm:text-6xl lg:text-7xl">{settings.heroHeadline}</h1>
            <div className="rule-red mt-6" />
            <p className="mt-6 max-w-xl text-lg text-khaki-dim">{settings.heroSubhead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalog" className="btn btn-primary">View inventory</Link>
              <Link href="/transfers" className="btn btn-outline">How transfers work</Link>
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-1 gap-x-8 gap-y-4 border-t border-line pt-6 text-sm sm:grid-cols-3">
              <div>
                <dt className="eyebrow text-xs">License</dt>
                <dd className="mt-1 text-khaki-dim">FFL Type 07</dd>
              </div>
              <div>
                <dt className="eyebrow text-xs">Premises</dt>
                <dd className="mt-1 text-khaki-dim">{SITE.address.city}, Massachusetts</dd>
              </div>
              <div>
                <dt className="eyebrow text-xs">Transfers</dt>
                <dd className="mt-1 text-khaki-dim">In person only</dd>
              </div>
            </dl>
          </div>
          <div className="hidden justify-center lg:flex" aria-hidden>
            <ShieldMark className="h-[26rem] w-auto drop-shadow-[0_0_60px_rgba(143,144,104,0.12)]" />
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-carbon" aria-labelledby="process-h">
        <div className="container-x py-12">
          <h2 id="process-h" className="eyebrow">From request to transfer</h2>
          <ol className="mt-6 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([n, title, body]) => (
              <li key={n} className="bg-carbon p-5">
                <span className="font-mono text-sm text-signal">{n}</span>
                <h3 className="display mt-2 text-2xl">{title}</h3>
                <p className="mt-2 text-sm text-khaki-dim">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-x py-16" aria-labelledby="featured-h">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">In the case now</p>
              <h2 id="featured-h" className="display mt-2 text-4xl">Featured inventory</h2>
            </div>
            <Link href="/catalog" className="link font-display text-lg uppercase tracking-widest">Full catalog →</Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="container-x pb-16" aria-labelledby="cat-h">
        <h2 id="cat-h" className="eyebrow">Browse by category</h2>
        <ul className="mt-5 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id} className="bg-panel">
              <Link href={`/catalog?category=${c.slug}`} className="group flex h-full items-center justify-between gap-4 p-5 hover:bg-panel-2">
                <span>
                  <span className="display block text-2xl group-hover:text-white">{c.name}</span>
                  {c.description && <span className="mt-1 block text-sm text-muted">{c.description}</span>}
                </span>
                <span className="font-mono text-sm text-olive">{String(c._count.products).padStart(2, "0")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-carbon" aria-labelledby="comp-h">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-signal">Compliance</p>
            <h2 id="comp-h" className="display mt-2 text-4xl">No firearm leaves here by mail</h2>
            <div className="rule-red mt-5" />
            <p className="mt-5 text-khaki-dim">
              We do not ship firearms, ammunition or feeding devices to individuals. Every transfer happens across our
              counter, to a properly licensed person, after ATF Form 4473 and an approved NICS background check.
            </p>
            <Link href="/transfers" className="btn btn-outline mt-6">Read the transfer guide</Link>
          </div>
          <ul className="grid gap-px self-start border border-line bg-line sm:grid-cols-2">
            {[
              ["MA Compliant", "Each regulated listing carries a staff-set Massachusetts compliance indicator."],
              ["License required", "LTC or FID as the item requires, verified in person against the physical card."],
              ["Roster aware", "Handgun listings reflect Approved Firearms Roster and Attorney General requirements."],
              ["Restricted items", "LE, agency and dealer-only items are clearly marked and handled by inquiry."],
            ].map(([t, b]) => (
              <li key={t} className="bg-panel p-5">
                <h3 className="display text-xl text-olive">{t}</h3>
                <p className="mt-2 text-sm text-khaki-dim">{b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x py-16" aria-labelledby="loc-h">
        <div className="panel grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="eyebrow">Visit the shop</p>
            <h2 id="loc-h" className="display mt-2 text-4xl">{ADDRESS_ONE_LINE}</h2>
            <p className="mt-4 whitespace-pre-line text-khaki-dim">{settings.hours}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Get directions</a>
            <Link href="/contact" className="btn btn-outline">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
