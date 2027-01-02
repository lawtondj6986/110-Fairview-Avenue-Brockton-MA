/**
 * Resilience checks on the built site, used by scripts/check-dist.mjs and tested in tests/dist-checks.test.mjs.
 *
 * Each function takes plain data (file texts, parsed JSON) and returns a list of problems as
 * `{ where, msg }`, so that it can be tested without a build. None of them reads the disk.
 */

/** Text of a page as a reader meets it: tags and scripts removed, entities decoded, whitespace collapsed. */
export const visibleText = (html) => decode(html.slice(Math.max(0, html.indexOf('<body')))
  .replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/g, (m, n) => ENT[n] ?? m);

const norm = (s) => decode(s).replace(/\s+/g, ' ').trim().toLowerCase();
const head = (html) => html.slice(0, Math.max(0, html.indexOf('</head>')));
export const isNoindex = (html) => /<meta name="robots" content="[^"]*noindex/.test(head(html));
export const titleOf = (html) => decode(head(html).match(/<title>([^<]*)<\/title>/)?.[1] ?? '').trim();

// ---------------------------------------------------------------------------------------------- (a) source ids

/**
 * A source whose headline is withheld (its title is a description in square brackets) or that has no address
 * is one the site chose to describe in its own words. Its id is printed in addresses, in the downloads and in
 * the search index, so the id must be descriptive too: publisher, date, neutral topic words. Nothing else.
 */
export const WITHHELD_ID = /^[a-z]+-\d{4}(-\d{2}-\d{2})?-[a-z-]+$/;
export const isWithheld = (s) => s.title.startsWith('[') || !s.url;

export function withheldIdProblems(sources) {
  return sources.filter(isWithheld).filter((s) => !WITHHELD_ID.test(s.id) || /--|-$/.test(s.id))
    .map((s) => ({ where: `/sources/${s.id}/`, msg: `id of a source with a withheld headline or no address must read publisher-year[-mm-dd]-topic (${WITHHELD_ID.source})` }));
}

/**
 * The terms file: one term per line, matched without regard to case. `#` starts a comment.
 * A plain term may appear nowhere in the build. A term written `id:term` may not appear in an identifier
 * (a file path, an address, an id or a hyphenated slug); it is left alone in running prose, for a word that the
 * record itself uses in a quotation.
 */
