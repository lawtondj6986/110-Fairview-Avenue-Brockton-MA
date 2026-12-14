import { publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/format";

/** Typeahead for the header search. Returns only what the public catalog already shows. */
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return Response.json({ results: [] });
  const rows = await db.product.findMany({
    where: {
      AND: [
        publicWhere,
        { OR: ["name", "manufacturer", "model", "sku", "caliber"].map((f) => ({ [f]: { contains: q, mode: "insensitive" } })) },
      ],
    },
    select: { slug: true, name: true, manufacturer: true, priceCents: true, category: { select: { name: true } } },
    orderBy: [{ featured: "desc" }, { name: "asc" }],
    take: 6,
  });
  return Response.json(
    { results: rows.map((r) => ({ slug: r.slug, name: r.name, manufacturer: r.manufacturer, category: r.category.name, price: formatMoney(r.priceCents) })) },
    { headers: { "Cache-Control": "public, max-age=30" } },
  );
}
