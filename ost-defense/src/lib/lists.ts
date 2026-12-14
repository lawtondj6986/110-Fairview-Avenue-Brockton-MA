/** Browser-side shortlists (saved items, recently viewed) kept in plain cookies so pages can render them on the server. No account needed, nothing personal stored. */
export const SAVED_COOKIE = "ost_saved";
export const RECENT_COOKIE = "ost_recent";
export const LIST_MAX = 24;

const SLUG = /^[a-z0-9][a-z0-9-]{0,119}$/;

export function parseList(raw: string | undefined | null): string[] {
  if (!raw) return [];
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return [];
  }
  return [...new Set(decoded.split(",").filter((s) => SLUG.test(s)))].slice(0, LIST_MAX);
}
