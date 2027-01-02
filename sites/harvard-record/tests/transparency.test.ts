import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { claims } from '../src/data/claims.ts';
import { sources } from '../src/data/sources.ts';
import { updates, correctionKinds } from '../src/data/updates.ts';
import { publisherGroupOf, publisherGroups } from '../src/data/publishers.ts';
import { aiDisclosure, aiDisclosureApproved, askedForResponse, site } from '../src/config.ts';
import { isUnread } from '../src/lib/rows.ts';
import { rowPublishers, onePublisher, onePublisherRows, readingOf, citesHarvardReview, restsOnHarvardAlone, correctionsByKind, groupOf, restsOnReportAndItsAccount } from '../src/lib/basis.ts';
import { claimsCsv, claimsJson } from '../src/lib/export.ts';
import { research } from '../src/data/research.ts';
import { openQuestions } from '../src/data/open-questions.ts';
import { states } from '../src/data/grades.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('publishers: every publisher name in the register has a group, and no name or group is left over', () => {
  const used = new Set(Object.values(sources).map((s) => s.publisher));
  for (const p of used) assert.ok(publisherGroupOf[p], `“${p}” has no group in src/data/publishers.ts`);
  for (const p of Object.keys(publisherGroupOf)) assert.ok(used.has(p), `“${p}” is in no register entry`);
  for (const g of Object.keys(publisherGroups)) assert.ok(Object.values(publisherGroupOf).includes(g as never), `group ${g} is not used`);
  assert.throws(() => groupOf('A new paper'), /has no group/);
});

test('publishers: offices of Harvard are one, its papers are not Harvard, a joint byline and a carried report count once', () => {
  const offices = Object.keys(publisherGroupOf).filter((p) => /^Harvard (University|Kennedy|Faculty)/.test(p));
  assert.ok(offices.length > 5);
  for (const p of offices) assert.equal(publisherGroupOf[p], 'harvard', p);
  assert.equal(publisherGroupOf['The Harvard Crimson'], 'crimson');
  assert.equal(publisherGroupOf['Harvard Magazine'], 'hm');
  const make = (list: string[]) => Object.fromEntries(list.map((publisher, i) => [`s${i}`, { title: '', publisher, grade: 'A2', topic: 'Harvard', checked: '2026-12-28' }])) as never;
  const row = (n: number) => ({ sources: Array.from({ length: n }, (_, i) => `s${i}`) });
  assert.ok(onePublisher(row(2), make(['The Harvard Crimson', 'The Harvard Crimson, with Pablo Torre Finds Out'])));
  assert.ok(onePublisher(row(2), make(['Associated Press', 'The Boston Globe (Associated Press)'])));
  assert.ok(onePublisher(row(2), make(['Harvard University, Office of the President', 'Harvard Kennedy School'])));
  assert.ok(!onePublisher(row(2), make(['Harvard University', 'The Harvard Crimson'])));
  assert.ok(!onePublisher(row(2), make(['The Boston Globe', 'The Boston Globe (Associated Press)'])));
});

test('publishers: a source that was listed and not read does not count, and every row rests on at least one that was', () => {
  for (const c of claims) assert.ok(rowPublishers(c).length > 0, `${c.id} rests on no source that was read`);
  const reg = { a: { publisher: 'CNN', checked: '2026-12-28' }, b: { publisher: 'STAT' } } as never;
  assert.deepEqual(rowPublishers({ sources: ['a', 'b'] }, reg), ['cnn']);
});

test('one publisher: the groups on the page add up to the marked rows, which are the rows the downloads mark', () => {
  const marked = claims.filter((c) => onePublisher(c)).map((c) => c.id).sort();
  assert.deepEqual(onePublisherRows(claims).flatMap((g) => g.rows.map((r) => r.id)).sort(), marked);
  assert.equal(onePublisherRows(claims).find((g) => g.group === 'harvard')?.rows.length ?? 0, claims.filter((c) => restsOnHarvardAlone(c)).length);
  const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
  const rows = claims.map((c) => ({ ...c, onePublisher: onePublisher(c) }));
  const lines = claimsCsv(rows, labels).trimEnd().split('\r\n');
  assert.ok(lines[0].endsWith(',onePublisher'));
  assert.equal(lines.filter((l) => l.endsWith(',true')).length, marked.length);
  assert.equal(lines.filter((l) => l.endsWith(',false')).length, claims.length - marked.length);
  assert.deepEqual(claimsJson(rows, labels, '2026-12-28', new Map(), 'https://www.harvarduniversityalumni.com').claims.filter((c) => c.onePublisher).map((c) => c.id).sort(), marked);
});

