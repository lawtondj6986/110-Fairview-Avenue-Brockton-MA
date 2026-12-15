import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { getCurrentUser, isStaff } from "@/lib/session";
import { appUrl } from "@/lib/site";

/** Neutralises spreadsheet formula injection and escapes for CSV. */
function cell(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!isStaff(user)) return new Response("Not found", { status: 404 });
  const subs = await db.subscriber.findMany({ where: { unsubscribedAt: null }, orderBy: { createdAt: "desc" }, take: 20000 });
  const base = appUrl();
  const rows = subs.map((s) => [s.email, s.name, s.interests, s.createdAt.toISOString(), `${base}/unsubscribe/${s.token}`].map(cell).join(","));
  await audit({ actor: user, action: "subscriber.exported", summary: `Exported ${subs.length} First Look subscriber(s) to CSV`, metadata: { count: subs.length } });
  return new Response([["Email", "Name", "Interested in", "Joined (UTC)", "Unsubscribe link"].map(cell).join(","), ...rows].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ost-first-look-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
