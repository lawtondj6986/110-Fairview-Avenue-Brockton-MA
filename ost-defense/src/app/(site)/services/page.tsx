import type { Metadata } from "next";
import Link from "next/link";
import { IconCheck } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { getSettings } from "@/lib/settings";
import { SERVICES } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services",
  description: "Private appointments, special orders and custom work from OST Defense, a licensed firearms manufacturer and dealer in Woburn, Massachusetts.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const settings = await getSettings();
  const phoneHref = `tel:+1${settings.phone.replace(/\D/g, "").slice(-10)}`;
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={<>The counter, <span className="text-olive">on your terms.</span></>}
        lead="Buying a serious firearm should not feel like a checkout page. Book time with us, tell us what you are after, and we will do the legwork."
      />
      <div className="container-x py-10 sm:py-14">
        <ul className="grid gap-4 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <li key={s.slug} className="reveal panel brackets lift flex flex-col p-6 hover:border-olive-dim sm:p-8">
              <p className="eyebrow text-xs">{s.eyebrow}</p>
              <h2 className="display mt-3 text-3xl sm:text-4xl">{s.title}</h2>
              <div className="rule-red mt-4" />
              <p className="mt-5 text-khaki-dim">{s.blurb}</p>
              <ul className="mt-5 space-y-2 text-sm text-khaki-dim">
                {s.points.map((p) => (
                  <li key={p} className="flex items-start gap-2"><IconCheck className="mt-0.5 size-4 shrink-0 text-ok" />{p}</li>
                ))}
              </ul>
              <Link href={s.href} className="btn btn-primary btn-arrow mt-8 self-start">{s.cta}</Link>
            </li>
          ))}
        </ul>

        <div className="panel relative mt-10 overflow-hidden p-6 sm:p-8">
          <div className="absolute inset-y-0 left-0 w-1 bg-signal" aria-hidden />
          <h2 className="display text-2xl sm:text-3xl">The same rules apply to everything we do</h2>
          <p className="mt-3 max-w-3xl text-khaki-dim">
            Appointments, special orders and custom work all end the same way: in person, at our Woburn counter, to a
            properly licensed customer, after ATF Form 4473 and an approved NICS background check. If something cannot
            lawfully be transferred to you in Massachusetts, we will say so before you spend a dollar.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/transfers" className="btn btn-outline btn-arrow">Transfer requirements</Link>
            <a href={phoneHref} className="btn btn-outline">Call {settings.phone}</a>
          </div>
        </div>
      </div>
    </>
  );
}
