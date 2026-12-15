import type { MetadataRoute } from "next";
import { publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { appUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.product.findMany({ where: publicWhere, select: { slug: true, updatedAt: true } });
  const fixed = ["", "/catalog", "/services", "/services/appointment", "/services/special-order", "/transfers", "/about", "/location", "/contact", "/legal/privacy", "/legal/terms"];
  return [
    ...fixed.map((p) => ({ url: appUrl(p), changeFrequency: "weekly" as const })),
    ...products.map((p) => ({ url: appUrl(`/catalog/${p.slug}`), lastModified: p.updatedAt })),
  ];
}
