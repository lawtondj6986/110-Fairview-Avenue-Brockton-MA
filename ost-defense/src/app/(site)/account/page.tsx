import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { StatusBadge, TypeBadge } from "@/components/badges";
import { logoutAction, resendVerificationAction } from "@/lib/auth-actions";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { changePasswordAction, updateProfileAction } from "./actions";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser();
  const verified = Boolean(user.emailVerifiedAt);
  const customer = verified
    ? await db.customer.findUnique({
        where: { userId: user.id },
        include: { leads: { orderBy: { createdAt: "desc" }, take: 50 } },
      })
    : null;

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="display mt-2 text-5xl">{user.name}</h1>
          <p className="mt-2 text-sm text-muted">{user.email}</p>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="btn btn-outline btn-sm">Sign out</button>
        </form>
      </div>
      <div className="rule-red mt-5" />

      {!verified && (
        <div className="panel mt-8 border-warn/40 p-5">
          <p className="display text-xl text-warn">Confirm your email</p>
          <p className="mt-1 text-sm text-khaki-dim">
            To protect your information, requests are only shown once you have confirmed that {user.email} belongs to
            you. Check your inbox for the link.
          </p>
          <ActionForm action={resendVerificationAction} className="mt-3">
            <button type="submit" className="btn btn-outline btn-sm">Resend link</button>
          </ActionForm>
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="req-h">
          <h2 id="req-h" className="eyebrow">My requests</h2>
          {!customer || customer.leads.length === 0 ? (
            <div className="panel mt-4 p-8 text-center">
              <p className="text-khaki-dim">{verified ? "You have no requests yet." : "Confirm your email to see your requests."}</p>
              <Link href="/catalog" className="btn btn-primary btn-sm mt-4">Browse the catalog</Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {customer.leads.map((lead) => (
                <li key={lead.id} className="panel relative p-4 hover:border-olive-dim">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm tracking-widest text-olive">{lead.reference}</span>
                    <span className="flex gap-2"><TypeBadge type={lead.type} /><StatusBadge status={lead.status} /></span>
                  </div>
                  <Link href={`/account/requests/${lead.id}`} className="display mt-2 block text-xl after:absolute after:inset-0 hover:text-white">
                    {lead.productName ?? lead.subject ?? "General message"}
                  </Link>
                  <p className="mt-1 text-xs text-muted">Submitted {formatDate(lead.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-8">
          <section aria-labelledby="prof-h" className="panel p-5">
            <h2 id="prof-h" className="eyebrow text-xs">Profile</h2>
            <ActionForm action={updateProfileAction} className="mt-4 space-y-4">
              <div>
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" name="name" className="input" required defaultValue={user.name} maxLength={120} />
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone</label>
                <input id="phone" name="phone" type="tel" className="input" defaultValue={customer?.phone ?? ""} maxLength={30} disabled={!verified} />
              </div>
              <button type="submit" className="btn btn-outline btn-sm">Save</button>
            </ActionForm>
          </section>
          <section aria-labelledby="pw-h" className="panel p-5">
            <h2 id="pw-h" className="eyebrow text-xs">Change password</h2>
            <ActionForm action={changePasswordAction} resetOnSuccess className="mt-4 space-y-4">
              <div>
                <label className="label" htmlFor="current">Current password</label>
                <input id="current" name="current" type="password" className="input" required autoComplete="current-password" />
              </div>
              <div>
                <label className="label" htmlFor="password">New password</label>
                <input id="password" name="password" type="password" className="input" required minLength={12} autoComplete="new-password" />
              </div>
              <div>
                <label className="label" htmlFor="confirm">Confirm new password</label>
                <input id="confirm" name="confirm" type="password" className="input" required autoComplete="new-password" />
              </div>
              <button type="submit" className="btn btn-outline btn-sm">Update password</button>
            </ActionForm>
          </section>
        </div>
      </div>
    </div>
  );
}
