import { randomInt } from "node:crypto";
import type { LeadStatus, LeadType } from "@/generated/prisma/enums";
import { audit } from "./audit";
import { db } from "./db";
import { sendEmail } from "./email";
import { formatDate, formatMoney } from "./format";
import { getSettings, notifyRecipients } from "./settings";
import { ADDRESS_ONE_LINE, SITE, appUrl } from "./site";
import type { SessionUser } from "./session";

export const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  HOLD_CONFIRMED: "Hold Confirmed",
  READY_FOR_PICKUP: "Ready for Pickup",
  COMPLETED: "Completed",
  DECLINED: "Declined",
  CANCELLED: "Cancelled",
};

export const TYPE_LABELS: Record<LeadType, string> = {
  HOLD: "Hold Request",
  INQUIRY: "Inquiry",
  CONTACT: "Message",
  APPOINTMENT: "Appointment Request",
  SPECIAL_ORDER: "Special Order Request",
  TRADE_IN: "Sell / Trade / Consign",
};

export const OPEN_STATUSES: LeadStatus[] = ["NEW", "CONTACTED", "HOLD_CONFIRMED", "READY_FOR_PICKUP"];
export const CLOSED_STATUSES: LeadStatus[] = ["COMPLETED", "DECLINED", "CANCELLED"];
const RESERVING: ReadonlySet<LeadStatus> = new Set(["HOLD_CONFIRMED", "READY_FOR_PICKUP"]);

/** Workflow graph. Closed leads can be reopened to Contacted. */
const TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  NEW: ["CONTACTED", "HOLD_CONFIRMED", "COMPLETED", "DECLINED", "CANCELLED"],
  CONTACTED: ["HOLD_CONFIRMED", "READY_FOR_PICKUP", "COMPLETED", "DECLINED", "CANCELLED"],
  HOLD_CONFIRMED: ["READY_FOR_PICKUP", "COMPLETED", "CONTACTED", "DECLINED", "CANCELLED"],
  READY_FOR_PICKUP: ["COMPLETED", "HOLD_CONFIRMED", "DECLINED", "CANCELLED"],
  COMPLETED: ["CONTACTED"],
  DECLINED: ["CONTACTED"],
  CANCELLED: ["CONTACTED"],
};

export function allowedTransitions(from: LeadStatus, hasProduct: boolean): LeadStatus[] {
  return TRANSITIONS[from].filter((s) => hasProduct || !RESERVING.has(s));
}

export class LeadError extends Error {}

const REF_ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ"; // no 0/O/1/I/L/U
export function generateReference(): string {
  let out = "";
  for (let i = 0; i < 6; i++) out += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return `OST-${out}`;
}

// ── Creation ────────────────────────────────────────────────────────────────

export type CreateLeadInput = {
  type: LeadType;
  productId?: string | null;
  name: string;
  email: string;
  phone?: string;
  declaredLicense?: "LTC" | "FID" | "NONE" | "OUT_OF_STATE" | "LAW_ENFORCEMENT";
  preferredContact: string;
  subject?: string;
  message: string;
  attestedAge: boolean;
  attestedInPerson: boolean;
  /** Verified account submitting the request, if any. */
  user?: SessionUser | null;
};

