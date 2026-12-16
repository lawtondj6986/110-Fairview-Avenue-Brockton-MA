import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { subscribeAction } from "@/app/(site)/subscribe-actions";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ComplianceBadges, StockBadge } from "@/components/badges";
import { Gallery } from "@/components/gallery";
import { LeadForm } from "@/components/lead-form";
import { IconCheck } from "@/components/icons";
import { ImagePending, ProductCard } from "@/components/product-card";
import { SaveButton, ShareButton, TrackView } from "@/components/saved";
import { VideoEmbed } from "@/components/video-embed";
import { cardSelect, publicWhere, soldWhere } from "@/lib/catalog";
import { RECENT_COOKIE, parseList } from "@/lib/lists";
import { isRegulated, productHoldable, transferNotice } from "@/lib/compliance";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { getCurrentUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { appUrl } from "@/lib/site";

const getProduct = cache((slug: string) =>
  db.product.findFirst({
    where: { ...publicWhere, slug },
    include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
  }),
);

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Not found" };
  const title = `${product.manufacturer} ${product.name}`;
  return {
    title,
    description: product.summary ?? `${title} at OST Defense, Woburn MA. In-person transfer only.`,
    alternates: { canonical: `/catalog/${product.slug}` },
    openGraph: { title, images: [product.images[0] ? `/media/${product.images[0].storageKey}` : `/og/${product.slug}`] },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) {
    // A sold piece keeps its old link alive by sending visitors to the archive.
    const sold = await db.product.findFirst({ where: { ...soldWhere, slug: (await params).slug }, select: { id: true } });
    if (sold) redirect("/sold");
    notFound();
  }
  const [user, settings, related] = await Promise.all([
    getCurrentUser(),
    getSettings(),
    db.product.findMany({
      where: { ...publicWhere, categoryId: product.categoryId, id: { not: product.id } },
      select: cardSelect,
      orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
      take: 4,
    }),
  ]);
  const customer = user?.emailVerifiedAt ? await db.customer.findUnique({ where: { userId: user.id } }) : null;

  const recentSlugs = parseList((await cookies()).get(RECENT_COOKIE)?.value).filter((s) => s !== product.slug).slice(0, 4);
  const recentRows = recentSlugs.length
    ? await db.product.findMany({ where: { ...publicWhere, slug: { in: recentSlugs } }, select: cardSelect })
    : [];
  const recent = recentSlugs.map((s) => recentRows.find((r) => r.slug === s)).filter((r) => r !== undefined);

  const available = product.quantityOnHand - product.quantityReserved;
  const regulated = isRegulated(product.itemClass);
  const notice = transferNotice(product.itemClass);
  const hold = productHoldable({ ...product, available, active: true });
  const fullName = `${product.manufacturer} ${product.name}`;

  const specRows: [string, string][] = [
    ["Manufacturer", product.manufacturer],
    ["Model", product.model ?? ""],
    ["Caliber / Gauge", product.caliber ?? ""],
    ["Action", product.action ?? ""],
    ["Barrel length", product.barrelLength ?? ""],
    ["Capacity", product.capacity ?? ""],
    ["Weight", product.weight ?? ""],
    ["Finish", product.finish ?? ""],
    ["Condition", product.condition],
    ...((Array.isArray(product.specs) ? product.specs : []) as { label?: string; value?: string }[]).map(
      (s): [string, string] => [String(s.label ?? ""), String(s.value ?? "")],
    ),
    ["SKU", product.sku],
    ["UPC", product.upc ?? ""],
  ].filter((r): r is [string, string] => Boolean(r[0] && r[1]));

  const keySpecs = (
    [
      ["Caliber", product.caliber],
      ["Barrel", product.barrelLength],
      ["Capacity", product.capacity],
      ["Weight", product.weight],
    ] as [string, string | null][]
  ).filter((r): r is [string, string] => Boolean(r[1]));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.manufacturer },
    description: product.summary ?? undefined,
    image: product.images.map((i) => appUrl(`/media/${i.storageKey}`)),
    ...(product.priceCents != null
      ? {
          offers: {
            "@type": "Offer",
            price: (product.priceCents / 100).toFixed(2),
            priceCurrency: "USD",
            availability: available > 0 ? "https://schema.org/InStoreOnly" : "https://schema.org/OutOfStock",
            url: appUrl(`/catalog/${product.slug}`),
          },
        }
      : {}),
  };

  return (
    <div className="container-x py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/catalog" className="hover:text-khaki">Catalog</Link>
        <span className="mx-2 text-line-2">/</span>
        <Link href={`/catalog?category=${product.category.slug}`} className="hover:text-khaki">{product.category.name}</Link>
        <span className="mx-2 text-line-2">/</span>
        <span className="text-khaki-dim" aria-current="page">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-x-10 gap-y-8 lg:grid-cols-[1.2fr_1fr] lg:grid-rows-[auto_1fr]">
        <div className="order-1 lg:col-start-1 lg:row-start-1">
          {product.images.length > 0 ? (
            <Gallery images={product.images} name={fullName} />
          ) : (
            <div className="group aspect-[4/3] border border-line"><ImagePending label="Photo on request — ask for images" slug={product.category.slug} /></div>
          )}
        </div>

        <div className="order-3 lg:col-start-1 lg:row-start-2">
          {product.videoUrl && (
            <section aria-labelledby="video-h" className="mb-10">
              <h2 id="video-h" className="eyebrow">Video</h2>
              <div className="mt-3"><VideoEmbed url={product.videoUrl} title={`${fullName} video`} /></div>
            </section>
          )}
          <section aria-labelledby="desc-h">
            <h2 id="desc-h" className="eyebrow">Description</h2>
            <div className="mt-3 space-y-4 whitespace-pre-line text-khaki-dim">{product.description || product.summary}</div>
          </section>

          <section className="mt-10" aria-labelledby="spec-h">
            <h2 id="spec-h" className="eyebrow">Specifications</h2>
            <dl className="mt-3 border-t border-line">
              {specRows.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[10rem_1fr] gap-4 border-b border-line py-2.5 text-sm sm:grid-cols-[14rem_1fr]">
                  <dt className="font-display font-semibold uppercase tracking-[0.12em] text-muted">{label}</dt>
                  <dd className={label === "SKU" || label === "UPC" ? "font-mono" : ""}>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="order-2 space-y-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div>
            <p className="eyebrow flex flex-wrap items-center gap-2">
              {product.manufacturer}
              {product.premium && <Link href="/catalog?sel=1" className="tag tag-solid">Select collection</Link>}
            </p>
            <h1 className="display mt-2 text-4xl sm:text-5xl">{product.name}</h1>
            <div className="rule-red mt-4" />
            {product.summary && <p className="mt-4 text-khaki-dim">{product.summary}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <SaveButton slug={product.slug} name={fullName} variant="full" />
              <ShareButton title={`${fullName} — OST Defense`} />
            </div>
          </div>
          {keySpecs.length > 1 && (
            <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {keySpecs.map(([label, value]) => (
                <div key={label} className="bg-panel px-3 py-3">
                  <dt className="eyebrow text-[0.65rem]">{label}</dt>
                  <dd className="display mt-1 text-lg leading-tight">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-4">
            <div>
              <p className={`display ${product.priceCents == null ? "text-2xl text-khaki-dim" : "text-4xl"}`}>{formatMoney(product.priceCents)}</p>
              {product.priceCents == null && (
                <p className="mt-1 text-sm text-muted">Call <a className="link" href={`tel:+1${settings.phone.replace(/\D/g, "").slice(-10)}`}>{settings.phone}</a></p>
              )}
            </div>
            <StockBadge available={available} />
          </div>

          <a href="#request" className="btn btn-primary btn-lg w-full lg:hidden">
            {hold.allowed ? (regulated ? "Request a hold" : "Reserve for pickup") : "Ask about this item"} ↓
          </a>

          <section aria-labelledby="comp-h" className="panel p-4">
            <h2 id="comp-h" className="eyebrow text-xs">Compliance</h2>
            <div className="mt-3"><ComplianceBadges product={product} /></div>
            {product.complianceNotes && <p className="mt-3 text-sm text-khaki-dim">{product.complianceNotes}</p>}
            <div className="mt-4 border-l-2 border-signal bg-panel-2 px-3 py-3">
              <p className="font-display text-lg font-bold uppercase tracking-[0.12em] text-khaki">{notice.heading}</p>
              <p className="mt-1 text-sm text-khaki-dim">{notice.body}</p>
              <Link href="/transfers" className="link mt-2 inline-block text-sm">Transfer requirements</Link>
            </div>
          </section>

          {available <= 0 && (
            <>
            
            <Link
              href={`/services/special-order?make=${encodeURIComponent(product.manufacturer)}&model=${encodeURIComponent(product.model || product.name)}${product.caliber ? `&caliber=${encodeURIComponent(product.caliber)}` : ""}`}
              className="panel lift flex items-center justify-between gap-4 border-warn/40 p-4 hover:border-warn"
            >
              <span>
                <span className="display block text-xl">Out of stock — want us to find one?</span>
                <span className="mt-1 block text-sm text-khaki-dim">Start a special order with this item already filled in.</span>
              </span>
              <span className="font-display text-2xl text-warn" aria-hidden>→</span>
            </Link>
            <div className="panel p-4">
              <p className="display text-lg">Or hear when this one is back</p>
              <ActionForm action={subscribeAction} replaceOnSuccess successTitle="Noted" className="mt-3 space-y-3">
                <input type="hidden" name="source" value="restock" />
                <input type="hidden" name="item" value={`${product.manufacturer} ${product.name} (${product.sku})`} />
                <div className="hidden" aria-hidden><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                <div className="flex gap-2">
                  <label htmlFor="rs-email" className="sr-only">Email</label>
                  <input id="rs-email" name="email" type="email" className="input" required maxLength={200} autoComplete="email" placeholder="Email address" />
                  <button type="submit" className="btn btn-outline shrink-0">Notify me</button>
                </div>
                <label className="flex gap-3 text-xs text-khaki-dim">
                  <input type="checkbox" name="attestedAge" className="check" required />
                  <span>I am at least 21 and want OST Defense to email me about this item and notable new arrivals. Unsubscribe any time.</span>
                </label>
              </ActionForm>
            </div>
            </>
          )}

          <LeadForm
            productId={product.id}
            regulated={regulated}
            firearm={product.itemClass === "FIREARM"}
            hold={hold.allowed ? { allowed: true } : { allowed: false, reason: hold.reason }}
            defaults={{ name: user?.name ?? "", email: user?.email ?? "", phone: customer?.phone ?? "" }}
            emailLocked={Boolean(user?.emailVerifiedAt)}
          />

          <Link href={`/services/appointment?item=${product.slug}`} className="panel lift flex items-center justify-between gap-4 p-4 hover:border-olive-dim">
            <span>
              <span className="display block text-xl">See it in person first</span>
              <span className="mt-1 block text-sm text-khaki-dim">Request a private appointment and we will have it out for you.</span>
            </span>
            <span className="font-display text-2xl text-olive" aria-hidden>→</span>
          </Link>
          <p className="text-sm text-khaki-dim">
            Have something to trade toward it? <Link href="/services/sell" className="link">Tell us what you have</Link>.
          </p>

          <ul className="space-y-2 text-sm text-khaki-dim">
            {["No payment is taken online", "Staff confirms every request before anything is set aside", "Pick up in person in Woburn, MA"].map((t) => (
              <li key={t} className="flex items-start gap-2"><IconCheck className="mt-0.5 size-4 shrink-0 text-ok" />{t}</li>
            ))}
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-line pt-10" aria-labelledby="rel-h">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="rel-h" className="display text-3xl sm:text-4xl">More {product.category.name.toLowerCase()}</h2>
            <Link href={`/catalog?category=${product.category.slug}`} className="btn btn-outline btn-sm btn-arrow">View all</Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="mt-14 border-t border-line pt-10" aria-labelledby="recent-h">
          <h2 id="recent-h" className="display text-3xl sm:text-4xl">Recently viewed</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
            {recent.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
      <TrackView slug={product.slug} />
    </div>
  );
}
