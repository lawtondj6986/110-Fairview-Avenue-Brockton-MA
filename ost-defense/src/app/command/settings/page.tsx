import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Card, PageHeader } from "@/components/command-ui";
import { requireAdmin } from "@/lib/session";
import Image from "next/image";
import { ImageInput } from "@/components/image-input";
import { getHeroImageKey, getSettings } from "@/lib/settings";
import { ADDRESS_ONE_LINE, SITE } from "@/lib/site";
import { heroImageAction, runRetentionAction, saveSettingsAction } from "../actions";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const [s, heroKey] = await Promise.all([getSettings(), getHeroImageKey()]);
  const emailLive = Boolean(process.env.RESEND_API_KEY);
  return (
    <>
      <PageHeader title="Settings" eyebrow="Administration" />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Site settings">
          <ActionForm action={saveSettingsAction} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div><label className="label" htmlFor="phone">Public phone</label><input id="phone" name="phone" className="input" required defaultValue={s.phone} /></div>
              <div><label className="label" htmlFor="publicEmail">Public email (optional)</label><input id="publicEmail" name="publicEmail" type="email" className="input" defaultValue={s.publicEmail} /></div>
            </div>
            <div><label className="label" htmlFor="hours">Hours (one line per row)</label><textarea id="hours" name="hours" className="input min-h-24" defaultValue={s.hours} maxLength={600} /></div>
            <div><label className="label" htmlFor="announcement">Site-wide announcement (blank = none)</label><input id="announcement" name="announcement" className="input" defaultValue={s.announcement} maxLength={300} /></div>
            <div><label className="label" htmlFor="heroHeadline">Homepage headline</label><input id="heroHeadline" name="heroHeadline" className="input" required defaultValue={s.heroHeadline} maxLength={120} /></div>
            <div><label className="label" htmlFor="heroSubhead">Homepage sub-headline</label><textarea id="heroSubhead" name="heroSubhead" className="input min-h-20" defaultValue={s.heroSubhead} maxLength={400} /></div>
            <div><label className="label" htmlFor="featureVideoUrl">Homepage video (YouTube or Vimeo link, blank = none)</label><input id="featureVideoUrl" name="featureVideoUrl" type="url" className="input" defaultValue={s.featureVideoUrl} maxLength={300} placeholder="https://youtu.be/…" /></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div><label className="label" htmlFor="holdDays">Default hold length (days)</label><input id="holdDays" name="holdDays" type="number" min={1} max={90} className="input" required defaultValue={s.holdDays} /></div>
              <div><label className="label" htmlFor="retentionMonths">Retention period (months)</label><input id="retentionMonths" name="retentionMonths" type="number" min={6} max={120} className="input" required defaultValue={s.retentionMonths} /></div>
            </div>
            <div>
              <label className="label" htmlFor="notifyEmails">New-lead notification recipients</label>
              <input id="notifyEmails" name="notifyEmails" className="input" defaultValue={s.notifyEmails} placeholder="counter@example.com, owner@example.com" />
              <p className="mt-1 text-xs text-muted">Comma-separated. Notifications carry the reference and a link only — never customer contact details.</p>
            </div>
            <button type="submit" className="btn btn-primary">Save settings</button>
          </ActionForm>
        </Card>
        <div className="space-y-6">
          <Card title="Homepage hero photo">
            {heroKey ? (
              <div className="relative aspect-[16/7] overflow-hidden border border-line">
                <Image src={`/media/${heroKey}`} alt="Current homepage photo" fill sizes="480px" className="object-cover" />
              </div>
            ) : (
              <p className="text-sm text-khaki-dim">No photo set. The homepage shows the shield emblem.</p>
            )}
            <ActionForm action={heroImageAction.bind(null, "upload")} resetOnSuccess className="mt-3 space-y-3">
              <ImageInput name="image" required accept="image/jpeg,image/png,image/webp" aria-label="Homepage photo" className="block w-full text-sm text-khaki-dim file:mr-3 file:border file:border-line-2 file:bg-carbon file:px-3 file:py-2 file:text-khaki" />
              <button type="submit" className="btn btn-outline btn-sm">{heroKey ? "Replace photo" : "Upload photo"}</button>
            </ActionForm>
            {heroKey && (
              <ActionForm action={heroImageAction.bind(null, "remove")} confirm="Remove the homepage photo?" className="mt-2">
                <button type="submit" className="btn btn-sm btn-danger">Remove</button>
              </ActionForm>
            )}
            <p className="mt-3 text-xs text-muted">A wide, dark photo works best: it fills the top of the homepage behind the headline, darkened on the left so the text stays readable.</p>
          </Card>
          <Card title="Licensee (fixed in code)">
            <dl className="space-y-2 text-sm">
              <div><dt className="eyebrow text-xs">Business</dt><dd>{SITE.legalName}</dd></div>
              <div><dt className="eyebrow text-xs">Licensee</dt><dd>{SITE.licensee}</dd></div>
              <div><dt className="eyebrow text-xs">Premises</dt><dd>{ADDRESS_ONE_LINE}</dd></div>
              <div><dt className="eyebrow text-xs">FFL</dt><dd className="font-mono">{SITE.fflNumber}</dd></div>
              <div><dt className="eyebrow text-xs">Type</dt><dd>{SITE.fflType}</dd></div>
              <div><dt className="eyebrow text-xs">Expires</dt><dd>{SITE.fflExpires}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted">The public site shows the FFL number in masked form ({SITE.fflNumberMasked}). To change these values edit <code>src/lib/site.ts</code>.</p>
          </Card>
          <Card title="Email delivery">
            <p className="text-sm">{emailLive ? <span className="tag tag-ok">Live — Resend</span> : <span className="tag tag-warn">Not configured — messages go to the Outbox only</span>}</p>
            <p className="mt-2 text-xs text-muted">Set RESEND_API_KEY and EMAIL_FROM in the environment to send real email.</p>
          </Card>
          <Card title="Data retention">
            <p className="text-sm text-khaki-dim">
              Removes names, contact details, messages, notes and attachments for guest customers whose every request was closed more than {s.retentionMonths} months ago. Lead rows are kept in anonymous form for reporting. This cannot be undone.
            </p>
            <ActionForm action={runRetentionAction} confirm="Run the retention job now? Anonymisation cannot be undone." className="mt-3">
              <button type="submit" className="btn btn-danger btn-sm">Run retention now</button>
            </ActionForm>
          </Card>
        </div>
      </div>
    </>
  );
}
