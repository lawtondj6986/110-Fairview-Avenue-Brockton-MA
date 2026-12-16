import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { getSettings } from "@/lib/settings";
import { ADDRESS_ONE_LINE, MAPS_URL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Location & Hours",
  description: `Visit OST Defense at ${ADDRESS_ONE_LINE}. Hours, directions, parking and what to bring for an in-person firearm transfer.`,
  alternates: { canonical: "/location" },
};

export default async function LocationPage() {
  const settings = await getSettings();
  const phoneHref = `tel:+1${settings.phone.replace(/\D/g, "").slice(-10)}`;
  return (
    <>
    <PageHero eyebrow="Licensed premises" title="Location &amp; hours" lead={ADDRESS_ONE_LINE} />
    <div className="container-x py-10 sm:py-12">
      <div className="grid gap-px border border-line bg-line lg:grid-cols-3">
        <section className="bg-panel p-6">
          <h2 className="eyebrow text-xs">Address</h2>
          <address className="display mt-3 text-3xl not-italic leading-tight">
            {SITE.address.street}
            <br />
            {SITE.address.city}, {SITE.address.state} {SITE.address.zip}
          </address>
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6">Open in Maps</a>
        </section>
        <section className="bg-panel p-6">
          <h2 className="eyebrow text-xs">Hours</h2>
          <p className="mt-3 whitespace-pre-line text-lg text-khaki">{settings.hours}</p>
          <p className="mt-4 text-sm text-muted">Call ahead to confirm a specific item is available or to schedule a transfer.</p>
        </section>
        <section className="bg-panel p-6">
          <h2 className="eyebrow text-xs">Contact</h2>
          <p className="display mt-3 text-3xl"><a href={phoneHref} className="hover:text-white">{settings.phone}</a></p>
          {settings.publicEmail && <p className="mt-2"><a href={`mailto:${settings.publicEmail}`} className="link">{settings.publicEmail}</a></p>}
          <Link href="/contact" className="btn btn-outline mt-6">Send a message</Link>
        </section>
      </div>
      <section className="mt-10" aria-labelledby="map-h">
        <h2 id="map-h" className="sr-only">Map</h2>
        <div className="panel relative aspect-[4/3] overflow-hidden sm:aspect-[21/9]">
          <iframe
            title={`Map showing ${ADDRESS_ONE_LINE}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(ADDRESS_ONE_LINE)}&z=15&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full border-0 grayscale-[0.6] invert-[0.92] hue-rotate-180 contrast-[0.9]"
          />
        </div>
        <p className="mt-2 text-sm text-muted">
          Map not loading? <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="link">Open directions in Google Maps</a>.
        </p>
      </section>
      <section className="mt-10 max-w-3xl">
        <h2 className="eyebrow">Before you visit</h2>
        <ul className="prose-ost mt-4">
          <li>Bring your valid Massachusetts LTC or FID card. We cannot show or transfer regulated items without it.</li>
          <li>Do not bring loaded firearms into the shop. Firearms brought in for transfer or service must be unloaded and cased.</li>
          <li>Transfers include federal and state paperwork and a background check. Allow time for this.</li>
        </ul>
        <dl className="mt-8 grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-2">
          <div><dt className="eyebrow text-xs">Federal license</dt><dd className="mt-1 text-khaki-dim">{SITE.fflType}</dd></div>
          <div><dt className="eyebrow text-xs">FFL</dt><dd className="mt-1 font-mono text-khaki-dim">{SITE.fflNumberMasked}</dd></div>
        </dl>
      </section>
    </div>
    </>
  );
}
