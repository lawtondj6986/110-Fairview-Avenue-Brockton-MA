"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { audit } from "@/lib/audit";
import { CONTENT_SLUGS } from "@/lib/content";
import { IMPORT_COLUMNS, parseCsv } from "@/lib/csv";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { parsePriceToCents, slugify } from "@/lib/format";
import { CLOSED_STATUSES, LeadError, OPEN_STATUSES, transitionLead } from "@/lib/leads";
import { hashPassword } from "@/lib/password";
import { AuthzError, assertAdmin, assertStaff } from "@/lib/session";
import { getHeroImageKey, getSettings, saveHeroImageKey, saveSettings, settingsSchema } from "@/lib/settings";
import { SITE, appUrl } from "@/lib/site";
import { videoEmbedUrl } from "@/lib/video";
import { MAX_ATTACHMENT_BYTES, MAX_IMAGE_BYTES, UploadError, storage, storeUpload } from "@/lib/storage";
import { type FormState, emailSchema, fieldErrors, licenseTypeSchema, nameSchema, passwordSchema, phoneSchema } from "@/lib/validation";

/** Uniform error handling: authorization and domain errors become form messages. */
async function guard(fn: () => Promise<FormState>): Promise<FormState> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof AuthzError) return { ok: false, message: "You are not authorized to do that." };
    if (err instanceof LeadError || err instanceof UploadError) return { ok: false, message: err.message };
    if (err && typeof err === "object" && "digest" in err) throw err; // redirect / notFound
    console.error("[command] action failed", err);
    return { ok: false, message: "Unexpected error. The action was not completed." };
  }
}

const text = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => text(fd, k) || null;
const bool = (fd: FormData, k: string) => fd.get(k) === "on";

// ═════════════════════════ Leads ═════════════════════════

const LEAD_STATUS = z.enum(["NEW", "CONTACTED", "HOLD_CONFIRMED", "READY_FOR_PICKUP", "COMPLETED", "DECLINED", "CANCELLED"]);

export async function changeLeadStatusAction(leadId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const to = LEAD_STATUS.safeParse(fd.get("status"));
    if (!to.success) return { ok: false, message: "Choose a status." };
    await transitionLead({ leadId, to: to.data, actor, note: text(fd, "note").slice(0, 1000) || undefined, notifyCustomer: bool(fd, "notify") });
    revalidatePath("/command", "layout");
    return { ok: true, message: "Status updated." };
  });
}

export async function postLeadMessageAction(leadId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const body = text(fd, "body");
    const internal = fd.get("mode") === "note";
    if (body.length < 1 || body.length > 6000) return { ok: false, message: "Enter a message (up to 6,000 characters)." };
    const blank = !internal && body.match(/\[[A-Z][A-Z /]{2,}\]/);
    if (blank) return { ok: false, message: `Fill in ${blank[0]} before sending. Nothing was sent.` };

    const lead = await db.lead.findUnique({ where: { id: leadId }, include: { customer: true } });
    if (!lead) return { ok: false, message: "Lead not found." };
    if (!internal && lead.customer.anonymizedAt) return { ok: false, message: "This customer record has been anonymised; replies cannot be sent." };

    let emailed = false;
    if (!internal) {
      const settings = await getSettings();
      emailed = await sendEmail({
        to: lead.customer.email,
        leadId: lead.id,
        subject: `Re: ${lead.productName ?? lead.subject ?? "your request"} — ${lead.reference}`,
        text: `${lead.customer.name},\n\n${body}\n\n— ${actor.name}, ${SITE.name}\n${settings.phone}\n\nReference ${lead.reference}. To reply, sign in at ${appUrl("/account")} or call us.`,
      });
    }

    await db.lead.update({
      where: { id: lead.id },
      data: {
        needsAttention: false,
        lastActivityAt: new Date(),
        assignedToId: lead.assignedToId ?? actor.id,
        messages: { create: { author: "STAFF", visibility: internal ? "INTERNAL" : "CUSTOMER", authorId: actor.id, body, emailed } },
      },
    });

    // First customer-facing reply on a new lead moves it to Contacted automatically.
    if (!internal && lead.status === "NEW") {
      await transitionLead({ leadId: lead.id, to: "CONTACTED", actor, notifyCustomer: false });
    }
    await audit({
      actor,
      action: internal ? "lead.note_added" : "lead.reply_sent",
      entityType: "Lead",
      entityId: lead.id,
      summary: `${lead.reference}: ${internal ? "internal note" : `reply ${emailed ? "emailed" : "recorded (email failed)"}`}`,
    });
    revalidatePath("/command", "layout");
    if (!internal && !emailed) return { ok: false, message: "Reply saved, but the email could not be delivered. Check the Outbox and contact the customer by phone." };
    return { ok: true, message: internal ? "Note added." : "Reply sent to customer." };
  });
}

