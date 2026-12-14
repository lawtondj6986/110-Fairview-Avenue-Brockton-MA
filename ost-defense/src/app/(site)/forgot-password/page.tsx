import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { forgotPasswordAction } from "@/lib/auth-actions";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell eyebrow="Account" title="Reset password" footer={<Link href="/login" className="link">Back to sign in</Link>}>
      <ActionForm action={forgotPasswordAction} replaceOnSuccess successTitle="Check your email" className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="input" required autoComplete="username" />
        </div>
        <button type="submit" className="btn btn-primary w-full">Send reset link</button>
      </ActionForm>
    </AuthShell>
  );
}
