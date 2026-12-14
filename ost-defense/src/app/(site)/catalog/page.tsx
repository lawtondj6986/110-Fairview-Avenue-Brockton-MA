import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { type CatalogQuery, searchCatalog } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Catalog",
  description: "Firearms, ammunition, magazines and accessories at OST Defense in Woburn, MA. Massachusetts compliance indicators on every regulated item. In-person transfers only.",
  alternates: { canonical: "/catalog" },
};

const CLASS_OPTIONS = [
  ["", "All items"],
  ["FIREARM", "Firearms"],
  ["AMMUNITION", "Ammunition"],
  ["MAGAZINE", "Magazines"],
  ["ACCESSORY", "Accessories"],
];

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const query: CatalogQuery = { q: one("q"), category: one("category"), cls: one("cls"), ma: one("ma"), stock: one("stock"), sort: one("sort") };

  const [products, categories] = await Promise.all([
    searchCatalog(query),
    db.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  const activeCategory = categories.find((c) => c.slug === query.category);
  const filtered = Object.values(query).some(Boolean);

  return (
    <div className="container-x py-10">
      <header>
        <p className="eyebrow">Inventory</p>
        <h1 className="display mt-2 text-5xl">{activeCategory?.name ?? "Catalog"}</h1>
        <div className="rule-red mt-4" />
        <p className="mt-4 max-w-3xl text-sm text-khaki-dim">
          Listings are subject to prior sale. Firearms, ammunition and feeding devices are never shipped — transfers are
          completed in person in Woburn, MA to properly licensed customers.{" "}
          <Link href="/transfers" className="link">How it works</Link>
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside>
          <form method="get" action="/catalog" className="panel space-y-5 p-4" role="search" aria-label="Filter catalog">
            <div>
              <label className="label" htmlFor="f-q">Search</label>
              <input id="f-q" name="q" type="search" className="input" defaultValue={query.q} placeholder="Make, model, caliber, SKU" maxLength={80} />
            </div>
            <div>
              <label className="label" htmlFor="f-cat">Category</label>
              <select id="f-cat" name="category" className="input" defaultValue={query.category ?? ""}>
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-cls">Item type</label>
              <select id="f-cls" name="cls" className="input" defaultValue={query.cls ?? ""}>
                {CLASS_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            <fieldset className="space-y-2">
              <legend className="label">Show only</legend>
              <label className="flex items-center gap-3 text-sm text-khaki-dim">
                <input type="checkbox" name="ma" value="1" defaultChecked={query.ma === "1"} className="check mt-0" />
                Massachusetts compliant
              </label>
              <label className="flex items-center gap-3 text-sm text-khaki-dim">
                <input type="checkbox" name="stock" value="1" defaultChecked={query.stock === "1"} className="check mt-0" />
                In stock
              </label>
            </fieldset>
            <div>
              <label className="label" htmlFor="f-sort">Sort</label>
              <select id="f-sort" name="sort" className="input" defaultValue={query.sort ?? ""}>
                <option value="">Featured</option>
                <option value="new">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary btn-sm flex-1">Apply</button>
              {filtered && <Link href="/catalog" className="btn btn-outline btn-sm">Reset</Link>}
            </div>
          </form>
        </aside>

        <section aria-label="Results">
          <p className="mb-4 text-sm text-muted" role="status">
            {products.length} {products.length === 1 ? "item" : "items"}
          </p>
          {products.length === 0 ? (
            <div className="panel p-10 text-center">
              <p className="display text-2xl">Nothing matches those filters</p>
              <p className="mt-2 text-khaki-dim">
                Inventory changes daily and not everything is listed. <Link href="/contact" className="link">Ask us</Link> — we
                may have it or be able to source it.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
