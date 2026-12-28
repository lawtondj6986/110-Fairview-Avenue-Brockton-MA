/**
 * Rules worked out from the data and printed by the templates: the standard "no published response" line on
 * /named/, the "Second-hand" marker beside a B2 row, the order of ledger references in an entry's "Where" list,
 * and the "listed, not read" label beside a source that a row lists but that was not read.
 * These run without a build.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { named } from '../src/data/named.ts';
import { claims } from '../src/data/claims.ts';
import { sources } from '../src/data/sources.ts';
import { responseSearchedLine } from '../src/lib/named-response.ts';
import { isSecondHand, isUnread, secondHandLabel, sortRowIds, SECOND_HAND, SECOND_HAND_IN_PART, NOT_READ } from '../src/lib/rows.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

// ---- 1. The response line on /named/

test('named index: every entry has a response, a dated search for one, or a stated reason for printing no line, and only one of the three', () => {
  for (const n of named) {
    const have = [n.response, n.responseSearched, n.noResponseLine].filter(Boolean).length;
    assert.equal(have, 1, `${n.name}: needs exactly one of response, responseSearched, noResponseLine`);
    if (n.responseSearched) {
      assert.match(n.responseSearched, ISO_DAY, `${n.name}: responseSearched must be a full ISO date`);
      assert.ok(n.responseSearched <= new Date().toISOString().slice(0, 10), `${n.name}: responseSearched is in the future`);
    }
  }
});

test('named index: the standard line is made from the date, is the same for every entry, and never replaces a response', () => {
  assert.equal(
    responseSearchedLine({ responseSearched: '2026-12-28' }),
    'No published response was found in the pages read for this site, which were searched for one on 28 December 2026.',
  );
  assert.equal(responseSearchedLine({}), null);
  assert.equal(responseSearchedLine({ response: 'He said so.', responseSearched: '2026-12-28' }), null);
  for (const n of named) {
    if (n.response) assert.equal(responseSearchedLine(n), null, n.name);
    if (n.noResponseLine) assert.equal(responseSearchedLine(n), null, n.name);
  }
  // The line is never typed into an entry.
  const text = read('src/data/named.ts');
  assert.ok(!/No published response was found/.test(text), 'the standard line must not be written by hand in named.ts');
});

test('named index: an entry named only as a source or for an official role prints no “no response” line, and the reason given matches the entry', () => {
  const roleOnly = /Named for an official role only\. No finding or allegation on this site concerns/;
  const sourceOnly = /appears only as a source/;
  for (const n of named) {
    if (n.response) continue;
    const says = n.recordDoesNotSay;
    if (roleOnly.test(says) || sourceOnly.test(says)) {
      assert.equal(n.responseSearched, undefined, `${n.name}: an entry with nothing to answer carries no search line`);
    }
    if (n.noResponseLine === 'official-role') assert.match(says, roleOnly, `${n.name}: “official-role” needs the entry’s own statement`);
    if (n.noResponseLine === 'stated-in-entry') assert.match(says, /statement/, `${n.name}: “stated-in-entry” needs the statement in the entry`);
  }
});

test('named index: no line about a death is printed, and the entry for Jeffrey Epstein prints no response line', () => {
  const e = named.find((n) => n.name === 'Jeffrey Epstein')!;
  assert.equal(e.response, undefined);
  assert.equal(responseSearchedLine(e), null);
  assert.equal(e.noResponseLine, 'not-searched');
  assert.match(e.recordSays, /Died in August 2019/);
});

test('/named/ prints the response, or else the standard line, through the library and sorts the ledger references', () => {
  const page = read('src/pages/named.astro');
  assert.match(page, /\{n\.response && <div class="nx-resp">/);
  assert.match(page, /responseSearchedLine\(n\) && <div class="nx-resp nx-resp-none"><dt>Response<\/dt>/);
  assert.match(page, /sortRowIds\(n\.claims\)\.map/);
  assert.ok(!/\bn\.claims\.map/.test(page), 'the “Where” list must go through sortRowIds');
});

// ---- 2. Second-hand

test('second-hand: the marker is worked out from the grade, and every B2 row says in its own words that it is second-hand', () => {
  assert.equal(SECOND_HAND, 'Second-hand');
  assert.deepEqual((['A1', 'A2', 'B1', 'B2'] as const).map(isSecondHand), [false, false, false, true]);
  const b2 = claims.filter((c) => c.grade === 'B2');
  assert.ok(b2.length > 0);
  for (const c of b2) assert.match(c.claim, /^Second-hand\b/, `${c.id}: a B2 row opens with “Second-hand”`);
  for (const c of b2) assert.equal(secondHandLabel(c), SECOND_HAND, c.id);
  // A row with a higher grade that opens its claim or its limits with “Second-hand” is marked as second-hand in part.
  const part = claims.filter((c) => secondHandLabel(c) === SECOND_HAND_IN_PART);
  for (const c of part) {
    assert.notEqual(c.grade, 'B2', c.id);
    assert.match(`${c.claim} ${c.caveat ?? ''}`, /Second-hand as to /, `${c.id}: a row marked “in part” says what it is second-hand as to`);
  }
  for (const c of claims) {
    const opens = /^Second-hand\b/.test(c.claim) || /^Second-hand\b/.test(c.caveat ?? '');
    assert.equal(secondHandLabel(c) !== null, c.grade === 'B2' || opens, c.id);
  }
  assert.equal(secondHandLabel({ grade: 'A2', claim: 'He said so.', caveat: 'His own words.' }), null);
  assert.equal(secondHandLabel({ grade: 'A2', claim: 'The Crimson reported it.', caveat: 'Second-hand as to the Journal.' }), SECOND_HAND_IN_PART);
});

test('second-hand: the badge components print the marker for a B2 row, and no record page types a B2 badge without `row`', () => {
  const grade = read('src/components/Grade.astro');
  assert.match(grade, /const marker = tag \?\? \(row && isSecondHand\(g\) \? SECOND_HAND : null\);/);
  assert.match(grade, /marker && .*<span class="grade-tag">\{marker\}<\/span>/);
  const state = read('src/components/State.astro');
  assert.match(state, /secondHandLabel\(claims\.find\(\(c\) => c\.id === id\)!\)/);
  assert.match(state, /marker && .*<span class="grade-tag">\{marker\}<\/span>/);
  assert.match(read('src/pages/ledger.astro'), /<Grade g=\{c\.grade\} tag=\{secondHandLabel\(c\)\} \/>/);
  assert.match(read('src/pages/briefing.astro'), /<State s=\{c\.state\} pending=\{!c\.checked\} tag=\{secondHandLabel\(c\)\} \/>/);
  assert.match(read('src/pages/sources/[id].astro'), /<State s=\{c\.state\} pending=\{!c\.checked\} tag=\{secondHandLabel\(c\)\} \/>/);
  const dir = new URL('../src/pages/', import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.astro'))) {
    const text = readFileSync(new URL(f, dir), 'utf8');
    for (const m of text.matchAll(/<Grade g="B2"([^>]*)\/>/g)) assert.match(m[1], /\brow\b/, `${f}: a typed B2 badge needs the “row” attribute`);
  }
  // The marker is styled once, with the broken rule of the B2 badge.
  assert.match(read('src/styles/global.css'), /\.grade-tag \{[^}]*border: 1px dashed var\(--muted\)/);
});

// ---- 5. Row order

test('ledger references sort by series letter, then by number', () => {
  assert.deepEqual(sortRowIds(['X-10', 'B-2', 'X-9', 'B-10', 'A-21', 'N-30', 'N-29', 'B-01']), ['A-21', 'B-01', 'B-2', 'B-10', 'N-29', 'N-30', 'X-9', 'X-10']);
  const given = ['D-06', 'D-01', 'D-16', 'D-04', 'D-07', 'D-10'];
  const copy = [...given];
  assert.deepEqual(sortRowIds(given), ['D-01', 'D-04', 'D-06', 'D-07', 'D-10', 'D-16']);
  assert.deepEqual(given, copy, 'the list in the data is left as it is');
  for (const n of named) {
    const s = sortRowIds(n.claims);
    assert.deepEqual([...s].sort(), [...n.claims].sort(), `${n.name}: sorting must keep every reference`);
    for (let i = 1; i < s.length; i++) {
      const [a, b] = [s[i - 1], s[i]].map((id) => [id.split('-')[0], Number(id.split('-')[1])] as const);
      assert.ok(a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]), `${n.name}: ${s[i - 1]} before ${s[i]}`);
    }
  }
});

// ---- 6. Sources a row lists but that were not read

test('a source with no check date is labelled “listed, not read” where the ledger cites it, and its own page does not say a row rests on it', () => {
  assert.equal(NOT_READ, 'listed, not read');
  assert.equal(isUnread({}), true);
  assert.equal(isUnread({ checked: '2026-12-28' }), false);
  // A source that was read, but not yet checked in a separate pass, is not called unread. No source carries both dates.
  assert.equal(isUnread({ opened: '2026-12-28' }), false);
  for (const [id, s] of Object.entries(sources)) assert.ok(!(s.checked && s.opened), `${id}: carries both an opened and a checked date`);
  const ledger = read('src/pages/ledger.astro');
  assert.match(ledger, /isUnread\(src\) \? <span class="lg-s">\{link\} <span class="lg-unread">\{NOT_READ\}<\/span><\/span> : link/);
  const page = read('src/pages/sources/[id].astro');
  assert.match(page, /isUnread\(s\) \? 'Claims that list it' : 'Claims that rest on it'/);
  assert.match(page, /This source was not read for this site\./);
});

test('row S-01 lists the two documents that were not read, and they are the unread sources it cites', () => {
  const row = claims.find((c) => c.id === 'S-01')!;
  const unread = row.sources.filter((id) => isUnread(sources[id]));
  assert.deepEqual(unread, ['ocr-2014-letter', 'ocr-2014-agreement']);
  assert.match(row.caveat!, /listed as not read and nothing is taken from them/);
  // A row may list an unread source only if it says so, and never rests on unread sources alone.
  for (const c of claims) {
    const u = c.sources.filter((id) => isUnread(sources[id]));
    if (!u.length) continue;
    assert.ok(u.length < c.sources.length, `${c.id}: rests only on sources that were not read`);
    assert.match(c.caveat ?? '', /not read/, `${c.id}: lists an unread source without saying so`);
    assert.notEqual(sources[c.sources[0]].checked, undefined, `${c.id}: the first source listed must be one that was read`);
  }
});
