import { db } from "@/lib/db";
import { getCurrentUser, isStaff } from "@/lib/session";
import { contentTypeForKey, isValidStorageKey, storage } from "@/lib/storage";

/**
 * Single read path for stored files.
 *   products/…  public, immutable (keys are random and never reused)
 *   leads/…     staff only, always downloaded as an attachment, never cached
 */
export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const key = (await ctx.params).key.join("/");
  if (!isValidStorageKey(key)) return new Response("Not found", { status: 404 });

  const isLeadFile = key.startsWith("leads/");
  let filename: string | null = null;
  if (isLeadFile) {
    if (!isStaff(await getCurrentUser())) return new Response("Not found", { status: 404 });
    const att = await db.leadAttachment.findUnique({ where: { storageKey: key } });
    if (!att) return new Response("Not found", { status: 404 });
    filename = att.filename;
  }

  const body = await storage().get(key);
  if (!body) return new Response("Not found", { status: 404 });

  const headers: Record<string, string> = {
    "Content-Type": contentTypeForKey(key),
    "Content-Length": String(body.length),
    "X-Content-Type-Options": "nosniff",
  };
  if (isLeadFile) {
    headers["Cache-Control"] = "private, no-store";
    headers["Content-Disposition"] = `attachment; filename="${(filename ?? "file").replace(/[^\w.\- ]/g, "_")}"`;
  } else {
    headers["Cache-Control"] = "public, max-age=31536000, immutable";
  }
  return new Response(new Uint8Array(body), { headers });
}
