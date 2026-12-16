import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { ReplyComposer } from "@/components/reply-composer";
import { replyTemplates } from "@/lib/reply-templates";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ComplianceBadges, StatusBadge, TypeBadge } from "@/components/badges";
import { Card, PageHeader } from "@/components/command-ui";
import { LICENSE_LABELS } from "@/lib/compliance";
import { db } from "@/lib/db";
import { formatDateTime, formatMoney } from "@/lib/format";
import { STATUS_LABELS, allowedTransitions } from "@/lib/leads";
import { requireStaff } from "@/lib/session";
import { SITE } from "@/lib/site";
import {
  changeLeadStatusAction,
  deleteLeadAttachmentAction,
  markLeadHandledAction,
  postLeadMessageAction,
  updateLeadMetaAction,
  uploadLeadAttachmentAction,
} from "../../actions";

export const metadata: Metadata = { title: "Lead" };

const dateInput = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("en-CA", { timeZone: SITE.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d) : "";

export default async function LeadDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const [lead, staff] = await Promise.all([
    db.lead.findUnique({
      where: { id },
      include: {
        customer: { include: { _count: { select: { leads: true } } } },
        product: true,
        assignedTo: { select: { id: true, name: true } },
        messages: { orderBy: { createdAt: "asc" }, include: { authorUser: { select: { name: true } } } },
        statusEvents: { orderBy: { createdAt: "asc" }, include: { actor: { select: { name: true } } } },
        attachments: { orderBy: { createdAt: "desc" }, include: { uploadedBy: { select: { name: true } } } },
      },
    }),
    db.user.findMany({ where: { active: true, role: { in: ["STAFF", "ADMIN"] } }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!lead) notFound();
  const shopPhone = (await getSettings()).phone;

  const transitions = allowedTransitions(lead.status, !!lead.productId);
  const anonymised = Boolean(lead.customer.anonymizedAt);
  const timeline = [
    ...lead.messages.map((m) => ({ at: m.createdAt, kind: "message" as const, m })),
    ...lead.statusEvents.map((e) => ({ at: e.createdAt, kind: "status" as const, e })),
  ].sort((a, b) => a.at.getTime() - b.at.getTime());
  const p = lead.product;

  return (
    <>
      <PageHeader title={lead.productName ?? lead.subject ?? "General message"} eyebrow={`${lead.reference} · opened ${formatDateTime(lead.createdAt)}`}>
        <TypeBadge type={lead.type} />
        <StatusBadge status={lead.status} />
        {lead.needsAttention && (
          <ActionForm action={markLeadHandledAction.bind(null, lead.id)}>
            <button type="submit" className="btn btn-sm btn-outline">Mark handled</button>
          </ActionForm>
        )}
        <Link href="/command/leads" className="btn btn-sm btn-outline">← Leads</Link>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          <Card title="Conversation & history">
            <ol className="space-y-3">
              {timeline.map((t) =>
                t.kind === "status" ? (
                  <li key={t.e.id} className="text-xs text-muted">
                    <div className="flex items-center gap-3">
                      <span className="h-px flex-1 bg-line" />
                      <span>
                        {t.e.fromStatus ? `${STATUS_LABELS[t.e.fromStatus]} → ` : "Opened as "}
                        <strong className="text-khaki-dim">{STATUS_LABELS[t.e.toStatus]}</strong> · {t.e.actor?.name ?? "Customer / system"} · {formatDateTime(t.at)}
                      </span>
                      <span className="h-px flex-1 bg-line" />
                    </div>
                    {t.e.note && <p className="mt-1 text-center italic">“{t.e.note}”</p>}
                  </li>
                ) : (
                  <li
                    key={t.m.id}
                    className={`border p-3 ${
                      t.m.visibility === "INTERNAL"
                        ? "border-dashed border-warn/50 bg-warn/5"
                        : t.m.author === "CUSTOMER"
                          ? "mr-8 border-line-2 bg-carbon"
                          : "ml-8 border-line border-l-2 border-l-olive bg-panel-2"
                    }`}
                  >
                    <p className="eyebrow flex flex-wrap items-center gap-x-2 text-xs">
                      {t.m.visibility === "INTERNAL" ? (
                        <span className="text-warn">Internal note · {t.m.authorUser?.name ?? "Staff"}</span>
                      ) : t.m.author === "CUSTOMER" ? (
                        <span className="text-khaki">Customer</span>
                      ) : (
                        <span>{t.m.authorUser?.name ?? "Staff"} → customer</span>
                      )}
                      <span className="font-sans tracking-normal text-muted normal-case">{formatDateTime(t.at)}</span>
                      {t.m.author === "STAFF" && t.m.visibility === "CUSTOMER" && (
                        <span className={`tag ${t.m.emailed ? "tag-ok" : "tag-stop"}`}>{t.m.emailed ? "Emailed" : "Email failed"}</span>
                      )}
                    </p>
                    <p className="mt-2 text-sm whitespace-pre-line text-khaki">{t.m.body}</p>
                  </li>
                ),
              )}
            </ol>
          </Card>

          <Card title="Respond">
            <ActionForm action={postLeadMessageAction.bind(null, lead.id)} resetOnSuccess className="space-y-3">
              <fieldset className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <legend className="sr-only">Message type</legend>
                <label className="flex items-center gap-2">
                  <input type="radio" name="mode" value="reply" defaultChecked={!anonymised} disabled={anonymised} className="accent-[#8f9068]" />
                  Reply to customer <span className="text-muted">(emails {anonymised ? "—" : lead.customer.email})</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="mode" value="note" defaultChecked={anonymised} className="accent-[#c9a24a]" />
                  Internal note <span className="text-muted">(staff only)</span>
                </label>
              </fieldset>
              <ReplyComposer templates={anonymised ? [] : replyTemplates({ type: lead.type, firstName: lead.customer.name.replace(/\s*\(.*?\)\s*/g, " ").trim().split(/\s+/)[0] || "there", item: lead.productName, phone: shopPhone })} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">Never request license numbers, DOB or SSN by email. A first reply moves a New lead to Contacted.</p>
                <button type="submit" className="btn btn-primary">Send</button>
              </div>
            </ActionForm>
          </Card>

          <Card title={`Attachments (${lead.attachments.length}) — staff only`}>
            {lead.attachments.length > 0 && (
              <ul className="mb-4 divide-y divide-line text-sm">
                {lead.attachments.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                    <a href={`/media/${a.storageKey}`} className="link">{a.filename}</a>
                    <span className="text-xs text-muted">{Math.ceil(a.sizeBytes / 1024)} KB · {a.uploadedBy?.name ?? "—"} · {formatDateTime(a.createdAt)}</span>
                    <ActionForm action={deleteLeadAttachmentAction.bind(null, a.id)} confirm="Delete this attachment?">
                      <button type="submit" className="btn btn-sm btn-danger">Delete</button>
                    </ActionForm>
                  </li>
                ))}
              </ul>
            )}
            <ActionForm action={uploadLeadAttachmentAction.bind(null, lead.id)} resetOnSuccess className="flex flex-wrap items-center gap-3">
              <input type="file" name="file" required accept=".pdf,image/jpeg,image/png,image/webp" className="text-sm text-khaki-dim file:mr-3 file:border file:border-line-2 file:bg-carbon file:px-3 file:py-2 file:text-khaki" aria-label="Attachment" />
              <button type="submit" className="btn btn-sm btn-outline">Upload</button>
            </ActionForm>
            <p className="mt-2 text-xs text-muted">PDF, JPEG, PNG or WebP, up to 10 MB. Do not store 4473s or license scans here — those belong in the regulated records.</p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Status">
            {transitions.length === 0 ? (
              <p className="text-sm text-muted">No further transitions.</p>
            ) : (
              <ActionForm action={changeLeadStatusAction.bind(null, lead.id)} resetOnSuccess className="space-y-3">
                <div>
                  <label className="label" htmlFor="status">Move to</label>
                  <select id="status" name="status" className="input" required defaultValue="">
                    <option value="" disabled>Select…</option>
                    {transitions.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="note">Note (included in customer email)</label>
                  <textarea id="note" name="note" className="input min-h-20" maxLength={1000} />
                </div>
                <label className="flex items-center gap-2 text-sm text-khaki-dim">
                  <input type="checkbox" name="notify" defaultChecked={!anonymised} disabled={anonymised} className="check mt-0" />
                  Notify customer by email
                </label>
                <button type="submit" className="btn btn-primary w-full">Update status</button>
              </ActionForm>
            )}
            {p && (
              <p className="mt-3 border-t border-line pt-3 text-xs text-muted">
                Confirming a hold reserves {lead.quantity} unit. Completing a confirmed hold deducts it from stock; declining or cancelling releases it.
              </p>
            )}
          </Card>

          <Card title="Customer" action={<Link href={`/command/customers/${lead.customerId}`} className="link text-xs">CRM record</Link>}>
            <p className="display text-2xl">{lead.customer.name}</p>
            {anonymised ? (
              <p className="mt-2 text-sm text-muted">Personal data removed under the retention policy.</p>
            ) : (
              <dl className="mt-3 space-y-2 text-sm">
                <div><dt className="eyebrow text-xs">Email</dt><dd><a className="link" href={`mailto:${lead.customer.email}`}>{lead.customer.email}</a></dd></div>
                <div><dt className="eyebrow text-xs">Phone</dt><dd>{lead.customer.phone ? <a className="link" href={`tel:${lead.customer.phone}`}>{lead.customer.phone}</a> : "—"}</dd></div>
                <div><dt className="eyebrow text-xs">Prefers</dt><dd className="capitalize">{lead.preferredContact}</dd></div>
                <div>
                  <dt className="eyebrow text-xs">Declared license</dt>
                  <dd>{lead.declaredLicense ? LICENSE_LABELS[lead.declaredLicense] : "Not stated"} <span className="text-xs text-muted">(self-declared — verify the card in person)</span></dd>
                </div>
                <div><dt className="eyebrow text-xs">Attestations</dt><dd className="text-khaki-dim">Age: {lead.attestedAge ? "yes" : "no"} · In-person transfer: {lead.attestedInPerson ? "yes" : "no"}</dd></div>
                <div><dt className="eyebrow text-xs">History</dt><dd className="text-khaki-dim">{lead.customer._count.leads} request(s) on file</dd></div>
              </dl>
            )}
          </Card>

          {lead.productName && (
            <Card title="Item" action={p ? <Link href={`/command/inventory/${p.id}`} className="link text-xs">Edit product</Link> : undefined}>
              <p className="font-medium text-khaki">{lead.productName}</p>
              <p className="font-mono text-xs text-muted">{lead.productSku}</p>
              <p className="mt-2 text-sm">Quoted: <strong>{formatMoney(lead.quotedPriceCents)}</strong>{p && p.priceCents !== lead.quotedPriceCents && <span className="text-warn"> · now {formatMoney(p.priceCents)}</span>}</p>
              {p ? (
                <>
                  <dl className="mt-3 grid grid-cols-3 gap-px border border-line bg-line text-center">
                    {[["On hand", p.quantityOnHand], ["Reserved", p.quantityReserved], ["Available", p.quantityOnHand - p.quantityReserved]].map(([l, v]) => (
                      <div key={l} className="bg-carbon p-2"><dd className="display text-2xl">{v}</dd><dt className="eyebrow text-[0.65rem]">{l}</dt></div>
                    ))}
                  </dl>
                  <div className="mt-3"><ComplianceBadges product={p} /></div>
                  {p.complianceNotes && <p className="mt-2 text-xs text-khaki-dim">{p.complianceNotes}</p>}
                </>
              ) : (
                <p className="mt-2 text-sm text-warn">This product has since been deleted.</p>
              )}
            </Card>
          )}

          <Card title="Assignment & dates">
            <ActionForm action={updateLeadMetaAction.bind(null, lead.id)} className="space-y-3">
              <div>
                <label className="label" htmlFor="assignedToId">Assigned to</label>
                <select id="assignedToId" name="assignedToId" className="input" defaultValue={lead.assignedToId ?? ""}>
                  <option value="">Unassigned</option>
                  {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="holdExpiresAt">Hold expires</label>
                <input id="holdExpiresAt" name="holdExpiresAt" type="date" className="input" defaultValue={dateInput(lead.holdExpiresAt)} />
              </div>
              <div>
                <label className="label" htmlFor="followUpAt">Follow up on</label>
                <input id="followUpAt" name="followUpAt" type="date" className="input" defaultValue={dateInput(lead.followUpAt)} />
                <p className="mt-1 text-xs text-muted">Shows on the dashboard from that day until you clear it or close the lead.</p>
              </div>
              <button type="submit" className="btn btn-outline btn-sm">Save</button>
            </ActionForm>
          </Card>
        </div>
      </div>
    </>
  );
}
