"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { INTERESTS } from "@/lib/subscribers";
import type { FormState } from "@/lib/validation";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  name: z.string().trim().max(120).optional(),
  source: z.string().trim().max(40).optional(),
});

/** Joins the First Look list. The reply is identical whether or not the address was already on it. */
export async function subscribeAction(formData: FormData): Promise<FormState> {
  if (String(formData.get("website") ?? "") !== "") return { ok: true, message: "Thank you." };
  const limit = await rateLimit(`subscribe:ip:${await clientIp()}`, 6, 60 * 60);
  if (!limit.ok) return { ok: false, message: "Too many attempts from your connection. Please try again later." };

  const parsed = schema.safeParse({
    email: String(formData.get("email") ?? ""),
    name: String(formData.get("name") ?? "") || undefined,
    source: String(formData.get("source") ?? "") || undefined,
  });
  if (!parsed.success) return { ok: false, message: "Please enter a valid email address.", errors: { email: "Enter a valid email address." } };
  if (formData.get("attestedAge") !== "on") return { ok: false, message: "Please confirm the age statement.", errors: { attestedAge: "Required." } };

  const chosen = formData.getAll("interest").map(String);
  const { email, name, source } = parsed.data;
  // A "tell me when it is back" request from a product page is recorded as an interest in that item.
  const item = String(formData.get("item") ?? "").replace(/[\s,]+/g, " ").trim().slice(0, 120);
  const wanted = [...INTERESTS.filter((i) => chosen.includes(i)), ...(item ? [`Restock: ${item}`] : [])];
  const prior = await db.subscriber.findUnique({ where: { email }, select: { interests: true } });
  const merged = [...new Set([...(prior?.interests?.split(", ") ?? []), ...wanted])].filter(Boolean).join(", ").slice(0, 600) || null;
  await db.subscriber.upsert({
    where: { email },
    create: { email, name, interests: merged, source, token: randomBytes(24).toString("hex") },
    update: { unsubscribedAt: null, interests: merged, ...(name ? { name } : {}) },
  });
  if (item) return { ok: true, message: "Noted. We will email you if this one comes back in." };
  return { ok: true, message: "You are on the list. We will write when something worth your time comes in, and not otherwise." };
}

/** Removes an address using the private link token. Always reports success so tokens cannot be probed. */
export async function unsubscribeAction(formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  if (/^[a-f0-9]{48}$/.test(token)) {
    await db.subscriber.updateMany({ where: { token, unsubscribedAt: null }, data: { unsubscribedAt: new Date() } });
  }
  return { ok: true, message: "You have been removed from the list. You will not hear from us again unless you sign up again." };
}
