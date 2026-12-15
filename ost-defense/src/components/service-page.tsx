import Link from "next/link";
import { publicWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { ADDRESS_ONE_LINE } from "@/lib/site";
import { IconCheck, IconClock, IconPhone, IconPin } from "./icons";
import { PageHero } from "./page-hero";
import { ServiceForm } from "./service-form";

type Props = {
  kind: "APPOINTMENT" | "SPECIAL_ORDER" | "TRADE_IN";
  eyebrow: string;
  title: React.ReactNode;
  lead: string;
  steps: [string, string][];
  itemSlug?: string;
  preset?: string;
  prefill?: { make?: string; model?: string; caliber?: string };
};

export async function ServicePage({ kind, eyebrow, title, lead, steps, itemSlug, preset, prefill }: Props) {
  const [user, settings, item] = await Promise.all([
    getCurrentUser(),
    getSettings(),
    itemSlug ? db.product.findFirst({ where: { ...publicWhere, slug: itemSlug }, select: { id: true, name: true, manufacturer: true } }) : null,
  ]);
  const customer = user?.emailVerifiedAt ? await db.customer.findUnique({ where: { userId: user.id } }) : null;
  const phoneHref = `tel:+1${settings.phone.replace(/\D/g, "").slice(-10)}`;
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} lead={lead} />
      <div className="container-x grid gap-10 py-10 sm:py-12 lg:grid-cols-[1fr_1.25fr]">
        <div className="space-y-8">
          <ol className="space-y-6">
            {steps.map(([t, b], i) => (
              <li key={t} className="flex gap-4">
                <span className="display text-4xl text-olive-deep">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="display text-xl">{t}</h2>
                  <p className="mt-1 text-sm text-khaki-dim">{b}</p>
                </div>
              </li>
            ))}
          </ol>
          <ul className="space-y-2 border-t border-line pt-6 text-sm text-khaki-dim">
            {(kind === "TRADE_IN"
              ? ["No obligation, and no charge for looking", "Every request is read and answered by staff", "All transactions are completed in person and recorded as the law requires"]
              : ["No payment or deposit is taken online", "Every request is read and answered by staff", "All firearms are transferred in person, never shipped"]).map((t) => (
              <li key={t} className="flex items-start gap-2"><IconCheck className="mt-0.5 size-4 shrink-0 text-ok" />{t}</li>
            ))}
          </ul>
          <div className="panel space-y-4 p-5 text-sm">
            <a href={phoneHref} className="flex items-center gap-3 text-khaki hover:text-white"><IconPhone className="size-5 shrink-0 text-olive" /><span className="display text-xl">{settings.phone}</span></a>
            <p className="flex items-start gap-3 text-khaki-dim"><IconPin className="mt-0.5 size-5 shrink-0 text-olive" />{ADDRESS_ONE_LINE}</p>
            <p className="flex items-start gap-3 text-khaki-dim"><IconClock className="mt-0.5 size-5 shrink-0 text-olive" /><span className="whitespace-pre-line">{settings.hours}</span></p>
          </div>
          <p className="text-sm text-muted">Looking for something else? <Link href="/services" className="link">All services</Link></p>
        </div>
        <div className="panel p-5 sm:p-7">
          <ServiceForm
            kind={kind}
            defaults={{ name: user?.name ?? "", email: user?.email ?? "", phone: customer?.phone ?? "" }}
            emailLocked={Boolean(user?.emailVerifiedAt)}
            preset={preset}
            prefill={prefill}
            item={item ? { id: item.id, name: `${item.manufacturer} ${item.name}` } : null}
          />
        </div>
      </div>
    </>
  );
}
