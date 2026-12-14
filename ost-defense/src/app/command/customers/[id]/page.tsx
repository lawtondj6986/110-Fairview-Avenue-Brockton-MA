import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { StatusBadge, TypeBadge } from "@/components/badges";
import { Card, PageHeader } from "@/components/command-ui";
import { LICENSE_LABELS } from "@/lib/compliance";
import { db } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/format";
import { requireStaff } from "@/lib/session";
import { addCustomerNoteAction, updateCustomerAction } from "../../actions";

export const metadata: Metadata = { title: "Customer" };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const customer = await db.customer.findUnique({
    where: { id },
    include: {
      leads: { orderBy: { createdAt: "desc" } },
      notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      user: { select: { emailVerifiedAt: true, lastLoginAt: true } },
    },
  });
  if (!customer) notFound();
  const anonymised = Boolean(customer.anonymizedAt);

  return (
    <>
      <PageHeader title={customer.name} eyebrow={`Customer since ${formatDate(customer.createdAt)}`}>
        {customer.user && <span className="tag tag-neutral">Has account{customer.user.lastLoginAt ? ` · last login ${formatDate(customer.user.lastLoginAt)}` : ""}</span>}
        <Link href="/command/customers" className="btn btn-sm btn-outline">← Customers</Link>
      </PageHeader>
      {anonymised && <p className="mb-4 border border-line-2 px-3 py-2 text-sm text-muted">Personal data was removed under the retention policy on {formatDate(customer.anonymizedAt)}.</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_1.5fr]">
        <div className="space-y-6">
          <Card title="Details">
            <ActionForm action={updateCustomerAction.bind(null, customer.id)} className="space-y-3">
              <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" className="input" required defaultValue={customer.name} disabled={anonymised} /></div>
              <div><label className="label" htmlFor="email">Email</label><input id="email" className="input" value={customer.email} readOnly disabled /></div>
              <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" className="input" defaultValue={customer.phone ?? ""} disabled={anonymised} /></div>
              <div>
                <label className="label" htmlFor="licenseType">License (self-declared)</label>
                <select id="licenseType" name="licenseType" className="input" defaultValue={customer.licenseType ?? ""} disabled={anonymised}>
                  <option value="">Not stated</option>
                  {Object.entries(LICENSE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <p className="mt-1 text-xs text-muted">Type only. License numbers are never recorded in this system.</p>
              </div>
              {!anonymised && <button type="submit" className="btn btn-outline btn-sm">Save</button>}
            </ActionForm>
          </Card>
          <Card title={`Staff notes (${customer.notes.length})`}>
            {!anonymised && (
              <ActionForm action={addCustomerNoteAction.bind(null, customer.id)} resetOnSuccess className="space-y-3">
                <textarea name="body" className="input min-h-24" required maxLength={4000} aria-label="New note" placeholder="Preferences, follow-ups, what they are looking for…" />
                <button type="submit" className="btn btn-outline btn-sm">Add note</button>
              </ActionForm>
            )}
            <ul className="mt-4 space-y-3">
              {customer.notes.map((n) => (
                <li key={n.id} className="border border-dashed border-warn/40 bg-warn/5 p-3">
                  <p className="text-xs text-muted">{n.author?.name ?? "Staff"} · {formatDateTime(n.createdAt)}</p>
                  <p className="mt-1 text-sm whitespace-pre-line text-khaki">{n.body}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <Card title={`Requests (${customer.leads.length})`}>
          {customer.leads.length === 0 ? <p className="text-sm text-muted">No requests.</p> : (
            <ul className="-m-4 divide-y divide-line">
              {customer.leads.map((l) => (
                <li key={l.id} className="relative flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-panel-2">
                  <span className="font-mono text-xs tracking-widest text-olive">{l.reference}</span>
                  <Link href={`/command/leads/${l.id}`} className="min-w-0 flex-1 truncate text-khaki after:absolute after:inset-0">{l.productName ?? l.subject ?? "General message"}</Link>
                  <TypeBadge type={l.type} /><StatusBadge status={l.status} />
                  <span className="text-xs text-muted">{formatDate(l.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
