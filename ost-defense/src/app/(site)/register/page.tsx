import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { registerAction } from "@/lib/auth-actions";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Account"
      title="Create account"
      footer={<p>Already registered? <Link href="/login" className="link">Sign in</Link></p>}
    >
      <p className="mb-4 text-sm text-muted">
        An account lets you follow your hold requests and reply to our staff. It is optional — you can submit requests
        without one.
      </p>
      <ActionForm action={registerAction} replaceOnSuccess successTitle="Almost done" className="space-y-4">
        <div className="hidden" aria-hidden><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" name="name" className="input" required maxLength={120} autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="input" required maxLength={200} autoComplete="username" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="input" required minLength={12} autoComplete="new-password" aria-describedby="pw-hint" />
          <p id="pw-hint" className="mt-1 text-xs text-muted">At least 12 characters. A passphrase works well.</p>
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" className="input" required autoComplete="new-password" />
        </div>
        <label className="flex gap-3 text-sm text-khaki-dim">
          <input type="checkbox" name="ageConfirmed" className="check" required />
          <span>
            I am at least 18 years old and agree to the <Link href="/legal/terms" className="link">Terms</Link> and{" "}
            <Link href="/legal/privacy" className="link">Privacy policy</Link>.
          </span>
        </label>
        <button type="submit" className="btn btn-primary w-full">Create account</button>
      </ActionForm>
    </AuthShell>
  );
}