export function parseTerms(text) {
  return text.split('\n').map((l) => l.replace(/#.*$/, '').trim().toLowerCase()).filter(Boolean)
    .map((l) => (l.startsWith('id:') ? { term: l.slice(3).trim(), scope: 'id' } : { term: l, scope: 'all' }))
    .filter((t) => t.term);
}

/** The update log and its feed record what was removed and why, so they are allowed to name it. */
export const isUpdateLog = (path) => /^updates\//.test(path) || path === 'updates.xml';
export const TEXT_FILE = /\.(html|json|csv|bib|xml|txt)$/;

/** Identifiers in a file: attribute values that are addresses or ids, and every hyphenated lower-case slug. */
function identifiers(text) {
  const out = [];
  for (const m of text.matchAll(/\s(?:href|src|id|content|data-[a-z-]+)="([^"\s]*)"/g)) out.push(m[1]);
  for (const m of text.matchAll(/(?<![A-Za-z0-9-])[a-z0-9]+(?:-[a-z0-9]+)+(?![A-Za-z0-9-])/g)) out.push(m[0]);
  return out.join('\n').toLowerCase();
}

/** `files` maps a path inside the build ("sources/x/index.html") to its text. */
export function bannedTermProblems(files, terms) {
  const problems = [];
  for (const [path, text] of files) {
    if (isUpdateLog(path)) continue;
    const lowerPath = path.toLowerCase();
    let lower = null, ids = null;
    for (const { term, scope } of terms) {
      if (lowerPath.includes(term)) { problems.push({ where: `/${path}`, msg: `withheld term "${term}" in the file path` }); continue; }
      if (text === null || !TEXT_FILE.test(path)) continue;
      const hay = scope === 'id' ? (ids ??= identifiers(text)) : (lower ??= text.toLowerCase());
      const at = hay.indexOf(term);
      if (at !== -1) problems.push({ where: `/${path}`, msg: `withheld term "${term}"${scope === 'id' ? ' in an identifier' : ''}: …${hay.slice(Math.max(0, at - 30), at + term.length + 30).replace(/\s+/g, ' ')}…` });
    }
  }
  return problems;
}

// ------------------------------------------------------------------------------ (b) headlines on source pages

/**
 * A source record page prints another publisher's headline in its body, and is marked noindex. The headline
 * must not also be in what a search engine or a link preview shows: the <title> and the meta descriptions.
 */
export function sourceHeadProblems(sources, htmlOf) {
  const problems = [];
  for (const s of sources) {
    const html = htmlOf(s.id);
    const where = `/sources/${s.id}/`;
    if (html === undefined) { problems.push({ where, msg: 'source in sources.json has no record page' }); continue; }
    const h = head(html);
    const headline = norm(s.title);
    const fields = [['<title>', h.match(/<title>([^<]*)<\/title>/)?.[1] ?? '']];
    for (const m of h.matchAll(/<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]*)"/g)) fields.push([`meta ${m[1]}`, m[2]]);
    for (const [name, value] of fields) if (headline && norm(value).includes(headline)) problems.push({ where, msg: `${name} contains the source's headline` });
    if (!isNoindex(html)) problems.push({ where, msg: 'source record page is not marked noindex' });
  }
  return problems;
}

// ------------------------------------------------------------------------------------- (c) titles, (d) sitemap

/** `pages` maps a page address ("/ledger/") to its HTML. Two pages a search engine may index must not share a title. */
export function duplicateTitleProblems(pages) {
  const byTitle = new Map();
  for (const [url, html] of pages) {
    if (isNoindex(html)) continue;
    const t = titleOf(html);
    byTitle.set(t, [...(byTitle.get(t) ?? []), url]);
  }
  return [...byTitle].filter(([, urls]) => urls.length > 1)
    .map(([t, urls]) => ({ where: urls[0], msg: `title "${t}" is shared with ${urls.slice(1).join(', ')}` }));
}

/**
 * Every address in the sitemap carries a date and names a built page that may be indexed, and every page that
 * may be indexed is in the sitemap. Where a page states its own date of last review in its structured data, the
 * sitemap gives the same date.
 */
export function sitemapProblems(sitemapXml, pages) {
  const problems = [];
  const listed = new Set();
  // The date the page itself gives in its structured data (the "Last reviewed" or check date it prints), if it gives one.
  const pageDate = (html) => {
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let data;
      try { data = JSON.parse(m[1]); } catch { continue; }
      const n = (Array.isArray(data['@graph']) ? data['@graph'] : [data]).find((x) => x && typeof x['@id'] === 'string' && x['@id'].endsWith('#page'));
      if (n && typeof n.dateModified === 'string') return n.dateModified;
    }
    return undefined;
  };
  for (const m of sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = m[1].match(/<loc>([^<]*)<\/loc>/)?.[1] ?? '';
    const path = loc.replace(/^https?:\/\/[^/]+/, '');
    listed.add(path);
    const lastmod = m[1].match(/<lastmod>([^<]*)<\/lastmod>/)?.[1];
    if (!lastmod) problems.push({ where: path, msg: 'sitemap entry has no <lastmod>' });
    else if (!/^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:\d{2}))?$/.test(lastmod) || Number.isNaN(Date.parse(lastmod))) problems.push({ where: path, msg: `sitemap <lastmod> "${lastmod}" is not a date` });
    const html = pages.get(path);
    if (html === undefined) problems.push({ where: path, msg: 'sitemap lists an address that was not built' });
    else if (isNoindex(html)) problems.push({ where: path, msg: 'sitemap lists a page marked noindex' });
    else {
      // A sitemap date is only of use if it is the page's own: it may not differ from the date the page states.
      const own = pageDate(html);
      if (own && lastmod && lastmod.slice(0, 10) !== own.slice(0, 10)) problems.push({ where: path, msg: `sitemap <lastmod> ${lastmod.slice(0, 10)} differs from the page's own dateModified ${own.slice(0, 10)}` });
    }
  }
  if (!listed.size) problems.push({ where: '/sitemap-0.xml', msg: 'sitemap is empty' });
  for (const [url, html] of pages) if (!isNoindex(html) && !listed.has(url)) problems.push({ where: url, msg: 'indexable page is missing from the sitemap' });
  return problems;
}

// --------------------------------------------------------------------------------------- (e) ledger references

