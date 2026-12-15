import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { SoldCard } from "@/components/product-card";
import { soldSelect, soldWhere } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Recently sold",
  description: "Firearms and gear that recently went through the counter at OST Defense in Woburn, Massachusetts. See one you wanted? Ask us to find another.",
  alternates: { canonical: "/sold" },
};

export default async function SoldPage() {
  const sold = await db.product.findMany({ where: soldWhere, select: soldSelect, orderBy: { soldAt: "desc" }, take: 48 });
  return (
    <>
      <PageHero
        eyebrow="The archive"
        title={<>Recently <span className="text-olive">sold.</span></>}
        lead="A record of what has gone through the counter. These pieces have found their owners, but if one is what you were after, tell us and we will look for another."
      />
      <div className="container-x py-10 sm:py-14">
        {sold.length === 0 ? (
          <div className="panel p-8 text-center">
            <p className="display text-2xl">Nothing in the archive yet.</p>
            <p className="mt-2 text-khaki-dim">See what is in the case now.</p>
            <Link href="/catalog" className="btn btn-primary btn-arrow mt-6">Browse the catalog</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {sold.map((p) => (
              <div key={p.id} className="reveal flex"><SoldCard product={p} /></div>
            ))}
          </div>
        )}
        <div className="panel mt-10 flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="display text-2xl">Missed one?</p>
            <p className="mt-1 text-sm text-khaki-dim">Join the First Look list on the homepage to hear about notable arrivals early, or ask us to locate a specific piece.</p>
          </div>
          <Link href="/services/special-order" className="btn btn-primary btn-arrow">Ask us to find it</Link>
        </div>
      </div>
    </>
  );
}
