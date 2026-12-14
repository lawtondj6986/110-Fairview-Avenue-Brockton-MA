import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { StatusBadge, TypeBadge } from "@/components/badges";
import { db } from "@/lib/db";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { OPEN_STATUSES, STATUS_LABELS } from "@/lib/leads";
import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { customerCancelAction, customerReplyAction } from "../../actions";

export const metadata: Metadata = { title: "Request", robots: { index: false } };

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/account/requests/${id}`);
  if (!user.emailVerifiedAt) notFound();
  // Ownership is part of the query: a lead that is not yours simply does not exist.
  const lead = await db.lead.findFirst({
    where: { id, customer: { userId: user.id } },
    include: {
      product: { select: { slug: true, status: true } },
      messages: { where: { visibility: "CUSTOMER" }, orderBy: { createdAt: "asc" } },
      statusEvents: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!lead) notFound();
  const settings = await getSettings();
  const open = OPEN_STATUSES.includes(lead.status);

  const timeline = [
    ...lead.messages.map((m) => ({ at: m.createdAt, kind: "message" as const, m })),
    ...lead.statusEvents.filter((e) => e.fromStatus).map((e) => ({ at: e.createdAt, kind: "status" as const, e })),
  ].sort((a, b) => a.at.getTime() - b.at.getTime());

  return (
    <div className="container-x max-w-3xl py-12">
      <Link href="/account" className="link text-sm">← My account</Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="font-mono text-lg tracking-widest text-olive">{lead.reference}</span>
        <TypeBadge type={lead.type} />
        <StatusBadge status={lead.status} />
      </div>
      <h1 className="display mt-3 text-4xl">{lead.productName ?? lead.subject ?? "General message"}</h1>
      <div className="rule-red mt-4" />

      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
        <div><dt className="eyebrow text-xs">Submitted</dt><dd className="mt-1 text-khaki-dim">{formatDate(lead.createdAt)}</dd></div>
        {lead.productName && <div><dt className="eyebrow text-xs">Quoted price</dt><dd className="mt-1 text-khaki-dim">{formatMoney(lead.quotedPriceCents)}</dd></div>}
        {lead.holdExpiresAt && <div><dt className="eyebrow text-xs">Hold expires</dt><dd className="mt-1 text-khaki-dim">{formatDate(lead.holdExpiresAt)}</dd></div>}
      </dl>
      {lead.product?.status === "ACTIVE" && <Link href={`/catalog/${lead.product.slug}`} className="link mt-3 inline-block text-sm">View item</Link>}

      {(lead.status === "HOLD_CONFIRMED" || lead.status === "READY_FOR_PICKUP") && (
        <div className="mt-6 border-l-2 border-signal bg-panel px-4 py-3 text-sm text-khaki-dim">
          <p className="font-display text-lg font-bold uppercase tracking-[0.12em] text-khaki">Pickup is in person only</p>
          <p className="mt-1">Bring your valid Massachusetts license. The transfer includes ATF Form 4473 and a NICS background check. Nothing is shipped.</p>
        </div>
      )}

      <section className="mt-10" aria-labelledby="conv-h">
        <h2 id="conv-h" className="eyebrow">Conversation</h2>
        <ol className="mt-4 space-y-3">
          {timeline.length === 0 && <li className="text-sm text-muted">No messages yet.</li>}
          {timeline.map((t) =>
            t.kind === "status" ? (
              <li key={t.e.id} className="flex items-center gap-3 text-xs text-muted">
                <span className="h-px flex-1 bg-line" />
                Status: {STATUS_LABELS[t.e.toStatus]} · {formatDateTime(t.at)}
                <span className="h-px flex-1 bg-line" />
              </li>
            ) : (
              <li key={t.m.id} className={`panel p-4 ${t.m.author === "CUSTOMER" ? "ml-6 border-line-2" : "mr-6 border-l-2 border-l-olive"}`}>
                <p className="eyebrow text-xs">{t.m.author === "CUSTOMER" ? "You" : "OST Defense"} · <span className="text-muted">{formatDateTime(t.at)}</span></p>
                <p className="mt-2 whitespace-pre-line text-khaki-dim">{t.m.body}</p>
              </li>
            ),
          )}
        </ol>
      </section>

      {open ? (
        <section className="mt-8 space-y-6">
          <ActionForm action={customerReplyAction.bind(null, lead.id)} resetOnSuccess className="space-y-3">
            <label className="label" htmlFor="body">Reply</label>
            <textarea id="body" name="body" className="input" required maxLength={4000} />
            <p className="text-xs text-muted">Do not include license numbers or other sensitive identifiers.</p>
            <button type="submit" className="btn btn-primary">Send reply</button>
          </ActionForm>
          <ActionForm action={customerCancelAction.bind(null, lead.id)} confirm="Cancel this request?">
            <button type="submit" className="btn btn-danger btn-sm">Cancel this request</button>
          </ActionForm>
        </section>
      ) : (
        <p className="mt-8 text-sm text-muted">This request is closed. For anything further, call {settings.phone} or submit a new request.</p>
      )}
    </div>
  );
}
