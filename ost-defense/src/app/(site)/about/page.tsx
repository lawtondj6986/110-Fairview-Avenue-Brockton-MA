import type { Metadata } from "next";
import Link from "next/link";
import { ContentPageView } from "@/components/content-page";
import { FirstLook } from "@/components/first-look";
import { SERVICES } from "@/lib/services";
import { ADDRESS_ONE_LINE, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "OST Defense is a federally licensed Type 07 firearms manufacturer and dealer in Woburn, Massachusetts. How we work, what we do and what to expect at the counter.",
  alternates: { canonical: "/about" },
};

const RECORD: [string, string][] = [
  ["Federal license", SITE.fflType.split(" — ")[0]],
  ["License number", SITE.fflNumberMasked],
  ["Licensed premises", ADDRESS_ONE_LINE],
  ["Transfers", "In person only"],
];

export default function AboutPage() {
  return (
    <>
      <ContentPageView slug="about" eyebrow="The shop" />

      <section className="border-t border-line bg-carbon" aria-labelledby="rec-h">
        <div className="container-x py-14 sm:py-16">
          <p className="eyebrow flex items-center gap-3"><span className="inline-block h-px w-8 bg-signal" aria-hidden />On the record</p>
          <h2 id="rec-h" className="display mt-4 max-w-4xl text-4xl leading-[0.98] sm:text-6xl">
            <span className="metal">Licensed to build.</span> <span className="metal-olive">Licensed to sell. Accountable for both.</span>
          </h2>
          <dl className="mt-10 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
            {RECORD.map(([k, v]) => (
              <div key={k} className="reveal border-b border-line py-5 sm:pr-6 lg:border-b-0 lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0">
                <dt className="eyebrow text-xs">{k}</dt>
                <dd className="display mt-2 text-xl leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-x py-14 sm:py-16" aria-labelledby="do-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">At the counter</p>
            <h2 id="do-h" className="display mt-2 text-4xl sm:text-5xl">What you can do here</h2>
          </div>
          <Link href="/catalog" className="btn btn-outline btn-sm btn-arrow">Browse the catalog</Link>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICES.map((s) => (
            <li key={s.slug} className="reveal">
              <Link href={s.href} className="group panel brackets lift flex h-full flex-col p-6 hover:border-olive-dim hover:bg-panel-2">
                <span className="eyebrow text-xs">{s.eyebrow}</span>
                <span className="display mt-3 text-2xl">{s.title}</span>
                <span className="mt-3 text-sm text-khaki-dim">{s.blurb}</span>
                <span className="mt-auto pt-5 font-display text-sm font-semibold tracking-[0.14em] text-olive uppercase group-hover:text-khaki">{s.cta} <span aria-hidden>→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <FirstLook source="about" />
    </>
  );
}
