import { createHash, randomBytes } from "node:crypto";
import type { TokenType } from "@/generated/prisma/enums";
import { db } from "./db";

const TTL_MINUTES: Record<TokenType, number> = { EMAIL_VERIFY: 60 * 24, PASSWORD_RESET: 60 };

export function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

/** Issues a single-use token and returns the raw value (for the emailed link only). */
export async function issueToken(userId: string, type: TokenType): Promise<string> {
  const raw = randomBytes(32).toString("base64url");
  await db.authToken.deleteMany({ where: { userId, type } });
  await db.authToken.create({
    data: { userId, type, tokenHash: hashToken(raw), expiresAt: new Date(Date.now() + TTL_MINUTES[type] * 60_000) },
  });
  return raw;
}

/** Atomically consumes a token. Returns the user id or null. */
export async function consumeToken(raw: string, type: TokenType): Promise<string | null> {
  if (!raw || raw.length > 200) return null;
  const now = new Date();
  const result = await db.authToken.updateManyAndReturn({
    where: { tokenHash: hashToken(raw), type, usedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
  });
  return result[0]?.userId ?? null;
}
