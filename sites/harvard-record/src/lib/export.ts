/** Serialisers for the downloadable data files. Pure functions, unit-tested. */
import { anchor } from './text.ts';

/** Carried in every download and in the feed. */
export const exportNotice =
  'Independent project; not affiliated with Harvard University. Each claim should be read with the response printed beside it on the site.';

/** What a row of each download is. A row copied out of a file should not be taken for a finding by this site. */
export const CLAIM_ROWS_ARE = 'Each row is a statement attributed to the source or sources it cites, not a finding by this site.';
export const SOURCE_ROWS_ARE = 'Each row describes a source this site cites; what a source says is a statement attributed to that source, not a finding by this site.';

/** Printed in a download where a row or a source has no check date. */
export const NOT_CHECKED = 'not yet checked';

/**
 * The notice a download carries: non-affiliation, what its rows are, and the date the file was built.
 * In the CSV files it is the first column of every row, so that a row copied out of the file takes it along;
 * in the JSON files it is the `notice`, `rows` and `built` fields at the top; in the BibTeX file, the opening comment.
 */
export const downloadNotice = (rowsAre: string, built: string): string => `${exportNotice} ${rowsAre} File built ${built}.`;

/** Today's date where the publisher is (US Eastern) as YYYY-MM-DD: the build date printed in the downloads. */
export const buildDate = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

export interface NamedRef { sort: string; claims: string[] }

/**
 * Where the response of each person or body named in a row is printed: for every ledger row, the addresses of
 * the entries in the named index that rest on it. `base` is the site's address.
 */
export function responsesByClaim(named: NamedRef[], base: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const n of named) {
    const url = `${base}/named/#${anchor(n.sort)}`;
    for (const id of n.claims) { const l = out.get(id); if (l) { if (!l.includes(url)) l.push(url); } else out.set(id, [url]); }
  }
  return out;
}

/** The same for a source: the entries in the named index that rest on a ledger row citing it. */
export function responsesBySource(named: NamedRef[], claims: { id: string; sources: string[] }[], base: string): Map<string, string[]> {
  const byClaim = responsesByClaim(named, base);
  const out = new Map<string, string[]>();
  for (const c of claims) {
    for (const url of byClaim.get(c.id) ?? []) {
      for (const id of c.sources) { const l = out.get(id); if (l) { if (!l.includes(url)) l.push(url); } else out.set(id, [url]); }
    }
  }
  return out;
}

