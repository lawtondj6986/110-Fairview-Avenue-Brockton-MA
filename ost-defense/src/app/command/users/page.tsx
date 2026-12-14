import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Card, PageHeader } from "@/components/command-ui";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { adminResetPasswordAction, createUserAction, updateUserAction } from "../actions";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const admin = await requireAdmin();
  const { show } = await searchParams;
  const users = await db.user.findMany({
    where: show === "all" ? {} : { role: { in: ["STAFF", "ADMIN"] } },
    orderBy: [{ role: "desc" }, { name: "asc" }],
    take: 300,
  });
  return (
    <>
      <PageHeader title="Users" eyebrow="Administration">
        <a href={show === "all" ? "/command/users" : "/command/users?show=all"} className="btn btn-sm btn-outline">{show === "all" ? "Staff only" : "Include customers"}</a>
      </PageHeader>
      <div className="space-y-3">
        {users.map((u) => {
          const locked = u.lockedUntil && u.lockedUntil > new Date();
          return (
            <div key={u.id} className="panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-khaki">{u.name} {u.id === admin.id && <span className="tag tag-neutral ml-1">You</span>} {locked && <span className="tag tag-stop ml-1">Locked</span>} {!u.active && <span className="tag tag-stop ml-1">Deactivated</span>}</p>
                  <p className="text-sm text-muted">{u.email} · last login {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "never"}</p>
                </div>
                <ActionForm action={updateUserAction.bind(null, u.id)} className="flex flex-wrap items-center gap-3">
                  <select name="role" className="input w-auto" defaultValue={u.role} aria-label={`Role for ${u.name}`}>
                    <option value="CUSTOMER">Customer</option><option value="STAFF">Staff</option><option value="ADMIN">Admin</option>
                  </select>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={u.active} className="check mt-0" />Active</label>
                  <button type="submit" className="btn btn-sm btn-outline">Save</button>
                </ActionForm>
              </div>
              <details className="mt-3 border-t border-line pt-3">
                <summary className="cursor-pointer text-xs text-muted hover:text-khaki">Reset password</summary>
                <ActionForm action={adminResetPasswordAction.bind(null, u.id)} resetOnSuccess confirm={`Reset the password for ${u.email}? They will be signed out everywhere.`} className="mt-3 flex flex-wrap items-end gap-3">
                  <div><label className="label" htmlFor={`pw-${u.id}`}>New temporary password</label><input id={`pw-${u.id}`} name="password" type="password" className="input" required minLength={12} autoComplete="new-password" /></div>
                  <button type="submit" className="btn btn-sm btn-danger">Reset</button>
                </ActionForm>
              </details>
            </div>
          );
        })}
      </div>
      <Card title="Add user" className="mt-6 max-w-3xl">
        <ActionForm action={createUserAction} resetOnSuccess className="grid gap-4 md:grid-cols-2">
          <div><label className="label" htmlFor="nu-name">Full name</label><input id="nu-name" name="name" className="input" required maxLength={120} /></div>
          <div><label className="label" htmlFor="nu-email">Email</label><input id="nu-email" name="email" type="email" className="input" required autoComplete="off" /></div>
          <div>
            <label className="label" htmlFor="nu-role">Role</label>
            <select id="nu-role" name="role" className="input" defaultValue="STAFF"><option value="STAFF">Staff — leads, inventory, customers, content</option><option value="ADMIN">Admin — everything, incl. users &amp; settings</option><option value="CUSTOMER">Customer</option></select>
          </div>
          <div><label className="label" htmlFor="nu-pw">Temporary password (12+ characters)</label><input id="nu-pw" name="password" type="password" className="input" required minLength={12} autoComplete="new-password" /></div>
          <div className="md:col-span-2"><button type="submit" className="btn btn-primary">Create user</button></div>
        </ActionForm>
      </Card>
    </>
  );
}
