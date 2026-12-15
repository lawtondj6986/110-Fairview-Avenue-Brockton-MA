"use server";

import { cookies } from "next/headers";
import { isRegulated, licenseSatisfies, productHoldable } from "@/lib/compliance";
import { db } from "@/lib/db";
import { LeadError, createLead } from "@/lib/leads";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { getCurrentUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { type FormState, fieldErrors, leadFormSchema } from "@/lib/validation";

/** Extra answers accepted from the service forms: [form field, label shown to staff]. */
const DETAIL_FIELDS: [string, string][] = [
  ["d_purpose", "Purpose"],
  ["d_date", "Preferred day"],
  ["d_time", "Preferred time"],
  ["d_kind", "Request type"],
  ["d_make", "Make"],
  ["d_model", "Model"],
  ["d_caliber", "Caliber / gauge"],
  ["d_condition", "Condition"],
  ["d_budget", "Budget"],
  ["d_timeline", "Timeline"],
  ["d_count", "Number of firearms"],
  ["d_extras", "Box, papers, extras"],
  ["d_asking", "Hoping to get"],
];

export async function submitLead(formData: FormData): Promise<FormState> {
  // Honeypot: real users never see or fill this field. Bots get a fake success.
  if (String(formData.get("website") ?? "") !== "") return { ok: true, message: "Thank you." };

  const ip = await clientIp();
  const limit = await rateLimit(`lead:ip:${ip}`, 8, 60 * 60);
  if (!limit.ok) return { ok: false, message: "Too many requests from your connection. Please call us or try again later." };

  const str = (k: string) => String(formData.get(k) ?? "");

  // Service forms send a few structured answers; fold them into the message so staff see one readable request.
  const details = DETAIL_FIELDS.map(([key, label]) => [label, str(key).replace(/\s+/g, " ").trim().slice(0, 160)] as const).filter(([, v]) => v);
  const detailBlock = details.map(([label, v]) => `${label}: ${v}`).join("\n");
  const composedMessage = [detailBlock, str("message").trim()].filter(Boolean).join("\n\n");
  const parsed = leadFormSchema.safeParse({
    type: str("type"),
    productId: str("productId") || undefined,
    name: str("name"),
    email: str("email"),
    phone: str("phone"),
    declaredLicense: str("declaredLicense") || undefined,
    preferredContact: str("preferredContact") || "email",
    subject: str("subject") || undefined,
    message: composedMessage,
    attestedAge: formData.get("attestedAge") === "on",
    attestedInPerson: formData.get("attestedInPerson") === "on",
  });
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", errors: fieldErrors(parsed.error) };
  const input = parsed.data;
  const errors: Record<string, string> = {};

  if (input.type === "CONTACT") {
    if (input.message.length < 10) errors.message = "Please tell us how we can help.";
  } else if (input.type === "APPOINTMENT" || input.type === "SPECIAL_ORDER" || input.type === "TRADE_IN") {
    if (!input.phone) errors.phone = "A phone number is required so we can confirm with you.";
    if (!input.attestedAge) errors.attestedAge = "Please confirm the age statement.";
    if (input.type === "APPOINTMENT" && !str("d_date")) errors.d_date = "Choose a preferred day.";
    if (input.type === "SPECIAL_ORDER" && input.message.length < 10) errors.message = "Tell us what you are looking for.";
    if (input.type === "TRADE_IN" && input.message.length < 10) errors.message = "Tell us what you have: make, model and condition.";
    if (input.productId) {
      // Optional: the item a visitor wants to see. Ignore it quietly if it is no longer listed.
      const item = await db.product.findFirst({ where: { id: input.productId, status: "ACTIVE", category: { visible: true } }, select: { id: true } });
      if (!item) input.productId = undefined;
    }
  } else {
    if (!input.productId) return { ok: false, message: "No item was selected." };
    const product = await db.product.findUnique({ where: { id: input.productId }, include: { category: true } });
    if (!product || product.status !== "ACTIVE" || !product.category.visible)
      return { ok: false, message: "That item is no longer listed." };

    const regulated = isRegulated(product.itemClass);
    if (regulated && !input.attestedAge) errors.attestedAge = "Please confirm the age statement.";
    if (input.type === "INQUIRY" && input.message.length < 5) errors.message = "Please enter your question.";

    if (input.type === "HOLD") {
      if (!input.phone) errors.phone = "A phone number is required so we can confirm the hold.";
      if (regulated) {
        if (!input.declaredLicense) errors.declaredLicense = "Select the license you hold.";
        if (!input.attestedInPerson) errors.attestedInPerson = "Please acknowledge the in-person transfer requirement.";
      }
      const holdable = productHoldable({
        ...product,
        available: product.quantityOnHand - product.quantityReserved,
        active: true,
      });
      if (!holdable.allowed) return { ok: false, message: holdable.reason };
      if (regulated && input.declaredLicense) {
        const lic = licenseSatisfies(product.licenseRequirement, input.declaredLicense);
        if (!lic.allowed) return { ok: false, message: lic.reason };
      }
    }
  }
  if (Object.keys(errors).length) return { ok: false, message: "Please correct the highlighted fields.", errors };

  try {
    const user = await getCurrentUser();
    const lead = await createLead({ ...input, user });
    const settings = await getSettings();
    return {
      ok: true,
      reference: lead.reference,
      message:
        input.type === "HOLD"
          ? `Your hold request has been received. It is not confirmed until our staff contacts you. Questions: ${settings.phone}.`
          : input.type === "APPOINTMENT"
            ? `Your appointment request has been received. The time is not confirmed until our staff contacts you. Questions: ${settings.phone}.`
            : input.type === "TRADE_IN"
              ? `Thank you. We will review what you sent and contact you to arrange a look in person. Please do not bring or ship a firearm until staff has confirmed a time with you. Questions: ${settings.phone}.`
              : input.type === "SPECIAL_ORDER"
              ? `Your request has been received. We will tell you what we can lawfully source or build for you, and what it would cost, before anything is ordered. Questions: ${settings.phone}.`
              : `Your message has been received. We will reply during business hours. Urgent: ${settings.phone}.`,
    };
  } catch (err) {
    if (err instanceof LeadError) return { ok: false, message: err.message };
    console.error("[lead] submission failed", err);
    return { ok: false, message: "We could not submit your request. Please call us." };
  }
}

/** Records the age acknowledgement. A plain form POST, so it works before (or without) client JavaScript. */
export async function confirmAgeAction(): Promise<void> {
  (await cookies()).set("ost_age", "1", {
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && !(process.env.APP_URL ?? "").startsWith("http://"),
  });
}