const ROW = '[A-Z]{1,2}-\\d{2}(?![\\dA-Za-z])';
const ROW_LIST = new RegExp(`\\b[Rr]ows?\\s+((?:${ROW})(?:(?:,\\s*and\\s+|,\\s*|\\s+and\\s+|\\s+or\\s+|\\s+to\\s+)(?:${ROW}))*)`, 'g');
const ROW_PAREN = new RegExp(`\\((${ROW})\\)`, 'g');

/** Ledger rows named in running text: "row B-01", "rows X-04 to X-25", "(M-12)". */
export function ledgerRefs(text) {
  const out = [];
  for (const m of text.matchAll(ROW_LIST)) out.push(...m[1].match(new RegExp(ROW, 'g')));
  for (const m of text.matchAll(ROW_PAREN)) out.push(m[1]);
  return out;
}

/**
 * Every ledger row named in the text of a page exists. `absent` lists the ids that were deleted on purpose and
 * are still named where the site explains the gap; an id on that list must not exist.
 */
export function ledgerRefProblems(pages, ledgerIds, absent) {
  const problems = [];
  for (const id of absent) if (ledgerIds.has(id)) problems.push({ where: '/ledger/', msg: `row ${id} is listed as intentionally absent but exists; remove it from scripts/absent-ledger-rows.txt` });
  for (const [url, html] of pages) {
    const missing = [...new Set(ledgerRefs(visibleText(html)))].filter((id) => !ledgerIds.has(id) && !absent.has(id));
    if (missing.length) problems.push({ where: url, msg: `names ledger row(s) that do not exist: ${missing.join(', ')}` });
  }
  return problems;
}

// ------------------------------------------------------------------------------------------- (f) share cards

/** The record pages that must never take the card that names Epstein: campus safety, and the pages on named living people. */
export const NEUTRAL_RECORD_PAGES = ['/campus-safety/', '/clintons-and-harvard/', '/dershowitz-and-harvard/'];
export const SUBJECT_CARD = '/og.png';
export const NEUTRAL_CARD = '/og-neutral.png';

/**
 * The pages that take the card naming Jeffrey Epstein are listed by hand in src/config.ts (subjectCardPages), so
 * that a new record page takes the neutral card until someone decides otherwise. The list may hold only the
 * overview and record pages, each once, and none of the pages above.
 */
export function subjectCardListProblems(list, recordOrder) {
  const problems = [];
  const record = new Set(recordOrder.map((n) => n.href));
  for (const url of list) {
    if (url !== '/' && !record.has(url)) problems.push({ where: url, msg: 'listed to take the card that names Epstein, but it is not the overview or a record page' });
    if (NEUTRAL_RECORD_PAGES.includes(url)) problems.push({ where: url, msg: 'this page takes the neutral card, which names no person; remove it from subjectCardPages in src/config.ts' });
  }
  if (new Set(list).size !== list.length) problems.push({ where: 'src/config.ts', msg: 'subjectCardPages lists a page twice' });
  return problems;
}

/**
 * Two share cards. The card that names Jeffrey Epstein belongs only to the pages in `subject`; every other page
 * takes the neutral card, whose image and alternative text name no person. On every page the Open Graph and
 * Twitter values agree, the alternative text matches the card, and both carry the non-affiliation line.
 * `pages` maps a page address to its HTML; `built` is the set of files in the build ("/og.png").
 */
