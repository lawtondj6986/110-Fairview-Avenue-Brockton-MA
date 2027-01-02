import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { csvCell, toCsv, xmlEscape, bibEscape, toBibtex, rssDate, updateId, updateTitle, claimsCsv, claimCsvCells, CLAIMS_CSV_HEADER, CLAIMS_DATA_COLUMNS, SOURCES_CSV_HEADER, PENDING_LABEL, NOT_CHECKED, CLAIM_ROWS_ARE, SOURCE_ROWS_ARE, downloadNotice, buildDate, responsesByClaim, responsesBySource, sourcesCsv, sourceCsvCells, sourcesJson, claimsJson, sourcesBib } from '../src/lib/export.ts';
import { named } from '../src/data/named.ts';
import { sources } from '../src/data/sources.ts';
import { anchor, letters } from '../src/lib/text.ts';
import { claims } from '../src/data/claims.ts';
import { states } from '../src/data/grades.ts';

test('claims.csv: notice and response first, then the twelve data columns in their old order and the one-publisher column after them; a pending row is exported as the site shows it', () => {
  assert.deepEqual(CLAIMS_CSV_HEADER.slice(0, 2), ['notice', 'response']);
  assert.deepEqual(CLAIMS_DATA_COLUMNS, ['id', 'topic', 'claim', 'state', 'grade', 'sources', 'caveat', 'page', 'checked', 'gradeNote', 'pending', 'stateShown', 'onePublisher']);
  assert.deepEqual(CLAIMS_CSV_HEADER.slice(2), CLAIMS_DATA_COLUMNS, 'the data columns keep their order after the new ones');
  const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
  const col = (name: string) => CLAIMS_CSV_HEADER.indexOf(name);
  const ctx = { notice: downloadNotice(CLAIM_ROWS_ARE, '2026-12-28'), responses: responsesByClaim(named, 'https://example.org') };
  for (const c of claims) {
    const cells = claimCsvCells(c, labels, ctx);
    assert.equal(cells.length, CLAIMS_CSV_HEADER.length);
    assert.equal(cells[col('notice')], ctx.notice);
    assert.equal(cells[col('gradeNote')], c.gradeNote ?? '');
    if (c.checked) {
      assert.equal(cells[col('pending')], 'false');
      assert.equal(cells[col('stateShown')], states[c.state].label);
      assert.equal(cells[col('checked')], c.checked);
    } else {
      assert.equal(cells[col('pending')], 'true');
      assert.equal(cells[col('stateShown')], PENDING_LABEL, `${c.id}: a pending row is shown as “Not yet checked”`);
      assert.equal(cells[col('checked')], 'not yet checked');
    }
  }
  // The ledger may have no pending row at a given moment; the loop above covers one whenever it exists.
  assert.ok(claims.some((c) => c.gradeNote), 'the ledger has rows with a grade note to export');
  const out = claimsCsv(claims.slice(0, 3), labels, ctx);
  assert.equal(out.split('\r\n')[0], CLAIMS_CSV_HEADER.join(','));
  assert.equal(PENDING_LABEL, 'Not yet checked');
  assert.equal(NOT_CHECKED, 'not yet checked');
  // A row drafted with the claim-row tool has no notice and no response: it is not a download.
  assert.deepEqual(claimCsvCells(claims[0], labels).slice(0, 2), ['', '']);
});

test('downloads: the notice states non-affiliation, what a row is, and the date built', () => {
  for (const rowsAre of [CLAIM_ROWS_ARE, SOURCE_ROWS_ARE]) {
    const n = downloadNotice(rowsAre, '2026-12-28');
    assert.match(n, /^Independent project; not affiliated with Harvard University\./);
    assert.match(n, /a statement attributed to (the|that) source/);
    assert.match(n, /not a finding by this site\./);
    assert.match(n, /File built 2026-12-28\.$/);
    assert.doesNotMatch(n, /[\r\n]/, 'one line, so that it sits in one CSV cell without quoting surprises');
  }
  assert.equal(buildDate(new Date('2026-12-28T23:59:59Z')), '2026-12-28');
  assert.equal(buildDate(new Date('2026-12-29T01:15:00Z')), '2026-12-28');
  assert.match(buildDate(), /^\d{4}-\d{2}-\d{2}$/);
});

