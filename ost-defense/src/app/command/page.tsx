import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { StatusBadge, TypeBadge } from "@/components/badges";
import { Card, Empty, PageHeader } from "@/components/command-ui";
import { SetupChecklist } from "@/components/setup-checklist";
import { db } from "@/lib/db";
import { formatDate, formatDateTime, timeAgo } from "@/lib/format";
import { OPEN_STATUSES } from "@/lib/leads";
import { requireStaff } from "@/lib/session";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireStaff();
  const { denied } = await searchParams;
  const now = new Date();
  const soon = new Date(now.getTime() + 2 * 86_400_000);
  const dayAgo = new Date(now.getTime() - 86_400_000);

  const [byStatus, attention, queue, expiring, mine, lowStock, activity, new24h] = await Promise.all([
    db.lead.groupBy({ by: ["status"], where: { status: { in: OPEN_STATUSES } }, _count: true }),
    db.lead.count({ where: { status: { in: OPEN_STATUSES }, needsAttention: true } }),
    db.lead.findMany({
      where: { status: { in: OPEN_STATUSES }, needsAttention: true },
      orderBy: { lastActivityAt: "asc" },
      take: 12,
      include: { customer: { select: { name: true } }, assignedTo: { select: { name: true } } },
    }),
    db.lead.findMany({
      where: { status: { in: ["HOLD_CONFIRMED", "READY_FOR_PICKUP"] }, holdExpiresAt: { lt: soon } },
      orderBy: { holdExpiresAt: "asc" },
      take: 8,
      include: { customer: { select: { name: true } } },
    }),
    db.lead.count({ where: { status: { in: OPEN_STATUSES }, assignedToId: user.id } }),
    db.$queryRaw<{ id: string; sku: string; name: string; manufacturer: string; onHand: number; reserved: number }[]>`
      SELECT "id", "sku", "name", "manufacturer", "quantityOnHand" AS "onHand", "quantityReserved" AS "reserved"
      FROM "Product" WHERE "status" = 'ACTIVE' AND "quantityOnHand" - "quantityReserved" <= 1
      ORDER BY "quantityOnHand" - "quantityReserved" ASC, "name" ASC LIMIT 8`,
    db.auditLog.findMany({ where: { NOT: { action: { startsWith: "auth.login" } } }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.lead.count({ where: { createdAt: { gt: dayAgo } } }),
  ]);
  const weekOut = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const followUps = await db.lead.findMany({
    where: { status: { in: OPEN_STATUSES }, followUpAt: { lt: weekOut } },
    orderBy: { followUpAt: "asc" },
    take: 8,
    include: { customer: { select: { name: true } } },
  });
  const count = (s: string) => byStatus.find((r) => r.status === s)?._count ?? 0;

  const tiles = [
    { label: "Needs attention", value: attention, href: "/command/leads?attention=1", hot: attention > 0 },
    { label: "New", value: count("NEW"), href: "/command/leads?status=NEW" },
    { label: "Contacted", value: count("CONTACTED"), href: "/command/leads?status=CONTACTED" },
    { label: "Holds confirmed", value: count("HOLD_CONFIRMED"), href: "/command/leads?status=HOLD_CONFIRMED" },
    { label: "Ready for pickup", value: count("READY_FOR_PICKUP"), href: "/command/leads?status=READY_FOR_PICKUP" },
    { label: "Assigned to me", value: mine, href: "/command/leads?assigned=me" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" eyebrow={formatDate(now)}>
        <AutoRefresh seconds={30} />
      </PageHeader>
      {denied && <p role="alert" className="mb-4 border border-signal/60 px-3 py-2 text-sm text-[#f0a3a6]">That area requires administrator access.</p>}

      <ul className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3 xl:grid-cols-6">
        {tiles.map((t) => (
          <li key={t.label} className={t.hot ? "bg-signal-dim/30" : "bg-panel"}>
            <Link href={t.href} className="block p-4 hover:bg-panel-2">
              <span className={`display block text-5xl ${t.hot ? "text-white" : ""}`}>{t.value}</span>
              <span className="eyebrow mt-2 block text-xs">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">{new24h} new request{new24h === 1 ? "" : "s"} in the last 24 hours.</p>

      <SetupChecklist isAdmin={user.role === "ADMIN"} />

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Work queue — oldest waiting first" action={<Link href="/command/leads" className="link text-xs">All leads</Link>}>
          {queue.length === 0 ? (
            <Empty>Queue is clear. Nothing is waiting on staff.</Empty>
          ) : (
            <ul className="-m-4 divide-y divide-line">
              {queue.map((l) => (
                <li key={l.id} className="relative flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-panel-2">
                  <span className="font-mono text-xs tracking-widest text-olive">{l.reference}</span>
                  <Link href={`/command/leads/${l.id}`} className="order-last min-w-0 basis-full truncate font-medium text-khaki after:absolute after:inset-0 sm:order-none sm:flex-1 sm:basis-0">
                    {l.customer.name} <span className="text-muted">— {l.productName ?? l.subject ?? "General message"}</span>
                  </Link>
                  <TypeBadge type={l.type} />
                  <StatusBadge status={l.status} />
                  <span className="ml-auto w-20 text-right text-xs text-muted sm:ml-0">{timeAgo(l.lastActivityAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Holds expiring / expired">
            {expiring.length === 0 ? (
              <Empty>No holds expiring in the next 48 hours.</Empty>
            ) : (
              <ul className="space-y-3 text-sm">
                {expiring.map((l) => {
                  const expired = l.holdExpiresAt! < now;
                  return (
                    <li key={l.id} className="flex items-start justify-between gap-3">
                      <Link href={`/command/leads/${l.id}`} className="link">
                        {l.reference} · {l.customer.name}
                        <span className="block text-xs text-muted no-underline">{l.productName}</span>
                      </Link>
                      <span className={`tag ${expired ? "tag-stop" : "tag-warn"}`}>{expired ? "Expired" : "Expires"} {formatDate(l.holdExpiresAt)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          <Card title="Follow-ups">
            {followUps.length === 0 ? (
              <Empty>Nothing to follow up this week. Set a date on any lead.</Empty>
            ) : (
              <ul className="space-y-3 text-sm">
                {followUps.map((l) => {
                  // Dates are stored at 5 PM Eastern; the follow-up is due from the start of that day.
                  const due = l.followUpAt!.getTime() - 17 * 60 * 60 * 1000 <= now.getTime();
                  return (
                    <li key={l.id} className="flex items-start justify-between gap-3">
                      <Link href={`/command/leads/${l.id}`} className="link">
                        {l.reference} · {l.customer.name}
                        <span className="block text-xs text-muted no-underline">{l.productName ?? l.subject}</span>
                      </Link>
                      <span className={`tag ${due ? "tag-stop" : "tag-neutral"}`}>{due ? "Due" : "On"} {formatDate(l.followUpAt)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          <Card title="Low stock (active listings)" action={<Link href="/command/inventory" className="link text-xs">Inventory</Link>}>
            {lowStock.length === 0 ? (
              <Empty>All active listings have stock.</Empty>
            ) : (
              <ul className="space-y-2 text-sm">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3">
                    <Link href={`/command/inventory/${p.id}`} className="link truncate">{p.manufacturer} {p.name}</Link>
                    <span className="font-mono text-xs whitespace-nowrap text-khaki-dim">{p.onHand - p.reserved} avail · {p.reserved} held</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Card title="Recent activity" className="mt-6" action={<Link href="/command/audit" className="link text-xs">Audit log</Link>}>
        <ul className="space-y-2 text-sm">
          {activity.map((a) => (
            <li key={a.id} className="flex flex-wrap gap-x-3 border-b border-line pb-2 last:border-0 sm:border-0 sm:pb-0">
              <span className="w-40 shrink-0 text-xs leading-6 text-muted">{formatDateTime(a.createdAt)}</span>
              <span className="font-mono text-xs leading-6 text-olive">{a.action}</span>
              <span className="min-w-0 basis-full truncate text-khaki-dim sm:flex-1 sm:basis-0">{a.summary ?? ""}</span>
              <span className="text-xs leading-6 text-muted">{a.actorEmail ?? "public"}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
