import type { Metadata } from "next";
import { unsubscribeAction } from "@/app/(site)/subscribe-actions";
import { ActionForm } from "@/components/action-form";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default async function UnsubscribePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <>
      <PageHero eyebrow="First Look list" title="Leave the list" lead="Confirm below and we will stop emailing you about new arrivals." />
      <div className="container-x py-10">
        <div className="panel max-w-xl p-6">
          <ActionForm action={unsubscribeAction} replaceOnSuccess successTitle="Done">
            <input type="hidden" name="token" value={token.slice(0, 64)} />
            <button type="submit" className="btn btn-primary">Unsubscribe me</button>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
