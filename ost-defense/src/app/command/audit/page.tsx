import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeader, Pager } from "@/components/command-ui";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = { title: "Audit log" };
const PAGE_SIZE = 75;
const AREAS = ["auth", "lead", "product", "category", "customer", "content", "user", "settings", "retention"];
const LINKS: Record<string, string> = { Lead: "/command/leads/", Product: "/command/inventory/", Customer: "/command/customers/" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireStaff();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.trim().slice(0, 80);
  const where: Prisma.AuditLogWhereInput = {};
  if (sp.area && AREAS.includes(sp.area)) where.action = { startsWith: `${sp.area}.` };
  if (q) where.OR = [{ actorEmail: { contains: q, mode: "insensitive" } }, { summary: { contains: q, mode: "insensitive" } }, { action: { contains: q, mode: "insensitive" } }];
  const [rows, total] = await Promise.all([
    db.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    db.auditLog.count({ where }),
  ]);
  return (
    <>
      <PageHeader title="Audit log" eyebrow="Append-only record of sensitive actions" />
      <form method="get" className="panel mb-4 grid gap-3 p-3 sm:grid-cols-[2fr_1fr_auto]">
        <input name="q" type="search" className="input" placeholder="Actor email, action or summary" defaultValue={q} aria-label="Search audit log" />
        <select name="area" className="input" defaultValue={sp.area ?? ""} aria-label="Area">
          <option value="">All areas</option>
          {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <button type="submit" className="btn btn-primary btn-sm">Filter</button>
      </form>
      <div className="panel overflow-x-auto">
        {rows.length === 0 ? <Empty>No entries.</Empty> : (
          <table className="w-full min-w-[56rem] border-collapse">
            <thead className="border-b border-line"><tr><th className="th">When</th><th className="th">Actor</th><th className="th">Action</th><th className="th">Detail</th><th className="th">IP</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="td text-xs whitespace-nowrap text-muted">{formatDateTime(r.createdAt)}</td>
                  <td className="td text-khaki-dim">{r.actorEmail ?? <span className="text-muted">public</span>}</td>
                  <td className="td font-mono text-xs text-olive">{r.action}</td>
                  <td className="td text-khaki-dim">
                    {r.summary}
                    {r.entityType && r.entityId && LINKS[r.entityType] && <Link href={`${LINKS[r.entityType]}${r.entityId}`} className="link ml-2 text-xs">open</Link>}
                  </td>
                  <td className="td font-mono text-xs text-muted">{r.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pager page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(p) => `/command/audit?${new URLSearchParams({ ...(q ? { q } : {}), ...(sp.area ? { area: sp.area } : {}), page: String(p) })}`} />
    </>
  );
}
