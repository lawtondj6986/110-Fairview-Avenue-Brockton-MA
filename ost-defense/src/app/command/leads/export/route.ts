import type { Prisma } from "@/generated/prisma/client";
import type { LeadStatus, LeadType } from "@/generated/prisma/enums";
import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { CLOSED_STATUSES, OPEN_STATUSES, STATUS_LABELS, TYPE_LABELS } from "@/lib/leads";
import { getCurrentUser, isStaff } from "@/lib/session";

/** Neutralises spreadsheet formula injection and escapes for CSV. */
function cell(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!isStaff(user)) return new Response("Not found", { status: 404 });
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") ?? "open";
  const type = sp.get("type");

  const where: Prisma.LeadWhereInput = {};
  if (status === "open") where.status = { in: OPEN_STATUSES };
  else if (status === "closed") where.status = { in: CLOSED_STATUSES };
  else if (status in STATUS_LABELS) where.status = status as LeadStatus;
  if (type && type in TYPE_LABELS) where.type = type as LeadType;

  const leads = await db.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 5000,
    include: { customer: true, assignedTo: { select: { name: true } } },
  });

  const header = ["Reference", "Type", "Status", "Created (UTC)", "Last activity (UTC)", "Customer", "Email", "Phone", "Declared license", "Item", "SKU", "Quoted price", "Hold expires (UTC)", "Assigned to"];
  const rows = leads.map((l) =>
    [
      l.reference, TYPE_LABELS[l.type], STATUS_LABELS[l.status], l.createdAt.toISOString(), l.lastActivityAt.toISOString(),
      l.customer.name, l.customer.email, l.customer.phone, l.declaredLicense, l.productName ?? l.subject, l.productSku,
      l.quotedPriceCents != null ? (l.quotedPriceCents / 100).toFixed(2) : "", l.holdExpiresAt?.toISOString(), l.assignedTo?.name,
    ].map(cell).join(","),
  );

  // Exports move customer PII out of the system: always on the audit trail.
  await audit({ actor: user, action: "lead.exported", summary: `Exported ${leads.length} lead(s) to CSV`, metadata: { status, type, count: leads.length } });

  return new Response([header.map(cell).join(","), ...rows].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ost-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
