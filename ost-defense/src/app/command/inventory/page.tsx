import type { Metadata } from "next";
import Link from "next/link";
import { ComplianceBadges } from "@/components/badges";
import { Empty, PageHeader } from "@/components/command-ui";
import type { Prisma } from "@/generated/prisma/client";
import type { ItemClass, ProductStatus } from "@/generated/prisma/enums";
import { ITEM_CLASS_LABELS } from "@/lib/compliance";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = { title: "Inventory" };

const STATUS_TONE: Record<ProductStatus, string> = { ACTIVE: "tag-ok", DRAFT: "tag-warn", HIDDEN: "tag-neutral", SOLD: "tag-solid" };

export default async function InventoryPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireStaff();
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 80);
  const where: Prisma.ProductWhereInput = {};
  if (sp.status && ["ACTIVE", "DRAFT", "HIDDEN", "SOLD"].includes(sp.status)) where.status = sp.status as ProductStatus;
  if (sp.cls && sp.cls in ITEM_CLASS_LABELS) where.itemClass = sp.cls as ItemClass;
  if (sp.ma === "UNVERIFIED") where.maStatus = "UNVERIFIED";
  if (q) where.OR = ["name", "manufacturer", "sku", "model", "upc"].map((f) => ({ [f]: { contains: q, mode: "insensitive" } }));

  const products = await db.product.findMany({ where, orderBy: [{ manufacturer: "asc" }, { name: "asc" }], include: { category: { select: { name: true } } }, take: 500 });

  return (
    <>
      <PageHeader title="Inventory" eyebrow={`${products.length} product(s)`}>
        <Link href="/command/inventory/categories" className="btn btn-sm btn-outline">Categories</Link>
        <Link href="/command/inventory/import" className="btn btn-sm btn-outline">Import spreadsheet</Link>
        <Link href="/command/inventory/new" className="btn btn-sm btn-primary">Add product</Link>
      </PageHeader>
      <form method="get" className="panel mb-4 grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <input name="q" type="search" className="input" placeholder="Name, manufacturer, SKU, UPC" defaultValue={q} aria-label="Search inventory" />
        <select name="status" className="input" defaultValue={sp.status ?? ""} aria-label="Status">
          <option value="">Any status</option><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="HIDDEN">Hidden</option><option value="SOLD">Sold</option>
        </select>
        <select name="cls" className="input" defaultValue={sp.cls ?? ""} aria-label="Item class">
          <option value="">Any class</option>
          {Object.entries(ITEM_CLASS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select name="ma" className="input" defaultValue={sp.ma ?? ""} aria-label="Compliance review">
          <option value="">Any MA status</option><option value="UNVERIFIED">Needs compliance review</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary btn-sm flex-1">Filter</button>
          <Link href="/command/inventory" className="btn btn-outline btn-sm">Reset</Link>
        </div>
      </form>
      <div className="panel overflow-x-auto">
        {products.length === 0 ? <Empty>No products match.</Empty> : (
          <table className="w-full min-w-[60rem] border-collapse">
            <thead className="border-b border-line">
              <tr>
                <th className="th">SKU</th><th className="th">Product</th><th className="th">Category</th><th className="th text-right">Price</th>
                <th className="th text-right">On hand</th><th className="th text-right">Held</th><th className="th text-right">Avail</th>
                <th className="th">Compliance</th><th className="th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => {
                const avail = p.quantityOnHand - p.quantityReserved;
                return (
                  <tr key={p.id} className="relative hover:bg-panel-2">
                    <td className="td font-mono text-xs">{p.sku}</td>
                    <td className="td">
                      <Link href={`/command/inventory/${p.id}`} className="font-medium text-khaki after:absolute after:inset-0 hover:text-white">{p.manufacturer} {p.name}</Link>
                      {p.featured && <span className="tag tag-solid ml-2">Featured</span>}
                    </td>
                    <td className="td text-khaki-dim">{p.category.name}</td>
                    <td className="td text-right whitespace-nowrap">{p.priceCents == null ? <span className="text-muted">Call</span> : formatMoney(p.priceCents)}</td>
                    <td className="td text-right font-mono">{p.quantityOnHand}</td>
                    <td className="td text-right font-mono text-khaki-dim">{p.quantityReserved}</td>
                    <td className={`td text-right font-mono ${avail <= 0 ? "text-signal" : avail <= 1 ? "text-warn" : ""}`}>{avail}</td>
                    <td className="td"><ComplianceBadges product={p} max={2} /></td>
                    <td className="td"><span className={`tag ${STATUS_TONE[p.status]}`}>{p.status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
