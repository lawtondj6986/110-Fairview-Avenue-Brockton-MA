import type { Prisma } from "@/generated/prisma/client";
import type { ItemClass } from "@/generated/prisma/enums";
import { db } from "./db";

export const cardSelect = {
  id: true,
  slug: true,
  sku: true,
  name: true,
  manufacturer: true,
  caliber: true,
  priceCents: true,
  quantityOnHand: true,
  quantityReserved: true,
  itemClass: true,
  maStatus: true,
  onMaRoster: true,
  licenseRequirement: true,
  nfaItem: true,
  largeCapacity: true,
  leOnly: true,
  premium: true,
  category: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" as const }, take: 1, select: { storageKey: true, alt: true } },
} satisfies Prisma.ProductSelect;

export type ProductCardData = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

export type CatalogQuery = {
  q?: string;
  category?: string;
  cls?: string;
  ma?: string;
  stock?: string;
  sort?: string;
  price?: string;
  cal?: string;
  sel?: string;
};

/** Price bands in cents: [key, label, min, max]. */
export const PRICE_BANDS: [string, string, number, number | null][] = [
  ["u500", "Under $500", 0, 50_000],
  ["500-1000", "$500 – $1,000", 50_000, 100_000],
  ["1000-2500", "$1,000 – $2,500", 100_000, 250_000],
  ["2500p", "$2,500 and up", 250_000, null],
];

const CLASSES: ItemClass[] = ["FIREARM", "AMMUNITION", "MAGAZINE", "ACCESSORY"];

/** Only ACTIVE products in visible categories are ever exposed publicly. */
export const publicWhere: Prisma.ProductWhereInput = { status: "ACTIVE", category: { visible: true } };

/** Listings staff marked as sold, newest sale first. Shown without price or hold controls. */
export const soldWhere: Prisma.ProductWhereInput = { status: "SOLD", category: { visible: true } };
export const soldSelect = {
  id: true,
  slug: true,
  name: true,
  manufacturer: true,
  model: true,
  caliber: true,
  premium: true,
  soldAt: true,
  category: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" as const }, take: 1, select: { storageKey: true, alt: true } },
} satisfies Prisma.ProductSelect;
export type SoldCardData = Prisma.ProductGetPayload<{ select: typeof soldSelect }>;

export async function searchCatalog(query: CatalogQuery): Promise<ProductCardData[]> {
  const and: Prisma.ProductWhereInput[] = [publicWhere];
  const q = query.q?.trim().slice(0, 80);
  if (q) {
    and.push({
      OR: ["name", "manufacturer", "model", "sku", "caliber", "summary"].map((f) => ({
        [f]: { contains: q, mode: "insensitive" },
      })),
    });
  }
  if (query.category) and.push({ category: { slug: query.category } });
  if (query.cls && (CLASSES as string[]).includes(query.cls)) and.push({ itemClass: query.cls as ItemClass });
  if (query.sel === "1") and.push({ premium: true });
  const cal = query.cal?.trim().slice(0, 60);
  if (cal) and.push({ caliber: { equals: cal, mode: "insensitive" } });
  const band = PRICE_BANDS.find((b) => b[0] === query.price);
  if (band) and.push({ priceCents: { gte: band[2], ...(band[3] != null ? { lt: band[3] } : {}) } });
  if (query.ma === "1") and.push({ maStatus: { in: ["COMPLIANT", "NOT_APPLICABLE"] } });

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    query.sort === "price-asc"
      ? [{ priceCents: { sort: "asc", nulls: "last" } }]
      : query.sort === "price-desc"
        ? [{ priceCents: { sort: "desc", nulls: "last" } }]
        : query.sort === "new"
          ? [{ createdAt: "desc" }]
          : [{ premium: "desc" }, { featured: "desc" }, { manufacturer: "asc" }, { name: "asc" }];

  const rows = await db.product.findMany({ where: { AND: and }, select: cardSelect, orderBy, take: 200 });
  return query.stock === "1" ? rows.filter((p) => p.quantityOnHand - p.quantityReserved > 0) : rows;
}