export async function updateLeadMetaAction(leadId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const assignedToId = opt(fd, "assignedToId");
    const expiryRaw = text(fd, "holdExpiresAt");
    if (assignedToId) {
      const assignee = await db.user.findFirst({ where: { id: assignedToId, active: true, role: { in: ["STAFF", "ADMIN"] } } });
      if (!assignee) return { ok: false, message: "Assignee must be an active staff member." };
    }
    // Hold dates are calendar days. Stored as 5 PM EST (6 PM EDT) so the date reads the same in either offset.
    const holdExpiresAt = /^\d{4}-\d{2}-\d{2}$/.test(expiryRaw) ? new Date(`${expiryRaw}T17:00:00-05:00`) : null;
    if (expiryRaw && !holdExpiresAt) return { ok: false, message: "Invalid date." };
    if (holdExpiresAt && Number.isNaN(holdExpiresAt.getTime())) return { ok: false, message: "Invalid date." };
    const followRaw = text(fd, "followUpAt");
    const followUpAt = /^\d{4}-\d{2}-\d{2}$/.test(followRaw) ? new Date(`${followRaw}T17:00:00-05:00`) : null;
    if (followRaw && (!followUpAt || Number.isNaN(followUpAt.getTime()))) return { ok: false, message: "Invalid follow-up date." };
    const lead = await db.lead.update({ where: { id: leadId }, data: { assignedToId, holdExpiresAt, followUpAt } });
    await audit({ actor, action: "lead.updated", entityType: "Lead", entityId: lead.id, summary: `${lead.reference}: assignment / dates updated` });
    revalidatePath("/command", "layout");
    return { ok: true, message: "Saved." };
  });
}

export async function markLeadHandledAction(leadId: string): Promise<FormState> {
  return guard(async () => {
    await assertStaff();
    await db.lead.update({ where: { id: leadId }, data: { needsAttention: false } });
    revalidatePath("/command", "layout");
    return { ok: true };
  });
}

export async function uploadLeadAttachmentAction(leadId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a file." };
    const lead = await db.lead.findUnique({ where: { id: leadId } });
    if (!lead) return { ok: false, message: "Lead not found." };
    const stored = await storeUpload(file, { namespace: "leads", ownerId: lead.id, allow: "document", maxBytes: MAX_ATTACHMENT_BYTES });
    await db.leadAttachment.create({
      data: {
        leadId,
        storageKey: stored.key,
        filename: file.name.replace(/[^\w.\- ]/g, "_").slice(0, 120) || "attachment",
        contentType: stored.contentType,
        sizeBytes: stored.size,
        uploadedById: actor.id,
      },
    });
    await audit({ actor, action: "lead.attachment_added", entityType: "Lead", entityId: leadId, summary: `${lead.reference}: attachment uploaded` });
    revalidatePath(`/command/leads/${leadId}`);
    return { ok: true, message: "Attachment uploaded." };
  });
}

export async function deleteLeadAttachmentAction(attachmentId: string): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const att = await db.leadAttachment.delete({ where: { id: attachmentId } });
    await storage().delete(att.storageKey);
    await audit({ actor, action: "lead.attachment_deleted", entityType: "Lead", entityId: att.leadId, summary: att.filename });
    revalidatePath(`/command/leads/${att.leadId}`);
    return { ok: true, message: "Attachment deleted." };
  });
}

// ═════════════════════════ Inventory ═════════════════════════

const productSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required.").max(150),
    manufacturer: z.string().trim().min(1, "Manufacturer is required.").max(100),
    sku: z.string().trim().min(2, "SKU is required.").max(60).regex(/^[A-Za-z0-9._-]+$/, "SKU may contain letters, numbers, dot, dash and underscore."),
    slug: z.string().trim().max(80),
    model: z.string().trim().max(100),
    upc: z.string().trim().max(20),
    categoryId: z.string().min(1, "Choose a category."),
    firearmType: z.enum(["HANDGUN", "RIFLE", "SHOTGUN", "RECEIVER", "OTHER"]).nullable(),
    status: z.enum(["DRAFT", "ACTIVE", "HIDDEN", "SOLD"]),
    condition: z.string().trim().min(1).max(40),
    summary: z.string().trim().max(300),
    description: z.string().trim().max(8000),
    price: z.string().trim().max(20),
    quantityOnHand: z.coerce.number().int("Quantity must be a whole number.").min(0).max(100000),
    caliber: z.string().trim().max(60),
    action: z.string().trim().max(60),
    barrelLength: z.string().trim().max(40),
    capacity: z.string().trim().max(40),
    weight: z.string().trim().max(40),
    finish: z.string().trim().max(60),
    specs: z.string().max(4000),
    maStatus: z.enum(["COMPLIANT", "RESTRICTED", "UNVERIFIED", "NOT_APPLICABLE"]),
    licenseRequirement: z.enum(["NONE", "FID", "LTC"]),
    complianceNotes: z.string().trim().max(1000),
    videoUrl: z
      .string()
      .trim()
      .max(300)
      .refine((v) => v === "" || videoEmbedUrl(v) !== null, "Enter a YouTube or Vimeo link, or leave blank."),
  })
  .strict();

