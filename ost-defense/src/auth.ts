import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { ipFromHeaders } from "@/lib/request";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

const MAX_FAILED_LOGINS = 8;
const LOCK_MINUTES = 15;
// Compared against when the account does not exist, so response time does not
// reveal which emails are registered.
const DUMMY_HASH = "$2b$12$CwTycUXWue0Thq9StjUM0uJ8.9l1Zq5cQy4QXSmG0j0JQq1pS1r6.";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 12 * 60 * 60, updateAge: 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;
        const ip = ipFromHeaders(request.headers);

        const [byIp, byEmail] = await Promise.all([
          rateLimit(`login:ip:${ip}`, 30, 15 * 60),
          rateLimit(`login:email:${email}`, 12, 15 * 60),
        ]);
        if (!byIp.ok || !byEmail.ok) {
          await audit({ action: "auth.login_throttled", summary: `Throttled login for ${email}`, ip });
          return null;
        }

        const user = await db.user.findUnique({ where: { email } });
        if (!user) {
          await bcrypt.compare(password, DUMMY_HASH);
          return null;
        }
        if (user.lockedUntil && user.lockedUntil > new Date()) {
          await audit({ actor: user, action: "auth.login_blocked_locked", entityType: "User", entityId: user.id, ip });
          return null;
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid || !user.active) {
          const failed = user.failedLogins + 1;
          const lock = failed >= MAX_FAILED_LOGINS;
          await db.user.update({
            where: { id: user.id },
            data: {
              failedLogins: lock ? 0 : failed,
              lockedUntil: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000) : user.lockedUntil,
            },
          });
          await audit({
            actor: user,
            action: lock ? "auth.account_locked" : "auth.login_failed",
            entityType: "User",
            entityId: user.id,
            ip,
          });
          return null;
        }

        await db.user.update({
          where: { id: user.id },
          data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
        });
        await audit({ actor: user, action: "auth.login", entityType: "User", entityId: user.id, ip });
        return { id: user.id, email: user.email, name: user.name, sv: user.sessionVersion } as {
          id: string;
          email: string;
          name: string;
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.sv = (user as { sv?: number }).sv ?? 0;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      (session as { sv?: number }).sv = typeof token.sv === "number" ? token.sv : 0;
      return session;
    },
  },
});
