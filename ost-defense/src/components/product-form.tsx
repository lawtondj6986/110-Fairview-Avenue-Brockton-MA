import { ITEM_CLASS_LABELS, MA_STATUS_LABELS } from "@/lib/compliance";

type Category = { id: string; name: string; itemClass: keyof typeof ITEM_CLASS_LABELS };
type ProductValues = {
  name: string; manufacturer: string; sku: string; slug: string; model: string | null; upc: string | null; categoryId: string;
  firearmType: string | null; status: string; featured: boolean; premium: boolean; videoUrl: string | null; condition: string; summary: string | null; description: string;
  priceCents: number | null; quantityOnHand: number; caliber: string | null; action: string | null; barrelLength: string | null;
  capacity: string | null; weight: string | null; finish: string | null; specs: unknown; maStatus: string; onMaRoster: boolean;
  licenseRequirement: string; nfaItem: boolean; largeCapacity: boolean; leOnly: boolean; complianceNotes: string | null;
};

function Field({ label, name, defaultValue, hint, ...rest }: { label: string; name: string; defaultValue?: string | number | null; hint?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "defaultValue">) {
  return (
    <div>
      <label className="label" htmlFor={`pf-${name}`}>{label}</label>
      <input id={`pf-${name}`} name={name} className="input" defaultValue={defaultValue ?? ""} {...rest} />
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function Check({ label, name, checked, hint }: { label: string; name: string; checked?: boolean; hint?: string }) {
  return (
    <label className="flex gap-3 text-sm text-khaki">
      <input type="checkbox" name={name} defaultChecked={checked} className="check" />
      <span>{label}{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
    </label>
  );
}

/** Field set shared by "new product" and "edit product". Rendered inside an ActionForm. */
export function ProductFields({ product, categories }: { product?: ProductValues; categories: Category[] }) {
  const specs = Array.isArray(product?.specs) ? (product.specs as { label: string; value: string }[]).map((s) => `${s.label}: ${s.value}`).join("\n") : "";
  return (
    <div className="space-y-6">
      <fieldset className="panel space-y-4 p-4">
        <legend className="eyebrow px-2 text-xs">Listing</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Manufacturer" name="manufacturer" defaultValue={product?.manufacturer} required maxLength={100} />
          <Field label="Name" name="name" defaultValue={product?.name} required maxLength={150} />
          <Field label="Model" name="model" defaultValue={product?.model} maxLength={100} />
          <Field label="SKU" name="sku" defaultValue={product?.sku} required maxLength={60} />
          <Field label="UPC" name="upc" defaultValue={product?.upc} maxLength={20} />
          <Field label="URL slug" name="slug" defaultValue={product?.slug} maxLength={80} hint="Leave blank to generate from manufacturer and name." />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label" htmlFor="pf-categoryId">Category</label>
            <select id="pf-categoryId" name="categoryId" className="input" required defaultValue={product?.categoryId ?? ""}>
              <option value="" disabled>Select…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name} — {ITEM_CLASS_LABELS[c.itemClass]}</option>)}
            </select>
            <p className="mt-1 text-xs text-muted">The category sets the regulatory class.</p>
          </div>
          <div>
            <label className="label" htmlFor="pf-firearmType">Firearm type</label>
            <select id="pf-firearmType" name="firearmType" className="input" defaultValue={product?.firearmType ?? ""}>
              <option value="">Not a firearm</option>
              <option value="HANDGUN">Handgun</option>
              <option value="RIFLE">Rifle</option>
              <option value="SHOTGUN">Shotgun</option>
              <option value="RECEIVER">Frame / receiver</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <Field label="Condition" name="condition" defaultValue={product?.condition ?? "New"} maxLength={40} />
        </div>
        <Field label="Summary (one line, shown on cards and in search results)" name="summary" defaultValue={product?.summary} maxLength={300} />
        <Field label="Video link (YouTube or Vimeo, optional)" name="videoUrl" type="url" defaultValue={product?.videoUrl} maxLength={300} placeholder="https://youtu.be/…" />
        <div>
          <label className="label" htmlFor="pf-description">Description</label>
          <textarea id="pf-description" name="description" className="input min-h-40" defaultValue={product?.description} maxLength={8000} />
        </div>
      </fieldset>

      <fieldset className="panel space-y-4 p-4">
        <legend className="eyebrow px-2 text-xs">Price, stock & visibility</legend>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Price (USD)" name="price" defaultValue={product?.priceCents != null ? (product.priceCents / 100).toFixed(2) : ""} inputMode="decimal" hint="Blank = “Call for pricing”." />
          <Field label="Quantity on hand" name="quantityOnHand" type="number" min={0} step={1} defaultValue={product?.quantityOnHand ?? 0} />
          <div>
            <label className="label" htmlFor="pf-status">Status</label>
            <select id="pf-status" name="status" className="input" defaultValue={product?.status ?? "DRAFT"}>
              <option value="DRAFT">Draft — not visible</option>
              <option value="ACTIVE">Active — listed publicly</option>
              <option value="HIDDEN">Hidden — kept, not listed</option>
              <option value="SOLD">Sold — moves to the public “Recently sold” archive</option>
            </select>
          </div>
        </div>
        <Check label="Featured on the homepage" name="featured" checked={product?.featured} />
        <Check label="Select collection — curated high-end piece (gets its own homepage section and catalog filter)" name="premium" checked={product?.premium} />
      </fieldset>

      <fieldset className="panel space-y-4 border-signal-dim p-4">
        <legend className="eyebrow px-2 text-xs text-signal">Compliance</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="pf-maStatus">Massachusetts status</label>
            <select id="pf-maStatus" name="maStatus" className="input" defaultValue={product?.maStatus ?? "UNVERIFIED"}>
              {Object.entries(MA_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <p className="mt-1 text-xs text-muted">Only “MA Compliant” items can be placed on hold from the website. Restricted and Unverified items accept inquiries only.</p>
          </div>
          <div>
            <label className="label" htmlFor="pf-licenseRequirement">License required</label>
            <select id="pf-licenseRequirement" name="licenseRequirement" className="input" defaultValue={product?.licenseRequirement ?? "NONE"}>
              <option value="NONE">None</option>
              <option value="FID">FID or LTC</option>
              <option value="LTC">LTC</option>
            </select>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Check label="On MA Approved Firearms Roster" name="onMaRoster" checked={product?.onMaRoster} hint="Handguns only. Confirm against the current roster." />
          <Check label="Large capacity" name="largeCapacity" checked={product?.largeCapacity} hint="Large-capacity firearm or feeding device." />
          <Check label="NFA / special handling" name="nfaItem" checked={product?.nfaItem} hint="Inquiry only. No web holds." />
          <Check label="LE / government / dealer only" name="leOnly" checked={product?.leOnly} hint="Inquiry only. Must be marked Restricted." />
        </div>
        <div>
          <label className="label" htmlFor="pf-complianceNotes">Compliance notes (shown publicly)</label>
          <textarea id="pf-complianceNotes" name="complianceNotes" className="input min-h-20" defaultValue={product?.complianceNotes ?? ""} maxLength={1000} />
        </div>
      </fieldset>

      <fieldset className="panel space-y-4 p-4">
        <legend className="eyebrow px-2 text-xs">Specifications</legend>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Caliber / gauge" name="caliber" defaultValue={product?.caliber} maxLength={60} />
          <Field label="Action" name="action" defaultValue={product?.action} maxLength={60} />
          <Field label="Barrel length" name="barrelLength" defaultValue={product?.barrelLength} maxLength={40} />
          <Field label="Capacity" name="capacity" defaultValue={product?.capacity} maxLength={40} />
          <Field label="Weight" name="weight" defaultValue={product?.weight} maxLength={40} />
          <Field label="Finish" name="finish" defaultValue={product?.finish} maxLength={60} />
        </div>
        <div>
          <label className="label" htmlFor="pf-specs">Additional specifications</label>
          <textarea id="pf-specs" name="specs" className="input min-h-24 font-mono text-sm" defaultValue={specs} placeholder={"Sights: Fixed 3-dot\nTwist rate: 1:8"} />
          <p className="mt-1 text-xs text-muted">One per line as “Label: Value”.</p>
        </div>
      </fieldset>
    </div>
  );
}
