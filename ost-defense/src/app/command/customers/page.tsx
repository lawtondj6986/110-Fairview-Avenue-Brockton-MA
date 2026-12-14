import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeader, Pager } from "@/components/command-ui";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = { title: "Customers" };
const PAGE_SIZE = 50;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireStaff();
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 80);
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.CustomerWhereInput = { anonymizedAt: null };
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }];
  const [customers, total] = await Promise.all([
    db.customer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { leads: true, notes: true } }, leads: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } } },
    }),
    db.customer.count({ where }),
  ]);

  return (
    <>
      <PageHeader title="Customers" eyebrow="CRM" />
      <form method="get" className="panel mb-4 flex gap-3 p-3">
        <input name="q" type="search" className="input" placeholder="Name, email or phone" defaultValue={q} aria-label="Search customers" />
        <button type="submit" className="btn btn-primary btn-sm">Search</button>
      </form>
      <div className="panel overflow-x-auto">
        {customers.length === 0 ? <Empty>No customers found.</Empty> : (
          <table className="w-full min-w-[44rem] border-collapse">
            <thead className="border-b border-line">
              <tr><th className="th">Name</th><th className="th">Email</th><th className="th">Phone</th><th className="th">License</th><th className="th text-right">Requests</th><th className="th text-right">Notes</th><th className="th text-right">Last request</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((c) => (
                <tr key={c.id} className="relative hover:bg-panel-2">
                  <td className="td"><Link href={`/command/customers/${c.id}`} className="font-medium text-khaki after:absolute after:inset-0">{c.name}</Link>{c.userId && <span className="tag tag-neutral ml-2">Account</span>}</td>
                  <td className="td text-khaki-dim">{c.email}</td>
                  <td className="td text-khaki-dim">{c.phone ?? "—"}</td>
                  <td className="td text-khaki-dim">{c.licenseType ?? "—"}</td>
                  <td className="td text-right font-mono">{c._count.leads}</td>
                  <td className="td text-right font-mono">{c._count.notes}</td>
                  <td className="td text-right text-xs text-muted">{formatDate(c.leads[0]?.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pager page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(p) => `/command/customers?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`} />
    </>
  );
}