test('one publisher: the ledger page prints the mark from the rule, and the script and the filter read it', () => {
  const page = read('src/pages/ledger.astro');
  assert.ok(page.includes('{onePublisher(c) && <span class="lg-one">{ONE_PUBLISHER}</span>}'));
  assert.match(page, /<select id="lf-pubs" name="pubs">[\s\S]*?value="one"[\s\S]*?value="several"/);
  assert.match(page, /<dt>onePublisher<\/dt>/);
  assert.match(read('src/scripts/ledger.ts'), /row\.dataset\.pubs = row\.querySelector\('\.lg-one'\) \? 'one' : 'several'/);
});

test('sources: a note that says the text was carried by AOL or republished sets copyOn, and copyOn is set on nothing unread', () => {
  for (const [id, s] of Object.entries(sources)) {
    const note = s.note ?? '';
    if (!isUnread(s) && (/carried by AOL|in a copy carried by|as AOL carries/i.test(note) || /republish|excerpt of a STAT|\(Associated Press\)|published by the U\.S\. Equal/.test(s.publisher) || /aol\.com/.test(s.url ?? ''))) assert.ok(s.copyOn, `${id}: the text was read on another site, and copyOn is not set`);
    if (s.copyOn) assert.ok(!isUnread(s), `${id}: copyOn on a source that was not read`);
  }
  const all = Object.values(sources);
  const count = (r: string) => all.filter((s) => readingOf(s) === r).length;
  assert.equal(count('own') + count('copy') + count('part') + count('not'), all.length);
});

test('sources: a copy known not to be the whole text says so, and a source with no link says why', () => {
  for (const [id, s] of Object.entries(sources)) {
    if (s.copyIncomplete) assert.ok(s.copyOn, `${id}: copyIncomplete without copyOn`);
    if (/excerpt/i.test(s.publisher)) assert.ok(s.copyIncomplete, `${id}: an excerpt with no copyIncomplete`);
    if (!s.url) assert.match(s.note ?? '', /not (?:given|reproduced)(?: here)? because/, `${id}: no link and no reason in the note`);
  }
});

test('rows that rest on the 2020 report and Harvard Magazine’s account of it are found by the rule', () => {
  const found = claims.filter((c) => !onePublisher(c) && restsOnReportAndItsAccount(c));
  assert.deepEqual(found.map((c) => c.id).sort(), ['A-08', 'B-01', 'D-03', 'D-04', 'D-10', 'D-11', 'F-02', 'F-08']);
  assert.ok(!restsOnReportAndItsAccount({ sources: ['harvard-2020-report', 'bacow-2020'] }));
  assert.ok(!restsOnReportAndItsAccount({ sources: ['harvard-2020-report', 'hm-2020-report', 'crimson-2020-report'] }));
});

test('pairs compared: the dates printed are those of the data, and the changes are not given as a share', () => {
  assert.ok(research.countedFrom < research.countedTo);
  assert.ok(research.countedTo <= updates[0].date, 'countedTo is later than the newest entry of the log');
  const page = read('src/pages/transparency.astro');
  for (const k of ['countedFrom', 'countedTo']) assert.ok(page.includes(`formatDate(research.${k})`), k);
  for (const p of ['transparency', 'index', 'status']) assert.doesNotMatch(read(`src/pages/${p}.astro`), /one in (?:seven|eight|nine)|pairsChanged\} of \{research\.pairsChecked/, p);
});