export async function createLead(input: CreateLeadInput) {
  const product = input.productId
    ? await db.product.findFirst({ where: { id: input.productId, status: "ACTIVE" } })
    : null;
  if (input.productId && !product) throw new LeadError("That item is no longer listed.");

  const verifiedUser = input.user?.emailVerifiedAt ? input.user : null;
  const email = verifiedUser ? verifiedUser.email : input.email;

  const lead = await db.$transaction(async (tx) => {
    // A returning guest keeps their original CRM name; staff can correct it.
    const customer = await tx.customer.upsert({
      where: { email },
      create: {
        email,
        name: input.name,
        phone: input.phone || null,
        licenseType: input.declaredLicense,
        userId: verifiedUser?.id,
      },
      update: {
        phone: input.phone || undefined,
        licenseType: input.declaredLicense ?? undefined,
        anonymizedAt: null,
        ...(verifiedUser ? { userId: verifiedUser.id, name: input.name } : {}),
      },
    });

    for (let attempt = 0; ; attempt++) {
      try {
        return await tx.lead.create({
          data: {
            reference: generateReference(),
            type: input.type,
            customerId: customer.id,
            productId: product?.id,
            productName: product ? `${product.manufacturer} ${product.name}` : null,
            productSku: product?.sku,
            quotedPriceCents: product?.priceCents,
            subject: input.subject || null,
            declaredLicense: input.declaredLicense,
            preferredContact: input.preferredContact,
            attestedAge: input.attestedAge,
            attestedInPerson: input.attestedInPerson,
            messages: input.message
              ? { create: { author: "CUSTOMER", visibility: "CUSTOMER", body: input.message } }
              : undefined,
            statusEvents: { create: { toStatus: "NEW" } },
          },
          include: { customer: true },
        });
      } catch (err) {
        // Reference collision (unique violation): retry with a new reference.
        if (attempt < 3 && (err as { code?: string }).code === "P2002") continue;
        throw err;
      }
    }
  });

  await audit({
    actor: input.user ?? null,
    action: "lead.created",
    entityType: "Lead",
    entityId: lead.id,
    summary: `${TYPE_LABELS[lead.type]} ${lead.reference}${lead.productName ? ` — ${lead.productName}` : ""}`,
  });

  const settings = await getSettings();
  const itemLine = lead.productName ? `Item: ${lead.productName} (${lead.productSku})\n` : "";
  await Promise.all([
    sendEmail({
      to: lead.customer.email,
      leadId: lead.id,
      subject: `We received your ${TYPE_LABELS[lead.type].toLowerCase()} — ${lead.reference}`,
      text:
        `${lead.customer.name},\n\nThank you for contacting ${SITE.name}. Your reference number is ${lead.reference}.\n\n${itemLine}` +
        (lead.type === "HOLD"
          ? `A hold request is not a sale and is not confirmed until a member of our staff contacts you. No firearm or regulated item is ever shipped: all transfers are completed in person at ${ADDRESS_ONE_LINE} with your valid license, after the required paperwork and background check.\n\n`
          : "") +
        `A member of our staff will reply during business hours. If your matter is urgent, call ${settings.phone}.\n\n— ${SITE.name}`,
    }),
    sendEmail({
      to: notifyRecipients(settings),
      leadId: lead.id,
      replyTo: lead.customer.email,
      subject: `[${TYPE_LABELS[lead.type]}] ${lead.reference} — ${lead.customer.name}`,
      text:
        `New ${TYPE_LABELS[lead.type].toLowerCase()} received.\n\nReference: ${lead.reference}\nCustomer: ${lead.customer.name}\n${itemLine}` +
        `\nOpen in Command Center:\n${appUrl(`/command/leads/${lead.id}`)}\n\n(Contact details and message are intentionally omitted from this email. View them in the Command Center.)`,
    }),
  ]);

  return lead;
}

// ── Status workflow ─────────────────────────────────────────────────────────

/**
 * Moves a lead through the workflow and keeps inventory reservations in step:
 *   entering Hold Confirmed / Ready for Pickup  → reserves stock
 *   leaving them for Completed                  → deducts stock on hand
 *   leaving them for anything else              → releases the reservation
 * All inside one transaction, with a conditional UPDATE so two staff members
 * cannot confirm holds against the same last unit.
 */