test('downloads: a row about a person or body in the named index points to that entry, where the response is printed', () => {
  const base = 'https://www.harvarduniversityalumni.com';
  const byClaim = responsesByClaim(named, base);
  const ids = new Set(claims.map((c) => c.id));
  // Every row an entry rests on points back to that entry, and to nothing that is not an entry.
  const anchors = new Set(named.map((n) => `${base}/named/#${anchor(n.sort)}`));
  assert.equal(anchors.size, named.length, 'every entry has its own address');
  for (const n of named) for (const id of n.claims) {
    assert.ok(ids.has(id), `${n.name} cites ledger row ${id}`);
    assert.ok(byClaim.get(id)!.includes(`${base}/named/#${anchor(n.sort)}`), `${id} points to ${n.name}`);
  }
  for (const [id, urls] of byClaim) {
    assert.ok(ids.has(id));
    assert.equal(new Set(urls).size, urls.length, `${id}: no address twice`);
    for (const u of urls) assert.ok(anchors.has(u), u);
  }
  const nowak = named.find((n) => n.sort === 'Nowak')!;
  assert.ok(byClaim.get(nowak.claims[0])!.includes(`${base}/named/#nowak`));
  // A row no entry rests on has an empty response column, not a guess.
  const free = claims.find((c) => !byClaim.has(c.id))!;
  assert.ok(free, 'some rows name no one in the index');
  const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
  assert.equal(claimCsvCells(free, labels, { notice: 'n', responses: byClaim })[1], '');
  // Sources: a source points to the entries that rest on a row citing it.
  const bySource = responsesBySource(named, claims, base);
  for (const [id, urls] of bySource) {
    assert.ok(sources[id], id);
    for (const u of urls) {
      assert.ok(claims.some((c) => c.sources.includes(id) && (byClaim.get(c.id) ?? []).includes(u)), `${id} -> ${u}`);
    }
  }
  assert.ok(bySource.size > 20);
});