function parseSpecs(raw: string): { label: string; value: string }[] {
  return raw
    .split("\n")
    .map((line) => {
      const i = line.indexOf(":");
      return i > 0 ? { label: line.slice(0, i).trim().slice(0, 60), value: line.slice(i + 1).trim().slice(0, 200) } : null;
    })
    .filter((r): r is { label: string; value: string } => !!r && !!r.label && !!r.value)
    .slice(0, 30);
}

export async function saveProductAction(productId: string | null, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const parsed = productSchema.safeParse({
      name: text(fd, "name"), manufacturer: text(fd, "manufacturer"), sku: text(fd, "sku"), slug: text(fd, "slug"),
      model: text(fd, "model"), upc: text(fd, "upc"), categoryId: text(fd, "categoryId"),
      firearmType: opt(fd, "firearmType"), status: text(fd, "status"), condition: text(fd, "condition") || "New",
      summary: text(fd, "summary"), description: text(fd, "description"), price: text(fd, "price"),
      quantityOnHand: text(fd, "quantityOnHand") || "0", caliber: text(fd, "caliber"), action: text(fd, "action"),
      barrelLength: text(fd, "barrelLength"), capacity: text(fd, "capacity"), weight: text(fd, "weight"), finish: text(fd, "finish"),
      specs: String(fd.get("specs") ?? ""), maStatus: text(fd, "maStatus"), licenseRequirement: text(fd, "licenseRequirement"),
      complianceNotes: text(fd, "complianceNotes"), videoUrl: text(fd, "videoUrl"),
    });
    if (!parsed.success) return { ok: false, message: "Please correct the following:", errors: fieldErrors(parsed.error) };
    const v = parsed.data;
    const flags = { onMaRoster: bool(fd, "onMaRoster"), nfaItem: bool(fd, "nfaItem"), largeCapacity: bool(fd, "largeCapacity"), leOnly: bool(fd, "leOnly"), featured: bool(fd, "featured"), premium: bool(fd, "premium") };

    const category = await db.category.findUnique({ where: { id: v.categoryId } });
    if (!category) return { ok: false, message: "Category not found." };
    const itemClass = category.itemClass;
    const errors: Record<string, string> = {};

    let priceCents: number | null = null;
    try {
      priceCents = parsePriceToCents(v.price);
    } catch {
      errors.price = "Enter a valid price, or leave blank for “Call for pricing”.";
    }

    // Compliance consistency rules. These stop contradictory listings from being published.
    if (itemClass === "FIREARM" && !v.firearmType) errors.firearmType = "Select the firearm type.";
    if (itemClass !== "ACCESSORY" && v.maStatus === "NOT_APPLICABLE") errors.maStatus = "Regulated items need a Massachusetts status (Compliant, Restricted or Unverified).";
    if ((flags.leOnly || flags.nfaItem) && v.maStatus === "COMPLIANT") errors.maStatus = "LE-only and NFA items cannot be marked MA Compliant for consumers. Use Restricted.";
    if (itemClass === "FIREARM" && v.firearmType === "HANDGUN" && v.licenseRequirement !== "LTC") errors.licenseRequirement = "Handguns require an LTC.";
    if (flags.largeCapacity && v.licenseRequirement !== "LTC") errors.licenseRequirement = "Large-capacity items require an LTC.";
    if ((itemClass === "FIREARM" || itemClass === "AMMUNITION") && v.licenseRequirement === "NONE") errors.licenseRequirement = "Firearms and ammunition require at least an FID.";
    if (flags.onMaRoster && !(itemClass === "FIREARM" && v.firearmType === "HANDGUN")) errors.onMaRoster = "The Approved Firearms Roster flag applies to handguns only.";

    const existing = productId ? await db.product.findUnique({ where: { id: productId } }) : null;
    if (productId && !existing) return { ok: false, message: "Product not found." };
    if (existing && v.quantityOnHand < existing.quantityReserved)
      errors.quantityOnHand = `On-hand quantity cannot be lower than the ${existing.quantityReserved} unit(s) reserved for confirmed holds.`;

    const slug = slugify(v.slug || `${v.manufacturer} ${v.name}`);
    if (!slug) errors.slug = "Could not derive a URL slug.";
    const clash = await db.product.findFirst({
      where: { OR: [{ sku: v.sku }, { slug }], ...(productId ? { NOT: { id: productId } } : {}) },
      select: { sku: true },
    });
    if (clash) errors[clash.sku === v.sku ? "sku" : "slug"] = clash.sku === v.sku ? "That SKU is already in use." : "That URL slug is already in use.";
    if (Object.keys(errors).length) return { ok: false, message: "Please correct the following:", errors };

    const data = {
      name: v.name, manufacturer: v.manufacturer, sku: v.sku, slug, model: v.model || null, upc: v.upc || null,
      categoryId: v.categoryId, itemClass, firearmType: itemClass === "FIREARM" ? v.firearmType : null,
      status: v.status, soldAt: v.status === "SOLD" ? (existing?.soldAt ?? new Date()) : null, condition: v.condition, summary: v.summary || null, description: v.description,
      priceCents, quantityOnHand: v.quantityOnHand,
      caliber: v.caliber || null, action: v.action || null, barrelLength: v.barrelLength || null, capacity: v.capacity || null,
      weight: v.weight || null, finish: v.finish || null, specs: parseSpecs(v.specs),
      maStatus: v.maStatus, licenseRequirement: v.licenseRequirement, complianceNotes: v.complianceNotes || null, videoUrl: v.videoUrl || null, ...flags,
    } satisfies Prisma.ProductUncheckedCreateInput;

    const saved = productId ? await db.product.update({ where: { id: productId }, data }) : await db.product.create({ data });

    const changed = existing
      ? (["status", "priceCents", "quantityOnHand", "maStatus", "licenseRequirement", "onMaRoster", "nfaItem", "largeCapacity", "leOnly"] as const)
          .filter((k) => existing[k] !== saved[k])
          .reduce<Record<string, { from: unknown; to: unknown }>>((acc, k) => ({ ...acc, [k]: { from: existing[k], to: saved[k] } }), {})
      : undefined;
    await audit({
      actor,
      action: productId ? "product.updated" : "product.created",
      entityType: "Product",
      entityId: saved.id,
      summary: `${saved.sku} — ${saved.manufacturer} ${saved.name}`,
      metadata: changed as Prisma.InputJsonValue | undefined,
    });
    revalidatePath("/", "layout");
    if (!productId) redirect(`/command/inventory/${saved.id}?created=1`);
    return { ok: true, message: "Product saved." };
  });
}