export const csvCell = (v: unknown): string => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (header: string[], rows: unknown[][]): string =>
  [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';

/**
 * Columns of /claims.csv. Two columns come first, added on 28 December 2026; the data columns follow in the order
 * they have always had, with any new one at the end, so an import that reads columns by name keeps working.
 *   notice      the non-affiliation line, what a row is, and the date the file was built; the same on every row
 *   response    for a row about a person or body in the named index, the address of that entry on /named/,
 *               where the response is printed; several addresses are separated by a space; empty otherwise
 *   state       the evidence state recorded for the row (intent, activity, verified, none)
 *   checked     the date the row was last compared with every source it cites that was read for this site, or "not yet checked"
 *               (this column read "pending" before 28 December 2026)
 *   gradeNote   a word the site prints after the grade, such as "transcript"; empty for most rows
 *   pending     "true" where the row has no check date, otherwise "false"
 *   stateShown  the label the site prints for the row: the label of its state, or "Not yet checked" where
 *               pending is true. For a pending row the `state` column is the working label and is not shown.
 *   onePublisher  "true" where every source the row cites, and that was read, comes from one publisher as
 *               src/data/publishers.ts groups them, otherwise "false"; empty for a drafted row. Added at the end
 *               on 28 December 2026. It says nothing about whether the statement is right.
 */
export const DOWNLOAD_LEAD_COLUMNS = ['notice', 'response'];
export const CLAIMS_DATA_COLUMNS = ['id', 'topic', 'claim', 'state', 'grade', 'sources', 'caveat', 'page', 'checked', 'gradeNote', 'pending', 'stateShown', 'onePublisher'];
export const CLAIMS_CSV_HEADER = [...DOWNLOAD_LEAD_COLUMNS, ...CLAIMS_DATA_COLUMNS];

/** The words the site prints in place of an evidence state on a row that has no check date. */
export const PENDING_LABEL = 'Not yet checked';

export interface CsvClaim { id: string; topic: string; claim: string; state: string; grade: string; sources: string[]; caveat?: string; page: string; checked?: string; gradeNote?: string; onePublisher?: boolean }

export interface DownloadContext { notice: string; responses: Map<string, string[]> }

/**
 * One row of /claims.csv, in the order of CLAIMS_CSV_HEADER. `labels` maps a state to the label the site prints.
 * Without `ctx` the two leading columns are empty: a row drafted with the claim-row tool is not a download.
 */
export const claimCsvCells = (c: CsvClaim, labels: Record<string, string>, ctx?: DownloadContext): unknown[] => [
  ctx?.notice ?? '', (ctx?.responses.get(c.id) ?? []).join(' '),
  c.id, c.topic, c.claim, c.state, c.grade, c.sources.join(' '), c.caveat, c.page, c.checked ?? NOT_CHECKED,
  c.gradeNote ?? '', c.checked ? 'false' : 'true', c.checked ? (labels[c.state] ?? c.state) : PENDING_LABEL,
  c.onePublisher ?? '',
];

export const claimsCsv = (rows: CsvClaim[], labels: Record<string, string>, ctx?: DownloadContext): string =>
  toCsv(CLAIMS_CSV_HEADER, rows.map((c) => claimCsvCells(c, labels, ctx)));

/**
 * The claims as /claims.json prints them: the notice fields first, then the rows with the fields of the CSV file and each row's history.
 * `url` is the address of the row on the ledger page, where its limits and the responses are printed beside it. The CSV file has no such column.
 */
export function claimsJson<T extends CsvClaim>(rows: T[], labels: Record<string, string>, built: string, responses: Map<string, string[]>, siteUrl: string) {
  return {
    notice: exportNotice,
    rows: CLAIM_ROWS_ARE,
    built,
    claims: rows.map((c) => ({ ...c, url: `${siteUrl}/ledger/#${c.id}`, checked: c.checked ?? NOT_CHECKED, pending: !c.checked, stateShown: c.checked ? (labels[c.state] ?? c.state) : PENDING_LABEL, response: responses.get(c.id) ?? [] })),
  };
}

/**
 * Columns of /sources.csv: the two leading columns, then the ten data columns in the order they have always had.
 *   response  the entries in the named index that rest on a ledger row citing this source
 *   checked   the date the source was last opened and read for this site, or "not yet checked" (was "pending")
 */
export const SOURCES_DATA_COLUMNS = ['id', 'title', 'publisher', 'author', 'date', 'grade', 'topic', 'url', 'checked', 'note'];
export const SOURCES_CSV_HEADER = [...DOWNLOAD_LEAD_COLUMNS, ...SOURCES_DATA_COLUMNS];

export interface CsvSource { title: string; publisher: string; author?: string; date?: string; grade: string; topic: string; url?: string; checked?: string; note?: string }

export const sourceCsvCells = (id: string, s: CsvSource, ctx: DownloadContext): unknown[] => [
  ctx.notice, (ctx.responses.get(id) ?? []).join(' '),
  id, s.title, s.publisher, s.author, s.date, s.grade, s.topic, s.url, s.checked ?? NOT_CHECKED, s.note,
];

export const sourcesCsv = (entries: [string, CsvSource][], ctx: DownloadContext): string =>
  toCsv(SOURCES_CSV_HEADER, entries.map(([id, s]) => sourceCsvCells(id, s, ctx)));

export function sourcesJson<T extends CsvSource>(entries: [string, T][], built: string, responses: Map<string, string[]>) {
  return {
    notice: exportNotice,
    rows: SOURCE_ROWS_ARE,
    built,
    sources: entries.map(([id, s]) => ({ id, ...s, checked: s.checked ?? NOT_CHECKED, response: responses.get(id) ?? [] })),
  };
}

/** /sources.bib: the notice as comment lines, then one entry per source with its grade and check date in `note`. `base` is the site's address. */
export function sourcesBib(entries: [string, BibSource & { checked?: string }][], built: string, base = ''): string {
  const head = [exportNotice, SOURCE_ROWS_ARE, `File built ${built}.`, `The response of each person or body named is printed in the named index: ${base ? `${base}/named/` : '/named/ on the site'}.`].map((l) => `% ${l}`).join('\n');
  return `${head}\n\n` + entries.map(([id, s]) => toBibtex(id, s, { checked: s.checked ?? null })).join('\n\n') + '\n';
}

export const xmlEscape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** Escape the characters BibTeX treats specially. */
export const bibEscape = (s: string): string => s.replace(/([&%$#_{}])/g, '\\$1');

export interface BibSource { title: string; publisher: string; author?: string; date?: string; url?: string; grade: string }

/**
 * The authors as BibTeX reads them, with one "and" between two names. A credit that describes its authors (it holds
 * a semicolon, or a comma inside brackets) is kept whole in braces. An agency named after the reporters is left out.
 */
const bibAuthors = (a: string): string => /;|\([^)]*,/.test(a)
  ? `{${bibEscape(a)}}`
  : bibEscape(a.replace(/, (Associated Press|MIT News Office)$/, '').replace(/,? and |, /g, ' and '));

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/**
 * With `opts.checked` (a date, or null for a source not yet checked) the note says whose grade it is and when the source was
 * checked; the citation tool leaves it out, because there the grade is the reader's own. The publisher is given twice:
 * the standard BibTeX styles print `howpublished` for @misc and not `organization`, which reference managers read.
 */
export function toBibtex(id: string, s: BibSource, opts?: { checked: string | null }): string {
  const [, year, month] = s.date?.match(/^(\d{4})(?:-(\d\d))?/) ?? [];
  const fields: [string, string | undefined][] = [
    ['title', `{${bibEscape(s.title)}}`],
    ['author', s.author ? bibAuthors(s.author) : undefined],
    ['howpublished', bibEscape(s.publisher)],
    ['organization', bibEscape(s.publisher)],
    ['year', year],
    ['month', month && MONTHS[Number(month) - 1]],
    ['date', month && s.date],
    ['url', s.url],
    ['note', opts ? `Harvard Public Record Project: reliability grade ${s.grade}; ${opts.checked ? `checked ${opts.checked}` : NOT_CHECKED}` : `Reliability grade ${s.grade}`],
  ];
  const body = fields.filter(([, v]) => v).map(([k, v]) => (k === 'month' ? `  month = ${v}` : `  ${k} = {${v}}`)).join(',\n');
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
 * Feed title of a log entry: its kind and its one-line summary where it has one, otherwise the opening
 * words of its own text. Nothing is added.
 * A first sentence that fits is used whole; otherwise the text is cut at a word and marked with an ellipsis.
 */
export function updateTitle(u: { kind: string; text: string; summary?: string }, max = 60): string {
  // An entry that carries its own one-line summary is titled by it, whole.
  if (u.summary) return `${u.kind}: ${u.summary.trim().replace(/\.$/, '')}`;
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
