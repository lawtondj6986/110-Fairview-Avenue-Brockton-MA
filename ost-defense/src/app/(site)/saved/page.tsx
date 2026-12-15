import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ComplianceBadges } from "@/components/badges";
import { PageHero } from "@/components/page-hero";
import { ProductCard } from "@/components/product-card";
import { cardSelect, publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { SAVED_COOKIE, parseList } from "@/lib/lists";

export const metadata: Metadata = { title: "Saved items", robots: { index: false } };

export default async function SavedPage() {
  const slugs = parseList((await cookies()).get(SAVED_COOKIE)?.value);
  const rows = slugs.length ? await db.product.findMany({ where: { ...publicWhere, slug: { in: slugs } }, select: cardSelect }) : [];
  const products = slugs.map((s) => rows.find((r) => r.slug === s)).filter((r) => r !== undefined);
  const specs = products.length > 1
    ? await db.product.findMany({
        where: { id: { in: products.map((p) => p.id) } },
        select: { id: true, condition: true, action: true, barrelLength: true, capacity: true, weight: true, finish: true },
      })
    : [];
  const spec = (id: string) => specs.find((x) => x.id === id);
  const ROWS: [string, (p: (typeof products)[number]) => string | null | undefined][] = [
    ["Price", (p) => formatMoney(p.priceCents)],
    ["Category", (p) => p.category.name],
    ["Caliber / gauge", (p) => p.caliber],
    ["Action", (p) => spec(p.id)?.action],
    ["Barrel", (p) => spec(p.id)?.barrelLength],
    ["Capacity", (p) => spec(p.id)?.capacity],
    ["Weight", (p) => spec(p.id)?.weight],
    ["Finish", (p) => spec(p.id)?.finish],
    ["Condition", (p) => spec(p.id)?.condition],
    ["Availability", (p) => (p.quantityOnHand - p.quantityReserved > 0 ? "In stock" : "Out of stock")],
  ];
  const compareRows = ROWS.filter(([, get]) => products.some((p) => get(p)));
  return (
    <>
      <PageHero
        eyebrow="Your shortlist"
        title="Saved items"
        lead="Items you bookmark are kept on this device so you can compare them or bring the list to the counter. Saving an item does not hold it."
      />
      <div className="container-x py-10 sm:py-12">
        {products.length === 0 ? (
          <div className="panel p-10 text-center">
            <p className="display text-3xl">Nothing saved yet</p>
            <p className="mx-auto mt-3 max-w-md text-khaki-dim">Tap the bookmark on any item to add it here.</p>
            <Link href="/catalog" className="btn btn-primary btn-arrow mt-6">Browse catalog</Link>
          </div>
        ) : (
          <>
            <p className="font-display text-lg font-semibold uppercase tracking-[0.14em]" role="status">
              {products.length} {products.length === 1 ? "item" : "items"}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>

            {products.length > 1 && (
              <section className="mt-14" aria-labelledby="cmp-h">
                <p className="eyebrow">Side by side</p>
                <h2 id="cmp-h" className="display mt-2 text-3xl sm:text-4xl">Compare</h2>
                <div className="panel mt-6 overflow-x-auto">
                  <table className="w-full min-w-[40rem] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-line">
                        <th scope="col" className="th w-40">Spec</th>
                        {products.map((p) => (
                          <th key={p.id} scope="col" className="px-3 py-3 text-left align-bottom">
                            <span className="eyebrow block text-[0.7rem]">{p.manufacturer}</span>
                            <Link href={`/catalog/${p.slug}`} className="display text-lg hover:text-white">{p.name}</Link>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {compareRows.map(([label, get]) => (
                        <tr key={label} className="border-b border-line last:border-0">
                          <th scope="row" className="th">{label}</th>
                          {products.map((p) => (
                            <td key={p.id} className={`td ${label === "Price" ? "display text-lg" : "text-khaki-dim"}`}>{get(p) || "—"}</td>
                          ))}
                        </tr>
                      ))}
                      <tr>
                        <th scope="row" className="th">Compliance</th>
                        {products.map((p) => (
                          <td key={p.id} className="td"><ComplianceBadges product={p} /></td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