export async function adjustStockAction(productId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const delta = Number(text(fd, "delta"));
    const reason = text(fd, "reason").slice(0, 200);
    if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 10000) return { ok: false, message: "Enter a whole-number adjustment, e.g. 5 or -1." };
    if (!reason) return { ok: false, message: "A reason is required for stock adjustments." };
    const rows = await db.$executeRaw`
      UPDATE "Product" SET "quantityOnHand" = "quantityOnHand" + ${delta}, "updatedAt" = NOW()
      WHERE "id" = ${productId} AND "quantityOnHand" + ${delta} >= "quantityReserved"`;
    if (rows === 0) return { ok: false, message: "Adjustment would take stock below the quantity reserved for confirmed holds." };
    const p = await db.product.findUniqueOrThrow({ where: { id: productId } });
    await audit({ actor, action: "product.stock_adjusted", entityType: "Product", entityId: p.id, summary: `${p.sku}: ${delta > 0 ? "+" : ""}${delta} → ${p.quantityOnHand} on hand. ${reason}`, metadata: { delta, reason } });
    revalidatePath("/", "layout");
    return { ok: true, message: `Stock adjusted. ${p.quantityOnHand} on hand.` };
  });
}

export async function uploadProductImagesAction(productId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const files = fd.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length === 0) return { ok: false, message: "Choose at least one image." };
    if (files.length > 6) return { ok: false, message: "Upload up to 6 images at a time." };
    const product = await db.product.findUnique({ where: { id: productId }, include: { _count: { select: { images: true } } } });
    if (!product) return { ok: false, message: "Product not found." };
    if (product._count.images + files.length > 12) return { ok: false, message: "A product can have at most 12 images." };
    let order = product._count.images;
    for (const file of files) {
      const stored = await storeUpload(file, { namespace: "products", ownerId: product.id, allow: "image", maxBytes: MAX_IMAGE_BYTES });
      await db.productImage.create({ data: { productId, storageKey: stored.key, alt: `${product.manufacturer} ${product.name}`, sortOrder: order++ } });
    }
    await audit({ actor, action: "product.images_added", entityType: "Product", entityId: productId, summary: `${product.sku}: ${files.length} image(s)` });
    revalidatePath("/", "layout");
    return { ok: true, message: `${files.length} image(s) uploaded.` };
  });
}

export async function productImageAction(imageId: string, op: "delete" | "primary"): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const image = await db.productImage.findUnique({ where: { id: imageId } });
    if (!image) return { ok: false, message: "Image not found." };
    if (op === "delete") {
      await db.productImage.delete({ where: { id: imageId } });
      await storage().delete(image.storageKey);
      await audit({ actor, action: "product.image_deleted", entityType: "Product", entityId: image.productId });
    } else {
      await db.$transaction([
        db.productImage.updateMany({ where: { productId: image.productId }, data: { sortOrder: { increment: 1 } } }),
        db.productImage.update({ where: { id: imageId }, data: { sortOrder: 0 } }),
      ]);
    }
    revalidatePath("/", "layout");
    return { ok: true };
  });
}

export async function deleteProductAction(productId: string): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const product = await db.product.findUnique({ where: { id: productId }, include: { images: true, _count: { select: { leads: true } } } });
    if (!product) return { ok: false, message: "Product not found." };
    if (product._count.leads > 0) return { ok: false, message: "This product has lead history and cannot be deleted. Set its status to Hidden instead." };
    await db.product.delete({ where: { id: productId } });
    await Promise.all(product.images.map((i) => storage().delete(i.storageKey)));
    await audit({ actor, action: "product.deleted", entityType: "Product", entityId: productId, summary: `${product.sku} — ${product.name}` });
    revalidatePath("/", "layout");
    redirect("/command/inventory");
  });
}

