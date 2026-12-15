import type { Metadata } from "next";
import { Empty, PageHeader } from "@/components/command-ui";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = { title: "First Look list" };

export default async function SubscribersPage() {
  await requireStaff();
  const [subs, active, left] = await Promise.all([
    db.subscriber.findMany({ where: { unsubscribedAt: null }, orderBy: { createdAt: "desc" }, take: 500 }),
    db.subscriber.count({ where: { unsubscribedAt: null } }),
    db.subscriber.count({ where: { unsubscribedAt: { not: null } } }),
  ]);
  return (
    <>
      <PageHeader title="First Look list" eyebrow="Marketing" />
      <div className="panel mb-4 flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
        <p className="text-khaki-dim">
          <span className="display mr-2 text-2xl text-khaki">{active}</span> subscribed
          <span className="mx-3 text-line-2">|</span>
          {left} unsubscribed (never email these)
        </p>
        <a href="/command/subscribers/export" className="btn btn-sm btn-outline">Export CSV</a>
      </div>
      <p className="mb-4 text-xs text-muted">
        These people asked to hear about new arrivals. The export includes each person&apos;s unsubscribe link: include it in every email you send them.
      </p>
      <div className="panel overflow-x-auto">
        {subs.length === 0 ? <Empty>Nobody has joined yet. The sign-up form is on the homepage.</Empty> : (
          <table className="w-full min-w-[40rem] border-collapse">
            <thead className="border-b border-line">
              <tr><th className="th">Email</th><th className="th">Name</th><th className="th">Interested in</th><th className="th">Joined</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subs.map((s) => (
                <tr key={s.id}>
                  <td className="td text-khaki">{s.email}</td>
                  <td className="td">{s.name ?? "—"}</td>
                  <td className="td">{s.interests ?? "Everything"}</td>
                  <td className="td whitespace-nowrap">{formatDate(s.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {active > subs.length && <p className="mt-3 text-xs text-muted">Showing the newest {subs.length}. The export has everyone.</p>}
    </>
  );
}