export async function transitionLead(opts: {
  leadId: string;
  to: LeadStatus;
  actor: SessionUser;
  note?: string;
  notifyCustomer: boolean;
  /** False when the customer (not staff) triggers the change, e.g. cancelling their own request. */
  byStaff?: boolean;
}) {
  const byStaff = opts.byStaff ?? true;
  const settings = await getSettings();

  const result = await db.$transaction(async (tx) => {
    const lead = await tx.lead.findUnique({ where: { id: opts.leadId }, include: { customer: true } });
    if (!lead) throw new LeadError("Lead not found.");
    const from = lead.status;
    if (from === opts.to) throw new LeadError("The lead is already in that status.");
    if (!allowedTransitions(from, !!lead.productId).includes(opts.to))
      throw new LeadError(`Cannot move from ${STATUS_LABELS[from]} to ${STATUS_LABELS[opts.to]}.`);

    const wasReserving = RESERVING.has(from);
    const willReserve = RESERVING.has(opts.to);
    const qty = lead.quantity;

    if (lead.productId) {
      if (!wasReserving && willReserve) {
        const updated = await tx.$executeRaw`
          UPDATE "Product" SET "quantityReserved" = "quantityReserved" + ${qty}, "updatedAt" = NOW()
          WHERE "id" = ${lead.productId} AND "quantityOnHand" - "quantityReserved" >= ${qty}`;
        if (updated === 0)
          throw new LeadError("No unreserved stock is available for this item. Adjust inventory before confirming the hold.");
      } else if (wasReserving && !willReserve) {
        if (opts.to === "COMPLETED") {
          await tx.$executeRaw`
            UPDATE "Product"
            SET "quantityOnHand" = GREATEST("quantityOnHand" - ${qty}, 0),
                "quantityReserved" = GREATEST("quantityReserved" - ${qty}, 0),
                "updatedAt" = NOW()
            WHERE "id" = ${lead.productId}`;
        } else {
          await tx.$executeRaw`
            UPDATE "Product" SET "quantityReserved" = GREATEST("quantityReserved" - ${qty}, 0), "updatedAt" = NOW()
            WHERE "id" = ${lead.productId}`;
        }
      }
    }

    const closing = CLOSED_STATUSES.includes(opts.to);
    const holdExpiresAt = willReserve
      ? (lead.holdExpiresAt ?? new Date(Date.now() + settings.holdDays * 86_400_000))
      : null;

    const updatedLead = await tx.lead.update({
      where: { id: lead.id },
      data: {
        status: opts.to,
        // An inquiry that staff confirms as a hold becomes a hold.
        type: willReserve && lead.type !== "HOLD" ? "HOLD" : lead.type,
        holdExpiresAt,
        closedAt: closing ? new Date() : null,
        needsAttention: !byStaff,
        lastActivityAt: new Date(),
        assignedToId: lead.assignedToId ?? (byStaff ? opts.actor.id : null),
        statusEvents: {
          create: { fromStatus: from, toStatus: opts.to, actorId: opts.actor.id, note: opts.note || null },
        },
      },
      include: { customer: true },
    });
    return { lead: updatedLead, from };
  });

  const { lead, from } = result;
  await audit({
    actor: opts.actor,
    action: "lead.status_changed",
    entityType: "Lead",
    entityId: lead.id,
    summary: `${lead.reference}: ${STATUS_LABELS[from]} → ${STATUS_LABELS[opts.to]}`,
    metadata: { from, to: opts.to, notified: opts.notifyCustomer },
  });

  if (opts.notifyCustomer && !lead.customer.anonymizedAt) {
    const text = statusEmailBody(lead, opts.to, settings.phone, opts.note);
    if (text) {
      await sendEmail({
        to: lead.customer.email,
        leadId: lead.id,
        subject: `${STATUS_LABELS[opts.to]} — ${lead.reference}`,
        text,
      });
    }
  }
  return lead;
}

function statusEmailBody(
  lead: { reference: string; productName: string | null; quotedPriceCents: number | null; holdExpiresAt: Date | null; customer: { name: string } },
  to: LeadStatus,
  phone: string,
  note?: string,
): string | null {
  const item = lead.productName ?? "your request";
  const extra = note ? `\nNote from our staff:\n${note}\n` : "";
  const sign = `\nQuestions? Reply through your account or call ${phone}.\n\n— ${SITE.name}`;
  const bring =
    `What to bring:\n- Your valid Massachusetts LTC or FID card (as required for the item)\n- A second form of government ID if your license address is not current\n\n` +
    `The transfer is completed in person at ${ADDRESS_ONE_LINE}. It includes ATF Form 4473, a NICS background check and the Massachusetts transaction record. Nothing is shipped.`;
  switch (to) {
    case "HOLD_CONFIRMED":
      return `${lead.customer.name},\n\nYour hold on ${item} is confirmed (reference ${lead.reference}).${lead.quotedPriceCents != null ? ` Quoted price: ${formatMoney(lead.quotedPriceCents)}.` : ""}\n\nWe will hold the item until ${formatDate(lead.holdExpiresAt)}. Please contact us before then to arrange pickup.\n${extra}\n${bring}\n${sign}`;
    case "READY_FOR_PICKUP":
      return `${lead.customer.name},\n\n${item} is ready for pickup (reference ${lead.reference}).\n${extra}\n${bring}\n${sign}`;
    case "COMPLETED":
      return `${lead.customer.name},\n\nYour request ${lead.reference} has been completed. Thank you for your business.\n${extra}${sign}`;
    case "DECLINED":
      return `${lead.customer.name},\n\nWe are unable to proceed with request ${lead.reference} (${item}).\n${extra}${sign}`;
    case "CANCELLED":
      return `${lead.customer.name},\n\nRequest ${lead.reference} (${item}) has been cancelled.\n${extra}${sign}`;
    default:
      return null;
  }
}