// ═════════════════════════ Categories ═════════════════════════

export async function saveCategoryAction(categoryId: string | null, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const parsed = z
      .object({
        name: z.string().trim().min(2).max(60),
        description: z.string().trim().max(200),
        itemClass: z.enum(["FIREARM", "AMMUNITION", "MAGAZINE", "ACCESSORY"]),
        sortOrder: z.coerce.number().int().min(0).max(999),
      })
      .safeParse({ name: text(fd, "name"), description: text(fd, "description"), itemClass: text(fd, "itemClass"), sortOrder: text(fd, "sortOrder") || "0" });
    if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
    const v = parsed.data;
    const visible = bool(fd, "visible");
    if (categoryId) {
      const existing = await db.category.findUnique({ where: { id: categoryId }, include: { _count: { select: { products: true } } } });
      if (!existing) return { ok: false, message: "Category not found." };
      if (existing.itemClass !== v.itemClass && existing._count.products > 0)
        return { ok: false, message: "The item class cannot be changed while the category contains products: it determines their regulatory handling." };
      await db.category.update({ where: { id: categoryId }, data: { name: v.name, description: v.description || null, itemClass: v.itemClass, sortOrder: v.sortOrder, visible } });
    } else {
      const slug = slugify(v.name);
      if (await db.category.findUnique({ where: { slug } })) return { ok: false, message: "A category with that name already exists." };
      await db.category.create({ data: { name: v.name, slug, description: v.description || null, itemClass: v.itemClass, sortOrder: v.sortOrder, visible } });
    }
    await audit({ actor, action: categoryId ? "category.updated" : "category.created", entityType: "Category", entityId: categoryId ?? undefined, summary: v.name });
    revalidatePath("/", "layout");
    return { ok: true, message: "Category saved." };
  });
}

export async function deleteCategoryAction(categoryId: string): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const count = await db.product.count({ where: { categoryId } });
    if (count > 0) return { ok: false, message: `Move or delete the ${count} product(s) in this category first.` };
    const c = await db.category.delete({ where: { id: categoryId } });
    await audit({ actor, action: "category.deleted", entityType: "Category", entityId: categoryId, summary: c.name });
    revalidatePath("/", "layout");
    return { ok: true, message: "Category deleted." };
  });
}

// ═════════════════════════ Customers ═════════════════════════

export async function updateCustomerAction(customerId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const parsed = z
      .object({ name: nameSchema, phone: phoneSchema, licenseType: licenseTypeSchema.nullable() })
      .safeParse({ name: text(fd, "name"), phone: text(fd, "phone"), licenseType: opt(fd, "licenseType") });
    if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
    await db.customer.update({ where: { id: customerId }, data: { name: parsed.data.name, phone: parsed.data.phone || null, licenseType: parsed.data.licenseType } });
    await audit({ actor, action: "customer.updated", entityType: "Customer", entityId: customerId });
    revalidatePath(`/command/customers/${customerId}`);
    return { ok: true, message: "Customer updated." };
  });
}

export async function addCustomerNoteAction(customerId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const body = text(fd, "body");
    if (body.length < 1 || body.length > 4000) return { ok: false, message: "Enter a note (up to 4,000 characters)." };
    await db.customerNote.create({ data: { customerId, authorId: actor.id, body } });
    await audit({ actor, action: "customer.note_added", entityType: "Customer", entityId: customerId });
    revalidatePath(`/command/customers/${customerId}`);
    return { ok: true, message: "Note added." };
  });
}

// ═════════════════════════ Content ═════════════════════════

export async function saveContentAction(slug: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    if (!CONTENT_SLUGS.includes(slug)) return { ok: false, message: "Unknown page." };
    const title = text(fd, "title");
    const body = String(fd.get("body") ?? "").trim();
    if (title.length < 2 || title.length > 120) return { ok: false, message: "Enter a title." };
    if (body.length < 20 || body.length > 30000) return { ok: false, message: "Page body must be between 20 and 30,000 characters." };
    await db.contentPage.upsert({ where: { slug }, create: { slug, title, body }, update: { title, body } });
    await audit({ actor, action: "content.updated", entityType: "ContentPage", entityId: slug, summary: title });
    revalidatePath("/", "layout");
    return { ok: true, message: "Page published." };
  });
}

// ═════════════════════════ Users (admin) ═════════════════════════

const ROLE = z.enum(["CUSTOMER", "STAFF", "ADMIN"]);

export async function createUserAction(fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const parsed = z
      .object({ name: nameSchema, email: emailSchema, role: ROLE, password: passwordSchema })
      .safeParse({ name: text(fd, "name"), email: text(fd, "email"), role: text(fd, "role"), password: String(fd.get("password") ?? "") });
    if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
    const v = parsed.data;
    if (await db.user.findUnique({ where: { email: v.email } })) return { ok: false, message: "A user with that email already exists." };
    // Accounts created by an admin are trusted as verified.
    const user = await db.user.create({ data: { name: v.name, email: v.email, role: v.role, passwordHash: await hashPassword(v.password), emailVerifiedAt: new Date() } });
    await audit({ actor, action: "user.created", entityType: "User", entityId: user.id, summary: `${user.email} (${user.role})` });
    revalidatePath("/command/users");
    return { ok: true, message: `Created ${user.email}. Give them the temporary password in person and ask them to change it.` };
  });
}

