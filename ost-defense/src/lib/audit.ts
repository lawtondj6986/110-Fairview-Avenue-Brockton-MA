import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { clientIp } from "./request";

export type AuditInput = {
  actor?: { id: string; email: string } | null;
  action: string;
  entityType?: string;
  entityId?: string;
  summary?: string;
  metadata?: Prisma.InputJsonValue;
  ip?: string;
};

/**
 * Append-only audit trail. Never throws: an audit failure must not break the
 * operation it describes, but it is logged loudly.
 * Do not put secrets or message bodies in `metadata`.
 */
export async function audit(input: AuditInput): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        actorId: input.actor?.id ?? null,
        actorEmail: input.actor?.email ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        summary: input.summary?.slice(0, 500),
        metadata: input.metadata,
        ip: input.ip ?? (await clientIp()),
      },
    });
  } catch (err) {
    console.error("[audit] failed to write audit entry", input.action, err);
  }
}
