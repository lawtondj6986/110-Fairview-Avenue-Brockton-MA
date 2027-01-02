#!/usr/bin/env node
/**
 * Checks the built site in dist/ without a browser:
 *   - every internal link resolves to a built page or file
 *   - every in-page and cross-page #anchor exists
 *   - every page has exactly one <h1>, a <title>, a meta description and a canonical link
 *   - the meta, Open Graph and Twitter descriptions open with the non-affiliation sentence and end on a whole sentence
 *   - every page carries the non-affiliation notice
 *   - no unprocessed citation markers remain
 *   - ids are unique within a page
 *   - no word listed in scripts/withheld-terms.txt appears anywhere outside the update log, and a source with
 *     a withheld headline or no address has a publisher-year-topic id
 *   - no source record page carries its source's headline in its <title> or meta descriptions
 *   - no two indexable pages share a title
 *   - every sitemap entry has a <lastmod>, names a built indexable page, and no indexable page is left out
 *   - the share card that names Jeffrey Epstein is on the overview and the record pages about Epstein and Harvard
 *     only; every other page takes the neutral card, and each page's alternative text matches its card
 *   - every ledger row named in text ("row B-01", "(B-01)") exists, except those in scripts/absent-ledger-rows.txt
 *   - the sitemap date of a page is the date of last review the page itself states, where it states one
 *   - the structured data is plain text, the publisher is a Project, and no block rates a claim, marks up a person,
 *     calls the site a news publisher or ties it to Harvard other than as its subject
 *   - every page carries the notice bar, the strap, the footer disclaimer, the project's name as og:site_name, and a
 *     canonical address on the site's own host
 *   - no page loads anything from another host, carries a script of its own or any mark of an analytics product
 *   - no address of the site, in a page, the feed or the sitemap, carries a campaign label (utm_…)
 *   - the words about AI tools, in every page, feed and data file, are those that aiDisclosureApproved in src/config.ts allows
 * Run after `npm run build`. Exits 1 on any failure.
 *
 *   node scripts/check-dist.mjs [folder]     the built site to check; default dist/
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseTerms, bannedTermProblems, withheldIdProblems, sourceHeadProblems, duplicateTitleProblems, sitemapProblems, structuredDataProblems, spokenNameProblems, noindexProblems, ledgerRefProblems, shareCardProblems, subjectCardListProblems, aiWordingProblems, disambiguationProblems, thirdPartyProblems, utmProblems, TEXT_FILE } from './lib/dist-checks.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const dist = process.argv[2] ? resolve(process.argv[2]) + sep : fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(dist)) { console.error(`No built site at ${dist}. Run \`npm run build\` first.`); process.exit(1); }

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const toUrl = (f) => '/' + relative(dist, f).replace(/\\/g, '/').replace(/index\.html$/, '');
const built = new Set(files.map((f) => '/' + relative(dist, f).replace(/\\/g, '/')));

const pages = new Map(); // url -> { ids, html }
for (const f of htmlFiles) {
  const html = readFileSync(f, 'utf8');
  pages.set(toUrl(f), { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) });
}

const problems = [];
const fail = (url, msg) => problems.push(`${url}  ${msg}`);
let linkCount = 0;

for (const [url, { html, ids }] of pages) {
  const is404 = url === '/404.html';

  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) fail(url, `has ${h1} <h1> elements`);
  if (!/<title>[^<]{5,}<\/title>/.test(html)) fail(url, 'missing or empty <title>');
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) fail(url, 'missing or short meta description');
  // The non-affiliation sentence opens the description a search result shows and the two a link preview shows.
  for (const m of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    const d = html.match(new RegExp(`<meta ${m} content="([^"]*)"`))?.[1];
    if (d === undefined) fail(url, `missing <meta ${m}>`);
    else if (!d.startsWith('Independent; not affiliated with Harvard University. ')) fail(url, `<meta ${m}> does not open with the non-affiliation sentence`);
    else if (!/[.?!][”’)]?$/.test(d.replace(/&#34;|&quot;/g, '”').replace(/&#39;/g, '’'))) fail(url, `<meta ${m}> does not end on a whole sentence`);
  }
  // The not-found page is served at whatever address was asked for, so it names no canonical address.
  if (is404) { if (/<link rel="canonical"/.test(html)) fail(url, 'the not-found page should carry no canonical link'); }
  else if (!/<link rel="canonical" href="https:\/\//.test(html)) fail(url, 'missing canonical link');
  if (!/Not affiliated with, endorsed by, or sponsored by Harvard University/.test(html)) fail(url, 'missing non-affiliation notice');
  if (/data-cite="/.test(html)) fail(url, 'unprocessed citation marker');
  if (/\[@[a-z0-9-]+\]/.test(html.replace(/<pre[\s\S]*?<\/pre>/g, ''))) fail(url, 'unprocessed [@citation] token');
  if (!/<html lang="en"/.test(html)) fail(url, 'missing lang attribute');

  const allIds = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = allIds.filter((id, i) => allIds.indexOf(id) !== i);
  if (dupes.length) fail(url, `duplicate ids: ${[...new Set(dupes)].slice(0, 5).join(', ')}`);

  for (const m of html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)) fail(url, `image without alt: ${m[0].slice(0, 60)}`);

  for (const m of html.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    linkCount++;
    const [path, hash] = href.split('#');
    if (path === '' && hash !== undefined) {
      if (hash && !ids.has(decodeURIComponent(hash))) fail(url, `broken in-page anchor #${hash}`);
      continue;
    }
    if (!path.startsWith('/')) { fail(url, `relative link "${href}" (use a root-relative path)`); continue; }
    const clean = path.split('?')[0];
    const target = pages.get(clean) ?? pages.get(clean.endsWith('/') ? clean : clean + '/');
    if (target) {
      if (!clean.endsWith('/') && !clean.includes('.')) fail(url, `link "${href}" is missing its trailing slash`);
      if (hash && !target.ids.has(decodeURIComponent(hash))) fail(url, `broken anchor ${href}`);
    } else if (!built.has(clean) && !is404) {
      fail(url, `broken link ${href}`);
    }
  }
}

// Every page should be reachable from at least one other page.
const linked = new Set();
for (const [, { html }] of pages) for (const m of html.matchAll(/\shref="(\/[^"#?]*)/g)) linked.add(m[1]);
for (const url of pages.keys()) {
  if (url === '/' || url === '/404.html') continue;
  if (!linked.has(url)) fail(url, 'orphan page: nothing links to it');
}

// ---- Resilience checks (scripts/lib/dist-checks.mjs)
const rel = (f) => relative(dist, f).replace(/\\/g, '/');
const listFile = (name) => readFileSync(here + name, 'utf8');
const readJson = (name) => { try { return JSON.parse(readFileSync(join(dist, name), 'utf8')); } catch { fail(`/${name}`, 'missing or not valid JSON'); return null; } };
const add = (list) => { for (const p of list) fail(p.where, p.msg); };
const htmlByUrl = new Map([...pages].map(([url, p]) => [url, p.html]));

// A build made with --outDir outside the project also holds Astro's own working files; they are not the site.
const isSite = (p) => !/^(chunks|collections)\//.test(p) && !/\.mjs$/.test(p);
const terms = parseTerms(listFile('withheld-terms.txt'));
if (!terms.length) fail('scripts/withheld-terms.txt', 'lists no terms');
add(bannedTermProblems(files.map(rel).filter(isSite).map((p) => [p, TEXT_FILE.test(p) ? readFileSync(join(dist, p), 'utf8') : null]), terms));

const sourcesJson = readJson('sources.json');
if (sourcesJson) {
  add(withheldIdProblems(sourcesJson.sources));
  add(sourceHeadProblems(sourcesJson.sources, (id) => htmlByUrl.get(`/sources/${id}/`)));
}
add(duplicateTitleProblems(htmlByUrl));
add(structuredDataProblems(htmlByUrl));
add(spokenNameProblems(htmlByUrl));
add(noindexProblems(htmlByUrl));
if (existsSync(join(dist, 'sitemap-0.xml'))) add(sitemapProblems(readFileSync(join(dist, 'sitemap-0.xml'), 'utf8'), new Map([...htmlByUrl].filter(([url]) => url !== '/404.html'))));
else fail('/sitemap-0.xml', 'missing');

// Share cards: the pages that take the card naming Epstein are listed in src/config.ts.
const { site, recordOrder, subjectCardPages, aiDisclosureApproved, aiDisclosure } = await import('../src/config.ts');
add(subjectCardListProblems(subjectCardPages, recordOrder));
add(shareCardProblems(htmlByUrl, new Set(subjectCardPages), built));

// The signs that this is not Harvard's site, on every page; nothing loaded from another host and nothing that counts readers; no campaign labels on the site's own addresses.
add(disambiguationProblems(htmlByUrl, site));
add(thirdPartyProblems(files.map(rel).filter((p) => isSite(p) && /\.(html|js)$/.test(p)).map((p) => [p, readFileSync(join(dist, p), 'utf8')]), site.url));
add(utmProblems(files.map(rel).filter((p) => isSite(p) && /\.(html|xml)$/.test(p)).map((p) => [p, readFileSync(join(dist, p), 'utf8')]), site.url));

// The words about AI tools follow the publisher's decision in src/config.ts.
add(aiWordingProblems(files.map(rel).filter((p) => isSite(p) && /\.(html|xml|json|csv|bib|txt)$/.test(p)).map((p) => [p, readFileSync(join(dist, p), 'utf8')]), aiDisclosureApproved, aiDisclosure));

const claimsJson = readJson('claims.json');
if (claimsJson) {
  const absent = new Set(listFile('absent-ledger-rows.txt').split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean));
  add(ledgerRefProblems(htmlByUrl, new Set(claimsJson.claims.map((c) => c.id)), absent));
}

console.log(`Checked ${pages.size} pages and ${linkCount} internal links.`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n` + problems.map((p) => '  ' + p).join('\n'));
  process.exit(1);
}
console.log('No problems found.');
