/**
 * Seed script — creates the initial admin, reference data and SAMPLE inventory
 * and leads so the Command Center is usable immediately.
 *
 * Everything marked "sample" is demonstration data. Compliance flags on sample
 * products are illustrative: review every listing against the current
 * Massachusetts Approved Firearms Roster and Attorney General regulations
 * before publishing real inventory.
 *
 * Safe to re-run: existing records are left alone (upsert / skip).
 */
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { DEFAULT_CONTENT } from "../src/lib/content-defaults";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL ?? process.env.STORAGE_DATABASE_URL ?? process.env.STORAGE_URL }) });
const days = (n: number) => new Date(Date.now() + n * 86_400_000);

async function ensureUser(email: string, name: string, role: "ADMIN" | "STAFF" | "CUSTOMER", password: string) {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { user: existing, created: false };
  const user = await db.user.create({
    data: { email, name, role, passwordHash: await bcrypt.hash(password, 12), emailVerifiedAt: new Date() },
  });
  return { user, created: true };
}

type P = Omit<Prisma.ProductUncheckedCreateInput, "categoryId" | "itemClass" | "slug"> & { category: string };

async function main() {
  // ── Users ──────────────────────────────────────────────────────────────
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@ostdefense.local").toLowerCase();
  const generated = !process.env.SEED_ADMIN_PASSWORD;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || randomBytes(12).toString("base64url");
  const demoPassword = process.env.SEED_DEMO_PASSWORD || adminPassword;

  const admin = await ensureUser(adminEmail, "Site Administrator", "ADMIN", adminPassword);

  // Recovery: with SEED_ADMIN_RESET=1 the admin's password is set again from SEED_ADMIN_PASSWORD,
  // the account is unlocked and reactivated, and existing sessions are signed out.
  let reset = false;
  if (process.env.SEED_ADMIN_RESET === "1" && !admin.created) {
    if (!process.env.SEED_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD.length < 12) {
      // Fail loudly: a reset that was asked for but cannot happen should not look like success.
      throw new Error("SEED_ADMIN_RESET=1 needs SEED_ADMIN_PASSWORD to be set and at least 12 characters.");
    } else {
      admin.user = await db.user.update({
        where: { id: admin.user.id },
        data: {
          passwordHash: await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD, 12),
          role: "ADMIN",
          active: true,
          failedLogins: 0,
          lockedUntil: null,
          emailVerifiedAt: admin.user.emailVerifiedAt ?? new Date(),
          sessionVersion: { increment: 1 },
        },
      });
      reset = true;
    }
  }
  const staff = await ensureUser("staff@ostdefense.local", "Counter Staff (sample)", "STAFF", demoPassword);
  const cust = await ensureUser("customer@example.com", "Jordan Reyes (sample)", "CUSTOMER", demoPassword);

  // Once a real admin address is configured, the placeholder staff logins are switched off
  // (and signed out) so the seed password no longer opens the Command Center.
  let retired = 0;
  if (!adminEmail.endsWith("@ostdefense.local") && admin.user.active && admin.user.role === "ADMIN") {
    const res = await db.user.updateMany({
      where: { email: { in: ["admin@ostdefense.local", "staff@ostdefense.local", "customer@example.com"] }, active: true },
      data: { active: false, sessionVersion: { increment: 1 } },
    });
    retired = res.count;
  }

  // ── Settings & content ─────────────────────────────────────────────────
  await db.setting.upsert({ where: { key: "site" }, create: { key: "site", value: {} }, update: {} });
  for (const [slug, page] of Object.entries(DEFAULT_CONTENT)) {
    await db.contentPage.upsert({ where: { slug }, create: { slug, ...page }, update: {} });
  }

  // ── Categories ─────────────────────────────────────────────────────────
  const categories = [
    { slug: "handguns", name: "Handguns", itemClass: "FIREARM", description: "Pistols and revolvers. LTC required." },
    { slug: "rifles", name: "Rifles", itemClass: "FIREARM", description: "Bolt-action, lever and semi-automatic rifles." },
    { slug: "shotguns", name: "Shotguns", itemClass: "FIREARM", description: "Pump, semi-automatic and break-action." },
    { slug: "ammunition", name: "Ammunition", itemClass: "AMMUNITION", description: "In-store pickup with FID or LTC." },
    { slug: "magazines", name: "Magazines", itemClass: "MAGAZINE", description: "Massachusetts-compliant feeding devices." },
    { slug: "optics-accessories", name: "Optics & Accessories", itemClass: "ACCESSORY", description: "Optics, lights, cleaning and gear." },
  ] as const;
  const cat: Record<string, { id: string; itemClass: (typeof categories)[number]["itemClass"] }> = {};
  for (const [i, c] of categories.entries()) {
    const row = await db.category.upsert({ where: { slug: c.slug }, create: { ...c, sortOrder: i * 10 }, update: {} });
    cat[c.slug] = { id: row.id, itemClass: row.itemClass };
  }

  // ── Sample products ────────────────────────────────────────────────────
  const products: P[] = [
    { category: "handguns", sku: "SW-13534", manufacturer: "Smith & Wesson", name: "M&P9 Shield Plus — MA Compliant", model: "M&P9 Shield Plus", firearmType: "HANDGUN", status: "ACTIVE", featured: true, priceCents: 54900, quantityOnHand: 3, caliber: "9mm Luger", action: "Striker-fired", barrelLength: "3.1 in", capacity: "10+1", weight: "20.2 oz", finish: "Black Armornite", maStatus: "COMPLIANT", onMaRoster: true, licenseRequirement: "LTC", summary: "Slim micro-compact 9mm in the Massachusetts-compliant configuration.", description: "Sample listing.\n\nMicro-compact striker-fired pistol configured for Massachusetts: 10-round magazines and compliant trigger.\n\nIncludes two 10-round magazines and factory case.", complianceNotes: "Massachusetts-compliant SKU with 10-round magazines.", specs: [{ label: "Sights", value: "White dot front / white 2-dot rear" }, { label: "Safety", value: "Manual thumb safety" }] },
    { category: "handguns", sku: "SW-12466", manufacturer: "Smith & Wesson", name: "M&P9 M2.0 Compact — MA Compliant", model: "M&P9 M2.0 Compact", firearmType: "HANDGUN", status: "ACTIVE", priceCents: 62900, quantityOnHand: 2, caliber: "9mm Luger", action: "Striker-fired", barrelLength: "4.0 in", capacity: "10+1", weight: "26.6 oz", finish: "Black Armornite", maStatus: "COMPLIANT", onMaRoster: true, licenseRequirement: "LTC", summary: "Duty-proven compact 9mm in Massachusetts-compliant trim.", description: "Sample listing.\n\nCompact polymer-frame pistol with interchangeable palm-swell grips. Ships with two 10-round magazines.", specs: [] },
    { category: "handguns", sku: "SIG-365-9-MS", manufacturer: "SIG Sauer", name: "P365 Manual Safety", model: "P365", firearmType: "HANDGUN", status: "ACTIVE", priceCents: 59900, quantityOnHand: 1, caliber: "9mm Luger", action: "Striker-fired", barrelLength: "3.1 in", capacity: "10+1", weight: "17.8 oz", finish: "Nitron", maStatus: "UNVERIFIED", licenseRequirement: "LTC", summary: "Micro-compact 9mm. Compliance review in progress.", description: "Sample listing demonstrating an item whose Massachusetts review has not been completed. Inquiries only until staff marks it compliant.", specs: [] },
    { category: "handguns", sku: "GLK-PA195S203", manufacturer: "Glock", name: "G19 Gen5", model: "G19 Gen5", firearmType: "HANDGUN", status: "ACTIVE", priceCents: 59900, quantityOnHand: 4, caliber: "9mm Luger", action: "Striker-fired", barrelLength: "4.02 in", capacity: "15+1", weight: "23.6 oz", finish: "nDLC", maStatus: "RESTRICTED", licenseRequirement: "LTC", largeCapacity: true, leOnly: true, summary: "Agency and dealer sales only.", description: "Sample listing demonstrating a restricted item.\n\nAvailable to qualified law enforcement, agencies and licensed dealers only. Not available for transfer to Massachusetts consumers.", complianceNotes: "Not transferable to Massachusetts consumers. Agency letterhead or FFL required.", specs: [] },
    { category: "rifles", sku: "RUG-1103", manufacturer: "Ruger", name: "10/22 Carbine", model: "10/22", firearmType: "RIFLE", status: "ACTIVE", featured: true, priceCents: 32900, quantityOnHand: 5, caliber: ".22 LR", action: "Semi-automatic", barrelLength: "18.5 in", capacity: "10+1", weight: "5 lb", finish: "Satin black / hardwood", maStatus: "COMPLIANT", licenseRequirement: "LTC", summary: "The standard rimfire carbine. 10-round rotary magazine.", description: "Sample listing.\n\nSemi-automatic .22 LR carbine with hardwood stock and 10-round rotary magazine.", complianceNotes: "Semi-automatic rifle: Massachusetts LTC required.", specs: [{ label: "Twist rate", value: "1:16 RH" }] },
    { category: "rifles", sku: "RUG-46902", manufacturer: "Ruger", name: "American Rifle Gen II", model: "American Gen II", firearmType: "RIFLE", status: "ACTIVE", priceCents: 64900, quantityOnHand: 2, caliber: ".308 Winchester", action: "Bolt-action", barrelLength: "20 in", capacity: "3+1", weight: "6.2 lb", finish: "Gun Metal Gray Cerakote", maStatus: "COMPLIANT", licenseRequirement: "FID", summary: "Bolt-action hunting rifle with threaded barrel.", description: "Sample listing.\n\nBolt-action centerfire rifle with adjustable trigger and three-position safety.", specs: [] },
    { category: "rifles", sku: "OST-15-PC", manufacturer: "OST Defense", name: "OST-15 Patrol Carbine", model: "OST-15", firearmType: "RIFLE", status: "ACTIVE", priceCents: null, quantityOnHand: 2, caliber: "5.56 NATO", action: "Semi-automatic, direct impingement", barrelLength: "16 in", capacity: "30+1", weight: "6.6 lb", finish: "Type III hard-coat anodized", maStatus: "RESTRICTED", licenseRequirement: "LTC", largeCapacity: true, leOnly: true, summary: "Manufactured in-house. Agency and dealer sales only.", description: "Sample listing.\n\nBuilt in Woburn under our Type 07 license. Offered to law enforcement agencies and licensed dealers.\n\nContact us for agency pricing and lead times.", complianceNotes: "Not available to Massachusetts consumers.", specs: [{ label: "Twist rate", value: "1:7" }, { label: "Handguard", value: "13 in free-float M-LOK" }] },
    { category: "shotguns", sku: "MOS-50778", manufacturer: "Mossberg", name: "590 Tactical 7-Shot", model: "590", firearmType: "SHOTGUN", status: "ACTIVE", featured: true, priceCents: 49900, quantityOnHand: 3, caliber: "12 gauge", action: "Pump", barrelLength: "18.5 in", capacity: "6+1", weight: "6.75 lb", finish: "Matte blued", maStatus: "COMPLIANT", licenseRequirement: "FID", summary: "Pump-action 12 gauge with 3-inch chamber.", description: "Sample listing.\n\nPump-action shotgun with ambidextrous tang safety and bead sight.", specs: [{ label: "Chamber", value: "3 in" }] },
    { category: "shotguns", sku: "MOS-50120", manufacturer: "Mossberg", name: "500 Field 28-inch", model: "500", firearmType: "SHOTGUN", status: "DRAFT", priceCents: 44900, quantityOnHand: 1, caliber: "12 gauge", action: "Pump", barrelLength: "28 in", capacity: "5+1", maStatus: "UNVERIFIED", licenseRequirement: "FID", summary: "Draft listing — not yet published.", description: "Sample draft.", specs: [] },
    { category: "ammunition", sku: "FED-AE9DP", manufacturer: "Federal", name: "American Eagle 9mm 115gr FMJ — 50 rd", status: "ACTIVE", priceCents: 1699, quantityOnHand: 60, caliber: "9mm Luger", maStatus: "COMPLIANT", licenseRequirement: "FID", summary: "Brass-cased range ammunition. Box of 50.", description: "Sample listing.", specs: [{ label: "Bullet", value: "115 gr full metal jacket" }, { label: "Rounds per box", value: "50" }] },
    { category: "ammunition", sku: "FED-F12700", manufacturer: "Federal", name: "Power-Shok 12ga 00 Buck — 5 rd", status: "ACTIVE", priceCents: 899, quantityOnHand: 40, caliber: "12 gauge", maStatus: "COMPLIANT", licenseRequirement: "FID", summary: "2¾-inch 9-pellet 00 buckshot. Box of 5.", description: "Sample listing.", specs: [{ label: "Shell length", value: "2¾ in" }] },
    { category: "magazines", sku: "MAG-559", manufacturer: "Magpul", name: "PMAG 10 AR/M4 Gen M3", status: "ACTIVE", priceCents: 1695, quantityOnHand: 18, caliber: "5.56 NATO / .223", capacity: "10 rounds", maStatus: "COMPLIANT", licenseRequirement: "FID", summary: "10-round polymer magazine.", description: "Sample listing.", complianceNotes: "Ten-round capacity. License verified at pickup.", specs: [] },
    { category: "magazines", sku: "MAG-557", manufacturer: "Magpul", name: "PMAG 30 AR/M4 Gen M3", status: "ACTIVE", priceCents: 1495, quantityOnHand: 25, caliber: "5.56 NATO / .223", capacity: "30 rounds", maStatus: "RESTRICTED", licenseRequirement: "LTC", largeCapacity: true, leOnly: true, summary: "Agency and dealer sales only.", description: "Sample listing demonstrating a restricted feeding device.", complianceNotes: "Large-capacity feeding device. Not available to Massachusetts consumers.", specs: [] },
    { category: "optics-accessories", sku: "HOL-HS507C-X2", manufacturer: "Holosun", name: "HS507C X2 Reflex Sight", status: "ACTIVE", featured: true, priceCents: 30999, quantityOnHand: 4, maStatus: "NOT_APPLICABLE", licenseRequirement: "NONE", summary: "Open reflex pistol optic with multi-reticle system and solar failsafe.", description: "Sample listing.", specs: [{ label: "Reticle", value: "2 MOA dot / 32 MOA circle" }, { label: "Footprint", value: "RMR" }] },
    { category: "optics-accessories", sku: "STL-69260", manufacturer: "Streamlight", name: "TLR-1 HL Weapon Light", status: "ACTIVE", priceCents: 14999, quantityOnHand: 6, maStatus: "NOT_APPLICABLE", licenseRequirement: "NONE", summary: "1,000-lumen rail-mounted weapon light.", description: "Sample listing.", specs: [{ label: "Output", value: "1,000 lumens" }] },
    { category: "optics-accessories", sku: "HOP-UO", manufacturer: "Hoppe's", name: "Universal Cleaning Kit", status: "ACTIVE", priceCents: 2499, quantityOnHand: 12, maStatus: "NOT_APPLICABLE", licenseRequirement: "NONE", summary: "Rods, brushes, solvent and oil for pistols, rifles and shotguns.", description: "Sample listing.", specs: [] },
  ];
  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  const bySku: Record<string, { id: string; name: string; manufacturer: string; sku: string; priceCents: number | null }> = {};
  for (const { category, ...p } of products) {
    const row = await db.product.upsert({
      where: { sku: p.sku },
      create: { ...p, slug: slugify(`${p.manufacturer} ${p.name}`), categoryId: cat[category]!.id, itemClass: cat[category]!.itemClass },
      update: {},
    });
    bySku[p.sku] = row;
  }

  // ── Sample leads ───────────────────────────────────────────────────────
  if ((await db.lead.count()) === 0) {
    const staffId = staff.user.id;
    const customerOf = async (email: string, name: string, phone: string, licenseType: "LTC" | "FID" | "LAW_ENFORCEMENT" | "OUT_OF_STATE", userId?: string) =>
      (await db.customer.upsert({ where: { email }, create: { email, name, phone, licenseType, userId }, update: {} })).id;

    const jordan = await customerOf("customer@example.com", "Jordan Reyes (sample)", "(617) 555-0142", "LTC", cust.user.id);
    const morgan = await customerOf("m.keane@example.com", "Sgt. Morgan Keane (sample)", "(781) 555-0118", "LAW_ENFORCEMENT");
    const alex = await customerOf("alex.tran@example.com", "Alex Tran (sample)", "(978) 555-0167", "LTC");
    const pat = await customerOf("pat.oneil@example.com", "Pat O'Neil (sample)", "(508) 555-0191", "LTC");
    const sam = await customerOf("sam.whitaker@example.com", "Sam Whitaker (sample)", "(603) 555-0125", "OUT_OF_STATE");

    const lead = (sku: string | null, d: Omit<Prisma.LeadUncheckedCreateInput, "productId" | "productName" | "productSku" | "quotedPriceCents">) => {
      const p = sku ? bySku[sku]! : null;
      return db.lead.create({ data: { ...d, productId: p?.id, productName: p ? `${p.manufacturer} ${p.name}` : null, productSku: p?.sku, quotedPriceCents: p?.priceCents } });
    };

    await lead("SW-13534", {
      reference: "OST-7K3M9Q", type: "HOLD", status: "NEW", customerId: jordan, declaredLicense: "LTC", preferredContact: "phone", attestedAge: true, attestedInPerson: true,
      createdAt: days(-0.08), lastActivityAt: days(-0.08),
      messages: { create: { author: "CUSTOMER", body: "I'd like to put a hold on the Shield Plus. I can come in Saturday morning. Does it come with both magazines?", createdAt: days(-0.08) } },
      statusEvents: { create: { toStatus: "NEW", createdAt: days(-0.08) } },
    });
    await lead("GLK-PA195S203", {
      reference: "OST-4HT2XB", type: "INQUIRY", status: "CONTACTED", customerId: morgan, declaredLicense: "LAW_ENFORCEMENT", attestedAge: true, needsAttention: true, assignedToId: staffId,
      createdAt: days(-2), lastActivityAt: days(-0.2),
      messages: { create: [
        { author: "CUSTOMER", body: "Individual officer purchase for duty use. What documentation do you need from my department?", createdAt: days(-2) },
        { author: "STAFF", authorId: staffId, emailed: true, body: "Thanks for reaching out. We will need a letter on department letterhead signed by your chief or designee, plus your credentials. Call the shop and we will walk through the rest.", createdAt: days(-1.8) },
        { author: "STAFF", authorId: staffId, visibility: "INTERNAL", body: "Verify letterhead with the department by phone before scheduling.", createdAt: days(-1.8) },
        { author: "CUSTOMER", body: "I have the letter. Is Thursday afternoon OK?", createdAt: days(-0.2) },
      ] },
      statusEvents: { create: [{ toStatus: "NEW", createdAt: days(-2) }, { fromStatus: "NEW", toStatus: "CONTACTED", actorId: staffId, createdAt: days(-1.8) }] },
    });
    await lead("RUG-1103", {
      reference: "OST-9WD6RC", type: "HOLD", status: "HOLD_CONFIRMED", customerId: alex, declaredLicense: "LTC", attestedAge: true, attestedInPerson: true, needsAttention: false, assignedToId: staffId,
      holdExpiresAt: days(1), createdAt: days(-6), lastActivityAt: days(-5),
      messages: { create: [
        { author: "CUSTOMER", body: "Please hold one 10/22 for me.", createdAt: days(-6) },
        { author: "STAFF", authorId: staffId, emailed: true, body: "Confirmed — one is set aside under your name. Bring your LTC when you come in.", createdAt: days(-5) },
      ] },
      statusEvents: { create: [{ toStatus: "NEW", createdAt: days(-6) }, { fromStatus: "NEW", toStatus: "HOLD_CONFIRMED", actorId: staffId, createdAt: days(-5) }] },
    });
    await lead("MOS-50778", {
      reference: "OST-2PN8VF", type: "HOLD", status: "READY_FOR_PICKUP", customerId: pat, declaredLicense: "LTC", attestedAge: true, attestedInPerson: true, needsAttention: false, assignedToId: staffId,
      holdExpiresAt: days(4), createdAt: days(-3), lastActivityAt: days(-1),
      messages: { create: { author: "CUSTOMER", body: "Holding the 590 please. I'll be in this week.", createdAt: days(-3) } },
      statusEvents: { create: [{ toStatus: "NEW", createdAt: days(-3) }, { fromStatus: "NEW", toStatus: "HOLD_CONFIRMED", actorId: staffId, createdAt: days(-2.5) }, { fromStatus: "HOLD_CONFIRMED", toStatus: "READY_FOR_PICKUP", actorId: staffId, createdAt: days(-1) }] },
    });
    await lead(null, {
      reference: "OST-6GJ4MZ", type: "CONTACT", status: "NEW", customerId: sam, subject: "Transfer from a New Hampshire dealer", preferredContact: "email",
      createdAt: days(-0.4), lastActivityAt: days(-0.4),
      messages: { create: { author: "CUSTOMER", body: "I'm moving to Massachusetts next month. Can you receive a transfer from my dealer in NH once I have my LTC? What do you charge?", createdAt: days(-0.4) } },
      statusEvents: { create: { toStatus: "NEW", createdAt: days(-0.4) } },
    });
    await lead("HOL-HS507C-X2", {
      reference: "OST-3BX7TA", type: "HOLD", status: "COMPLETED", customerId: jordan, attestedAge: false, needsAttention: false, assignedToId: staffId,
      createdAt: days(-20), lastActivityAt: days(-17), closedAt: days(-17),
      messages: { create: { author: "CUSTOMER", body: "Reserve one 507C for pickup please.", createdAt: days(-20) } },
      statusEvents: { create: [{ toStatus: "NEW", createdAt: days(-20) }, { fromStatus: "NEW", toStatus: "HOLD_CONFIRMED", actorId: staffId, createdAt: days(-19) }, { fromStatus: "HOLD_CONFIRMED", toStatus: "COMPLETED", actorId: staffId, createdAt: days(-17) }] },
    });

    // Reservations matching the two confirmed holds above.
    await db.product.updateMany({ where: { sku: { in: ["RUG-1103", "MOS-50778"] } }, data: { quantityReserved: 1 } });
    await db.customerNote.create({ data: { customerId: alex, authorId: staffId, body: "Sample note: also asked about a rimfire optic. Follow up at pickup." } });
    await db.auditLog.create({ data: { actorId: admin.user.id, actorEmail: admin.user.email, action: "system.seeded", summary: "Sample data loaded" } });
  }

  console.log("\nSeed complete.");
  if (retired) console.log(`  Deactivated ${retired} placeholder @ostdefense.local account(s).`);
  if (admin.created) {
    console.log(`  Admin:    ${adminEmail}`);
    console.log(`  Password: ${generated ? adminPassword + "   (generated — shown once, change it after signing in)" : "(from SEED_ADMIN_PASSWORD)"}`);
    console.log("  Sample staff: staff@ostdefense.local · sample customer: customer@example.com (same password unless SEED_DEMO_PASSWORD is set)");
    console.log("  Deactivate or delete the sample accounts before going live.\n");
  } else if (reset) {
    console.log(`  Admin password for ${adminEmail} was reset from SEED_ADMIN_PASSWORD. Remove SEED_ADMIN_RESET now.\n`);
  } else {
    console.log("  Admin already existed; password unchanged.\n");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
