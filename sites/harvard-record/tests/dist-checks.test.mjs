/**
 * The resilience checks that scripts/check-dist.mjs runs on a built site, tested here on small made-up pages
 * so that a check which has quietly stopped catching anything is noticed without a build.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  parseTerms, bannedTermProblems, withheldIdProblems, sourceHeadProblems, duplicateTitleProblems,
  sitemapProblems, ledgerRefs, ledgerRefProblems, WITHHELD_ID,
} from '../scripts/lib/dist-checks.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const page = ({ title = 'A page | Site', description = 'A description of the page.', noindex = false, body = '' } = {}) =>
  `<!DOCTYPE html><html lang="en"><head><title>${title}</title><meta name="description" content="${description}">${noindex ? '<meta name="robots" content="noindex">' : ''}<meta property="og:title" content="${title}"></head><body>${body}</body></html>`;

test('the terms file parses, and holds the seeded terms', () => {
  const terms = parseTerms(readFileSync(root + 'scripts/withheld-terms.txt', 'utf8'));
  const all = terms.filter((t) => t.scope === 'all').map((t) => t.term);
  for (const t of ['wing-man', 'reilly', 'tenzin', 'dubin', 'openag']) assert.ok(all.includes(t), `${t} should be banned everywhere`);
  assert.deepEqual(terms.filter((t) => t.scope === 'id').map((t) => t.term), ['mentee']);
  for (const { term } of terms) assert.ok(term.length >= 5, `"${term}" is too short to match safely as a substring`);
  assert.deepEqual(parseTerms('# note\n\n Alpha-Beta  # why\nid: Gamma\n'), [{ term: 'alpha-beta', scope: 'all' }, { term: 'gamma', scope: 'id' }]);
});

test('a banned term is found in HTML, JSON, CSV, BibTeX, XML and file paths, but not in the update log', () => {
  const terms = parseTerms('tenzin\nid:mentee\n');
  const hit = (path, text) => bannedTermProblems([[path, text]], terms).length;
  assert.equal(hit('named/index.html', page({ body: '<p>Tenzin</p>' })), 1);
  assert.equal(hit('sources.json', '{"id":"tech-2026-tenzin"}'), 1);
  assert.equal(hit('sources.csv', 'id,title\ntech-2026-TENZIN,x\n'), 1);
  assert.equal(hit('sources.bib', '@misc{tech-2026-tenzin,\n}'), 1);
  assert.equal(hit('sitemap-0.xml', '<loc>https://example.org/sources/tech-2026-tenzin/</loc>'), 1);
  assert.equal(hit('sources/tech-2026-tenzin/index.html', page()), 1, 'file path');
  assert.equal(hit('og-tenzin.png', null), 1, 'path of a file that is not text');
  assert.equal(hit('updates/index.html', page({ body: '<p>the id once contained “tenzin”</p>' })), 0);
  assert.equal(hit('updates.xml', '<item>tenzin</item>'), 0);
  assert.equal(hit('about/index.html', page({ body: '<p>Nothing here.</p>' })), 0);
});

test('an id: term is allowed in prose and refused in an identifier', () => {
  const terms = parseTerms('id:mentee\n');
  const hit = (path, text) => bannedTermProblems([[path, text]], terms).length;
  assert.equal(hit('document-releases/index.html', page({ body: '<p>“described as his mentee.”</p>' })), 0);
  assert.equal(hit('search-index.json', '{"words":"men mental mentee mention"}'), 0);
  assert.equal(hit('document-releases/index.html', page({ body: '<a href="/sources/crimson-2025-summers-mentee/">x</a>' })), 1);
  assert.equal(hit('sources.json', '{"id":"crimson-2025-summers-mentee"}'), 1);
  assert.equal(hit('sources/crimson-2025-mentee/index.html', page()), 1);
});

test('a source with a withheld headline or no address needs a publisher-year-topic id', () => {
  const src = (id, title = '[Article of 1 May 2020; headline not reproduced]', url) => ({ id, title, url });
  assert.deepEqual(withheldIdProblems([src('crimson-2020-hks-council'), src('tech-2026-02-19-chaplain-donation'), src('crimson-2020-interview', 'Article of 2 March 2020', undefined)]), []);
  for (const bad of ['crimson-2020', 'crimson-hks-council', 'Crimson-2020-council', 'crimson-2020-02-council', 'crimson-2020-council-2', 'crimson-2020-council-'])
    assert.equal(withheldIdProblems([src(bad)]).length, 1, bad);
  // A source printed with its own headline and address is not held to the pattern.
  assert.deepEqual(withheldIdProblems([src('bacow-2020', 'Report Regarding …', 'https://example.org/')]), []);
  assert.ok(WITHHELD_ID.test('crimson-2025-11-16-summers-spokesperson'));
});

test('a source record page may not put the headline in its title or meta descriptions, and must be noindex', () => {
  const s = [{ id: 'x-2020-report', title: 'Harvard Reports Epstein’s Gifts' }];
  const ok = page({ title: 'Source record: Harvard Magazine, 1 May 2020 | Site', noindex: true, body: '<h1>Harvard Reports Epstein’s Gifts</h1>' });
  assert.deepEqual(sourceHeadProblems(s, () => ok), []);
  assert.equal(sourceHeadProblems(s, () => page({ title: 'Harvard Reports Epstein’s Gifts | Site', noindex: true })).length, 2, 'title and og:title');
  assert.equal(sourceHeadProblems(s, () => page({ description: 'Register entry for HARVARD REPORTS  EPSTEIN&#8217;S GIFTS.', noindex: true })).length, 1, 'case, spacing and entities');
  assert.match(sourceHeadProblems(s, () => page({ title: 'Source record | Site' }))[0].msg, /noindex/);
  assert.match(sourceHeadProblems(s, () => undefined)[0].msg, /no record page/);
});

test('two indexable pages may not share a title', () => {
  const pages = new Map([['/a/', page({ title: 'Same | Site' })], ['/b/', page({ title: 'Same | Site' })], ['/c/', page({ title: 'Same | Site', noindex: true })], ['/d/', page({ title: 'Other | Site' })]]);
  const p = duplicateTitleProblems(pages);
  assert.equal(p.length, 1);
  assert.match(p[0].msg, /shared with \/b\/$/);
});

test('the sitemap: a date on every entry, only built indexable pages, none left out', () => {
  const pages = new Map([['/', page()], ['/a/', page()], ['/sources/x/', page({ noindex: true })]]);
  const url = (path, lastmod = '<lastmod>2026-12-23T00:00:00.000Z</lastmod>') => `<url><loc>https://example.org${path}</loc>${lastmod}</url>`;
  const run = (...urls) => sitemapProblems(`<urlset>${urls.join('')}</urlset>`, pages).map((p) => p.msg);
  assert.deepEqual(run(url('/'), url('/a/')), []);
  assert.deepEqual(run(url('/'), url('/a/', '')), ['sitemap entry has no <lastmod>']);
  assert.match(run(url('/'), url('/a/', '<lastmod>yesterday</lastmod>'))[0], /is not a date/);
  assert.deepEqual(run(url('/')), ['indexable page is missing from the sitemap']);
  assert.deepEqual(run(url('/'), url('/a/'), url('/sources/x/')), ['sitemap lists a page marked noindex']);
  assert.deepEqual(run(url('/'), url('/a/'), url('/gone/')), ['sitemap lists an address that was not built']);
});

test('ledger rows named in text are found in each of the forms the site uses', () => {
  assert.deepEqual(ledgerRefs('The same finding is row F-01 on the Program’s page.'), ['F-01']);
  assert.deepEqual(ledgerRefs('rows X-04 to X-25 (there are no rows X-13 or X-18)'), ['X-04', 'X-25', 'X-13', 'X-18']);
  assert.deepEqual(ledgerRefs('Rows B-01, B-02 and B-03; see also (M-12).'), ['B-01', 'B-02', 'B-03', 'M-12']);
  // Not ledger rows: worksheet numbers, hash names, grades.
  assert.deepEqual(ledgerRefs('row S-001, (C-014), SHA-256, grade A1, (B-52s)'), []);
});

test('a page may not name a ledger row that does not exist, unless it is listed as absent', () => {
  const ids = new Set(['B-01', 'X-04', 'X-25']);
  const pages = new Map([
    ['/a/', page({ body: '<p>See row B-01 and rows X-04 to X-25 (there are no rows X-13 or X-18).</p>' })],
    ['/b/', page({ body: '<p>The figure is in the ledger (B-99).</p><script>var s = "row Z-99";</script>' })],
  ]);
  assert.deepEqual(ledgerRefProblems(pages, ids, new Set(['X-13', 'X-18'])).map((p) => `${p.where} ${p.msg}`), ['/b/ names ledger row(s) that do not exist: B-99']);
  assert.equal(ledgerRefProblems(pages, ids, new Set()).length, 2);
  assert.match(ledgerRefProblems(new Map(), ids, new Set(['B-01']))[0].msg, /listed as intentionally absent but exists/);
});

test('the absent-rows list holds ids only, and none of them is in the ledger', async () => {
  const absent = readFileSync(root + 'scripts/absent-ledger-rows.txt', 'utf8').split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  assert.ok(absent.length > 0);
  for (const id of absent) assert.match(id, /^[A-Z]{1,2}-\d{2}$/);
  const ledger = readFileSync(root + 'src/data/claims.ts', 'utf8');
  for (const id of absent) assert.ok(!new RegExp(`\\bid:\\s*'${id}'`).test(ledger), `${id} is in the ledger`);
});
