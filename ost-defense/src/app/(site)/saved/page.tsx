import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { ProductCard } from "@/components/product-card";
import { cardSelect, publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { SAVED_COOKIE, parseList } from "@/lib/lists";

export const metadata: Metadata = { title: "Saved items", robots: { index: false } };

export default async function SavedPage() {
  const slugs = parseList((await cookies()).get(SAVED_COOKIE)?.value);
  const rows = slugs.length ? await db.product.findMany({ where: { ...publicWhere, slug: { in: slugs } }, select: cardSelect }) : [];
  const products = slugs.map((s) => rows.find((r) => r.slug === s)).filter((r) => r !== undefined);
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
          </>
        )}
      </div>
    </>
  );
}
