import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Storage abstraction. Objects are always private at the storage layer and
 * served through /media (which enforces access rules), so the same code path
 * works for local disk in development and Postgres or S3 / R2 in production.
 *
 * Key namespaces:
 *   products/…  public catalog imagery
 *   leads/…     staff-only lead attachments
 */
export interface StorageDriver {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
}

const KEY_PATTERN = /^(products|leads)\/[a-z0-9]+\/[a-f0-9]{32}\.[a-z0-9]{2,5}$/;

export function isValidStorageKey(key: string): boolean {
  return KEY_PATTERN.test(key);
}

class LocalDriver implements StorageDriver {
  private root = path.resolve(/* turbopackIgnore: true */ process.env.STORAGE_LOCAL_DIR ?? "./storage");
  private resolve(key: string) {
    if (!isValidStorageKey(key)) throw new Error("Invalid storage key");
    return path.join(/* turbopackIgnore: true */ this.root, key);
  }
  async put(key: string, body: Buffer) {
    const file = this.resolve(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body, { mode: 0o600 });
  }
  async get(key: string) {
    try {
      return await readFile(this.resolve(key));
    } catch {
      return null;
    }
  }
  async delete(key: string) {
    await unlink(this.resolve(key)).catch(() => undefined);
  }
}

class S3Driver implements StorageDriver {
  private clientPromise: Promise<import("@aws-sdk/client-s3").S3Client> | null = null;
  private bucket = process.env.S3_BUCKET ?? "";

  private async client() {
    if (!this.bucket) throw new Error("S3_BUCKET is not configured");
    this.clientPromise ??= import("@aws-sdk/client-s3").then(
      ({ S3Client }) =>
        new S3Client({
          region: process.env.S3_REGION || "auto",
          endpoint: process.env.S3_ENDPOINT || undefined,
          forcePathStyle: Boolean(process.env.S3_ENDPOINT),
          credentials: {
            accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
          },
        }),
    );
    return this.clientPromise;
  }
  async put(key: string, body: Buffer, contentType: string) {
    if (!isValidStorageKey(key)) throw new Error("Invalid storage key");
    const { PutObjectCommand } = await import("@aws-sdk/client-s3");
    await (await this.client()).send(
      new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType }),
    );
  }
  async get(key: string) {
    if (!isValidStorageKey(key)) return null;
    const { GetObjectCommand } = await import("@aws-sdk/client-s3");
    try {
      const res = await (await this.client()).send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
      const bytes = await res.Body?.transformToByteArray();
      return bytes ? Buffer.from(bytes) : null;
    } catch {
      return null;
    }
  }
  async delete(key: string) {
    if (!isValidStorageKey(key)) return;
    const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
    await (await this.client()).send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key })).catch(() => undefined);
  }
}

/** Stores bytes in Postgres. Fine for a shop-sized catalog; move to S3 / R2 when media grows. */
class DbDriver implements StorageDriver {
  async put(key: string, body: Buffer, contentType: string) {
    if (!isValidStorageKey(key)) throw new Error("Invalid storage key");
    const { db } = await import("./db");
    const data = new Uint8Array(body);
    await db.storedFile.upsert({
      where: { key },
      create: { key, contentType, size: body.length, data },
      update: { contentType, size: body.length, data },
    });
  }
  async get(key: string) {
    if (!isValidStorageKey(key)) return null;
    const { db } = await import("./db");
    const row = await db.storedFile.findUnique({ where: { key }, select: { data: true } });
    return row ? Buffer.from(row.data) : null;
  }
  async delete(key: string) {
    if (!isValidStorageKey(key)) return;
    const { db } = await import("./db");
    await db.storedFile.deleteMany({ where: { key } });
  }
}

/** Explicit STORAGE_DRIVER wins. Otherwise: database on Vercel (its disk is read-only), local disk elsewhere. */
export function storageDriverName(): "s3" | "db" | "local" {
  const explicit = process.env.STORAGE_DRIVER;
  if (explicit === "s3" || explicit === "db" || explicit === "local") return explicit;
  return process.env.VERCEL ? "db" : "local";
}

let driver: StorageDriver | null = null;
export function storage(): StorageDriver {
  if (!driver) {
    const name = storageDriverName();
    driver = name === "s3" ? new S3Driver() : name === "db" ? new DbDriver() : new LocalDriver();
  }
  return driver;
}

// ── Upload validation ────────────────────────────────────────────────────────
// File type is decided by magic bytes, never by the client-supplied name or MIME.

type Detected = { ext: string; contentType: string };

export function detectFileType(buf: Buffer): Detected | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", contentType: "image/jpeg" };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: "png", contentType: "image/png" };
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP")
    return { ext: "webp", contentType: "image/webp" };
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") return { ext: "pdf", contentType: "application/pdf" };
  return null;
}

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export class UploadError extends Error {}

export async function storeUpload(
  file: File,
  opts: { namespace: "products" | "leads"; ownerId: string; allow: "image" | "document"; maxBytes: number },
): Promise<{ key: string; contentType: string; size: number }> {
  if (file.size === 0) throw new UploadError("The file is empty.");
  if (file.size > opts.maxBytes)
    throw new UploadError(`File is too large (max ${Math.round(opts.maxBytes / 1024 / 1024)} MB).`);
  const buf = Buffer.from(await file.arrayBuffer());
  const type = detectFileType(buf);
  if (!type) throw new UploadError("Unsupported file type.");
  if (opts.allow === "image" && type.ext === "pdf") throw new UploadError("Images must be JPEG, PNG or WebP.");
  const owner = opts.ownerId.toLowerCase().replace(/[^a-z0-9]/g, "");
  const key = `${opts.namespace}/${owner}/${randomBytes(16).toString("hex")}.${type.ext}`;
  await storage().put(key, buf, type.contentType);
  return { key, contentType: type.contentType, size: buf.length };
}

export function contentTypeForKey(key: string): string {
  const ext = key.split(".").pop();
  return (
    { jpg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" }[ext ?? ""] ??
    "application/octet-stream"
  );
}
