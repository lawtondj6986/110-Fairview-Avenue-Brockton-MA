/** Accepts a YouTube or Vimeo link in any common form and returns the privacy-friendly embed URL, or null. */
export function videoEmbedUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\.|^m\./, "");
  const id = /^[A-Za-z0-9_-]{6,20}$/;
  if (host === "youtu.be") {
    const v = url.pathname.slice(1).split("/")[0] ?? "";
    return id.test(v) ? `https://www.youtube-nocookie.com/embed/${v}` : null;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const v = parts[0] === "watch" ? (url.searchParams.get("v") ?? "") : ["shorts", "embed", "live"].includes(parts[0] ?? "") ? (parts[1] ?? "") : "";
    return id.test(v) ? `https://www.youtube-nocookie.com/embed/${v}` : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const v = url.pathname.split("/").filter(Boolean).pop() ?? "";
    return /^\d{6,12}$/.test(v) ? `https://player.vimeo.com/video/${v}` : null;
  }
  return null;
}
