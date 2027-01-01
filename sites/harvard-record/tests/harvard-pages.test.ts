/**
 * The table of what Harvard's own addresses returned (src/data/harvard-pages.ts, printed on /harvard-pages/).
 * It records an answer on a date. These tests hold it to that: every row is dated and has a status, every source
 * it names is in the register at that address, and neither the data nor the page gives a reason for an answer.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { harvardPages, hostsNotReached, hostsAnsweredLater, harvardPagesRead } from '../src/data/harvard-pages.ts';
import { sources } from '../src/data/sources.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const ANSWERS = ['returned the page', 'redirected, then returned the page', 'refused the request (403)', 'not found (404)', 'gone (410)'];
/** Words that give, or hint at, a reason for an answer, or that date a statement loosely. */
const MOTIVE = /\b(?:removed?|deleted?|deletion|taken down|took down|scrubbed|hidden|hid(?:e|ing)|purged?|quietly|still up|no longer|disappear\w*|vanish\w*|suppress\w*|censor\w*|cover(?:ed|ing)? up|now)\b/i;

test('harvard pages: every row has an address on a Harvard host, a title, a note and at least one dated reading', () => {
  assert.ok(harvardPages.length > 0);
  const seen = new Set<string>();
  for (const p of harvardPages) {
    assert.ok(!seen.has(p.url), `${p.url}: listed twice`);
    seen.add(p.url);
    const host = new URL(p.url).hostname;
    assert.equal(host, p.host, p.url);
    assert.match(host, /(^|\.)harvard\.edu$/, `${p.url}: not a Harvard host`);
    assert.ok(p.title.length > 3 && p.note.length > 20, p.url);
    assert.ok(p.readings.length > 0, `${p.url}: no reading`);
    for (const r of p.readings) {
      assert.match(r.read, /^\d{4}-\d{2}-\d{2}$/, `${p.url}: date`);
      assert.match(r.readUtc, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, `${p.url}: time`);
      // The publisher's date is the day of the request in UTC or the day before it (an evening in the United States).
      const gap = (Date.parse(r.readUtc.slice(0, 10)) - Date.parse(r.read)) / 86400000;
      assert.ok(gap === 0 || gap === 1, `${p.url}: ${r.read} and ${r.readUtc} are not the same request`);
      assert.ok(ANSWERS.includes(r.answer), `${p.url}: status “${r.answer}”`);
      assert.match(r.http, /^\d{3}(, \d{3})*$/, `${p.url}: http`);
      const codes = r.http.split(', ');
      if (r.answer === 'returned the page') assert.deepEqual(codes, ['200'], p.url);
      if (r.answer === 'redirected, then returned the page') { assert.equal(codes.at(-1), '200', p.url); assert.ok(r.finalUrl && /harvard\.edu\//.test(r.finalUrl), `${p.url}: where the redirect led`); }
      if (r.answer.startsWith('refused')) { assert.deepEqual(codes, ['403'], p.url); assert.equal(r.sha256, undefined, `${p.url}: a refusal has no hash`); }
      else if (/returned the page$/.test(r.answer)) { assert.match(r.sha256 ?? '', /^[0-9a-f]{64}$/, `${p.url}: hash`); assert.ok((r.bytes ?? 0) > 0, `${p.url}: size`); }
    }
    const dates = p.readings.map((r) => r.readUtc);
    assert.deepEqual(dates, [...dates].sort().reverse(), `${p.url}: readings are newest first`);
  }
  assert.equal(harvardPages.map((p) => p.readings[0].read).sort().at(-1), harvardPagesRead, 'harvardPagesRead is the date of the latest request');
});

test('harvard pages: every source named is in the register at that address, and every Harvard address in the register is in the table', () => {
  for (const p of harvardPages) {
    if (!p.source) continue;
    assert.ok(sources[p.source], `${p.url}: unknown source ${p.source}`);
    assert.equal(sources[p.source].url, p.url, `${p.source}: the register gives another address`);
  }
  const listed = new Set(harvardPages.map((p) => p.source));
  for (const [id, s] of Object.entries(sources)) {
    if (s.url && /(^|\.)harvard\.edu$/.test(new URL(s.url).hostname)) assert.ok(listed.has(id), `${id}: a Harvard address in the register that the table does not list`);
  }
});

test('harvard pages: a source the table records as refused is not marked as read, and one it records as returned is', () => {
  for (const p of harvardPages) {
    if (!p.source) continue;
    const s = sources[p.source];
    const refused = p.readings.every((r) => r.answer.startsWith('refused'));
    // The 2020 report was read in a copy on another site, and its entry says so.
    if (refused) assert.ok(s.copyOn || (!s.checked && !s.opened && s.unreadable), `${p.source}: refused on every request, yet marked as read`);
    else assert.ok(s.checked || s.opened, `${p.source}: returned the page, yet carries no date of reading`);
  }
});

test('harvard pages: no note, and no sentence of the page, gives a reason for an answer', () => {
  for (const p of harvardPages) {
    assert.doesNotMatch(p.note, MOTIVE, `${p.url}: the note`);
    assert.doesNotMatch(p.title, MOTIVE, `${p.url}: the title`);
    assert.doesNotMatch(p.note, /\bbecause\b|\bin order to\b|\bso that\b|\bintend\w*|\bdeliberate\w*|\bon purpose\b/i, `${p.url}: the note explains`);
  }
  for (const h of hostsNotReached) {
    assert.match(h.host, /(^|\.)harvard\.edu$/, h.host);
    assert.doesNotMatch(h.sought, MOTIVE, h.host);
  }
  assert.equal(new Set(hostsNotReached.map((h) => h.host)).size, hostsNotReached.length, 'a host is listed once');
  const page = read('src/pages/harvard-pages.astro');
  const body = page.slice(page.indexOf('<Base')).replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(body, MOTIVE, 'the page');
  assert.doesNotMatch(body, /\bdeliberate\w*|\bon purpose\b|\bintend\w*/i, 'the page');
  // The page says what the table is not, in these words.
  assert.match(body, /It is not a claim about why\./);
  assert.match(body, /A refusal is not an absence\./);
  assert.match(body, /This site draws no conclusion from a difference, a redirect or a refusal\./);
  assert.match(body, /A different hash does not mean different words/);
  // Nothing on it says who or what compared anything.
  assert.doesNotMatch(body, /human|by hand|a person (?:checked|compared|read)|\bAI\b|we (?:checked|verified)/i);
});

test('harvard pages: the table is linked from the pages that speak of sources that could not be opened', () => {
  for (const p of ['src/pages/transparency.astro', 'src/pages/status.astro', 'src/pages/sources/index.astro', 'src/layouts/Base.astro']) assert.match(read(p), /href="\/harvard-pages\/"/, p);
});

test('harvard pages: the record of the requests is kept, and agrees with the table', () => {
  for (const day of ['2026-12-29', '2026-12-30', '2027-01-01']) {
    const text = read(`docs/archive/harvard-pages-${day}.json`);
    const kept = JSON.parse(text);
    assert.equal(kept.publisher_date, day);
    const all = Object.values(kept.parts).flat() as { url?: string; sha256?: string }[];
    const hashes = new Set(all.map((e) => e.sha256).filter(Boolean));
    const urls = new Set(all.map((e) => e.url));
    for (const p of harvardPages) {
      for (const r of p.readings.filter((x) => x.read === day)) {
        assert.ok(urls.has(p.url) || urls.has(r.finalUrl), `${p.url}: not in the kept record of ${day}`);
        if (r.sha256) assert.ok(hashes.has(r.sha256), `${p.url}: its hash is not in the kept record of ${day}`);
      }
    }
    assert.doesNotMatch(text, /\/tmp\/|\/home\//, 'no path of the machine the requests ran on');
    if (day !== '2026-12-29') assert.doesNotMatch(text, MOTIVE, `${day}: the kept record gives no reason`);
  }
});

test('harvard pages: a host is in one list only, and a host that answered later has a row or says what came back', () => {
  const notReached = new Set(hostsNotReached.map((h) => h.host));
  for (const h of hostsNotReached) assert.match(h.on, /^(2026-12-(29|30)|2027-01-01)$/, h.host);
  for (const h of hostsAnsweredLater) {
    assert.match(h.host, /(^|\.)harvard\.edu$/, h.host);
    assert.ok(!notReached.has(h.host), `${h.host}: listed as not reached and as answered`);
    assert.doesNotMatch(h.answered, MOTIVE, h.host);
    assert.doesNotMatch(h.answered, /\bbecause\b|\bin order to\b|\bso that\b/i, h.host);
    if (/listed above/.test(h.answered)) assert.ok(harvardPages.some((p) => p.host === h.host), `${h.host}: no row in the table`);
  }
  // No host with a row in the table is still listed as not reached.
  for (const p of harvardPages) assert.ok(!notReached.has(p.host), `${p.host}: has a row, yet is listed as not reached`);
});
