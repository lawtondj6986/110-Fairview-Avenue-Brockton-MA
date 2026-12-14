import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { StatusBadge, TypeBadge } from "@/components/badges";
import { Empty, PageHeader, Pager } from "@/components/command-ui";
import type { Prisma } from "@/generated/prisma/client";
import type { LeadStatus, LeadType } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { CLOSED_STATUSES, OPEN_STATUSES, STATUS_LABELS, TYPE_LABELS } from "@/lib/leads";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = { title: "Leads & Holds" };
const PAGE_SIZE = 40;

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireStaff();
  const sp = await searchParams;
  const status = sp.status ?? "open";
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.trim().slice(0, 80);

  const where: Prisma.LeadWhereInput = {};
  if (status === "open") where.status = { in: OPEN_STATUSES };
  else if (status === "closed") where.status = { in: CLOSED_STATUSES };
  else if (status in STATUS_LABELS) where.status = status as LeadStatus;
  if (sp.type && sp.type in TYPE_LABELS) where.type = sp.type as LeadType;
  if (sp.assigned === "me") where.assignedToId = user.id;
  if (sp.assigned === "none") where.assignedToId = null;
  if (sp.attention === "1") where.needsAttention = true;
  if (q)
    where.OR = [
      { reference: { contains: q, mode: "insensitive" } },
      { productName: { contains: q, mode: "insensitive" } },
      { productSku: { contains: q, mode: "insensitive" } },
      { customer: { name: { contains: q, mode: "insensitive" } } },
      { customer: { email: { contains: q, mode: "insensitive" } } },
      { customer: { phone: { contains: q } } },
    ];

  const [leads, total] = await Promise.all([
    db.lead.findMany({
      where,
      orderBy: [{ needsAttention: "desc" }, { lastActivityAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { customer: { select: { name: true, email: true } }, assignedTo: { select: { name: true } } },
    }),
    db.lead.count({ where }),
  ]);

  const params = new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1] && e[0] !== "page"));
  const hrefFor = (p: number) => `/command/leads?${new URLSearchParams({ ...Object.fromEntries(params), page: String(p) })}`;

  return (
    <>
      <PageHeader title="Leads & Holds" eyebrow="Requests">
        <AutoRefresh seconds={30} />
        <a href={`/command/leads/export?${params}`} className="btn btn-sm btn-outline">Export CSV</a>
      </PageHeader>

      <form method="get" className="panel mb-4 grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <input name="q" type="search" className="input" placeholder="Reference, customer, email, phone, item, SKU" defaultValue={q} aria-label="Search leads" />
        <select name="status" className="input" defaultValue={status} aria-label="Status">
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="all">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select name="type" className="input" defaultValue={sp.type ?? ""} aria-label="Type">
          <option value="">All types</option>
          {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select name="assigned" className="input" defaultValue={sp.assigned ?? ""} aria-label="Assignment">
          <option value="">Anyone</option>
          <option value="me">Assigned to me</option>
          <option value="none">Unassigned</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary btn-sm flex-1">Filter</button>
          <Link href="/command/leads" className="btn btn-outline btn-sm">Reset</Link>
        </div>
      </form>

      <div className="panel overflow-x-auto">
        {leads.length === 0 ? (
          <Empty>No leads match.</Empty>
        ) : (
          <table className="w-full min-w-[52rem] border-collapse">
            <thead className="border-b border-line">
              <tr>
                <th className="th w-6"><span className="sr-only">Attention</span></th>
                <th className="th">Reference</th>
                <th className="th">Customer</th>
                <th className="th">Item / subject</th>
                <th className="th">Type</th>
                <th className="th">Status</th>
                <th className="th">Assigned</th>
                <th className="th text-right">Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {leads.map((l) => (
                <tr key={l.id} className="relative hover:bg-panel-2">
                  <td className="td">{l.needsAttention && <span className="block size-2.5 rounded-full bg-signal" title="Needs attention" />}</td>
                  <td className="td font-mono text-xs tracking-widest">
                    <Link href={`/command/leads/${l.id}`} className="text-olive after:absolute after:inset-0 hover:text-khaki">{l.reference}</Link>
                  </td>
                  <td className="td">
                    <span className="font-medium text-khaki">{l.customer.name}</span>
                    <span className="block text-xs text-muted">{l.customer.email}</span>
                  </td>
                  <td className="td max-w-xs truncate text-khaki-dim">{l.productName ?? l.subject ?? "General message"}</td>
                  <td className="td"><TypeBadge type={l.type} /></td>
                  <td className="td"><StatusBadge status={l.status} /></td>
                  <td className="td text-khaki-dim">{l.assignedTo?.name ?? <span className="text-muted">—</span>}</td>
                  <td className="td text-right text-xs whitespace-nowrap text-muted">{timeAgo(l.lastActivityAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pager page={page} pageSize={PAGE_SIZE} total={total} hrefFor={hrefFor} />
    </>
  );
}