export async function updateUserAction(userId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const role = ROLE.safeParse(fd.get("role"));
    if (!role.success) return { ok: false, message: "Choose a role." };
    const active = bool(fd, "active");
    const target = await db.user.findUnique({ where: { id: userId } });
    if (!target) return { ok: false, message: "User not found." };
    if (target.id === actor.id && (role.data !== "ADMIN" || !active)) return { ok: false, message: "You cannot remove your own administrator access." };
    if (target.role === "ADMIN" && (role.data !== "ADMIN" || !active)) {
      const admins = await db.user.count({ where: { role: "ADMIN", active: true } });
      if (admins <= 1) return { ok: false, message: "At least one active administrator is required." };
    }
    const changed = target.role !== role.data || target.active !== active;
    await db.user.update({
      where: { id: userId },
      data: { role: role.data, active, lockedUntil: null, failedLogins: 0, ...(changed ? { sessionVersion: { increment: 1 } } : {}) },
    });
    await audit({ actor, action: "user.updated", entityType: "User", entityId: userId, summary: `${target.email}: role ${target.role}→${role.data}, active ${target.active}→${active}` });
    revalidatePath("/command/users");
    return { ok: true, message: "User updated." };
  });
}

export async function adminResetPasswordAction(userId: string, fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const password = passwordSchema.safeParse(fd.get("password"));
    if (!password.success) return { ok: false, message: password.error.issues[0]?.message };
    const user = await db.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(password.data), sessionVersion: { increment: 1 }, failedLogins: 0, lockedUntil: null },
    });
    await audit({ actor, action: "user.password_reset_by_admin", entityType: "User", entityId: userId, summary: user.email });
    return { ok: true, message: "Password reset. All of this user's sessions were signed out." };
  });
}

// ═════════════════════════ Settings & retention (admin) ═════════════════════════

export async function saveSettingsAction(fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const parsed = settingsSchema.safeParse(Object.fromEntries(Object.keys(settingsSchema.shape).map((k) => [k, String(fd.get(k) ?? "")])));
    if (!parsed.success) return { ok: false, message: "Please correct the following:", errors: fieldErrors(parsed.error) };
    await saveSettings(parsed.data);
    await audit({ actor, action: "settings.updated", entityType: "Setting", entityId: "site" });
    revalidatePath("/", "layout");
    return { ok: true, message: "Settings saved." };
  });
}

/**
 * Retention: scrubs PII from customers whose every request closed longer ago
 * than the retention period. Lead rows remain (reference, item, status, dates)
 * for reporting; names, contact details, messages, notes and attachments go.
 */
export async function runRetentionAction(): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const { retentionMonths } = await getSettings();
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - retentionMonths);

    const candidates = await db.customer.findMany({
      where: {
        anonymizedAt: null,
        userId: null, // customers with an account manage their own data; handle those on request
        leads: { some: {}, every: { status: { in: CLOSED_STATUSES }, closedAt: { lt: cutoff } } },
      },
      select: { id: true, leads: { select: { id: true, attachments: { select: { storageKey: true } } } } },
      take: 500,
    });

    for (const c of candidates) {
      const leadIds = c.leads.map((l) => l.id);
      const keys = c.leads.flatMap((l) => l.attachments.map((a) => a.storageKey));
      await db.$transaction([
        db.leadMessage.deleteMany({ where: { leadId: { in: leadIds } } }),
        db.leadAttachment.deleteMany({ where: { leadId: { in: leadIds } } }),
        db.leadStatusEvent.updateMany({ where: { leadId: { in: leadIds } }, data: { note: null } }),
        db.emailLog.deleteMany({ where: { leadId: { in: leadIds } } }),
        db.customerNote.deleteMany({ where: { customerId: c.id } }),
        db.lead.updateMany({ where: { id: { in: leadIds } }, data: { subject: null } }),
        db.customer.update({
          where: { id: c.id },
          data: { name: "Removed (retention)", email: `removed-${c.id}@invalid.local`, phone: null, licenseType: null, anonymizedAt: new Date() },
        }),
      ]);
      await Promise.all(keys.map((k) => storage().delete(k)));
    }
    // Housekeeping that rides along: stale outbox entries and expired tokens.
    await db.emailLog.deleteMany({ where: { createdAt: { lt: cutoff } } });
    await db.authToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });

    await audit({ actor, action: "retention.run", summary: `Anonymised ${candidates.length} customer record(s) older than ${retentionMonths} months`, metadata: { count: candidates.length, retentionMonths } });
    revalidatePath("/command", "layout");
    return { ok: true, message: `Retention complete. ${candidates.length} customer record(s) anonymised.` };
  });
}

export async function openLeadCountAction(): Promise<number> {
  await assertStaff();
  return db.lead.count({ where: { status: { in: OPEN_STATUSES }, needsAttention: true } });
}

