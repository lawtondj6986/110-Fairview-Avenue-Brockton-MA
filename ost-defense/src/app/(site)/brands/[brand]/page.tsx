import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PageHero } from "@/components/page-hero";
import { ProductCard } from "@/components/product-card";
import { cardSelect, publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";

/** Brand slugs are derived from the manufacturer names on active listings. */
const resolveBrand = cache(async (slug: string) => {
  const brands = await db.product.groupBy({ by: ["manufacturer"], where: publicWhere });
  return brands.find((b) => slugify(b.manufacturer) === slug)?.manufacturer ?? null;
});

type Props = { params: Promise<{ brand: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = await resolveBrand((await params).brand);
  if (!name) return { title: "Not found" };
  return {
    title: `${name} at OST Defense`,
    description: `${name} firearms and gear in stock at OST Defense, Woburn, Massachusetts. In-person transfers only.`,
    alternates: { canonical: `/brands/${slugify(name)}` },
  };
}

export default async function BrandPage({ params }: Props) {
  const name = await resolveBrand((await params).brand);
  if (!name) notFound();
  const products = await db.product.findMany({
    where: { ...publicWhere, manufacturer: name },
    select: cardSelect,
    orderBy: [{ premium: "desc" }, { featured: "desc" }, { name: "asc" }],
  });
  return (
    <>
      <PageHero eyebrow="Brand" title={name} lead={`${products.length} ${products.length === 1 ? "item" : "items"} listed. Subject to prior sale; transfers are completed in person in Woburn.`} />
      <div className="container-x py-10 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
          <Link href="/brands" className="hover:text-khaki">Brands</Link>
          <span className="mx-2 text-line-2">/</span>
          <span className="text-khaki-dim" aria-current="page">{name}</span>
        </nav>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <aside className="panel relative mt-12 overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-1 bg-signal" aria-hidden />
          <div className="flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
            <div className="max-w-2xl">
              <h2 className="display text-3xl">Want a {name} we do not have listed?</h2>
              <p className="mt-2 text-khaki-dim">Tell us the model and configuration. We check it can lawfully be transferred to you, then quote it.</p>
            </div>
            <Link href={`/services/special-order?make=${encodeURIComponent(name)}`} className="btn btn-primary btn-arrow">Special order</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
