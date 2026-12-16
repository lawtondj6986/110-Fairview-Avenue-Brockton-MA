import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";

export const metadata: Metadata = {
  title: "Brands",
  description: "Firearm, optics and accessory manufacturers currently in the case at OST Defense in Woburn, Massachusetts. Do not see a brand? Ask us to source it.",
  alternates: { canonical: "/brands" },
};

export default async function BrandsPage() {
  const brands = await db.product.groupBy({ by: ["manufacturer"], where: publicWhere, _count: { _all: true }, orderBy: { manufacturer: "asc" } });
  return (
    <>
      <PageHero eyebrow="Manufacturers" title="Brands in the case" lead="Everything listed right now, by maker. After a brand that is not here? We can look for it." />
      <div className="container-x py-10 sm:py-12">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {brands.map((b) => (
            <li key={b.manufacturer}>
              <Link href={`/brands/${slugify(b.manufacturer)}`} className="group panel brackets lift flex h-full items-center justify-between gap-3 p-5 hover:border-olive-dim hover:bg-panel-2">
                <span className="display text-xl group-hover:text-white sm:text-2xl">{b.manufacturer}</span>
                <span className="font-mono text-sm text-muted">{String(b._count._all).padStart(2, "0")}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/services/special-order" className="btn btn-primary btn-arrow">Ask us to find a brand</Link>
          <Link href="/catalog" className="btn btn-outline">Full catalog</Link>
        </div>
      </div>
    </>
  );
}
