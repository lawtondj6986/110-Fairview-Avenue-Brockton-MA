import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { resetPasswordAction } from "@/lib/auth-actions";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell eyebrow="Account" title="New password" footer={<Link href="/login" className="link">Go to sign in</Link>}>
      <ActionForm action={resetPasswordAction} replaceOnSuccess successTitle="Done" className="space-y-4">
        <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
        <div>
          <label className="label" htmlFor="password">New password</label>
          <input id="password" name="password" type="password" className="input" required minLength={12} autoComplete="new-password" />
          <p className="mt-1 text-xs text-muted">At least 12 characters.</p>
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" className="input" required autoComplete="new-password" />
        </div>
        <button type="submit" className="btn btn-primary w-full">Update password</button>
      </ActionForm>
    </AuthShell>
  );
}