test('words for the checking: no page says a source was compared with its original, or that every response was found', () => {
  for (const p of ['pages/status.astro', 'pages/ledger.astro', 'pages/sources/[id].astro', 'layouts/Base.astro']) assert.doesNotMatch(read(`src/${p}`), /against (?:the|its) original|against original documents|re-read against/, p);
  assert.match(read('src/pages/updates.astro'), /pass made with AI tools\.[\s\S]*\/transparency\/#ai/);
  assert.match(read('src/pages/responses.astro'), /a selection of the replies/);
});

test('right of reply: one sentence says whether anyone was asked, on both pages', () => {
  for (const p of ['transparency', 'responses']) assert.match(read(`src/pages/${p}.astro`), /\{askedForResponse\}/, p);
  assert.match(askedForResponse, /As far as this site’s records show/);
});

test('search: every open question is indexed at its own address, with the reply in its summary', () => {
  const src = read('src/pages/search-index.json.ts');
  assert.ok(openQuestions.length > 0);
  assert.match(src, /openQuestions\.map\(\(q\) => \(\{ t: q\.question, u: `\/open-questions\/#\$\{q\.id\}`[^\n]*q\.reply/);
});

test('update log: every correction says what it corrects, and nothing else does', () => {
  for (const u of updates) {
    const at = `${u.date}: ${u.text.slice(0, 50)}`;
    if (u.kind === 'Correction') {
      assert.ok(u.about?.length, `${at}: a Correction needs “about”`);
      assert.equal(new Set(u.about).size, u.about!.length, at);
      for (const k of u.about!) assert.ok(k in correctionKinds, `${at}: ${k}`);
    } else assert.equal(u.about, undefined, `${at}: only a Correction carries “about”`);
  }
  const listed = new Set(Object.values(correctionsByKind(updates)).flat().map((r) => r.id));
  assert.equal(listed.size, updates.filter((u) => u.kind === 'Correction').length, 'every correction is linked from /transparency/');
});

test('transparency: no figure is typed on the page', () => {
  const body = read('src/pages/transparency.astro').split('\n---\n')[1].replace(/<Base[\s\S]*?\n>/, '');
  let bare = body;
  while (/\{[^{}]*\}/.test(bare)) bare = bare.replace(/\{[^{}]*\}/g, ' ');
  const prose = bare.replace(/<[^>]+>/g, ' ').replace(/\b[A-Z]-\d{2}\b/g, ' ');
  // Years that name a report or a state of affairs, and the words the magazine prints about itself, are not counts.
  const typed = (prose.match(/\d[\d,.]*/g) ?? []).filter((n) => !['2020', '2019', '2008', '1898'].includes(n.replace(/[.,]$/, '')));
  assert.deepEqual(typed, []);
  assert.ok(claims.filter(citesHarvardReview).length > 0);
});

test('AI disclosure: one text, printed on the three pages, that claims no person’s check', () => {
  for (const p of ['transparency', 'about', 'methodology']) assert.match(read(`src/pages/${p}.astro`), /\{aiDisclosure\}/, p);
  assert.match(aiDisclosure, /drafted.*research.*comparisons.*AI tools, at the direction of the publisher, who is responsible for it\./);
  assert.match(aiDisclosure, /No person is known to have compared any statement on this site with its source\.$/);
  for (const p of ['transparency', 'about', 'methodology', 'status', 'index', 'responses', 'open-questions']) {
    assert.doesNotMatch(read(`src/pages/${p}.astro`), /human[- ](reviewed|checked|verified)|independently (checked|verified) by/i, p);
    // The earlier words on AI may stand only as what a page prints while the statement is not approved.
    if (/with the help of AI|the help of AI/.test(read(`src/pages/${p}.astro`))) assert.match(read(`src/pages/${p}.astro`), /aiDisclosureApproved\s*\?/, p);
  }
  // Every mention of the statement, on any page, depends on the publisher's decision. The built site is checked by scripts/check-dist.mjs.
  for (const p of ['pages/transparency', 'pages/about', 'pages/methodology', 'pages/status', 'pages/index', 'pages/ledger', 'pages/start', 'pages/briefing', 'pages/updates', 'layouts/Base']) assert.match(read(`src/${p}.astro`), /aiDisclosureApproved (?:&&|\?)|aiDisclosureApproved\n\s*\?/, p);
  const log = JSON.stringify(updates);
  for (const words of ['made with AI tools', 'how AI tools were used', 'No person is known', 'no person is known']) assert.equal(log.includes(words), aiDisclosureApproved && words !== 'No person is known', words);
  if (!site.correctionsEmail) assert.match(read('src/pages/transparency.astro'), /This site has no contact address yet/);
});
