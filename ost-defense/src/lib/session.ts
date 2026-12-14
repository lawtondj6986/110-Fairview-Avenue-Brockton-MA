import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import type { Role } from "@/generated/prisma/enums";
import { db } from "./db";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  emailVerifiedAt: Date | null;
};

/**
 * Resolves the signed-in user against the database on every request.
 * The JWT only proves identity; role, active flag and sessionVersion are read
 * fresh, so deactivating a user or changing a role takes effect immediately
 * and "sign out everywhere" is a single counter increment.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await db.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, active: true, sessionVersion: true, emailVerifiedAt: true },
  });
  if (!user || !user.active) return null;
  if (user.sessionVersion !== ((session as { sv?: number }).sv ?? 0)) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role, emailVerifiedAt: user.emailVerifiedAt };
});

export function isStaff(user: SessionUser | null): user is SessionUser {
  return !!user && (user.role === "STAFF" || user.role === "ADMIN");
}

/** For pages. Redirects anonymous users to login and non-staff to the home page. */
export async function requireStaff(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/command");
  if (!isStaff(user)) redirect("/");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireStaff();
  if (user.role !== "ADMIN") redirect("/command?denied=1");
  return user;
}

export async function requireUser(next = "/account"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export class AuthzError extends Error {}

/** For Server Actions and route handlers: throws instead of redirecting. */
export async function assertStaff(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!isStaff(user)) throw new AuthzError("Not authorized");
  return user;
}

export async function assertAdmin(): Promise<SessionUser> {
  const user = await assertStaff();
  if (user.role !== "ADMIN") throw new AuthzError("Administrator access required");
  return user;
}
