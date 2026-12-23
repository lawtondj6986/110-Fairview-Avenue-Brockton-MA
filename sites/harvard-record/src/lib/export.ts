/** Serialisers for the downloadable data files. Pure functions, unit-tested. */

/** Carried in the JSON and BibTeX downloads and in the feed. The two CSV files are data only; the notice is on the pages that offer them. */
export const exportNotice =
  'Independent project; not affiliated with Harvard University. Each claim should be read with the response printed beside it on the site.';

export const csvCell = (v: unknown): string => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (header: string[], rows: unknown[][]): string =>
  [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';

export const xmlEscape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** Escape the characters BibTeX treats specially. */
export const bibEscape = (s: string): string => s.replace(/([&%$#_{}])/g, '\\$1');

export interface BibSource { title: string; publisher: string; author?: string; date?: string; url?: string; grade: string }

export function toBibtex(id: string, s: BibSource): string {
  const year = s.date?.slice(0, 4);
  const fields: [string, string | undefined][] = [
    ['title', `{${bibEscape(s.title)}}`],
    ['author', s.author ? bibEscape(s.author.replace(/, (?=[^,]+ and )/g, ' and ').replace(/, /g, ' and ')) : undefined],
    ['organization', bibEscape(s.publisher)],
    ['year', year],
    ['url', s.url],
    ['note', `Reliability grade ${s.grade}`],
  ];
  const body = fields.filter(([, v]) => v).map(([k, v]) => `  ${k} = {${v}}`).join(',\n');
  return `@misc{${id},\n${body}\n}`;
}

/** RFC 822 date for RSS, from an ISO date (UTC midnight). */
export const rssDate = (iso: string): string => new Date(`${iso}T00:00:00Z`).toUTCString();

/**
 * Anchor of one entry in the update log, used by the page and by the feed (as link and guid).
 * The log is newest first and entries are only ever added at the top, so counting from the oldest gives
 * each entry a number that does not change.
 */
export const updateId = (u: { date: string }, index: number, total: number): string => `${u.date}-${total - index}`;

/**
 * Feed title of a log entry: its kind and the opening words of its own text. Nothing is added.
 * A first sentence that fits is used whole; otherwise the text is cut at a word and marked with an ellipsis.
 */
export function updateTitle(u: { kind: string; text: string }, max = 60): string {
  const text = u.text.trim().replace(/\s+/g, ' ');
  const first = text.match(/^(.{12,}?)\.(\s|$)/)?.[1];
  if (first && first.length <= max) return `${u.kind}: ${first}`;
  if (text.length <= max) return `${u.kind}: ${text}`;
  let cut = text.slice(0, max + 1).replace(/\s+\S*$/, '');
  // A quotation that would be left open is dropped rather than cut in the middle.
  if (cut.split('“').length > cut.split('”').length) cut = cut.slice(0, cut.lastIndexOf('“'));
  cut = cut.trim().replace(/[.:;,(“‘]+$/, '');
  return `${u.kind}: ${cut}…`;
}