export function shareCardProblems(pages, subject, built) {
  const problems = [];
  const meta = (h, key) => { const m = h.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`)); return m ? decode(m[1]) : undefined; };
  for (const card of [SUBJECT_CARD, NEUTRAL_CARD]) if (built && !built.has(card)) problems.push({ where: card, msg: 'share card is missing from the build' });
  for (const url of subject) if (!pages.has(url)) problems.push({ where: url, msg: 'listed to take the card that names Epstein, but no such page was built' });
  for (const [url, html] of pages) {
    const h = head(html);
    const want = subject.has(url) ? SUBJECT_CARD : NEUTRAL_CARD;
    const image = meta(h, 'og:image'), tw = meta(h, 'twitter:image'), alt = meta(h, 'og:image:alt'), twAlt = meta(h, 'twitter:image:alt');
    if (!image || !alt) { problems.push({ where: url, msg: 'missing og:image or og:image:alt' }); continue; }
    const path = image.replace(/^https?:\/\/[^/]+/, '');
    if (path !== want) problems.push({ where: url, msg: `share card is ${path}; this page takes ${want}` });
    if (tw !== image) problems.push({ where: url, msg: 'twitter:image differs from og:image' });
    if (twAlt !== alt) problems.push({ where: url, msg: 'twitter:image:alt differs from og:image:alt' });
    if (!/Not affiliated with/i.test(alt)) problems.push({ where: url, msg: 'og:image:alt does not carry the non-affiliation line' });
    if (path === NEUTRAL_CARD && /Epstein|Maxwell|Clinton/i.test(alt)) problems.push({ where: url, msg: 'og:image:alt of the neutral card names a person' });
    if (path === SUBJECT_CARD && !/^Harvard and Jeffrey Epstein: what the public record shows\./.test(alt)) problems.push({ where: url, msg: 'og:image:alt does not match the card that names Epstein' });
    if (path === NEUTRAL_CARD && !/an independent public-records reference/i.test(alt)) problems.push({ where: url, msg: 'og:image:alt does not match the neutral card' });
  }
  return problems;
}

// ------------------------------------------------------------------------------------------- (g) AI wording

/** The words the site used before the longer statement was written, and where each page that speaks of the comparisons has them. */
export const AI_EARLIER = 'with the help of AI research tools';
export const AI_EARLIER_PAGES = { 'index.html': 2, 'methodology/index.html': 2, 'status/index.html': 1 };
export const AI_STATEMENT_PAGES = ['transparency/index.html', 'about/index.html', 'methodology/index.html'];
/** A headline in the source register that contains the letters. */
const AI_HEADLINES = /Oil, Lawsuits, AI: Inside/g;
const AI_LOG = /^updates(\/index\.html|\.xml)$/;

/**
 * The site follows aiDisclosureApproved in src/config.ts. `files` is [path, text] for every page, feed and data file.
 * Not approved: the only words about AI are the earlier ones, in their old places, and nothing links to a statement or
 * says who did not compare what. Approved: the statement is on its three pages, and the earlier words stand only in
 * old entries of the update log.
 */
export function aiWordingProblems(files, approved, statement) {
  const problems = [];
  const plain = (t) => decode(t.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ');
  const count = (t, s) => t.split(s).length - 1;
  const seen = new Map(files.map(([p, t]) => [p, { raw: t, text: plain(t) }]));
  for (const [where, { raw, text }] of seen) {
    const bad = (msg) => problems.push({ where, msg });
    if (approved) {
      if (!AI_LOG.test(where) && text.includes(AI_EARLIER)) bad(`still says “${AI_EARLIER}”, though the statement on AI tools is approved`);
      continue;
    }
    const other = text.replaceAll(AI_EARLIER, '').replace(AI_HEADLINES, '').match(/.{0,40}(?:\bAI\b|[Aa]rtificial intelligence|[Ll]anguage model).{0,40}/);
    if (other) bad(`words about AI that the publisher has not approved: “${other[0]}”`);
    if (/\bid="ai"|\/transparency\/#ai/.test(raw)) bad('has or links to the section on AI tools, which is not approved');
    const person = text.match(/no person (?:is known to have|has) (?:compared|made|checked)|does not mean a journalist|a person opening the cited documents/i);
    if (person) bad(`says what the approved statement alone may say: “${person[0]}”`);
  }
  const need = approved ? Object.fromEntries(AI_STATEMENT_PAGES.map((p) => [p, 1])) : AI_EARLIER_PAGES;
  for (const [p, n] of Object.entries(need)) {
    const got = count(seen.get(p)?.text ?? '', approved ? statement : AI_EARLIER);
    if (got !== n) problems.push({ where: p, msg: `carries the ${approved ? 'statement on AI tools' : `words “${AI_EARLIER}”`} ${got} time(s); expected ${n}` });
  }
  if (approved && !/\bid="ai"/.test(seen.get('transparency/index.html')?.raw ?? '')) problems.push({ where: 'transparency/index.html', msg: 'has no section with the id “ai”' });
  return problems;
}

// ------------------------------------------------------------------------------------- (h) structured data

/**
 * The JSON-LD blocks of each page. A script element decodes no entity, so "&amp;" or a tag left in a string is
 * read by a search engine as those characters, and the structured answer no longer matches the words on the
 * page. The publisher is a private individual writing under a project's name (the About page says so), so the
 * publisher node is a schema.org Project, never a bare Organization.
 *
 * What the site is not is held here too. It gives no verdicts, so no type or property of a fact check or a rating;
 * it is a reference and not a news publisher; it marks up no person; its only publisher, author or creator is its
 * own publisher node; and Harvard University appears only as what the site is about, never as something the site
 * is the same as, part of, or funded by.
 */
export const FORBIDDEN_TYPES = ['ClaimReview', 'Claim', 'Review', 'Rating', 'AggregateRating', 'NewsArticle', 'ReportageNewsArticle', 'AnalysisNewsArticle', 'OpinionNewsArticle', 'BackgroundNewsArticle', 'ReviewNewsArticle', 'NewsMediaOrganization', 'Person', 'ProfilePage', 'Organization', 'EducationalOrganization'];
export const FORBIDDEN_PROPERTIES = ['claimReviewed', 'reviewRating', 'reviewedBy', 'itemReviewed', 'aggregateRating'];
/** Properties that would say the site is Harvard's, belongs to it or is paid for by it, if their value named Harvard. */
export const AFFILIATION_PROPERTIES = ['sameAs', 'parentOrganization', 'memberOf', 'alumniOf', 'affiliation', 'sourceOrganization', 'funder', 'sponsor', 'copyrightHolder', 'provider'];
const BY_THIS_SITE = ['publisher', 'author', 'creator'];
export function structuredDataProblems(pages) {
  const problems = [];
  const strings = (v, out = []) => {
    if (typeof v === 'string') out.push(v);
    else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out);
    return out;
  };
  // Each object in the data, with the property it is the value of (undefined at the top, and for a member of @graph).
  const nodes = (v, key, out = []) => {
    if (Array.isArray(v)) for (const x of v) nodes(x, key, out);
    else if (v && typeof v === 'object') { out.push([v, key]); for (const [k, x] of Object.entries(v)) nodes(x, k === '@graph' ? undefined : k, out); }
    return out;
  };
  for (const [where, html] of pages) {
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let data;
      try { data = JSON.parse(m[1]); } catch { problems.push({ where, msg: 'structured data is not valid JSON' }); continue; }
      const bad = strings(data).find((s) => /&(?:[a-z]+|#\d+|#x[0-9a-f]+);|<\/?[a-z][^>]*>/i.test(s));
      if (bad) problems.push({ where, msg: `structured data carries an HTML entity or tag: “${bad.match(/.{0,30}(?:&(?:[a-z]+|#\d+|#x[0-9a-f]+);|<\/?[a-z][^>]*>).{0,30}/i)[0]}”` });
      for (const [n, key] of nodes(data)) {
        const types = [].concat(n['@type'] ?? []);
        if (typeof n['@id'] === 'string' && n['@id'].endsWith('#publisher') && '@type' in n && n['@type'] !== 'Project')
          problems.push({ where, msg: `the publisher is declared as a schema.org ${n['@type']}; it is a Project (a private individual, not an organisation)` });
        for (const t of types) if (FORBIDDEN_TYPES.includes(t) && !(typeof n['@id'] === 'string' && n['@id'].endsWith('#publisher')))
          problems.push({ where, msg: `structured data declares a schema.org ${t}; this site gives no verdicts, is not a news publisher and marks up no person or organisation` });
        for (const k of FORBIDDEN_PROPERTIES) if (k in n) problems.push({ where, msg: `structured data carries the property ${k}; this site reviews and rates nothing and does not say that anyone reviewed a page` });
        for (const k of BY_THIS_SITE) {
          if (!(k in n)) continue;
          for (const v of [].concat(n[k])) if (!(v && typeof v === 'object' && typeof v['@id'] === 'string' && v['@id'].endsWith('#publisher')))
            problems.push({ where, msg: `${k} is not this site’s publisher node` });
        }
        for (const k of AFFILIATION_PROPERTIES) if (k in n && strings(n[k]).some((x) => /harvard/i.test(x) && !/harvarduniversityalumni\.com/i.test(x)))
          problems.push({ where, msg: `${k} names Harvard; Harvard University is what the site is about, not something it is part of, the same as, or paid for by` });
        // Harvard University is named once, as the subject of the site: a node of its own with no address on this site.
        if (types.includes('CollegeOrUniversity')) {
          if (key !== 'about') problems.push({ where, msg: `a CollegeOrUniversity is the value of ${key ?? 'the graph'}; it may only be what the site is about` });
          if ('@id' in n) problems.push({ where, msg: 'the CollegeOrUniversity node carries an @id; nothing on this site may point to it' });
        }
      }
    }
  }
  return problems;
}

// --------------------------------------------------------------------------- (i) names read by a screen reader

/**
 * Links whose spoken name must say what they are when read out of context, in a list of the page's links:
 *  - every reliability-grade badge is named "Reliability grade A1", wherever it is printed;
 *  - every back-link in a reference list names the number of the citation it returns to, and no two on a page
 *    share a name;
 *  - an aria-label sits only on an element that has a role to carry it, so none on a bare <span>.
 */
export function spokenNameProblems(pages) {
  const problems = [];
  for (const [where, html] of pages) {
    const bare = (html.match(/<(?:a|span) class="grade grade-[A-Z]\d"[^>]*>(?!<span class="visually-hidden">Reliability grade <\/span>)/g) ?? []).length;
    if (bare) problems.push({ where, msg: `${bare} grade badge(s) without the words “Reliability grade” for a screen reader` });
    const seen = new Set();
    let wrong = 0, twice = 0;
    for (const m of html.matchAll(/<a href="#cite-(\d+)-(\d+)" aria-label="([^"]*)"/g)) {
      if (!new RegExp(`^Back to citation ${m[1]}[a-z]* in the text$`).test(m[3])) wrong++;
      if (seen.has(m[3])) twice++;
      seen.add(m[3]);
    }
    if (wrong) problems.push({ where, msg: `${wrong} back-link(s) in the reference list not named for the citation they return to` });
    if (twice) problems.push({ where, msg: `${twice} back-link(s) in the reference list share a name with another` });
    if (/<span(?![^>]*\srole=)[^>]*\saria-label=/.test(html)) problems.push({ where, msg: 'an aria-label on a <span> with no role is not read out' });
  }
  return problems;
}

// ------------------------------------------------------------------------------------ (j) pages kept out of search

/**
 * Which pages ask not to be indexed: the source record pages (other publishers' headlines), the search page (no
 * text of its own, and every search address is the same page) and the not-found page. Nothing else may.
 */
export function noindexProblems(pages) {
  const problems = [];
  for (const [where, html] of pages) {
    const should = /^\/sources\/[^/]+\/$/.test(where) || where === '/search/' || where === '/404.html';
    if (should && !isNoindex(html)) problems.push({ where, msg: 'page should be marked noindex and is not' });
    if (!should && isNoindex(html)) problems.push({ where, msg: 'page is marked noindex; only source records, the search page and the not-found page are' });
  }
  return problems;
}

// --------------------------------------------------------------------- (k) the signs that this is not Harvard's site

/**
 * What separates the site from Harvard's own, on every page: the notice bar with the short disclaimer, the strap
 * under the name, the long disclaimer in the footer, the project's name as the site name of a link preview, and a
 * canonical address and preview address on the site's own host. One layout prints them today; this holds any page
 * that comes from somewhere else to the same. `site` is { url, name, disclaimerShort } from src/config.ts.
 */
export function disambiguationProblems(pages, site) {
  const problems = [];
  const attr = (h, re) => { const m = h.match(re); return m ? decode(m[1]) : undefined; };
  for (const [where, html] of pages) {
    const bad = (msg) => problems.push({ where, msg });
    const notice = html.match(/<aside class="notice"[^>]*>([\s\S]*?)<\/aside>/)?.[1];
    if (notice === undefined) bad('has no non-affiliation notice bar');
    else if (!decode(notice.replace(/<[^>]+>/g, ' ')).includes(site.disclaimerShort)) bad('the notice bar does not carry the short disclaimer');
    const masthead = html.match(/<header class="masthead"[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? '';
    if (!/Not affiliated with Harvard University/.test(masthead.replace(/<[^>]+>/g, ''))) bad('the masthead does not say “Not affiliated with Harvard University”');
    if (!/\sid="site-disclaimer"/.test(html)) bad('the footer has no long disclaimer (id "site-disclaimer")');
    const h = head(html);
    if (attr(h, /<meta property="og:site_name" content="([^"]*)"/) !== site.name) bad(`og:site_name is not “${site.name}”`);
    const canonical = attr(h, /<link rel="canonical" href="([^"]*)"/), ogUrl = attr(h, /<meta property="og:url" content="([^"]*)"/);
    if (where === '/404.html') continue;
    const want = site.url + where;
    if (canonical !== want) bad(`canonical address is ${canonical ?? 'missing'}; expected ${want}`);
    if (ogUrl !== want) bad(`og:url is ${ogUrl ?? 'missing'}; expected ${want}`);
  }
  return problems;
}

// ------------------------------------------------------------------- (l) nothing from anyone else, and no counting

/** Names that only an analytics or tracking product brings with it. */
export const TRACKER_MARKS = ['googletagmanager', 'google-analytics', 'gtag(', '/_vercel/insights', '/_vercel/speed-insights', 'plausible.io', 'usefathom', 'clarity.ms', 'hotjar', 'document.cookie'];

/**
 * The privacy page says: no cookies, no analytics or advertising scripts, no third-party code on any page, and
 * reading a page contacts no other company's servers. The Content-Security-Policy in vercel.json enforces it in
 * the browser; this fails the build first. `files` is [path, text] for every HTML page and script file.
 * In a page: nothing is loaded from another host (any src or srcset, and any <link> other than the canonical
 * address), and there is no script written into the page other than the structured data. In a page or a script:
 * none of the names above. An ordinary link to a source (<a href>) is not a load and is left alone.
 */
export function thirdPartyProblems(files, siteUrl) {
  const problems = [];
  const PRIVACY = 'the privacy page says no analytics, cookies or third-party code: change /privacy/ first';
  const offSite = (u) => /^(?:https?:)?\/\//i.test(u.trim()) && !u.trim().startsWith(siteUrl + '/');
  for (const [where, text] of files) {
    const bad = (msg) => problems.push({ where: `/${where}`, msg: `${msg} (${PRIVACY})` });
    let body = text;
    if (where.endsWith('.html')) {
      body = text.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
      for (const m of body.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) if (!/\ssrc=/.test(m[1]) && m[2].trim()) bad('a script is written into the page');
      const loads = [];
      for (const m of body.matchAll(/<(?!a\b)[a-z][^>]*?\s(?:src|poster|data)="([^"]*)"/gi)) loads.push(m[1]);
      for (const m of body.matchAll(/\ssrcset="([^"]*)"/gi)) loads.push(...m[1].split(',').map((x) => x.trim().split(/\s+/)[0]));
      for (const m of body.matchAll(/<link\b[^>]*>/gi)) if (!/\srel="canonical"/.test(m[0])) loads.push(m[0].match(/\shref="([^"]*)"/)?.[1] ?? '');
      for (const m of body.matchAll(/<(?:form)\b[^>]*\saction="([^"]*)"/gi)) loads.push(m[1]);
      for (const u of loads) if (offSite(decode(u))) bad(`loads ${decode(u).slice(0, 80)} from another host`);
    }
    const lower = body.toLowerCase();
    for (const mark of TRACKER_MARKS) if (lower.includes(mark)) bad(`contains “${mark}”`);
  }
  return problems;
}

// ----------------------------------------------------------------------------------------- (m) campaign labels

/**
 * The site's own links, its feed and its sitemap never carry a campaign label (utm_source and the like): a label
 * on an internal link would replace the place a reader really came from and put a tracking string into addresses
 * that readers copy into citations. A source's own address on another host is left as the source gives it.
 * `files` is [path, text] for the HTML pages, the feed and the sitemap.
 */
export function utmProblems(files, siteUrl) {
  const problems = [];
  const own = (u) => u.startsWith('/') || u.startsWith(siteUrl);
  const tagged = (u) => /[?&]utm_[a-z]+=/i.test(u.replace(/&amp;/g, '&'));
  for (const [where, text] of files) {
    const found = where.endsWith('.html')
      ? [...text.matchAll(/\s(?:href|content|action)="([^"]*)"/g)].map((m) => m[1])
      : [...text.matchAll(/<(?:loc|link|guid|id)\b[^>]*>([^<]*)</g)].map((m) => m[1]).concat([...text.matchAll(/\shref="([^"]*)"/g)].map((m) => m[1]));
    const bad = found.find((u) => own(u) && tagged(u));
    if (bad) problems.push({ where: `/${where}`, msg: `an address of this site carries a campaign label: ${bad}` });
  }
  return problems;
}
