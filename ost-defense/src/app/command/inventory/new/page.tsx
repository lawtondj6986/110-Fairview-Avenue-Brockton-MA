import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/command-ui";
import { ProductFields } from "@/components/product-form";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { saveProductAction } from "../../actions";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireStaff();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, itemClass: true } });
  return (
    <>
      <PageHeader title="Add product" eyebrow="Inventory">
        <Link href="/command/inventory" className="btn btn-sm btn-outline">← Inventory</Link>
      </PageHeader>
      <ActionForm action={saveProductAction.bind(null, null)} className="max-w-5xl">
        <ProductFields categories={categories} />
        <div className="mt-6 flex items-center gap-4">
          <button type="submit" className="btn btn-primary">Create product</button>
          <p className="text-sm text-muted">Images are added after the product is created.</p>
        </div>
      </ActionForm>
    </>
  );
}
