/**
 * Fixed facts about the licensee. These are legal identifiers and are kept in
 * code (reviewed, versioned) rather than in an editable settings table.
 * Day-to-day details (hours, phone, announcement…) live in Settings.
 */
export const SITE = {
  name: "OST Defense",
  legalName: "OST Defense",
  licensee: "Yakov Ostrovsky",
  fflType: "Type 07 — Manufacturer of Firearms Other Than Destructive Devices",
  fflNumber: "6-04-017-07-9G-16813",
  /** Public form: first three and last five digits, as used for FFL eZ Check. */
  fflNumberMasked: "6-04-XXX-XX-XX-16813",
  fflExpires: "July 2029",
  address: {
    street: "38 B Sixth Road",
    city: "Woburn",
    state: "MA",
    zip: "01801",
  },
  phone: "(617) 778-4357",
  phoneHref: "tel:+16177784357",
  timezone: "America/New_York",
} as const;

export const ADDRESS_ONE_LINE = `${SITE.address.street}, ${SITE.address.city}, ${SITE.address.state} ${SITE.address.zip}`;

export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_ONE_LINE)}`;

/** Public origin. APP_URL wins; on Vercel it falls back to the deployment's own URL. */
export function appUrl(path = ""): string {
  const vercel = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : (process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL);
  const base = (process.env.APP_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
  return `${base}${path}`;
}
