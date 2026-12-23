import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvCell, toCsv, xmlEscape, bibEscape, toBibtex, rssDate, updateId, updateTitle, claimsCsv, claimCsvCells, CLAIMS_CSV_HEADER, PENDING_LABEL } from '../src/lib/export.ts';
import { claims } from '../src/data/claims.ts';
import { states } from '../src/data/grades.ts';

test('claims.csv: the first nine columns are unchanged, and a pending row is exported as the site shows it', () => {
  assert.deepEqual(CLAIMS_CSV_HEADER.slice(0, 9), ['id', 'topic', 'claim', 'state', 'grade', 'sources', 'caveat', 'page', 'checked']);
  assert.deepEqual(CLAIMS_CSV_HEADER.slice(9), ['gradeNote', 'pending', 'stateShown']);
  const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
  const col = (name: string) => CLAIMS_CSV_HEADER.indexOf(name);
  for (const c of claims) {
    const cells = claimCsvCells(c, labels);
    assert.equal(cells.length, CLAIMS_CSV_HEADER.length);
    assert.equal(cells[col('gradeNote')], c.gradeNote ?? '');
    if (c.checked) {
      assert.equal(cells[col('pending')], 'false');
      assert.equal(cells[col('stateShown')], states[c.state].label);
      assert.equal(cells[col('checked')], c.checked);
    } else {
      assert.equal(cells[col('pending')], 'true');
      assert.equal(cells[col('stateShown')], PENDING_LABEL, `${c.id}: a pending row is shown as “Not yet checked”`);
      assert.equal(cells[col('checked')], 'pending');
    }
  }
  assert.ok(claims.some((c) => !c.checked) && claims.some((c) => c.gradeNote), 'the ledger has pending rows and rows with a grade note to export');
  const out = claimsCsv(claims.slice(0, 3), labels);
  assert.equal(out.split('\r\n')[0], CLAIMS_CSV_HEADER.join(','));
  assert.equal(PENDING_LABEL, 'Not yet checked');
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
  assert.match(out, /note = \{Reliability grade A1\}/);
  assert.doesNotMatch(out, /author/);
  assert.match(out, /\n\}$/);
});

test('toBibtex joins multiple authors with "and"', () => {
  const out = toBibtex('x', { title: 'T', publisher: 'P', author: 'Ann One, Bob Two and Cy Three', grade: 'A2' });
  assert.match(out, /author = \{Ann One and Bob Two and Cy Three\}/);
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
