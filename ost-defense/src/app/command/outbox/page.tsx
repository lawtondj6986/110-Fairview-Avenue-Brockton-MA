import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeader } from "@/components/command-ui";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = { title: "Outbox" };

export default async function OutboxPage() {
  await requireStaff();
  // Account emails (verification / reset links) are deliberately excluded: they contain single-use secrets.
  const emails = await db.emailLog.findMany({ where: { leadId: { not: null } }, orderBy: { createdAt: "desc" }, take: 100 });
  const failed = await db.emailLog.count({ where: { status: "failed" } });
  return (
    <>
      <PageHeader title="Outbox" eyebrow="Lead email, last 100">
        {failed > 0 && <span className="tag tag-stop">{failed} failed delivery(ies)</span>}
      </PageHeader>
      <div className="panel">
        {emails.length === 0 ? <Empty>No email has been generated yet.</Empty> : (
          <ul className="divide-y divide-line">
            {emails.map((e) => (
              <li key={e.id} className="p-4">
                <details>
                  <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className={`tag ${e.status === "sent" ? "tag-ok" : e.status === "failed" ? "tag-stop" : "tag-warn"}`}>{e.status}</span>
                    <span className="min-w-0 flex-1 truncate font-medium text-khaki">{e.subject}</span>
                    <span className="text-khaki-dim">{e.toAddress}</span>
                    <span className="text-xs text-muted">{formatDateTime(e.createdAt)}</span>
                  </summary>
                  <pre className="mt-3 overflow-x-auto border border-line bg-carbon p-3 font-sans text-sm whitespace-pre-wrap text-khaki-dim">{e.body}</pre>
                  {e.error && <p className="mt-2 text-sm text-signal">{e.error}</p>}
                  {e.leadId && <Link href={`/command/leads/${e.leadId}`} className="link mt-2 inline-block text-sm">Open lead</Link>}
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">“logged” means no email provider is configured: the message was recorded here but not delivered.</p>
    </>
  );
}
