import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { PageHero } from "@/components/page-hero";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { ADDRESS_ONE_LINE } from "@/lib/site";
import { submitLead } from "../actions";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  const customer = user?.emailVerifiedAt ? await db.customer.findUnique({ where: { userId: user.id } }) : null;
  return (
    <>
    <PageHero
      eyebrow="Contact"
      title="Talk to the counter"
      lead="Questions about an item, a transfer, or whether something is legal to own in Massachusetts — ask. Messages are read by our staff and answered during business hours."
    />
    <div className="container-x grid gap-10 py-10 sm:py-12 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <dl className="space-y-5">
          <div><dt className="eyebrow text-xs">Phone</dt><dd className="display mt-1 text-3xl"><a href={`tel:+1${settings.phone.replace(/\D/g, "").slice(-10)}`} className="hover:text-white">{settings.phone}</a></dd></div>
          <div><dt className="eyebrow text-xs">Address</dt><dd className="mt-1 text-khaki-dim">{ADDRESS_ONE_LINE}</dd></div>
          <div><dt className="eyebrow text-xs">Hours</dt><dd className="mt-1 whitespace-pre-line text-khaki-dim">{settings.hours}</dd></div>
        </dl>
        <p className="mt-8 border-l-2 border-signal bg-panel px-3 py-3 text-sm text-khaki-dim">
          Do not send license numbers, dates of birth or other sensitive identifiers through this form.
        </p>
      </div>
      <div className="panel p-5 sm:p-6">
        <ActionForm action={submitLead} replaceOnSuccess successTitle="Message received" className="space-y-4">
          <input type="hidden" name="type" value="CONTACT" />
          <div className="hidden" aria-hidden><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <div>
            <label className="label" htmlFor="c-name">Full name</label>
            <input id="c-name" name="name" className="input" required maxLength={120} autoComplete="name" defaultValue={user?.name} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="c-email">Email</label>
              <input id="c-email" name="email" type="email" className="input" required maxLength={200} autoComplete="email" defaultValue={user?.email} readOnly={Boolean(user?.emailVerifiedAt)} />
            </div>
            <div>
              <label className="label" htmlFor="c-phone">Phone (optional)</label>
              <input id="c-phone" name="phone" type="tel" className="input" maxLength={30} autoComplete="tel" defaultValue={customer?.phone ?? ""} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="c-subject">Subject</label>
            <input id="c-subject" name="subject" className="input" maxLength={150} />
          </div>
          <div>
            <label className="label" htmlFor="c-message">Message</label>
            <textarea id="c-message" name="message" className="input min-h-40" required minLength={10} maxLength={4000} />
          </div>
          <button type="submit" className="btn btn-primary w-full">Send message</button>
        </ActionForm>
      </div>
    </div>
    </>
  );
}