test('sources.csv and the JSON files: the same lead, the old columns in the old order, and “not yet checked” for no date', () => {
  assert.deepEqual(SOURCES_CSV_HEADER, ['notice', 'response', 'id', 'title', 'publisher', 'author', 'date', 'grade', 'topic', 'url', 'checked', 'note']);
  const base = 'https://www.harvarduniversityalumni.com';
  const responses = responsesBySource(named, claims, base);
  const entries = Object.entries(sources);
  const csv = sourcesCsv(entries, { notice: downloadNotice(SOURCE_ROWS_ARE, '2026-12-28'), responses });
  const lines = csv.split('\r\n');
  assert.equal(lines[0], SOURCES_CSV_HEADER.join(','));
  assert.ok(lines[1].startsWith('"Independent project; not affiliated with Harvard University.') || lines[1].startsWith('Independent project; not affiliated with Harvard University.'));
  for (const [id, s] of entries) {
    const cells = sourceCsvCells(id, s, { notice: 'n', responses });
    assert.equal(cells.length, SOURCES_CSV_HEADER.length);
    assert.equal(cells[SOURCES_CSV_HEADER.indexOf('checked')], s.checked ?? 'not yet checked');
    assert.equal(cells[SOURCES_CSV_HEADER.indexOf('id')], id);
  }
  const sj = sourcesJson(entries, '2026-12-28', responses);
  assert.deepEqual(Object.keys(sj), ['notice', 'rows', 'built', 'sources'], 'the notice fields come before the data');
  assert.equal(sj.built, '2026-12-28');
  assert.equal(sj.rows, SOURCE_ROWS_ARE);
  assert.equal(sj.sources.length, entries.length);
  for (const s of sj.sources) { assert.ok(typeof s.checked === 'string' && (s.checked === 'not yet checked' || /^\d{4}-\d{2}-\d{2}$/.test(s.checked))); assert.ok(Array.isArray(s.response)); }
  const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
  const cj = claimsJson(claims, labels, '2026-12-28', responsesByClaim(named, base), base);
  assert.deepEqual(Object.keys(cj), ['notice', 'rows', 'built', 'claims']);
  // Each row gives the address of the row on the ledger page, where its limits and the responses stand beside it.
  for (const c of cj.claims) assert.equal(c.url, `${base}/ledger/#${c.id}`);
  assert.ok(!CLAIMS_CSV_HEADER.includes('url'), 'the CSV columns are unchanged');
  assert.equal(cj.rows, CLAIM_ROWS_ARE);
  for (const c of cj.claims) {
    assert.equal(c.pending, c.checked === 'not yet checked');
    assert.ok(Array.isArray(c.response));
    assert.equal(c.stateShown, c.pending ? PENDING_LABEL : states[c.state].label);
  }
  assert.ok(cj.claims.some((c) => c.response.length > 0) && cj.claims.some((c) => c.response.length === 0));
  // BibTeX: the notice as comment lines, and each entry says when it was checked.
  const bib = sourcesBib(entries, '2026-12-28');
  assert.match(bib, /^% Independent project; not affiliated with Harvard University\./);
  assert.match(bib, /\n% File built 2026-12-28\.\n/);
  assert.match(bib, /not a finding by this site/);
  assert.equal((bib.match(/^@misc\{/gm) ?? []).length, entries.length);
  assert.match(bib, /note = \{Harvard Public Record Project: reliability grade A[12]; checked \d{4}-\d{2}-\d{2}\}/);
  if (entries.some(([, s]) => !s.checked)) assert.match(bib, /note = \{Harvard Public Record Project: reliability grade [AB][12]; not yet checked\}/);
});

test('csvCell quotes only when needed and doubles embedded quotes', () => {
  assert.equal(csvCell('plain'), 'plain');
  assert.equal(csvCell('a, b'), '"a, b"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell('line\nbreak'), '"line\nbreak"');
  assert.equal(csvCell(undefined), '');
  assert.equal(csvCell(null), '');
  assert.equal(csvCell(42), '42');
});

test('toCsv writes a header, CRLF line endings and a trailing newline', () => {
  const out = toCsv(['a', 'b'], [[1, 'x,y'], [2, undefined]]);
  assert.equal(out, 'a,b\r\n1,"x,y"\r\n2,\r\n');
});

test('toCsv output has the same number of fields on every row', () => {
  const out = toCsv(['a', 'b', 'c'], [['1', '2', '3'], ['x', 'y', 'z']]);
  for (const line of out.trim().split('\r\n')) assert.equal(line.split(',').length, 3);
});

test('xmlEscape escapes all five predefined entities', () => {
  assert.equal(xmlEscape(`<a b="c" d='e'>&</a>`), '&lt;a b=&quot;c&quot; d=&apos;e&apos;&gt;&amp;&lt;/a&gt;');
});

test('bibEscape escapes BibTeX special characters', () => {
  assert.equal(bibEscape('R&D 100% of $5 #1 a_b {x}'), 'R\\&D 100\\% of \\$5 \\#1 a\\_b \\{x\\}');
});

test('toBibtex builds a well-formed entry and omits missing fields', () => {
  const out = toBibtex('alpha', { title: 'A & B', publisher: 'Pub', date: '2020-05-01', url: 'https://example.org/x', grade: 'A1' });
  assert.match(out, /^@misc\{alpha,\n/);
  assert.match(out, /title = \{\{A \\& B\}\}/);
  assert.match(out, /year = \{2020\}/);
  assert.match(out, /url = \{https:\/\/example\.org\/x\}/);
  assert.match(out, /note = \{Reliability grade A1\}/, 'without a check date the grade is the reader’s own, so the project is not named');
  // The standard styles print howpublished for @misc and not organization, so the publisher is in both.
  assert.match(out, /howpublished = \{Pub\}/);
  assert.match(out, /organization = \{Pub\}/);
  assert.match(out, /\n  month = may,\n  date = \{2020-05-01\}/, 'the month is BibTeX’s own word, without braces');
  assert.doesNotMatch(toBibtex('y', { title: 'T', publisher: 'P', date: '2020', grade: 'A1' }), /month|date =/);
  assert.doesNotMatch(out, /author/);
  assert.match(out, /\n\}$/);
});

test('toBibtex joins multiple authors with "and"', () => {
  const out = toBibtex('x', { title: 'T', publisher: 'P', author: 'Ann One, Bob Two and Cy Three', grade: 'A2' });
  assert.match(out, /author = \{Ann One and Bob Two and Cy Three\}/);
});

test('toBibtex: a serial comma gives one "and"; a credit that describes its authors is kept whole; an agency is not an author', () => {
  const author = (a: string) => toBibtex('x', { title: 'T', publisher: 'P', author: a, grade: 'A2' }).match(/^  author = \{(.*)\},$/m)![1];
  assert.equal(author('Ann One, Bob Two, and Cy Three'), 'Ann One and Bob Two and Cy Three');
  assert.equal(author('Ann One and Bob Two'), 'Ann One and Bob Two');
  assert.equal(author('Ann One, Vice President and General Counsel; Bob Two, Firm LLP'), '{Ann One, Vice President and General Counsel; Bob Two, Firm LLP}');
  assert.equal(author('Staff (live updates, including wire reports)'), '{Staff (live updates, including wire reports)}');
  assert.equal(author('Ann One and Bob Two, Associated Press'), 'Ann One and Bob Two');
  assert.equal(author('Ann One, MIT News Office'), 'Ann One');
  assert.equal(author('Associated Press'), 'Associated Press', 'an agency credited alone stays');
  for (const [id, s] of Object.entries(sources)) {
    if (!s.author) continue;
    const a = toBibtex(id, s).match(/^  author = \{(.*)\},$/m)![1];
    if (a.startsWith('{')) continue;
    assert.doesNotMatch(a, /and and|,/, id);
  }
});

test('sources.bib gives the address of the named index in full when it is given the site’s address', () => {
  const entries = Object.entries(sources).slice(0, 1);
  assert.match(sourcesBib(entries, '2026-12-28', 'https://example.org'), /\n% The response of each person or body named is printed in the named index: https:\/\/example\.org\/named\/\.\n/);
  assert.match(sourcesBib(entries, '2026-12-28'), /named index: \/named\/ on the site\.\n/);
  // The file on the site is built with that address.
  assert.match(readFileSync(new URL('../src/pages/sources.bib.ts', import.meta.url), 'utf8'), /sourcesBib\(.*, site\.url\)/);
});

test('back-links in a reference list are labelled a to z, then aa, ab', () => {
  assert.deepEqual([0, 1, 25, 26, 27, 51, 52, 66].map(letters), ['a', 'b', 'z', 'aa', 'ab', 'az', 'ba', 'bo']);
  const all = Array.from({ length: 300 }, (_, k) => letters(k));
  assert.equal(new Set(all).size, 300, 'no label twice');
  for (const l of all) assert.match(l, /^[a-z]{1,2}$/);
  assert.match(readFileSync(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8'), /↑\{uses\[id\] > 1 \? letters\(k\) : ''\}/);
});

test('rssDate renders UTC midnight', () => {
  assert.equal(rssDate('2026-11-20'), 'Fri, 20 Nov 2026 00:00:00 GMT');
});

test('updateId counts from the oldest entry, so adding an entry at the top changes no existing id', () => {
  const log = [{ date: '2026-12-02' }, { date: '2026-12-02' }, { date: '2026-11-20' }];
  assert.deepEqual(log.map((u, i) => updateId(u, i, log.length)), ['2026-12-02-3', '2026-12-02-2', '2026-11-20-1']);
  const longer = [{ date: '2026-12-05' }, ...log];
  assert.deepEqual(longer.slice(1).map((u, i) => updateId(u, i + 1, longer.length)), ['2026-12-02-3', '2026-12-02-2', '2026-11-20-1']);
});

test('updateTitle gives the kind and the opening words of the entry, cut at a word', () => {
  assert.equal(updateTitle({ kind: 'Edition', text: 'First edition published. Source entries are marked.' }), 'Edition: First edition published');
  assert.equal(updateTitle({ kind: 'Update', text: 'A new page, “A title that is long: and runs on past the limit of the feed title”. More.' }), 'Update: A new page…');
  const long = 'The law explainers were compared with the text of the statutes and regulations they describe.';
  const t = updateTitle({ kind: 'Update', text: long });
  assert.equal(t, 'Update: The law explainers were compared with the text of the…');
  assert.ok(long.startsWith(t.slice('Update: '.length, -1)));
  // An entry with its own summary is titled by it, whole, however long.
  assert.equal(updateTitle({ kind: 'Correction', text: long, summary: 'A review by three readers: what was renamed, cut and moved, and how search results changed.' }), 'Correction: A review by three readers: what was renamed, cut and moved, and how search results changed');
});

test('the real update log: newest first, and every entry id (page anchor and feed guid) is unique', async () => {
  const { updates } = await import('../src/data/updates.ts');
  const ids = updates.map((u, i) => updateId(u, i, updates.length));
  assert.equal(new Set(ids).size, ids.length, 'duplicate update id');
  for (let i = 1; i < updates.length; i++) assert.ok(updates[i - 1].date >= updates[i].date, `entry ${i} is newer than the one above it`);
  // Several entries share a date; the number after the date counts from the oldest entry in the whole log,
  // so a new entry at the top takes the next number and renumbers nothing.
  const grown = [{ date: updates[0].date }, ...updates];
  assert.deepEqual(grown.slice(1).map((u, i) => updateId(u, i + 1, grown.length)), ids);
  assert.ok(!ids.includes(updateId(grown[0], 0, grown.length)));
});