export async function heroImageAction(mode: "upload" | "remove", fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const previous = await getHeroImageKey();
    if (mode === "upload") {
      const file = fd.get("image");
      if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a photo." };
      const stored = await storeUpload(file, { namespace: "products", ownerId: "site", allow: "image", maxBytes: MAX_IMAGE_BYTES });
      await saveHeroImageKey(stored.key);
    } else {
      await saveHeroImageKey(null);
    }
    if (previous) await storage().delete(previous);
    await audit({ actor, action: mode === "upload" ? "settings.hero_image_set" : "settings.hero_image_removed", entityType: "Setting", entityId: "heroImage" });
    revalidatePath("/", "layout");
    return { ok: true, message: mode === "upload" ? "Homepage photo updated." : "Homepage photo removed." };
  });
}

/** Clears the demonstration content loaded at setup: hides sample listings and removes sample leads and customers. */
export async function clearSampleDataAction(): Promise<FormState> {
  return guard(async () => {
    const actor = await assertAdmin();
    const result = await db.$transaction(async (tx) => {
      const sampleCustomers = await tx.customer.findMany({
        where: { email: { endsWith: "@example.com" }, name: { contains: "(sample)" } },
        select: { id: true },
      });
      const ids = sampleCustomers.map((c) => c.id);
      const leads = await tx.lead.deleteMany({ where: { customerId: { in: ids } } });
      const customers = await tx.customer.deleteMany({ where: { id: { in: ids } } });
      // Listings are hidden, not deleted, so one can be reused as a template.
      const products = await tx.product.updateMany({
        where: { description: { startsWith: "Sample listing" }, status: "ACTIVE" },
        data: { status: "HIDDEN", featured: false, quantityReserved: 0 },
      });
      return { leads: leads.count, customers: customers.count, products: products.count };
    });
    await audit({ actor, action: "system.sample_data_cleared", summary: `${result.products} listing(s) hidden, ${result.leads} lead(s) and ${result.customers} customer(s) removed` });
    revalidatePath("/", "layout");
    return { ok: true, message: `Done: ${result.products} sample listing(s) hidden, ${result.leads} sample lead(s) and ${result.customers} sample customer(s) removed.` };
  });
}

// ═════════════════════════ Inventory: duplicate & import ═════════════════════════

async function freeSlug(base: string, fallback: string): Promise<string> {
  const root = slugify(base) || slugify(fallback);
  for (let n = 0; n < 50; n++) {
    const candidate = n === 0 ? root : `${root.slice(0, 74)}-${n + 1}`;
    if (!(await db.product.findUnique({ where: { slug: candidate }, select: { id: true } }))) return candidate;
  }
  return `${root.slice(0, 60)}-${Date.now().toString(36)}`;
}

/** Copies a listing as a new draft (no photos, no stock) so similar items do not have to be retyped. */
export async function duplicateProductAction(productId: string): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const src = await db.product.findUnique({ where: { id: productId } });
    if (!src) return { ok: false, message: "Product not found." };
    let sku = "";
    for (let n = 1; n < 100 && !sku; n++) {
      const candidate = `${src.sku.slice(0, 52)}-COPY${n === 1 ? "" : n}`;
      if (!(await db.product.findUnique({ where: { sku: candidate }, select: { id: true } }))) sku = candidate;
    }
    if (!sku) return { ok: false, message: "Could not find a free SKU for the copy." };
    const { id: _id, createdAt: _c, updatedAt: _u, soldAt: _s, ...rest } = src;
    void _id; void _c; void _u; void _s;
    const copy = await db.product.create({
      data: { ...rest, specs: rest.specs as Prisma.InputJsonValue, sku, slug: await freeSlug(`${src.slug}-copy`, sku), status: "DRAFT", featured: false, quantityOnHand: 0, quantityReserved: 0 },
    });
    await audit({ actor, action: "product.duplicated", entityType: "Product", entityId: copy.id, summary: `${copy.sku} copied from ${src.sku}` });
    redirect(`/command/inventory/${copy.id}?created=1`);
  });
}

const IMPORT_MAX_ROWS = 500;
const FIREARM_TYPES = ["HANDGUN", "RIFLE", "SHOTGUN", "RECEIVER", "OTHER"] as const;

/**
 * Bulk-creates listings from a spreadsheet. Every row lands as a Draft with compliance
 * "Unverified", so nothing is published until staff reviews it and sets the Massachusetts status.
 */
