import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Card, PageHeader } from "@/components/command-ui";
import { ITEM_CLASS_LABELS } from "@/lib/compliance";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { deleteCategoryAction, saveCategoryAction } from "../../actions";

export const metadata: Metadata = { title: "Categories" };

type Cat = { id: string; name: string; description: string | null; itemClass: string; sortOrder: number; visible: boolean };

function CategoryFields({ c }: { c?: Cat }) {
  const k = c?.id ?? "new";
  return (
    <div className="grid gap-3 md:grid-cols-[1.2fr_2fr_1.3fr_5rem_auto_auto] md:items-end">
      <div><label className="label" htmlFor={`n-${k}`}>Name</label><input id={`n-${k}`} name="name" className="input" required defaultValue={c?.name} maxLength={60} /></div>
      <div><label className="label" htmlFor={`d-${k}`}>Description</label><input id={`d-${k}`} name="description" className="input" defaultValue={c?.description ?? ""} maxLength={200} /></div>
      <div>
        <label className="label" htmlFor={`c-${k}`}>Regulatory class</label>
        <select id={`c-${k}`} name="itemClass" className="input" defaultValue={c?.itemClass ?? "ACCESSORY"}>
          {Object.entries(ITEM_CLASS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div><label className="label" htmlFor={`s-${k}`}>Order</label><input id={`s-${k}`} name="sortOrder" type="number" min={0} className="input" defaultValue={c?.sortOrder ?? 0} /></div>
      <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="visible" defaultChecked={c?.visible ?? true} className="check mt-0" />Visible</label>
      <button type="submit" className="btn btn-sm btn-outline">{c ? "Save" : "Add"}</button>
    </div>
  );
}

export default async function CategoriesPage() {
  const user = await requireStaff();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="Categories" eyebrow="Inventory">
        <Link href="/command/inventory" className="btn btn-sm btn-outline">← Inventory</Link>
      </PageHeader>
      <p className="mb-4 max-w-3xl text-sm text-khaki-dim">
        A category&apos;s regulatory class decides how every product in it is treated: firearms, ammunition and magazines are never
        offered for shipment and carry transfer notices. It cannot be changed while the category contains products.
      </p>
      <div className="space-y-3">
        {categories.map((c) => (
          <div key={c.id} className="panel p-4">
            <ActionForm action={saveCategoryAction.bind(null, c.id)}><CategoryFields c={c} /></ActionForm>
            <div className="mt-2 flex items-center justify-between text-xs text-muted">
              <span>{c._count.products} product(s) · /catalog?category={c.slug}</span>
              {user.role === "ADMIN" && c._count.products === 0 && (
                <ActionForm action={deleteCategoryAction.bind(null, c.id)} confirm={`Delete category “${c.name}”?`}>
                  <button type="submit" className="btn btn-sm btn-danger">Delete</button>
                </ActionForm>
              )}
            </div>
          </div>
        ))}
      </div>
      <Card title="Add category" className="mt-6">
        <ActionForm action={saveCategoryAction.bind(null, null)} resetOnSuccess><CategoryFields /></ActionForm>
      </Card>
    </>
  );
}
