import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { MAPS_URL, SITE } from "@/lib/site";
import { IconClock, IconPhone, IconPin } from "./icons";
import { Markdown } from "./markdown";
import { PageHero } from "./page-hero";

export async function ContentPageView({ slug, eyebrow }: { slug: string; eyebrow: string }) {
  const [page, settings] = await Promise.all([getContent(slug), getSettings()]);
  if (!page) notFound();
  const phoneHref = `tel:+1${settings.phone.replace(/\D/g, "").slice(-10)}`;
  return (
    <>
      <PageHero eyebrow={eyebrow} title={page.title} />
      <div className="container-x grid gap-10 py-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="max-w-3xl">
          <Markdown source={page.body} />
          {page.updatedAt && <p className="mt-10 border-t border-line pt-4 text-xs text-muted">Last updated {formatDate(page.updatedAt)}</p>}
        </article>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="panel relative overflow-hidden p-5">
            <div className="absolute inset-y-0 left-0 w-1 bg-signal" aria-hidden />
            <p className="eyebrow text-xs">Ready when you are</p>
            <p className="display mt-2 text-2xl">See what is in the case</p>
            <div className="mt-4 grid gap-2">
              <Link href="/catalog" className="btn btn-primary btn-arrow">Browse catalog</Link>
              <Link href="/contact" className="btn btn-outline">Ask a question</Link>
            </div>
          </div>
          <div className="panel space-y-4 p-5 text-sm">
            <a href={phoneHref} className="flex items-center gap-3 text-khaki hover:text-white">
              <IconPhone className="size-5 shrink-0 text-olive" />
              <span className="display text-xl">{settings.phone}</span>
            </a>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 text-khaki-dim hover:text-white">
              <IconPin className="mt-0.5 size-5 shrink-0 text-olive" />
              <span>{SITE.address.street}<br />{SITE.address.city}, {SITE.address.state} {SITE.address.zip}</span>
            </a>
            <p className="flex items-start gap-3 text-khaki-dim">
              <IconClock className="mt-0.5 size-5 shrink-0 text-olive" />
              <span className="whitespace-pre-line">{settings.hours}</span>
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
