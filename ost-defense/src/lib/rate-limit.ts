import { db } from "./db";

/**
 * Database-backed fixed-window rate limiter.
 *
 * Trade-off: one small write per limited request, in exchange for correctness
 * across serverless instances without adding Redis. Limited endpoints are
 * low-volume (login, registration, lead forms), so this is the right cost.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<{ ok: boolean; remaining: number }> {
  const windowMs = windowSeconds * 1000;
  const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "windowStart", "count")
    VALUES (${key}, ${windowStart}, 1)
    ON CONFLICT ("key", "windowStart")
    DO UPDATE SET "count" = "RateLimit"."count" + 1
    RETURNING "count"`;
  const count = Number(rows[0]?.count ?? 1);

  // Opportunistic cleanup (~1% of calls) keeps the table tiny without a cron job.
  if (Math.random() < 0.01) {
    void db.rateLimit
      .deleteMany({ where: { windowStart: { lt: new Date(Date.now() - 24 * 3600 * 1000) } } })
      .catch(() => undefined);
  }
  return { ok: count <= limit, remaining: Math.max(0, limit - count) };
}
