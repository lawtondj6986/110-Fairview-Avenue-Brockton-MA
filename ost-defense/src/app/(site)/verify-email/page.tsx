import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { verifyEmailAction } from "@/lib/auth-actions";

export const metadata: Metadata = { title: "Confirm email", robots: { index: false }, referrer: "no-referrer" };

// Confirmation is a deliberate button press (POST), so mail scanners that
// pre-fetch links cannot consume the token.
export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell eyebrow="Account" title="Confirm email" footer={<Link href="/account" className="link">Go to my account</Link>}>
      <ActionForm action={verifyEmailAction} replaceOnSuccess successTitle="Confirmed" className="space-y-4">
        <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
        <p className="text-khaki-dim">Press the button to confirm this email address belongs to you.</p>
        <button type="submit" className="btn btn-primary w-full">Confirm my email</button>
      </ActionForm>
    </AuthShell>
  );
}
