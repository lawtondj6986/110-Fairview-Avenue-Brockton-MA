import Link from "next/link";
import { clearSampleDataAction } from "@/app/command/actions";
import { db } from "@/lib/db";
import { DEFAULT_SETTINGS, getHeroImageKey, getSettings } from "@/lib/settings";
import { ActionForm } from "./action-form";
import { Card } from "./command-ui";
import { IconCheck } from "./icons";

/** Go-live checklist on the dashboard. Each line reflects the live state and disappears from view once everything is done. */
export async function SetupChecklist({ isAdmin }: { isAdmin: boolean }) {
  const [settings, heroKey, active, withPhotos, sampleListings, sampleLeads, sampleLogins, select] = await Promise.all([
    getSettings(),
    getHeroImageKey(),
    db.product.count({ where: { status: "ACTIVE" } }),
    db.product.count({ where: { status: "ACTIVE", images: { some: {} } } }),
    db.product.count({ where: { status: "ACTIVE", description: { startsWith: "Sample listing" } } }),
    db.lead.count({ where: { customer: { email: { endsWith: "@example.com" }, name: { contains: "(sample)" } } } }),
    db.user.count({ where: { active: true, email: { in: ["admin@ostdefense.local", "staff@ostdefense.local", "customer@example.com"] } } }),
    db.product.count({ where: { status: "ACTIVE", premium: true } }),
  ]);
  const real = active - sampleListings;
  const items: { done: boolean; title: string; detail: string; href?: string; cta?: string }[] = [
    { done: real > 0, title: "Add your real inventory", detail: real > 0 ? `${real} real listing${real === 1 ? "" : "s"} live.` : "Every active listing is still a sample.", href: "/command/inventory/new", cta: "Add a product" },
    { done: active > 0 && withPhotos === active, title: "Photograph every listing", detail: `${withPhotos} of ${active} active listings have a photo.`, href: "/command/inventory", cta: "Inventory" },
    { done: select > 0, title: "Mark your best pieces as Select", detail: select > 0 ? `${select} item${select === 1 ? "" : "s"} in the Select collection.` : "Tick “Select collection” on a product to open that section on the homepage.", href: "/command/inventory", cta: "Inventory" },
    { done: Boolean(heroKey), title: "Upload a homepage hero photo", detail: heroKey ? "Set." : "The homepage is showing the shield emblem.", href: "/command/settings", cta: "Settings" },
    { done: settings.hours !== DEFAULT_SETTINGS.hours, title: "Confirm your hours", detail: settings.hours !== DEFAULT_SETTINGS.hours ? "Customized." : "Still the starting text (“By appointment”). Save your real hours, or leave it if that is accurate.", href: "/command/settings", cta: "Settings" },
    { done: Boolean(settings.notifyEmails || process.env.LEAD_NOTIFY_TO), title: "Choose who is notified of new requests", detail: "Add staff email addresses in Settings.", href: "/command/settings", cta: "Settings" },
    { done: Boolean(process.env.RESEND_API_KEY), title: "Turn on real email", detail: process.env.RESEND_API_KEY ? "Live." : "Replies and confirmations are only stored in the Outbox until an email key is configured.", href: "/command/outbox", cta: "Outbox" },
    { done: sampleLogins === 0, title: "Sample logins switched off", detail: sampleLogins === 0 ? "None active." : `${sampleLogins} sample account${sampleLogins === 1 ? " is" : "s are"} still active.`, href: "/command/users", cta: "Users" },
    { done: sampleListings === 0 && sampleLeads === 0, title: "Clear the sample content", detail: sampleListings + sampleLeads === 0 ? "Cleared." : `${sampleListings} sample listing${sampleListings === 1 ? "" : "s"} live and ${sampleLeads} sample lead${sampleLeads === 1 ? "" : "s"} in the queue.` },
  ];
  const remaining = items.filter((i) => !i.done).length;
  if (remaining === 0) return null;
  const showClear = isAdmin && sampleListings + sampleLeads > 0;

  return (
    <Card title={`Go-live checklist — ${items.length - remaining} of ${items.length} done`} className="mt-6">
      <ul className="-m-4 divide-y divide-line">
        {items.map((i) => (
          <li key={i.title} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            <span className={`inline-flex size-6 shrink-0 items-center justify-center border ${i.done ? "border-ok/50 text-ok" : "border-line-2 text-transparent"}`} aria-hidden>
              <IconCheck className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block font-medium ${i.done ? "text-khaki-dim line-through decoration-line-2" : "text-khaki"}`}>
                <span className="sr-only">{i.done ? "Done: " : "To do: "}</span>
                {i.title}
              </span>
              <span className="block text-xs text-muted">{i.detail}</span>
            </span>
            {!i.done && i.href && <Link href={i.href} className="btn btn-sm btn-outline">{i.cta}</Link>}
          </li>
        ))}
      </ul>
      {showClear && (
        <div className="mt-8 border-t border-line pt-4">
          <ActionForm action={clearSampleDataAction} confirm="Hide all sample listings and delete the sample leads and customers? Do this once your real inventory is in." className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn btn-sm btn-danger">Clear sample content</button>
            <p className="text-xs text-muted">Hides the sample listings (you can re-activate or reuse them) and deletes the sample leads and customers.</p>
          </ActionForm>
        </div>
      )}
    </Card>
  );
}
