import type { MetadataRoute } from "next";
import { publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { appUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.product.findMany({ where: publicWhere, select: { slug: true, updatedAt: true } });
  const fixed = ["", "/catalog", "/services", "/brands", "/services/appointment", "/services/special-order", "/services/sell", "/sold", "/transfers", "/about", "/location", "/contact", "/legal/privacy", "/legal/terms"];
  const brands = await db.product.groupBy({ by: ["manufacturer"], where: publicWhere });
  return [
    ...fixed.map((p) => ({ url: appUrl(p), changeFrequency: "weekly" as const })),
    ...brands.map((b) => ({ url: appUrl(`/brands/${slugify(b.manufacturer)}`), changeFrequency: "weekly" as const })),
    ...products.map((p) => ({ url: appUrl(`/catalog/${p.slug}`), lastModified: p.updatedAt })),
  ];
}
