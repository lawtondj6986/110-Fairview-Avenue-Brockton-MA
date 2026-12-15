import type { Metadata } from "next";
import Link from "next/link";
import { Lockup } from "@/components/brand";
import { CommandNav, type NavItem } from "@/components/command-nav";
import { logoutAction } from "@/lib/auth-actions";
import { db } from "@/lib/db";
import { OPEN_STATUSES } from "@/lib/leads";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = { title: { default: "Command Center", template: "%s · Command Center" }, robots: { index: false, follow: false } };

export default async function CommandLayout({ children }: { children: React.ReactNode }) {
  // Every page and action below re-checks authorization itself; this is the first gate, not the only one.
  const user = await requireStaff();
  const attention = await db.lead.count({ where: { status: { in: OPEN_STATUSES }, needsAttention: true } });

  const items: NavItem[] = [
    { href: "/command", label: "Dashboard" },
    { href: "/command/leads", label: "Leads & Holds", badge: attention },
    { href: "/command/inventory", label: "Inventory" },
    { href: "/command/customers", label: "Customers" },
    { href: "/command/subscribers", label: "First Look" },
    { href: "/command/content", label: "Content" },
    { href: "/command/outbox", label: "Outbox" },
    { href: "/command/audit", label: "Audit Log" },
    ...(user.role === "ADMIN"
      ? [
          { href: "/command/users", label: "Users" },
          { href: "/command/settings", label: "Settings" },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-line bg-carbon px-4">
        <div className="flex items-center gap-4">
          <Lockup href="/command" compact />
          <span className="eyebrow hidden border-l border-line-2 pl-4 text-xs sm:inline">Command Center</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-khaki-dim md:inline">
            {user.name} <span className="tag tag-neutral ml-1">{user.role}</span>
          </span>
          <Link href="/" className="btn btn-sm btn-outline">View site</Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-sm btn-outline">Sign out</button>
          </form>
        </div>
      </header>
      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="border-b border-line bg-carbon lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
          <CommandNav items={items} />
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
