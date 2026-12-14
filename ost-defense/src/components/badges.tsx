import type { LeadStatus, LeadType } from "@/generated/prisma/enums";
import { type ComplianceProduct, complianceBadges } from "@/lib/compliance";
import { STATUS_LABELS, TYPE_LABELS } from "@/lib/leads";

export function ComplianceBadges({ product, max }: { product: ComplianceProduct; max?: number }) {
  const badges = complianceBadges(product);
  const shown = max ? badges.slice(0, max) : badges;
  if (shown.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Compliance indicators">
      {shown.map((b) => (
        <li key={b.label} className={`tag tag-${b.tone}`} title={b.title}>
          {b.label}
        </li>
      ))}
    </ul>
  );
}

const STATUS_TONE: Record<LeadStatus, string> = {
  NEW: "border-signal bg-signal text-white",
  CONTACTED: "border-warn/60 text-warn",
  HOLD_CONFIRMED: "border-olive text-olive",
  READY_FOR_PICKUP: "border-ok bg-ok/15 text-ok",
  COMPLETED: "border-line-2 text-khaki-dim",
  DECLINED: "border-line-2 text-muted",
  CANCELLED: "border-line-2 text-muted",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`tag ${STATUS_TONE[status]}`}>{STATUS_LABELS[status]}</span>;
}

export function TypeBadge({ type }: { type: LeadType }) {
  return <span className="tag tag-neutral">{TYPE_LABELS[type]}</span>;
}

export function StockBadge({ available, compact = false }: { available: number; compact?: boolean }) {
  const solid = compact ? " bg-ink/85 backdrop-blur" : "";
  if (available <= 0) return <span className={`tag tag-neutral${solid}`}>Out of stock</span>;
  if (available <= 2) return <span className={`tag tag-warn${solid}`}>{compact ? `Only ${available} left` : `Limited — ${available} available`}</span>;
  return (
    <span className={`tag tag-ok gap-1.5${solid}`}>
      <span className="pulse-dot size-1.5 rounded-full bg-ok" aria-hidden />
      In stock
    </span>
  );
}
