"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { signIn } from "@/auth";
import { audit } from "@/lib/audit";
import { hashPassword } from "@/lib/password";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { LeadError, OPEN_STATUSES, transitionLead } from "@/lib/leads";
import { rateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/session";
import { getSettings, notifyRecipients } from "@/lib/settings";
import { appUrl } from "@/lib/site";
import { type FormState, fieldErrors, nameSchema, passwordSchema, phoneSchema } from "@/lib/validation";

/** A customer may only touch leads belonging to the Customer record linked to their verified account. */
async function ownedLead(leadId: string) {
  const user = await getCurrentUser();
  if (!user?.emailVerifiedAt) return null;
  const lead = await db.lead.findFirst({ where: { id: leadId, customer: { userId: user.id } }, include: { customer: true } });
  return lead ? { user, lead } : null;
}

export async function updateProfileAction(formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in first." };
  const parsed = z.object({ name: nameSchema, phone: phoneSchema }).safeParse({ name: formData.get("name"), phone: formData.get("phone") ?? "" });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  await db.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
  if (user.emailVerifiedAt)
    await db.customer.updateMany({ where: { userId: user.id }, data: { name: parsed.data.name, phone: parsed.data.phone || null } });
  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

export async function changePasswordAction(formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in first." };
  if (!(await rateLimit(`pwchange:user:${user.id}`, 5, 15 * 60)).ok) return { ok: false, message: "Too many attempts. Try again later." };
  const next = passwordSchema.safeParse(formData.get("password"));
  if (!next.success) return { ok: false, message: next.error.issues[0]?.message };
  if (formData.get("password") !== formData.get("confirm")) return { ok: false, message: "Passwords do not match." };
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await bcrypt.compare(String(formData.get("current") ?? ""), row.passwordHash)))
    return { ok: false, message: "Your current password is incorrect." };
  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next.data), sessionVersion: { increment: 1 } },
  });
  await audit({ actor: user, action: "auth.password_changed", entityType: "User", entityId: user.id });
  // Every other session is now invalid; re-issue this one.
  await signIn("credentials", { email: user.email, password: next.data, redirect: false });
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

export async function customerReplyAction(leadId: string, formData: FormData): Promise<FormState> {
  const owned = await ownedLead(leadId);
  if (!owned) return { ok: false, message: "Request not found." };
  const { user, lead } = owned;
  if (!OPEN_STATUSES.includes(lead.status)) return { ok: false, message: "This request is closed. Please submit a new one or call us." };
  const body = String(formData.get("body") ?? "").trim();
  if (body.length < 2 || body.length > 4000) return { ok: false, message: "Enter a message (up to 4,000 characters)." };
  if (!(await rateLimit(`reply:user:${user.id}`, 20, 60 * 60)).ok) return { ok: false, message: "Too many messages. Please call us." };

  await db.lead.update({
    where: { id: lead.id },
    data: {
      needsAttention: true,
      lastActivityAt: new Date(),
      messages: { create: { author: "CUSTOMER", visibility: "CUSTOMER", authorId: user.id, body } },
    },
  });
  const settings = await getSettings();
  await sendEmail({
    to: notifyRecipients(settings),
    leadId: lead.id,
    subject: `[Reply] ${lead.reference} — ${lead.customer.name}`,
    text: `The customer replied on ${lead.reference}.\n\n${appUrl(`/command/leads/${lead.id}`)}`,
  });
  revalidatePath(`/account/requests/${lead.id}`);
  return { ok: true, message: "Message sent." };
}

export async function customerCancelAction(leadId: string): Promise<FormState> {
  const owned = await ownedLead(leadId);
  if (!owned) return { ok: false, message: "Request not found." };
  try {
    await transitionLead({ leadId, to: "CANCELLED", actor: owned.user, note: "Cancelled by customer", notifyCustomer: false, byStaff: false });
  } catch (err) {
    return { ok: false, message: err instanceof LeadError ? err.message : "Could not cancel. Please call us." };
  }
  revalidatePath(`/account/requests/${leadId}`);
  return { ok: true, message: "Request cancelled." };
}
