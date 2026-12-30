/**
 * The parts of the Harvard page watch (scripts/harvard-pages-watch.mjs) that touch neither the network nor the
 * disk, tested in tests/harvard-watch.test.mjs against the fixtures in tests/fixtures/harvard-watch/.
 *
 * The watch records an answer on a date. Nothing here says, or may say, why an answer differs from an earlier one:
 * the words of the report are "differs", "refused", "not reached", never a word about cause.
 */
import { createHash } from 'node:crypto';

export const MIN_PAUSE_MS = 2000;
export const MAX_HOPS = 3;

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// ------------------------------------------------------------------------------------------------ visible text

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', copy: '©' };
const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (m, h) => safeCodePoint(parseInt(h, 16), m))
  .replace(/&#(\d+);/g, (m, d) => safeCodePoint(Number(d), m))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n] ?? ENT[n.toLowerCase()] ?? m);
const safeCodePoint = (n, m) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m);

/** Comments, and elements whose contents a reader does not see as text: taken out in one pass, left to right. */
const UNSEEN = /<!--[\s\S]*?-->|<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
/** A comment, script or style that is never closed hides the rest of the page from this reading too. */
const UNCLOSED = /<!--[\s\S]*$|<(?:script|style)\b[\s\S]*$/i;
/** Tags that start a new line of text. Every other tag is dropped without a break. */
const BLOCK = /<\/?(?:p|br|div|li|ul|ol|h[1-6]|tr|td|th|table|section|article|header|footer|nav|main|aside|time|blockquote|figure|figcaption|form|option|dd|dt|hr|title)\b[^>]*>/gi;

/**
 * A line that is nothing but a machine's stamp of a version, a build or a week: "Version 6.4.2", "v2026.52",
 * "Build 20261229", "2026-W53". The version forms need a number in several parts, so that "Version 2" or
 * "Release 2020", which a person writes, is not one.
 */
