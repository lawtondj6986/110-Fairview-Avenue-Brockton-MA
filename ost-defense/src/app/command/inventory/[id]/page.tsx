import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { StatusBadge } from "@/components/badges";
import { Card, PageHeader } from "@/components/command-ui";
import { ProductFields } from "@/components/product-form";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { requireStaff } from "@/lib/session";
import { ImageInput } from "@/components/image-input";
import { adjustStockAction, deleteProductAction, duplicateProductAction, productImageAction, saveProductAction, uploadProductImagesAction } from "../../actions";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;
  const [product, categories, history] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        leads: { where: { status: { in: ["NEW", "CONTACTED", "HOLD_CONFIRMED", "READY_FOR_PICKUP"] } }, orderBy: { createdAt: "desc" }, include: { customer: { select: { name: true } } } },
      },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, itemClass: true } }),
    db.auditLog.findMany({ where: { entityType: "Product", entityId: id }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  if (!product) notFound();
  const available = product.quantityOnHand - product.quantityReserved;

  return (
    <>
      <PageHeader title={`${product.manufacturer} ${product.name}`} eyebrow={`Inventory · ${product.sku}`}>
        {product.status === "ACTIVE" && <Link href={`/catalog/${product.slug}`} className="btn btn-sm btn-outline" target="_blank">View listing</Link>}
        <ActionForm action={duplicateProductAction.bind(null, product.id)}>
          <button type="submit" className="btn btn-sm btn-outline" title="Create a new draft with the same details">Duplicate</button>
        </ActionForm>
        <Link href="/command/inventory" className="btn btn-sm btn-outline">← Inventory</Link>
      </PageHeader>
      {created && <p role="status" className="mb-4 border border-ok/40 px-3 py-2 text-sm text-ok">Product created. Add images below, then set the status to Active when it is ready to list.</p>}

      <div className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
        <ActionForm action={saveProductAction.bind(null, product.id)}>
          <ProductFields product={product} categories={categories} />
          <div className="sticky bottom-0 mt-6 flex items-center gap-4 border-t border-line bg-ink/95 py-3">
            <button type="submit" className="btn btn-primary">Save changes</button>
            <span className="text-xs text-muted">Last updated {formatDateTime(product.updatedAt)}</span>
          </div>
        </ActionForm>

        <div className="space-y-6">
          <Card title="Stock">
            <dl className="grid grid-cols-3 gap-px border border-line bg-line text-center">
              {[["On hand", product.quantityOnHand], ["Reserved", product.quantityReserved], ["Available", available]].map(([l, v]) => (
                <div key={l} className="bg-carbon p-3"><dd className="display text-3xl">{v}</dd><dt className="eyebrow text-[0.65rem]">{l}</dt></div>
              ))}
            </dl>
            <ActionForm action={adjustStockAction.bind(null, product.id)} resetOnSuccess className="mt-4 space-y-3">
              <div className="grid grid-cols-[6rem_1fr] gap-3">
                <div>
                  <label className="label" htmlFor="delta">Adjust</label>
                  <input id="delta" name="delta" type="number" step={1} className="input" required placeholder="+/-" />
                </div>
                <div>
                  <label className="label" htmlFor="reason">Reason</label>
                  <input id="reason" name="reason" className="input" required maxLength={200} placeholder="Received shipment, counter sale, count correction…" />
                </div>
              </div>
              <button type="submit" className="btn btn-outline btn-sm">Apply adjustment</button>
            </ActionForm>
            <p className="mt-3 text-xs text-muted">Adjustments are logged. This is a listing count, not the A&amp;D record.</p>
          </Card>

          <Card title={`Images (${product.images.length}/12)`}>
            {product.images.length > 0 && (
              <ul className="mb-4 grid grid-cols-2 gap-3">
                {product.images.map((img, i) => (
                  <li key={img.id} className="border border-line bg-carbon">
                    <div className="relative aspect-[4/3]">
                      <Image src={`/media/${img.storageKey}`} alt={img.alt} fill sizes="200px" className="object-contain p-1" />
                      {i === 0 && <span className="tag tag-solid absolute top-1 left-1">Primary</span>}
                    </div>
                    <div className="flex gap-1 border-t border-line p-1">
                      {i !== 0 && (
                        <ActionForm action={productImageAction.bind(null, img.id, "primary")} className="flex-1">
                          <button type="submit" className="btn btn-sm btn-outline w-full">Primary</button>
                        </ActionForm>
                      )}
                      <ActionForm action={productImageAction.bind(null, img.id, "delete")} confirm="Delete this image?" className="flex-1">
                        <button type="submit" className="btn btn-sm btn-danger w-full">Delete</button>
                      </ActionForm>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <ActionForm action={uploadProductImagesAction.bind(null, product.id)} resetOnSuccess className="space-y-3">
              <ImageInput name="images" multiple required accept="image/jpeg,image/png,image/webp" aria-label="Product images" className="block w-full text-sm text-khaki-dim file:mr-3 file:border file:border-line-2 file:bg-carbon file:px-3 file:py-2 file:text-khaki" />
              <button type="submit" className="btn btn-outline btn-sm">Upload</button>
            </ActionForm>
            <p className="mt-2 text-xs text-muted">JPEG, PNG or WebP. Large photos are resized automatically before upload.</p>
          </Card>

          <Card title={`Open requests (${product.leads.length})`}>
            {product.leads.length === 0 ? <p className="text-sm text-muted">None.</p> : (
              <ul className="space-y-2 text-sm">
                {product.leads.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-2">
                    <Link href={`/command/leads/${l.id}`} className="link">{l.reference} · {l.customer.name}</Link>
                    <StatusBadge status={l.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Change history">
            {history.length === 0 ? <p className="text-sm text-muted">No changes recorded.</p> : (
              <ul className="space-y-2 text-xs text-khaki-dim">
                {history.map((h) => (
                  <li key={h.id}><span className="font-mono text-olive">{h.action}</span> · {h.actorEmail} · {formatDateTime(h.createdAt)}<span className="block text-muted">{h.summary}</span></li>
                ))}
              </ul>
            )}
          </Card>

          {user.role === "ADMIN" && (
            <Card title="Danger zone">
              <ActionForm action={deleteProductAction.bind(null, product.id)} confirm="Permanently delete this product and its images?">
                <button type="submit" className="btn btn-danger btn-sm">Delete product</button>
              </ActionForm>
              <p className="mt-2 text-xs text-muted">Products with lead history cannot be deleted; hide them instead.</p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
