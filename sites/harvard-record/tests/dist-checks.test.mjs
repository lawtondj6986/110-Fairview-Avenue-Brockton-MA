/**
 * The resilience checks that scripts/check-dist.mjs runs on a built site, tested here on small made-up pages
 * so that a check which has quietly stopped catching anything is noticed without a build.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  parseTerms, bannedTermProblems, withheldIdProblems, shareCardProblems, subjectCardListProblems, NEUTRAL_RECORD_PAGES, sourceHeadProblems, duplicateTitleProblems,
  sitemapProblems, ledgerRefs, ledgerRefProblems, WITHHELD_ID, aiWordingProblems, structuredDataProblems, spokenNameProblems, noindexProblems,
  disambiguationProblems, thirdPartyProblems, utmProblems, FORBIDDEN_TYPES, TRACKER_MARKS,
} from '../scripts/lib/dist-checks.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const page = ({ title = 'A page | Site', description = 'A description of the page.', noindex = false, body = '' } = {}) =>
  `<!DOCTYPE html><html lang="en"><head><title>${title}</title><meta name="description" content="${description}">${noindex ? '<meta name="robots" content="noindex">' : ''}<meta property="og:title" content="${title}"></head><body>${body}</body></html>`;

test('the terms file parses, and holds the seeded terms', () => {
  const terms = parseTerms(readFileSync(root + 'scripts/withheld-terms.txt', 'utf8'));
  const all = terms.filter((t) => t.scope === 'all').map((t) => t.term);
  for (const t of ['wing-man', 'reilly', 'tenzin', 'dubin', 'openag', 'lieber', 'priyadarshi', 'clintons-epstein-deposition', 'threatens contempt', 'taps-fryer', 'massage-allegations']) assert.ok(all.includes(t), `${t} should be banned everywhere`);
  // Words the site prints for good reason are never banned outright: a professor named on /named/, a glossary term.
  for (const t of ['fryer', 'rosovsky', 'contempt', 'wing man', 'broad']) assert.ok(!all.includes(t), `${t} would match legitimate text`);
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
  // A page that states its own date of last review: the sitemap gives that date and no other.
  const dated = (d) => `<html><head><title>T | Site</title><script type="application/ld+json">${JSON.stringify({ '@graph': [{ '@type': 'WebSite', '@id': 'https://example.org/#website' }, { '@type': 'Article', '@id': 'https://example.org/a/#page', dateModified: d }] })}</script></head><body></body></html>`;
  const withDate = (lastmod) => sitemapProblems(`<urlset>${url('/')}${url('/a/', `<lastmod>${lastmod}</lastmod>`)}</urlset>`, new Map([['/', page()], ['/a/', dated('2026-12-27')]])).map((p) => p.msg);
  assert.deepEqual(withDate('2026-12-27T00:00:00.000Z'), []);
  assert.deepEqual(withDate('2026-12-27'), []);
  assert.match(withDate('2027-01-01T00:00:00.000Z')[0], /differs from the page.s own dateModified 2026-12-27/);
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

// ---------------------------------------------------------------------------------------------- share cards

const cardPage = (image, alt, { twImage = image, twAlt = alt } = {}) =>
  `<!DOCTYPE html><html lang="en"><head><title>A page | Site</title><meta property="og:image" content="https://example.org${image}"><meta property="og:image:alt" content="${alt}"><meta name="twitter:image" content="https://example.org${twImage}"><meta name="twitter:image:alt" content="${twAlt}"></head><body></body></html>`;
const SUBJECT_ALT = 'Harvard and Jeffrey Epstein: what the public record shows. Harvard Public Record Project. Not affiliated with Harvard University.';
const NEUTRAL_ALT = 'Harvard Public Record Project: an independent public-records reference. Not affiliated with, endorsed by, or sponsored by Harvard University.';

test('the card that names Epstein goes to the overview and the Epstein record pages only', async () => {
  const { recordOrder, subjectCardPages } = await import('../src/config.ts');
  assert.deepEqual(subjectCardListProblems(subjectCardPages, recordOrder), []);
  const subject = new Set(subjectCardPages);
  assert.ok(subject.has('/') && subject.has('/program-for-evolutionary-dynamics/') && subject.has('/harvard-reviews/'));
  for (const url of NEUTRAL_RECORD_PAGES) {
    assert.ok(recordOrder.some((n) => n.href === url), `${url} is a record page`);
    assert.ok(!subject.has(url), `${url} takes the neutral card`);
  }
  assert.equal(subject.size, recordOrder.length - NEUTRAL_RECORD_PAGES.length + 1);
  for (const url of ['/named/', '/glossary/', '/tools/', '/law/clery-act/', '/guides/', '/ledger/', '/sources/harvard-2020-report/']) assert.ok(!subject.has(url), url);
  // The list names the pages that take the card, so a record page added later takes the neutral card until it is listed.
  const later = [...recordOrder, { href: '/someone-and-harvard/', label: 'x', long: 'x' }];
  assert.deepEqual(subjectCardListProblems(subjectCardPages, later), []);
  assert.ok(!subject.has('/someone-and-harvard/'));
  assert.match(subjectCardListProblems(['/', '/named/'], recordOrder)[0].msg, /not the overview or a record page/);
  assert.match(subjectCardListProblems(['/', '/clintons-and-harvard/'], recordOrder)[0].msg, /takes the neutral card/);
  assert.match(subjectCardListProblems(['/', '/'], recordOrder)[0].msg, /twice/);
});

test('each page carries the right share card, and alternative text that matches it', () => {
  const subject = new Set(['/', '/harvard-reviews/']);
  const built = new Set(['/og.png', '/og-neutral.png']);
  const run = (pages, b = built) => shareCardProblems(new Map(pages), subject, b).map((p) => `${p.where} ${p.msg}`);
  const good = [['/', cardPage('/og.png', SUBJECT_ALT)], ['/harvard-reviews/', cardPage('/og.png', SUBJECT_ALT)], ['/campus-safety/', cardPage('/og-neutral.png', NEUTRAL_ALT)]];
  assert.deepEqual(run(good), []);
  // A page that is not about Epstein and Harvard must not be branded with his name, in the image or in its text.
  assert.match(run([...good, ['/named/', cardPage('/og.png', SUBJECT_ALT)]])[0], /^\/named\/ share card is \/og\.png; this page takes \/og-neutral\.png/);
  assert.match(run([...good, ['/glossary/', cardPage('/og-neutral.png', SUBJECT_ALT)]]).join('\n'), /neutral card names a person/);
  // An Epstein record page keeps the card that says what it is about.
  assert.match(run([['/', cardPage('/og-neutral.png', NEUTRAL_ALT)], good[1]])[0], /^\/ share card is \/og-neutral\.png; this page takes \/og\.png/);
  assert.match(run([good[0], ['/harvard-reviews/', cardPage('/og.png', NEUTRAL_ALT)]]).join('\n'), /does not match the card that names Epstein/);
  // The two sets of tags agree, the non-affiliation line is in the text, and both files are in the build.
  assert.match(run([...good, ['/a/', cardPage('/og-neutral.png', NEUTRAL_ALT, { twImage: '/og.png' })]]).join('\n'), /twitter:image differs/);
  assert.match(run([...good, ['/a/', cardPage('/og-neutral.png', NEUTRAL_ALT, { twAlt: 'Other' })]]).join('\n'), /twitter:image:alt differs/);
  assert.match(run([...good, ['/a/', cardPage('/og-neutral.png', 'Harvard Public Record Project: an independent public-records reference.')]]).join('\n'), /non-affiliation line/);
  assert.match(run(good, new Set(['/og.png'])).join('\n'), /\/og-neutral\.png share card is missing from the build/);
  assert.match(run([good[0], good[2]]).join('\n'), /\/harvard-reviews\/ listed to take the card that names Epstein, but no such page was built/);
  assert.match(run([...good, ['/b/', '<html><head><title>x</title></head><body></body></html>']]).join('\n'), /missing og:image/);
});

test('the layout chooses the card from the list in src/config.ts, and both card files exist at 1200 by 630', () => {
  const layout = readFileSync(root + 'src/layouts/Base.astro', 'utf8');
  // A list of the pages that take the card naming Epstein, not of those that do not: no page gets it by default.
  assert.match(layout, /const subjectCard = subjectCardPages\.includes\(path\);/);
  assert.doesNotMatch(layout, /neutralRecordPages/);
  assert.match(layout, /subjectCard \? '\/og\.png' : '\/og-neutral\.png'/);
  for (const f of ['public/og.png', 'public/og-neutral.png']) {
    const png = readFileSync(root + f);
    assert.equal(png.readUInt32BE(16), 1200, `${f} width`);
    assert.equal(png.readUInt32BE(20), 630, `${f} height`);
  }
  // The neutral card's source names the project and the non-affiliation line, and no person.
  const neutral = readFileSync(root + 'scripts/og-card-neutral.html', 'utf8').replace(/<style[\s\S]*?<\/style>/, '');
  assert.match(neutral, /Harvard Public Record Project/);
  assert.match(neutral, /An independent public-records reference/);
  assert.match(neutral, /Not affiliated with, endorsed by, or sponsored by Harvard University/);
  assert.doesNotMatch(neutral, /Epstein|Maxwell|Clinton/);
  // On the card that names Epstein the non-affiliation line is set like the eyebrow: same size, weight, case and colour.
  const card = readFileSync(root + 'scripts/og-card.html', 'utf8');
  const rule = (sel) => card.match(new RegExp(`${sel}\\{([^}]*)\\}`))[1];
  for (const prop of ['font-size:22px', 'letter-spacing:.14em', 'text-transform:uppercase', 'color:#c9a563', 'font-weight:600']) {
    assert.ok(rule('\\.e').includes(prop), `eyebrow ${prop}`);
    assert.ok(rule('\\.f \\.n').includes(prop), `non-affiliation line ${prop}`);
  }
  assert.match(card, /<span class="n">Not affiliated with Harvard University<\/span>/);
});

test('AI wording: while the statement is not approved only the earlier words may stand, and once approved it is everywhere', () => {
  const old = 'made with the help of AI research tools';
  const statement = 'Drafted with AI tools. No person is known to have compared it.';
  const off = [['index.html', `<p>${old}</p><p>${old}</p>`], ['methodology/index.html', `<p>${old} ${old}</p>`], ['status/index.html', old], ['transparency/index.html', '<h2>x</h2>'], ['about/index.html', ''], ['updates.xml', old], ['sources.json', 'Oil, Lawsuits, AI: Inside Harvard’s']];
  const on = [['index.html', '<a href="/transparency/#ai">AI tools</a>'], ...['transparency', 'about', 'methodology'].map((p) => [`${p}/index.html`, `<h2 id="ai">x</h2><p>${statement}</p>`]), ['updates.xml', old]];
  const run = (files, approved) => aiWordingProblems(files, approved, statement).map((p) => `${p.where} ${p.msg}`);
  assert.deepEqual(run(off, false), []);
  assert.deepEqual(run(on, true), []);
  assert.ok(run(off, true).length >= 4);
  assert.ok(run(on, false).length >= 4);
  for (const words of ['with <a href="#">AI</a> tools', 'written by a language model', '<a href="/transparency/#ai">how</a>', 'No person is known to have compared', 'It does not mean a journalist', 'A person opening the cited documents']) {
    assert.equal(run([...off, ['named/index.html', words]], false).length, 1, words);
  }
  assert.match(run([...on, ['faq/index.html', old]], true)[0], /^faq\/index\.html still says/);
  assert.match(run(off.slice(1), false)[0], /^index\.html carries the words .* 0 time/);
});

test('structured data: plain text only, and the publisher is a Project', () => {
  const ld = (o) => `<html><head><script type="application/ld+json">${JSON.stringify(o)}</script></head><body></body></html>`;
  const run = (o) => structuredDataProblems(new Map([['/faq/', ld(o)]])).map((p) => p.msg);
  const ok = { '@graph': [{ '@type': 'Project', '@id': 'https://example.org/#publisher', name: 'A project' }, { '@type': 'Answer', text: 'My Life My Choice and Girls Educational & Mentoring Services' }, { '@type': 'Article', publisher: { '@id': 'https://example.org/#publisher' } }] };
  assert.deepEqual(run(ok), []);
  assert.match(run({ '@type': 'Answer', text: 'Girls Educational &amp; Mentoring Services' })[0], /HTML entity or tag: “.*&amp;/);
  assert.match(run({ '@type': 'Answer', text: 'It says &#8220;so&#8221;.' })[0], /entity/);
  assert.match(run({ '@type': 'Answer', text: 'See <a href="/ledger/">the ledger</a>.' })[0], /entity or tag/);
  assert.match(run({ '@type': 'Organization', '@id': 'https://example.org/#publisher', name: 'A project' })[0], /declared as a schema\.org Organization/);
  assert.deepEqual(structuredDataProblems(new Map([['/', '<script type="application/ld+json">{oops</script>']])).map((p) => p.msg), ['structured data is not valid JSON']);
});

test('structured data: no verdict, no news publisher, no person, and Harvard only as the subject', () => {
  const ld = (o) => `<html><head><script type="application/ld+json">${JSON.stringify(o)}</script></head><body></body></html>`;
  const run = (o) => structuredDataProblems(new Map([['/ledger/', ld(o)]])).map((p) => p.msg);
  const pub = { '@id': 'https://example.org/#publisher' };
  const harvard = { '@type': 'CollegeOrUniversity', name: 'Harvard University', url: 'https://www.harvard.edu/' };
  // The graph as the layout writes it, and the blocks beside it that the site has or may add.
  const graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': 'https://example.org/#website', name: 'A project', disambiguatingDescription: 'Independent project. Not affiliated with Harvard University.', about: harvard, publisher: pub },
    { '@type': 'Project', '@id': 'https://example.org/#publisher', name: 'A project (independent)', url: 'https://example.org/about/', disambiguatingDescription: 'Independent project. Not affiliated with Harvard University.' },
    { '@type': 'Article', '@id': 'https://example.org/a/#page', author: pub, publisher: pub },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Overview' }] },
  ] };
  assert.deepEqual(run(graph), []);
  assert.deepEqual(run({ '@type': 'FAQPage', isPartOf: { '@id': 'https://example.org/#website' }, mainEntity: [{ '@type': 'Question', name: 'Q?', url: 'https://example.org/faq/#q-a', acceptedAnswer: { '@type': 'Answer', text: 'A.' } }] }), []);
  assert.deepEqual(run({ '@type': 'DefinedTerm', name: 'Bates number', inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'Glossary' } }), []);
  assert.deepEqual(run({ '@type': 'Dataset', name: 'Claim ledger', creator: { '@type': 'Project', '@id': 'https://example.org/#publisher', name: 'A project' }, publisher: pub, distribution: [{ '@type': 'DataDownload', contentUrl: 'https://example.org/claims.csv' }] }), []);
  // The types a brief may ask for and the site must not carry.
  for (const t of ['ClaimReview', 'Claim', 'Review', 'Rating', 'NewsArticle', 'NewsMediaOrganization', 'Person', 'ProfilePage', 'Organization']) {
    assert.ok(FORBIDDEN_TYPES.includes(t), t);
    assert.match(run({ '@type': t, name: 'x' })[0], new RegExp(`declares a schema\\.org ${t};`), t);
  }
  assert.match(run({ '@type': ['Article', 'NewsArticle'], name: 'x' })[0], /NewsArticle/);
  assert.match(run({ '@type': 'Article', author: { '@type': 'Person', name: 'A. Writer' } }).join(' | '), /declares a schema\.org Person.*author is not this site’s publisher node|author is not this site’s publisher node.*Person/);
  assert.match(run({ '@type': 'Article', reviewedBy: pub })[0], /property reviewedBy/);
  assert.match(run({ '@type': 'WebPage', claimReviewed: 'x' })[0], /property claimReviewed/);
  // Only the site's own publisher node publishes, writes or creates.
  assert.match(run({ '@type': 'Article', publisher: { '@id': 'https://www.harvard.edu/#org' } })[0], /publisher is not this site’s publisher node/);
  assert.match(run({ '@type': 'Article', author: 'Harvard University' })[0], /author is not this site’s publisher node/);
  assert.match(run({ '@type': 'Dataset', creator: [pub, { '@id': 'https://example.org/#someone' }] })[0], /creator is not/);
  // Harvard is the subject. It is never what the site is the same as, part of or paid for by, and nothing points to its node.
  assert.match(run({ '@type': 'Project', '@id': 'https://example.org/#publisher', sameAs: 'https://www.harvard.edu/' })[0], /sameAs names Harvard/);
  assert.match(run({ '@type': 'Project', '@id': 'https://example.org/#publisher', parentOrganization: { name: 'Harvard University' } })[0], /parentOrganization names Harvard/);
  assert.match(run({ '@type': 'WebSite', funder: { '@id': 'https://alumni.harvard.edu/' } })[0], /funder names Harvard/);
  assert.deepEqual(run({ '@type': 'WebSite', sameAs: 'https://www.harvarduniversityalumni.com/' }), [], 'the site’s own address is not Harvard’s');
  assert.match(run({ '@type': 'WebSite', about: { ...harvard, '@id': 'https://example.org/#harvard' } })[0], /carries an @id/);
  assert.match(run({ '@type': 'WebSite', isPartOf: harvard })[0], /value of isPartOf; it may only be what the site is about/);
  assert.match(run({ '@graph': [harvard] })[0], /value of the graph/);
});

// --------------------------------------------------------------------- the signs that this is not Harvard's site

const SITE = { url: 'https://example.org', name: 'A Public Record Project', disclaimerShort: 'Independent project. Not affiliated with, endorsed by, or sponsored by Harvard University.' };
const fullPage = (path, { notice = SITE.disclaimerShort, strap = 'Not affiliated with Harvard University', footer = '<p class="legal" id="site-disclaimer">Long.</p>', siteName = SITE.name, canonical = SITE.url + path, ogUrl = canonical, extraHead = '', body = '' } = {}) =>
  `<!DOCTYPE html><html lang="en"><head><title>T | Site</title>${canonical ? `<link rel="canonical" href="${canonical}">` : ''}<meta property="og:site_name" content="${siteName}">${ogUrl ? `<meta property="og:url" content="${ogUrl}">` : ''}${extraHead}</head><body><aside class="notice" aria-label="Non-affiliation notice"><div class="wrap">${notice} <a href="/about/#disclaimer">Read the full disclaimer</a>.</div></aside><header class="masthead"><a class="wordmark" href="/"><strong>${SITE.name}</strong><span class="strap"><span>Independent</span> · <span>${strap}</span></span></a></header><main>${body}</main><footer>${footer}</footer></body></html>`;

test('every page carries the signs that it is not Harvard’s: notice, strap, footer, site name, and an address on its own host', () => {
  const run = (path, o) => disambiguationProblems(new Map([[path, fullPage(path, o)]]), SITE).map((p) => p.msg);
  assert.deepEqual(run('/ledger/'), []);
  assert.deepEqual(run('/404.html', { canonical: '', ogUrl: '' }), [], 'the not-found page names no address');
  assert.match(run('/ledger/', { notice: 'Welcome.' })[0], /notice bar does not carry the short disclaimer/);
  assert.match(run('/ledger/', { strap: 'A reference' })[0], /masthead does not say/);
  assert.match(run('/ledger/', { footer: '' })[0], /no long disclaimer/);
  assert.match(run('/ledger/', { siteName: 'Harvard University' })[0], /og:site_name is not/);
  assert.match(run('/ledger/', { canonical: 'https://harvard-public-record.vercel.app/ledger/' })[0], /canonical address is https:\/\/harvard-public-record\.vercel\.app\/ledger\/; expected https:\/\/example\.org\/ledger\//);
  assert.match(run('/ledger/', { canonical: 'https://example.org/' })[0], /canonical address/);
  assert.match(run('/ledger/', { ogUrl: '' })[0], /og:url is missing/);
  assert.match(disambiguationProblems(new Map([['/bare/', '<html><head></head><body><h1>x</h1></body></html>']]), SITE)[0].msg, /no non-affiliation notice bar/);
});

test('nothing is loaded from another host, no script is written into a page, and no analytics product is present', () => {
  const run = (o, path = 'ledger/index.html') => thirdPartyProblems([[path, fullPage('/ledger/', o)]], SITE.url).map((p) => p.msg);
  const own = '<link rel="stylesheet" href="/_astro/a.css"><link rel="preload" href="/_astro/f.woff2" as="font" type="font/woff2" crossorigin><link rel="alternate" type="application/rss+xml" href="/updates.xml"><script src="/nav.js"></script><script type="module" src="/_astro/page.js"></script><script type="application/ld+json">{"@type":"WebSite","about":{"url":"https://www.harvard.edu/"}}</script>';
  assert.deepEqual(run({ extraHead: own, body: '<a class="src-title" href="https://www.justice.gov/opa/pr/x" rel="noopener external">A source</a><img src="/og.png" alt="">' }), [], 'the site’s own files and ordinary links to sources pass');
  assert.match(run({ extraHead: '<script async src="https://www.googletagmanager.com/gtag/js?id=G-X"></script>' }).join(' | '), /loads https:\/\/www\.googletagmanager\.com.*from another host.*change \/privacy\/ first/);
  assert.match(run({ extraHead: '<script src="//cdn.example.net/a.js"></script>' })[0], /from another host/);
  assert.match(run({ extraHead: '<link rel="preconnect" href="https://fonts.gstatic.com">' })[0], /from another host/);
  assert.match(run({ extraHead: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">' })[0], /from another host/);
  assert.match(run({ body: '<img src="https://www.google-analytics.com/collect?v=1" alt="">' })[0], /from another host/);
  assert.match(run({ body: '<iframe src="https://platform.twitter.com/widgets/tweet_button.html"></iframe>' })[0], /from another host/);
  assert.match(run({ body: '<img srcset="/a.png 1x, https://cdn.example.net/a.png 2x" alt="">' })[0], /from another host/);
  assert.match(run({ body: '<script>window.dataLayer = [];</script>' })[0], /script is written into the page/);
  assert.match(run({ extraHead: '<script defer src="/_vercel/insights/script.js"></script>' })[0], /contains “\/_vercel\/insights”/, 'a same-origin analytics script is still an analytics script');
  for (const mark of TRACKER_MARKS) assert.ok(thirdPartyProblems([['_astro/page.js', `const a = 1; ${mark}; const b = 2;`]], SITE.url).length === 1, mark);
  assert.deepEqual(thirdPartyProblems([['_astro/page.js', 'fetch("/search-index.json").then((r) => r.json());']], SITE.url), []);
  assert.deepEqual(run({ body: '<p>It is plausible that the figure differs.</p>' }), [], 'an ordinary word is not a product name');
});

test('no address of the site carries a campaign label, in a page, the feed or the sitemap', () => {
  const run = (path, text) => utmProblems([[path, text]], SITE.url).map((p) => p.msg);
  assert.deepEqual(run('a/index.html', '<a href="/ledger/?q=gift#B-01">x</a><link rel="canonical" href="https://example.org/a/">'), []);
  assert.deepEqual(run('a/index.html', '<a href="https://news.example.edu/report.pdf?m=1&amp;utm_source=Mailing&amp;utm_medium=email" rel="noopener external">a source’s own address</a>'), []);
  assert.match(run('a/index.html', '<a href="/ledger/?utm_source=x&amp;utm_medium=social">x</a>')[0], /campaign label: \/ledger\/\?utm_source=x/);
  assert.match(run('a/index.html', '<a href="https://example.org/briefing/?a=1&amp;utm_campaign=launch">x</a>')[0], /campaign label/);
  assert.match(run('a/index.html', '<meta property="og:url" content="https://example.org/a/?utm_source=x">')[0], /campaign label/);
  assert.match(run('sitemap-0.xml', '<urlset><url><loc>https://example.org/a/?utm_source=x</loc></url></urlset>')[0], /campaign label/);
  assert.match(run('updates.xml', '<rss><channel><item><link>https://example.org/updates/?utm_medium=rss#u1</link></item></channel></rss>')[0], /campaign label/);
  assert.deepEqual(run('updates.xml', '<rss><channel><item><link>https://example.org/updates/#u1</link><description>Links the site posts elsewhere may end in utm_source=linkedin.</description></item></channel></rss>'), []);
});

test('names a screen reader reads: grade badges, back-links, and no label on a bare span', () => {
  const run = (body) => spokenNameProblems(new Map([['/a/', `<html><body>${body}</body></html>`]])).map((p) => p.msg);
  const grade = '<a class="grade grade-A1" href="/methodology/#grade-a1" title="A1: x"><span class="visually-hidden">Reliability grade </span>A1</a>';
  const back = (n, k, label) => `<a href="#cite-${n}-${k}" aria-label="${label}">↑</a>`;
  assert.deepEqual(run(grade + '<span class="back">' + back(3, 1, 'Back to citation 3 in the text') + back(4, 1, 'Back to citation 4a in the text') + back(4, 2, 'Back to citation 4b in the text') + '</span>'), []);
  assert.match(run('<a class="grade grade-A1" href="/methodology/#grade-a1" title="A1: x">A1</a>')[0], /1 grade badge/);
  assert.match(run('<span class="grade grade-B2" title="B2: x">B2</span>')[0], /1 grade badge/);
  assert.match(run(back(3, 1, 'Back to citation 1'))[0], /not named for the citation/);
  assert.match(run(back(3, 1, 'Back to citation 1 in the text'))[0], /not named for the citation/);
  assert.match(run(back(4, 1, 'Back to citation 4a in the text') + back(4, 2, 'Back to citation 4a in the text'))[0], /share a name/);
  assert.match(run('<span class="back" aria-label="Back to text"></span>')[0], /aria-label on a <span>/);
  assert.deepEqual(run('<span role="img" aria-label="A chart"></span>'), []);
});

test('noindex: source records, the search page and the not-found page, and nothing else', () => {
  const pages = (over = {}) => new Map(Object.entries({ '/': page(), '/sources/': page(), '/sources/x/': page({ noindex: true }), '/search/': page({ noindex: true }), '/404.html': page({ noindex: true }), ...over }));
  assert.deepEqual(noindexProblems(pages()), []);
  assert.match(noindexProblems(pages({ '/search/': page() }))[0].msg, /should be marked noindex/);
  assert.match(noindexProblems(pages({ '/sources/x/': page() }))[0].msg, /should be marked noindex/);
  assert.match(noindexProblems(pages({ '/ledger/': page({ noindex: true }) }))[0].msg, /only source records/);
});
