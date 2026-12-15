import { ImageResponse } from "next/og";
import { publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/format";

/** Branded share card for listings that have no photo yet. */
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const product = await db.product.findFirst({
    where: { ...publicWhere, slug: (await ctx.params).slug },
    select: { name: true, manufacturer: true, caliber: true, priceCents: true, category: { select: { name: true } } },
  });
  if (!product) return new Response("Not found", { status: 404 });
  const sub = [product.caliber, product.category.name].filter(Boolean).join("  ·  ");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #060706 0%, #171a14 100%)", color: "#d6d5bf", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, color: "#8f9068", textTransform: "uppercase" }}>{product.manufacturer}</div>
          <div style={{ display: "flex", fontSize: 86, fontWeight: 700, lineHeight: 1.05, marginTop: 18, textTransform: "uppercase" }}>{product.name.slice(0, 60)}</div>
          <div style={{ display: "flex", width: 120, height: 6, background: "#d0262d", marginTop: 32 }} />
          {sub ? <div style={{ display: "flex", fontSize: 34, color: "#a9a98f", marginTop: 28 }}>{sub}</div> : null}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: 6, color: "#8f9068" }}>OST DEFENSE</div>
            <div style={{ display: "flex", fontSize: 26, color: "#84866f", marginTop: 6 }}>Woburn, Massachusetts  ·  In-person transfers only</div>
          </div>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700 }}>{formatMoney(product.priceCents)}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
