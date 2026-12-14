import { headers } from "next/headers";

/**
 * Best-effort client IP. Behind Vercel / a trusted reverse proxy the first
 * x-forwarded-for entry is the client. If you self-host, make sure your proxy
 * overwrites (not appends to) this header.
 */
export async function clientIp(): Promise<string> {
  try {
    const h = await headers();
    return ipFromHeaders(h);
  } catch {
    return "unknown";
  }
}

export function ipFromHeaders(h: Headers): string {
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim().slice(0, 64);
  return h.get("x-real-ip")?.slice(0, 64) ?? "unknown";
}
