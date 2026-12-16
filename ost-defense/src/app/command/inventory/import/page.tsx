import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Card, PageHeader } from "@/components/command-ui";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { importProductsAction } from "../../actions";

export const metadata: Metadata = { title: "Import inventory" };

export default async function ImportPage() {
  await requireStaff();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true } });
  return (
    <>
      <PageHeader title="Import inventory" eyebrow="Inventory">
        {/* File download from a route handler, not a page navigation. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/command/inventory/import/template" className="btn btn-sm btn-outline">Download template</a>
        <Link href="/command/inventory" className="btn btn-sm btn-outline">← Inventory</Link>
      </PageHeader>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Upload a spreadsheet">
          <ActionForm action={importProductsAction} className="space-y-4">
            <div>
              <label className="label" htmlFor="imp-file">CSV file</label>
              <input id="imp-file" name="file" type="file" accept=".csv,text/csv" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="imp-csv">Or paste rows here (headings on the first line)</label>
              <textarea id="imp-csv" name="csv" rows={8} className="input font-mono text-xs" placeholder="SKU,Manufacturer,Name,Category,Price,Quantity" />
            </div>
            <button type="submit" className="btn btn-primary">Import as drafts</button>
          </ActionForm>
        </Card>
        <Card title="How it works">
          <ul className="list-disc space-y-2 pl-5 text-sm text-khaki-dim">
            <li>Save your spreadsheet as CSV. The first row must be the column headings.</li>
            <li><strong className="text-khaki">Required:</strong> SKU, Manufacturer, Name, Category.</li>
            <li><strong className="text-khaki">Optional:</strong> Model, Type, Price, Quantity, Caliber, Action, Barrel length, Capacity, Weight, Finish, Condition, Summary, Description, UPC.</li>
            <li>Category must match one of yours: {categories.map((c) => c.name).join(", ")}.</li>
            <li>Every row is created as a <strong className="text-khaki">Draft</strong> and is not visible to the public.</li>
            <li>Regulated items come in as <strong className="text-khaki">Massachusetts status: Unverified</strong>. Open each one, confirm compliance and the license required, add photos, then set it Active.</li>
            <li>Rows whose SKU already exists are skipped, so re-uploading the same file is safe. Up to 500 rows per import.</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
