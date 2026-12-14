import type { ItemClass, LicenseRequirement, LicenseType, MaStatus } from "@/generated/prisma/enums";

/**
 * Compliance presentation and gating rules.
 *
 * These rules decide what the WEBSITE will accept as a request. They are a
 * convenience filter, not an eligibility determination: every transfer is
 * verified in person by licensed staff (license check, Form 4473, NICS, state
 * transaction reporting) before anything leaves the premises.
 */

export type ComplianceProduct = {
  itemClass: ItemClass;
  maStatus: MaStatus;
  onMaRoster: boolean;
  licenseRequirement: LicenseRequirement;
  nfaItem: boolean;
  largeCapacity: boolean;
  leOnly: boolean;
};

export type Badge = { label: string; tone: "ok" | "warn" | "stop" | "neutral"; title: string };

export function isRegulated(itemClass: ItemClass): boolean {
  return itemClass !== "ACCESSORY";
}

export function complianceBadges(p: ComplianceProduct): Badge[] {
  const out: Badge[] = [];
  if (p.maStatus === "COMPLIANT")
    out.push({ label: "MA Compliant", tone: "ok", title: "Reviewed by staff as transferable to properly licensed Massachusetts residents." });
  if (p.maStatus === "RESTRICTED")
    out.push({ label: "Not MA Consumer Legal", tone: "stop", title: "Not available for transfer to Massachusetts consumers." });
  if (p.maStatus === "UNVERIFIED" && isRegulated(p.itemClass))
    out.push({ label: "MA Status: Ask Staff", tone: "warn", title: "Compliance review pending. Contact us before planning a purchase." });
  if (p.onMaRoster)
    out.push({ label: "MA Roster", tone: "ok", title: "Listed on the Massachusetts Approved Firearms Roster at time of review." });
  if (p.licenseRequirement === "LTC")
    out.push({ label: "Requires LTC", tone: "neutral", title: "A valid Massachusetts License to Carry is required." });
  if (p.licenseRequirement === "FID")
    out.push({ label: "FID or LTC", tone: "neutral", title: "A valid Massachusetts FID card or License to Carry is required." });
  if (p.largeCapacity)
    out.push({ label: "Large Capacity", tone: "warn", title: "Large-capacity item. Additional Massachusetts restrictions apply." });
  if (p.nfaItem)
    out.push({ label: "NFA / Special", tone: "warn", title: "Regulated under the National Firearms Act or otherwise special-handling. Call to discuss." });
  if (p.leOnly)
    out.push({ label: "LE / Gov Only", tone: "stop", title: "Restricted to qualified law enforcement, government agencies or licensed dealers." });
  return out;
}

export type HoldDecision = { allowed: true } | { allowed: false; reason: string };

const LICENSE_RANK: Record<LicenseType, number> = {
  NONE: 0,
  OUT_OF_STATE: 0,
  FID: 1,
  LTC: 2,
  LAW_ENFORCEMENT: 3,
};

/** Can this product be placed on hold through the website at all? */
export function productHoldable(p: ComplianceProduct & { available: number; active: boolean }): HoldDecision {
  if (!p.active) return { allowed: false, reason: "This item is not currently listed." };
  if (p.available <= 0) return { allowed: false, reason: "Out of stock. Submit an inquiry and we will advise on availability." };
  if (p.leOnly) return { allowed: false, reason: "Restricted item. Qualified agencies and dealers: please submit an inquiry." };
  if (p.nfaItem) return { allowed: false, reason: "NFA / special-handling items are handled by inquiry only." };
  if (p.maStatus === "RESTRICTED")
    return { allowed: false, reason: "Not available for transfer to Massachusetts consumers. Dealers and qualified buyers may inquire." };
  if (p.maStatus === "UNVERIFIED" && isRegulated(p.itemClass))
    return { allowed: false, reason: "Compliance review pending. Submit an inquiry and staff will follow up." };
  return { allowed: true };
}

/** Does the customer's self-declared license meet the item's requirement? */
export function licenseSatisfies(required: LicenseRequirement, declared: LicenseType): HoldDecision {
  if (required === "NONE") return { allowed: true };
  const need = required === "LTC" ? 2 : 1;
  if (LICENSE_RANK[declared] >= need) return { allowed: true };
  if (declared === "OUT_OF_STATE")
    return {
      allowed: false,
      reason: "Out-of-state residents cannot place web holds on regulated items. Submit an inquiry and we will explain your options.",
    };
  return {
    allowed: false,
    reason:
      required === "LTC"
        ? "This item requires a valid Massachusetts License to Carry. You are welcome to submit an inquiry instead."
        : "This item requires a valid Massachusetts FID card or License to Carry. You are welcome to submit an inquiry instead.",
  };
}

export const LICENSE_LABELS: Record<LicenseType, string> = {
  LTC: "MA License to Carry (LTC)",
  FID: "MA Firearm Identification Card (FID)",
  NONE: "No Massachusetts license",
  OUT_OF_STATE: "Out-of-state resident",
  LAW_ENFORCEMENT: "Law enforcement / agency / FFL",
};

export const MA_STATUS_LABELS: Record<MaStatus, string> = {
  COMPLIANT: "MA Compliant",
  RESTRICTED: "Restricted — not MA consumer legal",
  UNVERIFIED: "Unverified — review pending",
  NOT_APPLICABLE: "Not applicable",
};

export const ITEM_CLASS_LABELS: Record<ItemClass, string> = {
  FIREARM: "Firearm",
  AMMUNITION: "Ammunition",
  MAGAZINE: "Magazine / feeding device",
  ACCESSORY: "Accessory (unregulated)",
};

export function transferNotice(itemClass: ItemClass): { heading: string; body: string } {
  switch (itemClass) {
    case "FIREARM":
      return {
        heading: "In-person transfer only",
        body: "This firearm does not ship to individuals — ever. The transfer is completed in person at our licensed premises in Woburn after verification of your Massachusetts license, a completed ATF Form 4473, an approved NICS background check and the required state transaction record.",
      };
    case "AMMUNITION":
      return {
        heading: "In-store pickup with valid license",
        body: "Ammunition is sold in person only and is not shipped. A valid Massachusetts FID card or License to Carry must be presented at pickup.",
      };
    case "MAGAZINE":
      return {
        heading: "In-store pickup — Massachusetts restrictions apply",
        body: "Feeding devices are sold in person only and are not shipped. Massachusetts restricts large-capacity feeding devices; staff will confirm eligibility at the counter.",
      };
    default:
      return {
        heading: "Reserve for pickup",
        body: "Accessories are reserved online and paid for at pickup. We do not process online payments.",
      };
  }
}
