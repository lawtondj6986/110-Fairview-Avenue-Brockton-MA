import { cache } from "react";
import { z } from "zod";
import { db } from "./db";
import { SITE } from "./site";
import { videoEmbedUrl } from "./video";

export const settingsSchema = z.object({
  phone: z.string().trim().min(7).max(30),
  publicEmail: z.string().trim().max(200),
  hours: z.string().trim().max(600),
  announcement: z.string().trim().max(300),
  holdDays: z.coerce.number().int().min(1).max(90),
  notifyEmails: z.string().trim().max(500),
  retentionMonths: z.coerce.number().int().min(6).max(120),
  heroHeadline: z.string().trim().min(3).max(120),
  heroSubhead: z.string().trim().max(400),
  /** Optional YouTube / Vimeo link shown on the homepage. */
  featureVideoUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || videoEmbedUrl(v) !== null, "Enter a YouTube or Vimeo link."),
});

export type SiteSettings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: SiteSettings = {
  phone: SITE.phone,
  publicEmail: "",
  hours: "By appointment\nCall to confirm availability before visiting",
  announcement: "",
  holdDays: 7,
  notifyEmails: "",
  retentionMonths: 24,
  heroHeadline: "Built to specification. Transferred by the book.",
  heroSubhead:
    "Licensed firearms manufacturer and dealer in Woburn, Massachusetts. Curated inventory, straight answers, and compliant in-person transfers.",
  featureVideoUrl: "",
};

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const row = await db.setting.findUnique({ where: { key: "site" } });
  const parsed = settingsSchema.partial().safeParse(row?.value ?? {});
  return { ...DEFAULT_SETTINGS, ...(parsed.success ? parsed.data : {}) };
});

export async function saveSettings(value: SiteSettings): Promise<void> {
  await db.setting.upsert({
    where: { key: "site" },
    create: { key: "site", value },
    update: { value },
  });
}

export function notifyRecipients(settings: SiteSettings): string[] {
  const raw = settings.notifyEmails || process.env.LEAD_NOTIFY_TO || "";
  return raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter((s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s));
}

/** Storage key of the homepage hero photo, kept in its own row so saving the settings form never touches it. */
export const getHeroImageKey = cache(async (): Promise<string | null> => {
  const row = await db.setting.findUnique({ where: { key: "heroImage" } });
  const key = (row?.value as { key?: unknown } | null)?.key;
  return typeof key === "string" && key ? key : null;
});

export async function saveHeroImageKey(key: string | null): Promise<void> {
  await db.setting.upsert({ where: { key: "heroImage" }, create: { key: "heroImage", value: { key } }, update: { value: { key } } });
}
