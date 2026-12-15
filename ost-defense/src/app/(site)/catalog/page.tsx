import type { Metadata } from "next";
import Link from "next/link";
import { AutoSubmitSelect } from "@/components/auto-submit";
import { IconClose, IconSearch } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { type CatalogQuery, PRICE_BANDS, publicWhere, searchCatalog } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Catalog",
  description: "Firearms, ammunition, magazines and accessories at OST Defense in Woburn, MA. Massachusetts compliance indicators on every regulated item. In-person transfers only.",
  alternates: { canonical: "/catalog" },
};

const CLASS_LABELS: Record<string, string> = { FIREARM: "Firearms", AMMUNITION: "Ammunition", MAGAZINE: "Magazines", ACCESSORY: "Accessories" };
const SORT_LABELS: [string, string][] = [
  ["", "Featured"],
  ["new", "Newest"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
];

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" && sp[k] ? (sp[k] as string) : undefined);
  const query: CatalogQuery = { q: one("q"), category: one("category"), cls: one("cls"), ma: one("ma"), stock: one("stock"), sort: one("sort"), price: one("price"), cal: one("cal"), sel: one("sel") };

  const [products, calibers, categories] = await Promise.all([
    searchCatalog(query),
    db.product.groupBy({ by: ["caliber"], where: { ...publicWhere, caliber: { not: null } }, orderBy: { caliber: "asc" } }),
    db.category.findMany({
      where: { visible: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } },
    }),
  ]);
  const activeCategory = categories.find((c) => c.slug === query.category);
  const total = categories.reduce((n, c) => n + c._count.products, 0);

  /** Link to the catalog with some filters changed; undefined removes a filter. */
  const href = (patch: Partial<CatalogQuery>) => {
    const next = { ...query, ...patch };
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, v);
    const qs = params.toString();
    return qs ? `/catalog?${qs}` : "/catalog";
  };

  const active: { label: string; clear: Partial<CatalogQuery> }[] = [
    ...(query.q ? [{ label: `“${query.q}”`, clear: { q: undefined } }] : []),
    ...(activeCategory ? [{ label: activeCategory.name, clear: { category: undefined } }] : []),
    ...(query.cls && CLASS_LABELS[query.cls] ? [{ label: CLASS_LABELS[query.cls]!, clear: { cls: undefined } }] : []),
    ...(query.sel === "1" ? [{ label: "Select collection", clear: { sel: undefined } }] : []),
    ...(PRICE_BANDS.some((b) => b[0] === query.price) ? [{ label: PRICE_BANDS.find((b) => b[0] === query.price)![1], clear: { price: undefined } }] : []),
    ...(query.cal ? [{ label: query.cal, clear: { cal: undefined } }] : []),
    ...(query.ma === "1" ? [{ label: "MA compliant", clear: { ma: undefined } }] : []),
    ...(query.stock === "1" ? [{ label: "In stock", clear: { stock: undefined } }] : []),
  ];

  return (
    <div className="container-x py-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Inventory</p>
          <h1 className="display mt-2 text-5xl sm:text-6xl">{activeCategory?.name ?? "Catalog"}</h1>
          <div className="rule-red mt-4" />
        </div>
        <p className="max-w-md text-sm text-muted">
          Subject to prior sale. Regulated items are never shipped — transfers are completed in person in Woburn.{" "}
          <Link href="/transfers" className="link">How it works</Link>
        </p>
      </header>

      {/* Search + sort. Hidden inputs carry the other filters through a submit. */}
      <form method="get" action="/catalog" role="search" aria-label="Search catalog" className="mt-6 flex flex-col gap-2">
        <div className="flex gap-2">
        {(["category", "cls", "ma", "stock", "sel"] as const).map((k) => query[k] && <input key={k} type="hidden" name={k} value={query[k]} />)}
        <label htmlFor="f-q" className="sr-only">Search</label>
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input id="f-q" name="q" type="search" className="input min-h-13 pl-12 text-lg" defaultValue={query.q} placeholder="Search make, model, caliber or SKU" maxLength={80} autoComplete="off" />
        </div>
          <button type="submit" className="btn btn-primary min-h-13">Search</button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <label htmlFor="f-price" className="sr-only">Price</label>
          <AutoSubmitSelect id="f-price" name="price" className="input" defaultValue={query.price ?? ""}>
            <option value="">Any price</option>
            {PRICE_BANDS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </AutoSubmitSelect>
          <label htmlFor="f-cal" className="sr-only">Caliber</label>
          <AutoSubmitSelect id="f-cal" name="cal" className="input" defaultValue={query.cal ?? ""}>
            <option value="">Any caliber</option>
            {calibers.map((c) => c.caliber && <option key={c.caliber} value={c.caliber}>{c.caliber}</option>)}
          </AutoSubmitSelect>
          <label htmlFor="f-sort" className="sr-only">Sort</label>
          <AutoSubmitSelect id="f-sort" name="sort" className="input col-span-2 sm:col-span-1" defaultValue={query.sort ?? ""}>
            {SORT_LABELS.map(([v, l]) => (
              <option key={v} value={v}>{v ? l : `Sort: ${l}`}</option>
            ))}
          </AutoSubmitSelect>
        </div>
      </form>

      {/* One-tap filters */}
      <nav aria-label="Categories" className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={href({ category: undefined })} className={`chip ${!activeCategory ? "chip-on" : ""}`} aria-current={!activeCategory ? "true" : undefined}>
          All <span className="chip-count">{total}</span>
        </Link>
        {categories.map((c) => (
          <Link key={c.id} href={href({ category: c.slug })} className={`chip ${activeCategory?.id === c.id ? "chip-on" : ""}`} aria-current={activeCategory?.id === c.id ? "true" : undefined}>
            {c.name} <span className="chip-count">{c._count.products}</span>
          </Link>
        ))}
      </nav>
      <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Show only">
        {(
          [
            ["Select collection", "sel"],
            ["Massachusetts compliant", "ma"],
            ["In stock", "stock"],
          ] as const
        ).map(([label, key]) => {
          const on = query[key] === "1";
          return (
            <Link key={key} href={href({ [key]: on ? undefined : "1" })} className={`chip ${on ? "chip-on" : ""}`} role="switch" aria-checked={on}>
              <span className={`size-3 border ${on ? "border-ink bg-ink" : "border-khaki-dim"}`} aria-hidden />
              {label}
            </Link>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
        <p className="font-display text-lg font-semibold uppercase tracking-[0.14em] text-khaki" role="status">
          {products.length} {products.length === 1 ? "item" : "items"}
        </p>
        {active.map((a) => (
          <Link key={a.label} href={href(a.clear)} className="tag tag-neutral gap-1.5 py-1 hover:border-signal hover:text-white" aria-label={`Remove filter ${a.label}`}>
            {a.label} <IconClose className="size-3" />
          </Link>
        ))}
        {active.length > 0 && <Link href="/catalog" className="link text-sm">Clear all</Link>}
      </div>

      <section aria-label="Results" className="mt-5">
        {products.length === 0 ? (
          <div className="panel p-10 text-center">
            <p className="display text-3xl">Nothing matches those filters</p>
            <p className="mx-auto mt-3 max-w-lg text-khaki-dim">
              Inventory changes daily and not everything is listed. We may have it or be able to source it.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/catalog" className="btn btn-primary">Clear filters</Link>
              <Link href="/services/special-order" className="btn btn-outline">Ask us to find it</Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <aside className="panel relative mt-12 overflow-hidden" aria-labelledby="find-h">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="absolute inset-y-0 left-0 w-1 bg-signal" aria-hidden />
        <div className="relative flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
          <div className="max-w-2xl">
            <h2 id="find-h" className="display text-3xl sm:text-4xl">Not in the case? <span className="text-olive">We will find it.</span></h2>
            <p className="mt-2 text-khaki-dim">Tell us the make, model and configuration. We check it can lawfully be transferred to you, then quote it.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/services/special-order" className="btn btn-primary btn-arrow">Special order</Link>
            <Link href="/services/appointment" className="btn btn-outline">Book a visit</Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