export async function importProductsAction(fd: FormData): Promise<FormState> {
  return guard(async () => {
    const actor = await assertStaff();
    const file = fd.get("file");
    let raw = String(fd.get("csv") ?? "");
    if (file instanceof File && file.size > 0) {
      if (file.size > 1_000_000) return { ok: false, message: "That file is over 1 MB. Split it into smaller files." };
      raw = await file.text();
    }
    if (!raw.trim()) return { ok: false, message: "Choose a CSV file or paste rows into the box." };

    const [head, ...rows] = parseCsv(raw);
    const cols = head.map((h) => IMPORT_COLUMNS[h.toLowerCase().replace(/[^a-z]/g, "")] ?? null);
    for (const need of ["sku", "name", "manufacturer", "category"]) {
      if (!cols.includes(need)) return { ok: false, message: `The first row must be column headings, including SKU, Manufacturer, Name and Category. Missing: ${need}.` };
    }
    if (rows.length === 0) return { ok: false, message: "No rows found under the headings." };
    if (rows.length > IMPORT_MAX_ROWS) return { ok: false, message: `That is ${rows.length} rows. Import up to ${IMPORT_MAX_ROWS} at a time.` };

    const categories = await db.category.findMany();
    const findCategory = (v: string) => categories.find((c) => c.name.toLowerCase() === v.toLowerCase() || c.slug === slugify(v));
    const existing = new Set((await db.product.findMany({ select: { sku: true } })).map((p) => p.sku.toLowerCase()));
    const problems: string[] = [];
    let created = 0;

    for (let i = 0; i < rows.length; i++) {
      const line = i + 2;
      const r: Record<string, string> = {};
      cols.forEach((c, j) => { if (c) r[c] = (rows[i][j] ?? "").trim(); });
      const fail = (why: string) => problems.push(`Row ${line}${r.sku ? ` (${r.sku.slice(0, 30)})` : ""}: ${why}`);

      if (!r.sku || !/^[A-Za-z0-9._-]{2,60}$/.test(r.sku)) { fail("SKU is missing or has characters other than letters, numbers, dot, dash, underscore."); continue; }
      if (existing.has(r.sku.toLowerCase())) { fail("SKU already exists. Skipped."); continue; }
      if (!r.name || r.name.length > 150) { fail("Name is missing or too long."); continue; }
      if (!r.manufacturer || r.manufacturer.length > 100) { fail("Manufacturer is missing or too long."); continue; }
      const category = findCategory(r.category ?? "");
      if (!category) { fail(`Category “${(r.category ?? "").slice(0, 40)}” does not match one of yours (${categories.map((c) => c.name).join(", ")}).`); continue; }
      let priceCents: number | null = null;
      try { priceCents = parsePriceToCents((r.price ?? "").replace(/[$,\s]/g, "")); } catch { fail("Price is not a number."); continue; }
      const qty = r.quantity ? Number(r.quantity) : 0;
      if (!Number.isInteger(qty) || qty < 0 || qty > 100000) { fail("Quantity must be a whole number."); continue; }

      const itemClass = category.itemClass;
      let firearmType: (typeof FIREARM_TYPES)[number] | null = null;
      if (itemClass === "FIREARM") {
        const hint = `${r.firearmType ?? ""} ${category.slug}`.toUpperCase();
        firearmType = FIREARM_TYPES.find((t) => (r.firearmType ?? "").toUpperCase() === t) ?? (hint.includes("HANDGUN") || hint.includes("PISTOL") || hint.includes("REVOLVER") ? "HANDGUN" : hint.includes("RIFLE") ? "RIFLE" : hint.includes("SHOTGUN") ? "SHOTGUN" : hint.includes("RECEIVER") ? "RECEIVER" : "OTHER");
      }
      const cut = (v: string | undefined, n: number) => (v ? v.slice(0, n) : null);
      await db.product.create({
        data: {
          sku: r.sku, name: r.name, manufacturer: r.manufacturer, slug: await freeSlug(`${r.manufacturer} ${r.name}`, r.sku),
          model: cut(r.model, 100), upc: cut(r.upc, 20), categoryId: category.id, itemClass, firearmType,
          status: "DRAFT", condition: cut(r.condition, 40) ?? "New", summary: cut(r.summary, 300), description: (r.description ?? "").slice(0, 8000),
          priceCents, quantityOnHand: qty,
          caliber: cut(r.caliber, 60), action: cut(r.action, 60), barrelLength: cut(r.barrelLength, 40), capacity: cut(r.capacity, 40), weight: cut(r.weight, 40), finish: cut(r.finish, 60),
          // Conservative defaults. Staff must confirm these on each listing before it can be marked compliant.
          maStatus: itemClass === "ACCESSORY" ? "NOT_APPLICABLE" : "UNVERIFIED",
          licenseRequirement: itemClass === "ACCESSORY" ? "NONE" : firearmType === "HANDGUN" ? "LTC" : "FID",
        },
      });
      existing.add(r.sku.toLowerCase());
      created++;
    }

    await audit({ actor, action: "product.imported", summary: `${created} listing(s) imported as drafts, ${problems.length} row(s) skipped`, metadata: { created, skipped: problems.length } });
    revalidatePath("/command/inventory");
    const shown = problems.slice(0, 15).join("\n") + (problems.length > 15 ? `\n…and ${problems.length - 15} more.` : "");
    if (created === 0) return { ok: false, message: `Nothing was imported.\n${shown}` };
    return { ok: true, message: `${created} listing(s) imported as drafts. Review each one, set its Massachusetts status and photos, then mark it Active.${problems.length ? `\n\nSkipped ${problems.length}:\n${shown}` : ""}` };
  });
}
