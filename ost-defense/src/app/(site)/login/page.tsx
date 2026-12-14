import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { loginAction } from "@/lib/auth-actions";
import { getCurrentUser, isStaff } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(isStaff(user) ? "/command" : "/account");
  const { next } = await searchParams;
  return (
    <AuthShell
      eyebrow="Account"
      title="Sign in"
      footer={
        <p>
          No account? <Link href="/register" className="link">Create one</Link> · <Link href="/forgot-password" className="link">Forgot password</Link>
        </p>
      }
    >
      <ActionForm action={loginAction} className="space-y-4">
        <input type="hidden" name="next" value={typeof next === "string" ? next : ""} />
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="input" required autoComplete="username" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="input" required autoComplete="current-password" />
        </div>
        <button type="submit" className="btn btn-primary w-full">Sign in</button>
      </ActionForm>
    </AuthShell>
  );
}