export const STAMP_LINE = /^(?:(?:version|ver\.?|build)\s*[:#]?\s*v?\d+(?:[.\-_]\d+)+[a-z]?|build\s*[:#]?\s*\d{6,}|v\d+(?:\.\d+)+|\d{4}-W\d{2})$/i;
/** A bare week stamp: "Week 53", "wk 7", "Week 53, 2026". */
export const WEEK_STAMP_LINE = /^(?:week|wk)\s*[:#]?\s*\d{1,2}(?:\s*(?:,|of|\/)\s*\d{4})?$/i;

/**
 * The character set to read a page's bytes in: a byte order mark, else the `charset` of the Content-Type, else
 * a `<meta>` declaration in the first 1024 bytes, else UTF-8.
 */
export function charsetOf(bytes, contentType = '') {
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return 'utf-8';
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return 'utf-16le';
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return 'utf-16be';
  const declared = /charset\s*=\s*["']?([^\s;"']+)/i.exec(contentType)?.[1];
  if (declared) return declared.toLowerCase();
  const meta = /<meta\b[^>]*charset\s*=\s*["']?([^\s"'/>;]+)/i.exec(Buffer.from(bytes.subarray(0, 1024)).toString('latin1'))?.[1]?.toLowerCase();
  // A declaration that could be read byte by byte is not in a two-byte encoding, whatever it says.
  return meta && !/^utf-16/.test(meta) ? meta : 'utf-8';
}

/** The bytes as text, or an error: a byte that is not valid in the character set is never replaced and read on. */
function decodeBytes(bytes, contentType) {
  const charset = charsetOf(bytes, contentType);
  let decoder;
  try { decoder = new TextDecoder(charset, { fatal: true }); } catch { throw new Error(`the character set “${charset.slice(0, 40)}” is not one this script reads`); }
  try { return decoder.decode(bytes); } catch { throw new Error(`the bytes are not valid ${charset}`); }
}

/**
 * The text of an HTML page as a reader meets it: comments, scripts, styles and other unseen elements removed;
 * the body only; whitespace of the source collapsed, so that a line break inside a paragraph is a space; tags
 * removed, a block tag starting a new line; entities decoded; empty lines dropped. Inside a `<footer>`, a line
 * that is nothing but a stamp of a version, a build or a week is left out, since such a line differs from one
 * request to the next without a word of the page differing; everywhere else it is kept, and a line that
 * carries other words is kept whole wherever it is.
 *
 * Takes a string, or bytes (a Buffer or Uint8Array) with the Content-Type they came with. Bytes that cannot be
 * decoded in their character set are an error, not text.
 * Returns { lines, stamps }: the lines that are compared, and the stamp lines that were left out.
 */
export function visibleText(input, contentType = '') {
  let html = typeof input === 'string' ? input : decodeBytes(input, contentType);
  html = html.replace(/[\u0001\u0002]/g, ' ').replace(UNSEEN, ' ').replace(UNCLOSED, ' ');
  const body = html.search(/<body\b/i);
  if (body >= 0) html = html.slice(body);
  html = html.replace(/[\s\u00a0]+/g, ' ').replace(/<footer\b[^>]*>/gi, '\n\u0001\n').replace(/<\/footer\s*>/gi, '\n\u0002\n');
  const text = decode(html.replace(BLOCK, '\n').replace(/<[^>]*>/g, ''));
  const lines = [];
  const stamps = [];
  let footer = 0;
  for (const raw of text.split('\n')) {
    const l = raw.replace(/[\s\u00a0]+/g, ' ').trim();
    if (l === '\u0001') footer += 1;
    else if (l === '\u0002') footer = Math.max(0, footer - 1);
    else if (footer > 0 && (STAMP_LINE.test(l) || WEEK_STAMP_LINE.test(l))) stamps.push(l);
    else if (l) lines.push(l.replace(/[\u0001\u0002]/g, ''));
  }
  return { lines, stamps };
}
export const visibleLines = (input, contentType = '') => visibleText(input, contentType).lines;

/** SHA-256 of the visible text: the lines joined by a line feed, with one at the end, as UTF-8. */
export const textHashOfLines = (lines) => sha256(Buffer.from(lines.join('\n') + '\n', 'utf8'));
export const textHash = (input, contentType = '') => textHashOfLines(visibleLines(input, contentType));

/** Whether a saved body is an HTML page, by its declared type or, failing that, by how it begins. */
export function looksLikeHtml(bytes, contentType = '') {
  if (/html/i.test(contentType)) return true;
  if (contentType && !/^text\/plain|^application\/octet-stream/i.test(contentType)) return false;
  return /^\s*(?:<!doctype html|<html|<head|<body)/i.test(Buffer.from(bytes.subarray(0, 512)).toString('latin1'));
}

// ------------------------------------------------------------------------------------------------ unified diff

/** Line-by-line unified diff of two lists of lines. Empty string when they are the same. */
export function unifiedDiff(a, b, { from = 'previous', to = 'current', context = 2 } = {}) {
  const ops = diffOps(a, b);
  if (ops.every((o) => o.t === ' ')) return '';
  const out = [`--- ${from}`, `+++ ${to}`];
  let i = 0;
  while (i < ops.length) {
    if (ops[i].t === ' ') { i += 1; continue; }
    const start = Math.max(0, i - context);
    let end = i;
    let last = i;
    while (end < ops.length && end - last <= context * 2) { if (ops[end].t !== ' ') last = end; end += 1; }
    end = Math.min(ops.length, last + context + 1);
    const hunk = ops.slice(start, end);
    const aStart = ops.slice(0, start).filter((o) => o.t !== '+').length;
    const bStart = ops.slice(0, start).filter((o) => o.t !== '-').length;
    const aLen = hunk.filter((o) => o.t !== '+').length;
    const bLen = hunk.filter((o) => o.t !== '-').length;
    out.push(`@@ -${aLen ? aStart + 1 : aStart},${aLen} +${bLen ? bStart + 1 : bStart},${bLen} @@`);
    for (const o of hunk) out.push(o.t + o.line);
    i = end;
  }
  return out.join('\n') + '\n';
}

function diffOps(a, b) {
  // Common head and tail are set aside, so the table below covers only the part that differs.
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head += 1;
  let tail = 0;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail += 1;
  const x = a.slice(head, a.length - tail);
  const y = b.slice(head, b.length - tail);
  const ops = a.slice(0, head).map((line) => ({ t: ' ', line }));
  if (x.length * y.length > 4_000_000) {
    // Too large for the table: give the middle as taken out and put in, which is true if not minimal.
    for (const line of x) ops.push({ t: '-', line });
    for (const line of y) ops.push({ t: '+', line });
  } else {
    const w = y.length + 1;
    const lcs = new Uint32Array((x.length + 1) * w);
    for (let i = x.length - 1; i >= 0; i -= 1) {
      for (let j = y.length - 1; j >= 0; j -= 1) {
        lcs[i * w + j] = x[i] === y[j] ? lcs[(i + 1) * w + j + 1] + 1 : Math.max(lcs[(i + 1) * w + j], lcs[i * w + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < x.length && j < y.length) {
      if (x[i] === y[j]) { ops.push({ t: ' ', line: x[i] }); i += 1; j += 1; }
      else if (lcs[(i + 1) * w + j] >= lcs[i * w + j + 1]) { ops.push({ t: '-', line: x[i] }); i += 1; }
      else { ops.push({ t: '+', line: y[j] }); j += 1; }
    }
    for (; i < x.length; i += 1) ops.push({ t: '-', line: x[i] });
    for (; j < y.length; j += 1) ops.push({ t: '+', line: y[j] });
  }
  for (const line of a.slice(a.length - tail)) ops.push({ t: ' ', line });
  return ops;
}

// ------------------------------------------------------------------------------------------------ addresses

export const isHarvardHost = (host) => /(^|\.)harvard\.edu$/i.test(host);

/** An address that asks for a login. The watch does not request one. */
export function isSignInAddress(url) {
  let u;
  try { u = new URL(url); } catch { return false; }
  return /^(?:key|login|www\.pin1?|pin|idp|sso|auth)\./i.test(u.hostname)
    || /\/(?:login|signin|sign-in|cas|saml2?|idp|sso|oauth2?|shibboleth(?:\.sso)?|wp-login\.php)(?:\/|$|\?)/i.test(u.pathname + u.search);
}

/** HTTP statuses that are a refusal: recorded, and never asked again in the run. */
export const REFUSAL_STATUS = new Set([401, 403, 407, 429]);

/** Whether a reading in the data file records a refusal. */
export const isRefusalReading = (reading) => !!reading && String(reading.http ?? '').split(/,\s*/).some((c) => REFUSAL_STATUS.has(Number(c)));

/** What is said of an address that is held back because its last recorded answer is a refusal. */
export const heldBackDetail = (reading) => `not requested: the last recorded answer (${reading.read}) was HTTP ${reading.http}; a refused address is not asked again`;

/** An address as it is requested and counted: normalised, and without a fragment, which is never sent. */
export function addressKey(url) {
  const u = new URL(url);
  u.hash = '';
  return u.href;
}

// ------------------------------------------------------------------------------------------------ curl

/**
 * The arguments of the one curl call. `-q` comes first, so that no curl configuration file of the machine is
 * read: nothing is sent or done but what is listed here. No redirect is followed, nothing is retried, no cookie
 * is kept or sent, and no header is added beyond the user agent.
 */
export const curlArgs = ({ userAgent, headerFile, bodyFile, url }) =>
  ['-q', '-sS', '--proto', '=https', '--max-time', '60', '-A', userAgent, '-D', headerFile, '-o', bodyFile, '-w', '%{http_code} %{http_connect}', '--', url];

/**
 * What one curl call amounts to, as `runWatch` takes it. `exitCode` is curl's (0 when it ended well), `stdout`
 * its "%{http_code} %{http_connect}", `headerText` the header file, `body` the bytes of the body file.
 *
 * A call that curl did not end well is no answer, whatever status line had arrived: a transfer cut off in the
 * middle is not a copy of the page. Only a refusal is kept as one, since it is recorded without its bytes.
 */
export function curlAnswer({ exitCode = 0, stdout = '', stderr = '', headerText = '', body }) {
  const [code, connect] = stdout.trim().split(' ').map(Number);
  const status = Number.isInteger(code) ? code : 0;
  // The header file holds one block for each answer, the proxy's own first if there is a proxy. The last is the server's.
  const block = headerText.split(/\r?\n\r?\n/).filter((b) => /^HTTP\//.test(b)).at(-1) ?? '';
  const header = (name) => block.split(/\r?\n/).find((l) => l.toLowerCase().startsWith(`${name}:`))?.slice(name.length + 1).trim();
  const failed = exitCode !== 0;
  const said = (stderr.trim().split('\n').at(-1) ?? '').replace(/^curl: (\(\d+\) )?/, '') || `curl exit ${exitCode}`;
  if (failed && REFUSAL_STATUS.has(status)) return { status, connect: connect || undefined };
  if (failed || !status) return { status: 0, connect: connect || undefined, error: said, ...(failed && status ? { incomplete: status } : {}) };
  return { status, connect: connect || undefined, location: header('location'), contentType: header('content-type'), contentEncoding: header('content-encoding'), bytes: body };
}

// ------------------------------------------------------------------------------------------------ the run

/**
 * Requests each page once and follows a redirect on a Harvard host once for each address it names.
 *
 * Effects are passed in, so that the rules can be tested without a network:
 *   request(url) -> { status, location?, contentType?, bytes?, connect?, error? }
 *                   status 0 means no answer came from the server; `connect` is the status the network's own
 *                   proxy gave to the tunnel, if it gave one.
 *   sleep(ms), now() -> ms
 *
 * Rules held here: an address is requested at most once in a run; two requests to one host are at least
 * `pauseMs` apart (never less than MIN_PAUSE_MS); after a refusal or an unanswered request nothing further is
 * asked for that page; after the network refuses a host, no other address on that host is requested; an
 * address off Harvard's hosts, or one that asks for a login, is not requested; an address whose last recorded
 * answer is a refusal (the first of the page's `readings`, or one listed in `neverAsk`) is not requested at
 * all, as a listed address or as the target of a redirect.
 *
 * "An address" is the address without its fragment and in normal form (`addressKey`): two spellings of one
 * address are one request.
 */
export async function runWatch({ pages, request, sleep, now = Date.now, pauseMs = MIN_PAUSE_MS, onProgress = () => {}, neverAsk = [] }) {
  const pause = Math.max(MIN_PAUSE_MS, pauseMs);
  const lastAt = new Map();
  const asked = new Map();
  const hostsRefusedByNetwork = new Set();
  const observations = [];
  const recordedRefused = new Set();
  for (const u of neverAsk) { try { recordedRefused.add(addressKey(u)); } catch { /* not an address: nothing to hold back */ } }
  for (const p of pages) if (isRefusalReading(p.readings?.[0])) { try { recordedRefused.add(addressKey(p.url)); } catch { /* reported below */ } }

  const ask = async (url) => {
    if (asked.has(url)) return { ...asked.get(url), reused: true };
    const host = new URL(url).hostname;
    if (hostsRefusedByNetwork.has(host)) {
      const r = { url, status: 0, at: new Date(now()).toISOString().replace(/\.\d+Z$/, 'Z'), notSent: true, error: 'not requested: the network had refused this host earlier in the run' };
      asked.set(url, r);
      return r;
    }
    if (lastAt.has(host)) {
      const wait = lastAt.get(host) + pause - now();
      if (wait > 0) await sleep(wait);
    }
    const at = now();
    onProgress(url);
    let r;
    try { r = await request(url); } catch (e) { r = { status: 0, error: String(e?.message ?? e) }; }
    lastAt.set(host, now());
    r = { url, at: new Date(at).toISOString().replace(/\.\d+Z$/, 'Z'), ...r };
    if (r.status === 0 && REFUSAL_STATUS.has(r.connect)) hostsRefusedByNetwork.add(host);
    asked.set(url, r);
    return r;
  };

  for (const page of pages) {
    const hops = [];
    let stopped;
    if (isRefusalReading(page.readings?.[0])) {
      observations.push({ ...observe(page, hops, heldBackDetail(page.readings[0])), heldBack: true });
      continue;
    }
    let url;
    try { url = addressKey(page.url); } catch { observations.push(observe(page, hops, `the address could not be read and was not requested: ${page.url}`)); continue; }
    for (;;) {
      if (!/^https:$/.test(new URL(url).protocol)) { stopped = `the address is not an https address and was not requested: ${url}`; break; }
      if (!isHarvardHost(new URL(url).hostname)) { stopped = `the redirect names an address off Harvard’s hosts, which was not requested: ${url}`; break; }
      if (isSignInAddress(url)) { stopped = `the redirect names a sign-in address, which was not requested: ${url}`; break; }
      if (recordedRefused.has(url)) { stopped = `the redirect names an address whose last recorded answer was a refusal, which was not requested: ${url}`; break; }
      const r = await ask(url);
      hops.push(r);
      if (![301, 302, 303, 307, 308].includes(r.status) || !r.location) break;
      let next;
      try { next = addressKey(new URL(r.location, url).href); } catch { stopped = `the redirect names an address that could not be read: ${r.location}`; break; }
      if (hops.some((h) => h.url === next)) { stopped = `the redirect returns to an address already requested for this page: ${next}`; break; }
      if (hops.length >= MAX_HOPS) { stopped = `more than ${MAX_HOPS - 1} redirects in a row; the next address was not requested: ${next}`; break; }
      url = next;
    }
    observations.push(observe(page, hops, stopped));
  }
  return observations;
}

/** What one page's requests amount to. */
export function observe(page, hops, stopped) {
  const last = hops.at(-1);
  const codes = hops.filter((h) => h.status > 0).map((h) => String(h.status));
  const o = {
    url: page.url,
    title: page.title,
    source: page.source,
    readUtc: hops[0]?.at,
    http: codes.join(', '),
    hops: hops.map((h) => ({ url: h.url, at: h.at, status: h.status, ...(h.incomplete ? { incomplete: h.incomplete } : {}), ...(h.location ? { location: h.location } : {}), ...(h.reused ? { reused: true } : {}) })),
  };
  if (stopped) o.stopped = stopped;
  if (!last) return { ...o, kind: 'not requested', detail: stopped };
  if (last.status === 0) {
    const detail = last.notSent ? last.error
      : last.incomplete ? `the answer did not arrive whole (HTTP ${last.incomplete}, then: ${last.error}); what arrived is not treated as a copy of the page`
      : REFUSAL_STATUS.has(last.connect) ? `the network the watch ran on refused the host (its proxy answered ${last.connect} to the tunnel); the request did not reach Harvard’s server`
        : `no answer from the server${last.error ? ` (${last.error})` : ''}`;
    return { ...o, kind: 'not reached', detail, ...(REFUSAL_STATUS.has(last.connect) ? { networkRefused: true } : {}) };
  }
  if (hops.length > 1) o.finalUrl = last.url;
  if (REFUSAL_STATUS.has(last.status)) return { ...o, kind: 'refused', detail: `HTTP ${last.status}` };
  if (stopped && /sign-in/.test(stopped)) return { ...o, kind: 'refused', detail: stopped };
  if (stopped) return { ...o, kind: 'other', detail: stopped };
  if (last.status !== 200) return { ...o, kind: last.status === 404 ? 'not found' : last.status === 410 ? 'gone' : 'other', detail: `HTTP ${last.status}` };
  const bytes = last.bytes ?? new Uint8Array();
  o.kind = hops.length > 1 ? 'redirected' : 'returned';
  o.sha256 = sha256(bytes);
  o.bytes = bytes.length;
  o.contentType = last.contentType ?? '';
  const encoding = (last.contentEncoding ?? '').trim().toLowerCase();
  if (encoding && encoding !== 'identity') {
    // The bytes are not the page but a packed form of it, which was not asked for. Nothing is read out of them.
    o.textNote = `the body arrived with content-encoding ${encoding.slice(0, 40)}; the visible text was not read`;
  } else if (looksLikeHtml(bytes, o.contentType)) {
    try {
      const { lines, stamps } = visibleText(bytes, o.contentType);
      o.textLines = lines.length;
      o.textSha256 = textHashOfLines(lines);
      if (stamps.length) o.stampLines = stamps;
    } catch (e) {
      o.textNote = `${e.message}; the visible text was not read`;
    }
  }
  // The bytes themselves, for the caller to save. Not enumerable: they are no part of the record.
  Object.defineProperty(o, 'body', { value: bytes, enumerable: false });
  return o;
}

// ------------------------------------------------------------------------------------------------ comparison

export const OUTCOMES = ['not requested', 'not reached', 'refused', 'status differs', 'redirect target differs', 'text differs', 'unchanged', 'not compared'];

/**
 * Compares what a page returned with the last reading recorded in the data file.
 * Returns { outcome, findings }: `outcome` is the first that applies in the order of OUTCOMES, and `findings`
 * lists every difference found, each as a plain statement of what was recorded and what was returned.
 */
export function compare(recorded, o) {
  const findings = [];
  if (o.heldBack) return { outcome: 'not requested', findings: [o.detail] };
  if (o.kind === 'not reached' || o.kind === 'not requested') {
    return { outcome: 'not reached', findings: [o.detail ?? 'no answer'] };
  }
  const was = recorded ? `recorded on ${recorded.read}: HTTP ${recorded.http}` : 'no reading recorded';
  const statusSame = !!recorded && recorded.http === o.http;
  if (recorded && !statusSame) findings.push(`status: ${was}; returned in this run: HTTP ${o.http || 'none'}`);
  if (o.kind === 'refused') {
    findings.unshift(`${o.detail}. No copy was obtained. The request was not made again.${statusSame ? ' The last recorded request was answered the same way.' : ''}`);
    return { outcome: 'refused', findings };
  }
  const targetDiffers = !!recorded && (recorded.finalUrl ?? '') !== (o.finalUrl ?? '') && (recorded.finalUrl || o.finalUrl);
  if (targetDiffers) findings.push(`redirect target: recorded ${recorded.finalUrl ?? 'none'}; in this run ${o.finalUrl ?? 'none'}`);
  if (o.kind !== 'returned' && o.kind !== 'redirected') {
    findings.push(o.detail);
    return { outcome: recorded && statusSame ? (targetDiffers ? 'redirect target differs' : 'unchanged') : 'status differs', findings };
  }
  let text;
  if (!recorded || !recorded.sha256) text = 'none';
  else if (recorded.sha256 === o.sha256) text = 'same bytes';
  else if (recorded.textSha256 && o.textSha256) text = recorded.textSha256 === o.textSha256 ? 'same text' : 'differs';
  else text = 'none';
  if (text === 'same bytes') findings.push('the same bytes as the recorded copy');
  if (text === 'same text') {
    findings.push(`the bytes differ from the recorded copy (${recorded.bytes ?? '?'} and ${o.bytes} bytes); the visible text has the same hash`);
    if (o.stampLines?.length) findings.push(`lines of the footer left out of the compared text as stamps, in the copy of this run: ${quoteLines(o.stampLines)}`);
  }
  if (text === 'differs') findings.push(`visible text: the hash differs from the one recorded (${recorded.textSha256.slice(0, 12)}… recorded, ${o.textSha256.slice(0, 12)}… in this run)`);
  if (text === 'none') {
    findings.push(!recorded?.sha256 ? 'no copy is recorded to compare with'
      : o.textSha256 ? 'the bytes differ from the recorded copy and no hash of the visible text is recorded to compare with'
        : `the bytes differ from the recorded copy; ${o.textNote ?? 'the copy of this run is not an HTML page, so it has no visible text to compare'}`);
  }
  let outcome;
  if (recorded && !statusSame) outcome = 'status differs';
  else if (targetDiffers) outcome = 'redirect target differs';
  else if (text === 'differs') outcome = 'text differs';
  else if (text === 'none') outcome = 'not compared';
  else outcome = 'unchanged';
  return { outcome, findings };
}

/** Lines quoted for a finding, at most twelve of them. */
export const quoteLines = (lines) => lines.slice(0, 12).map((l) => `“${l.slice(0, 80)}”`).join('; ') + (lines.length > 12 ? `; and ${lines.length - 12} more` : '');

// ------------------------------------------------------------------------------------------------ report

/** The publisher's date (US Eastern) of a moment, as YYYY-MM-DD. */
export function easternDate(when) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(when)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/**
 * The publisher's date of a run. It is the US Eastern date at the start, unless one is stated: a stated date is
 * taken only if it is that date or the day before it (a run a little after midnight that belongs to the
 * edition of the day before). Throws on anything else.
 */
export function publisherDateFor(started, stated) {
  const byClock = easternDate(started);
  if (stated === undefined) return byClock;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(stated)) throw new Error('--date needs a date as YYYY-MM-DD');
  const dayBefore = new Date(Date.parse(`${byClock}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  if (stated !== byClock && stated !== dayBefore) throw new Error(`--date ${stated} is neither the US Eastern date at this moment (${byClock}) nor the day before it (${dayBefore})`);
  return stated;
}

/**
 * The plain report. `results` is a list of { observation, recorded, comparison, diff?, diffNote? }.
 * It states what was requested and what came back. It gives no reason for any difference.
 */
export function report({ results, startedUtc, userAgent, pauseMs, notes = [], date }) {
  const out = [];
  out.push('Harvard pages watch');
  out.push(date && date !== easternDate(startedUtc)
    ? `Run started ${startedUtc} (UTC); publisher's date ${date} (given with --date; the US Eastern date at the start was ${easternDate(startedUtc)}).`
    : `Run started ${startedUtc} (UTC); publisher's date ${easternDate(startedUtc)} (US Eastern).`);
  out.push(`User agent sent: ${userAgent}`);
  out.push(`Each address requested once; at least ${Math.max(MIN_PAUSE_MS, pauseMs) / 1000} seconds between two requests to one host; no login; a refusal is not asked again, and an address whose last recorded answer is a refusal is not requested.`);
  for (const n of notes) out.push(n);
  out.push('');
  const tally = new Map(OUTCOMES.map((k) => [k, 0]));
  for (const r of results) tally.set(r.comparison.outcome, (tally.get(r.comparison.outcome) ?? 0) + 1);
  out.push(`Addresses: ${results.length}. ${[...tally].filter(([, n]) => n).map(([k, n]) => `${k}: ${n}`).join('; ') || 'none'}.`);
  out.push('This report records answers. It does not say why an answer differs from an earlier one, and a refusal or an unreached host says nothing about whether the page exists.');
  out.push('');
  for (const r of results) {
    const o = r.observation;
    out.push(`[${r.comparison.outcome}] ${o.url}`);
    if (o.title) out.push(`  ${o.title}${o.source ? ` (source ${o.source})` : ''}`);
    for (const h of o.hops) out.push(`  ${h.at ?? ''} ${h.reused ? '(answer taken from the one request made for this address in this run) ' : ''}${h.url} -> ${h.status ? `HTTP ${h.status}` : h.incomplete ? `HTTP ${h.incomplete}, not received whole` : 'no answer'}${h.location ? `, redirect to ${h.location}` : ''}`);
    if (o.sha256) out.push(`  saved copy: ${o.bytes} bytes, SHA-256 ${o.sha256}`);
    if (o.textSha256) out.push(`  visible text: ${o.textLines} lines, SHA-256 ${o.textSha256}`);
    for (const f of r.comparison.findings) out.push(`  - ${f}`);
    if (r.diffNote) out.push(`  - ${r.diffNote}`);
    if (r.diff) { out.push('  Unified diff of the visible text, previous saved copy against this run’s:'); for (const l of r.diff.trimEnd().split('\n')) out.push(`    ${l}`); }
    out.push('');
  }
  return out.join('\n');
}

// ------------------------------------------------------------------------------------------------ the kept record

const ARCHIVE_STATUS = { returned: 'read', redirected: 'redirected', refused: 'refused', 'not found': 'not found', gone: 'gone', 'not reached': 'network blocked', 'not requested': 'not requested', other: 'other' };

/** One entry of docs/archive/harvard-pages-<date>.json, in the shape of the entries already kept there. */
export function archiveEntry(r, savedTo = '') {
  const o = r.observation;
  const e = {
    ...(o.source ? { id: o.source } : {}),
    url: o.url,
    saved_to: savedTo,
    read_at_utc: o.readUtc ?? '',
    http: o.http ? o.http.replaceAll(', ', ' then ') : 'none',
    method: o.heldBack ? 'scripts/harvard-pages-watch.mjs; no request was made' : 'scripts/harvard-pages-watch.mjs, one request for each address, user agent naming this site',
    ...(o.finalUrl ? { final_url: o.finalUrl } : {}),
    ...(o.finalUrl && o.hops?.length > 1 && o.hops.at(-1).at ? { final_read_at_utc: o.hops.at(-1).at } : {}),
    status: o.kind === 'not reached' && !o.networkRefused ? 'not reached' : ARCHIVE_STATUS[o.kind] ?? o.kind,
    ...(o.heldBack ? { note: o.detail } : {}),
    sha256: o.sha256 ?? '',
    ...(o.textSha256 ? { text_sha256: o.textSha256 } : {}),
    ...(o.bytes != null ? { bytes: o.bytes } : {}),
    compared_with: r.recorded ? `the reading of ${r.recorded.read} in src/data/harvard-pages.ts` : '',
    ...(r.recorded?.sha256 ? { earlier_sha256: r.recorded.sha256 } : {}),
    ...(r.recorded?.sha256 && o.sha256 ? { bytes_identical: r.recorded.sha256 === o.sha256 } : {}),
    difference: r.comparison.outcome,
  };
  return e;
}

/**
 * The kept record with this run added. A file already kept for the date is kept whole: the run goes in as a
 * further part, named by the time it started, and a sentence is added to `about` and to `method` so that
 * neither says less than the file holds. `date` is the publisher's date, if it was stated.
 */
export function archiveWith(existing, { results, startedUtc, userAgent, pauseMs, savedNames = new Map(), date = easternDate(startedUtc) }) {
  if (existing && (typeof existing !== 'object' || typeof existing.parts !== 'object' || existing.parts === null || Array.isArray(existing.parts))) throw new Error('the kept record has no “parts” to add the run to');
  const doc = existing ?? {
    about: `Record of the requests made on the publisher’s date ${date}: addresses, times, answers and SHA-256 hashes of the bytes saved. The saved pages themselves are not kept in the repository. Names under “out/” name working files that are not kept.`,
    publisher_date: date,
    method: '',
    parts: {},
  };
  const line = `Run started ${startedUtc}: scripts/harvard-pages-watch.mjs through curl, user agent “${userAgent}”, without a login; one request for each address and at least ${Math.max(MIN_PAUSE_MS, pauseMs) / 1000} seconds between two requests to one host; a redirect on a Harvard host followed by one request for the address it names; a refusal not asked again, and no request for an address whose last recorded answer was a refusal.`;
  doc.method = doc.method ? `${doc.method} ${line}` : line;
  let key = `watch_${startedUtc.replace(/[-:]/g, '').replace(/\.\d+/, '')}`;
  while (doc.parts[key]) key += '_';
  if (existing) doc.about = `${doc.about ?? ''} A further run started ${startedUtc} was added as “${key}”; names under “out/” in it name working files that are not kept.`.trim();
  doc.parts[key] = results.map((r) => archiveEntry(r, savedNames.get(r.observation.url) ?? ''));
  return doc;
}
