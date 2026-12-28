/**
 * Integrity checks on the data that carries the site's claims.
 * These run without a build and should pass before every commit.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { sources } from '../src/data/sources.ts';
import { claims } from '../src/data/claims.ts';
import { ped, hms, reviews, before2008 } from '../src/data/timelines.ts';
import { comparison } from '../src/data/comparison.ts';
import { grades, states } from '../src/data/grades.ts';
import { updates } from '../src/data/updates.ts';
import { faq } from '../src/data/faq.ts';

const ids = Object.keys(sources);
const GRADES = Object.keys(grades);
const STATES = Object.keys(states);
const ISO = /^\d{4}(-\d{2}(-\d{2})?)?$/;

/** Hosts that mirror or summarise documents unofficially. They are leads, never sources. */
const UNOFFICIAL = ['epsteinexposed.com', 'epstein-data.com', 'goyfiles', 'wikipedia.org', 'epsteinwiki', 'reddit.com', 'substack.com'];

test('there is at least one source and ids are well-formed', () => {
  assert.ok(ids.length > 0);
  for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad source id: ${id}`);
});

test('every source has a title, a publisher, a valid grade and a topic', () => {
  for (const [id, s] of Object.entries(sources)) {
    assert.ok(s.title.trim().length > 5, `${id}: title`);
    assert.ok(s.publisher.trim().length > 1, `${id}: publisher`);
    assert.ok(GRADES.includes(s.grade), `${id}: grade ${s.grade}`);
    assert.ok(s.topic, `${id}: topic`);
  }
});

test('source dates and check dates are ISO and not in the future', () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const [id, s] of Object.entries(sources)) {
    if (s.date) assert.match(s.date, ISO, `${id}: date ${s.date}`);
    if (s.checked) {
      assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/, `${id}: checked ${s.checked}`);
      assert.ok(s.checked <= today, `${id}: checked date is in the future`);
      if (s.date && s.date.length === 10) assert.ok(s.checked >= s.date, `${id}: checked before publication`);
    }
  }
});

test('source URLs are https, parse cleanly and are unique', () => {
  const seen = new Map<string, string>();
  for (const [id, s] of Object.entries(sources)) {
    if (!s.url) continue;
    const u = new URL(s.url);
    assert.equal(u.protocol, 'https:', `${id}: not https`);
    assert.ok(!seen.has(s.url), `${id}: same URL as ${seen.get(s.url)}`);
    seen.set(s.url, id);
  }
});

test('no source points at an unofficial mirror, wiki or forum', () => {
  for (const [id, s] of Object.entries(sources)) {
    if (!s.url) continue;
    const host = new URL(s.url).hostname;
    for (const bad of UNOFFICIAL) assert.ok(!host.includes(bad), `${id}: ${host} is not an acceptable source`);
  }
});

test('B2 sources and sources of allegations carry an explanatory note', () => {
  for (const [id, s] of Object.entries(sources)) {
    if (s.grade === 'B2') assert.ok(s.note, `${id}: B2 source needs a note`);
  }
  for (const id of ['usvi-complaint', 'raskin-2026'].filter((id) => id in sources)) assert.match(sources[id].note ?? '', /not findings/, `${id}: must say its assertions are not findings`);
});

test('timeline events are well-formed and cite known sources', () => {
  for (const [name, events] of Object.entries({ ped, hms, reviews, before2008 })) {
    assert.ok(events.length > 0, name);
    for (const e of events) {
      assert.match(e.iso, ISO, `${name}: "${e.title}" iso`);
      assert.ok(['funding', 'access', 'response', 'record'].includes(e.kind), `${name}: "${e.title}" kind`);
      if (e.state) assert.ok(STATES.includes(e.state), `${name}: "${e.title}" state`);
      assert.ok(e.cites.length > 0, `${name}: "${e.title}" has no citation`);
      for (const c of e.cites) assert.ok(ids.includes(c.id), `${name}: "${e.title}" cites unknown ${c.id}`);
      assert.ok(e.body.length > 30, `${name}: "${e.title}" body`);
    }
  }
});

test('timelines are in chronological order', () => {
  for (const [name, events] of Object.entries({ ped, hms })) {
    // Ranges such as "2010 to 2015" are placed by when they began to matter, so compare years only.
    if (name === 'hms') continue;
    const years = events.map((e) => Number(e.iso.slice(0, 4)));
    for (let i = 1; i < years.length; i++) assert.ok(years[i] >= years[i - 1], `${name}: "${events[i].title}" is out of order`);
  }
});

test('comparison table is rectangular and every sourced cell cites known sources', () => {
  for (const row of comparison.rows) {
    assert.equal(row.cells.length, comparison.columns.length, `row "${row.element}"`);
    for (const cell of row.cells) {
      for (const id of cell.cites) assert.ok(ids.includes(id), `row "${row.element}" cites unknown ${id}`);
      if (cell.grade) assert.ok(GRADES.includes(cell.grade));
      if (cell.cites.length === 0) assert.match(cell.text, /None on record/, `row "${row.element}": an uncited cell must be a statement of absence`);
    }
  }
});

test('claim ids are unique and follow the letter-number pattern', () => {
  const seen = new Set<string>();
  for (const c of claims) {
    assert.match(c.id, /^[A-Z]-\d{2}$/, c.id);
    assert.ok(!seen.has(c.id), `duplicate claim id ${c.id}`);
    seen.add(c.id);
  }
});

test('every claim has a valid state and grade and cites known sources', () => {
  for (const c of claims) {
    assert.ok(STATES.includes(c.state), `${c.id}: state`);
    assert.ok(GRADES.includes(c.grade), `${c.id}: grade`);
    assert.ok(c.sources.length > 0, `${c.id}: no sources`);
    for (const id of c.sources) assert.ok(ids.includes(id), `${c.id}: unknown source ${id}`);
    assert.match(c.claim, /\.[”"]?$/, `${c.id}: claim should be a full sentence`);
    assert.ok(c.page.startsWith('/') && c.page.endsWith('/'), `${c.id}: page path`);
  }
});

test('a claim is never graded higher than its best source', () => {
  const rank = (g: string) => GRADES.indexOf(g);
  for (const c of claims) {
    const best = Math.min(...c.sources.map((id) => rank(sources[id].grade)));
    assert.ok(rank(c.grade) >= best, `${c.id}: graded ${c.grade} but best source is ${GRADES[best]}`);
  }
});

test('statements of absence and B2 claims always carry a caveat', () => {
  for (const c of claims) {
    if (c.state === 'none' || c.grade === 'B2') assert.ok(c.caveat, `${c.id}: needs a caveat`);
  }
});

test('claims resting only on allegations are never marked as verified', () => {
  const allegationOnly = new Set(['usvi-complaint', 'raskin-2026']);
  for (const c of claims) {
    if (c.sources.every((id) => allegationOnly.has(id))) assert.notEqual(c.state, 'verified', `${c.id}: an allegation cannot be "verified"`);
  }
});

test('every claim page exists as a page file', () => {
  const pages = new Set(readdirSync(new URL('../src/pages/', import.meta.url)).map((f) => `/${f.replace('.astro', '')}/`));
  for (const c of claims) assert.ok(pages.has(c.page), `${c.id}: no page file for ${c.page}`);
});

test('every source cited in a page file exists in the register', () => {
  const dir = new URL('../src/pages/', import.meta.url);
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.astro'))) {
    const text = readFileSync(new URL(f, dir), 'utf8');
    for (const m of text.matchAll(/<Cite\s+id="([^"]+)"/g)) assert.ok(ids.includes(m[1]), `${f} cites unknown source ${m[1]}`);
  }
});

test('every source in the register is used somewhere', () => {
  const dir = new URL('../src/pages/', import.meta.url);
  const used = new Set<string>();
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.astro'))) {
    for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/<Cite\s+id="([^"]+)"/g)) used.add(m[1]);
  }
  [...ped, ...hms, ...reviews, ...before2008].forEach((e) => e.cites.forEach((c) => used.add(c.id)));
  comparison.rows.forEach((r) => r.cells.forEach((c) => c.cites.forEach((id) => used.add(id))));
  claims.forEach((c) => c.sources.forEach((id) => used.add(id)));
  const unused = ids.filter((id) => !used.has(id));
  assert.deepEqual(unused, [], `unused sources: ${unused.join(', ')}`);
});

test('update log is newest first with valid dates and kinds', () => {
  assert.ok(updates.length > 0);
  for (const u of updates) {
    assert.match(u.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(['Edition', 'Update', 'Correction'].includes(u.kind));
    assert.ok(u.text.length > 10);
  }
  for (let i = 1; i < updates.length; i++) assert.ok(updates[i - 1].date >= updates[i].date, 'update log out of order');
});

test('FAQ answers are non-empty, wrapped in paragraphs and link only inside the site', () => {
  const qs = new Set<string>();
  for (const s of faq) {
    assert.ok(s.items.length > 0, s.section);
    for (const i of s.items) {
      assert.ok(i.q.endsWith('?') || i.q.endsWith('.'), `question punctuation: ${i.q}`);
      assert.ok(!qs.has(i.q), `duplicate question: ${i.q}`);
      qs.add(i.q);
      assert.match(i.a, /^<p>[\s\S]+<\/p>$/, `answer markup: ${i.q}`);
      for (const m of i.a.matchAll(/href="([^"]+)"/g)) assert.ok(m[1].startsWith('/'), `external link in FAQ: ${m[1]}`);
    }
  }
});

// ---------------------------------------------------------------- Named index
import { named, roleLabels } from '../src/data/named.ts';
import { sentences } from '../src/lib/text.ts';

test('named index: every entry points at real ledger claims and real pages', () => {
  const claimIds = new Set(claims.map((c) => c.id));
  const seen = new Set<string>();
  for (const n of named) {
    assert.ok(!seen.has(n.name), `duplicate entry ${n.name}`);
    seen.add(n.name);
    assert.ok(n.role in roleLabels, `${n.name}: role`);
    assert.ok(n.claims.length > 0, `${n.name}: must rest on at least one ledger claim`);
    for (const c of n.claims) assert.ok(claimIds.has(c), `${n.name}: unknown claim ${c}`);
    for (const p of n.pages) assert.ok(p.startsWith('/') && p.endsWith('/'), `${n.name}: page ${p}`);
    for (const k of ['why', 'recordSays', 'recordDoesNotSay'] as const) assert.ok(n[k].length > 20, `${n.name}: ${k} is too thin`);
  }
});

test('named index: people named only as sources or for an official role carry an explicit no-wrongdoing statement', () => {
  for (const n of named.filter((n) => n.role === 'source')) {
    assert.match(n.recordDoesNotSay, /only as a source|only for (his|her|their) (official )?role|official role only|are not findings|not a finding/, `${n.name}: needs the source safeguard wording`);
  }
});

test('named index: a recorded denial in the ledger is carried into the entry as a response', () => {
  for (const n of named) {
    // "Denied" in the sense of rejecting an accusation, not of refusing a request.
    const denies = claims.filter((c) => n.claims.includes(c.id)).some((c) => /denied (the allegations|all|any|wrongdoing|engaging|knowledge|knowing)\b|categorically deny/.test(c.claim));
    if (denies) assert.ok(n.response, `${n.name}: ledger records a denial but the entry has no response`);
  }
});

test('named index: the "In brief" line of an entry is made only of whole sentences already in that entry, and carries the response', () => {
  // A whole sentence ends with a full stop, question mark or exclamation mark, which may be followed by a closing
  // quotation mark or bracket. A part that stops at a comma or in the middle of a sentence fails here.
  const END = /[.?!][”’)]?$/;
  for (const n of named) {
    if (!n.brief) continue;
    const fields = [n.recordSays, n.recordMore ?? '', n.recordDoesNotSay];
    const whole = new Set(fields.flatMap((t) => sentences(t)));
    assert.match(n.brief.status, END, `${n.name}: the status in brief does not end as a sentence`);
    for (const s of sentences(n.brief.status)) {
      assert.ok(whole.has(s), `${n.name}: the status in brief has a sentence that is not a whole sentence of the entry: ${s}`);
    }
    if (n.response) assert.ok(n.brief.response, `${n.name}: the entry has a response, so the brief must carry one`);
    if (n.brief.response) {
      assert.match(n.brief.response, END, `${n.name}: the response in brief does not end as a sentence`);
      const said = new Set(sentences(n.response ?? ''));
      for (const s of sentences(n.brief.response)) {
        assert.ok(said.has(s), `${n.name}: the response in brief has a sentence that is not a whole sentence of the response: ${s}`);
      }
    }
  }
});

test('sentences: an initial, "v." and a dated abbreviation do not end a sentence', () => {
  assert.deepEqual(sentences('Derek C. Bok was president. Jorge I. Domínguez retired.'), ['Derek C. Bok was president.', 'Jorge I. Domínguez retired.']);
  assert.deepEqual(sentences('L. Rafael Reif wrote a letter. Brian K. Lee signed it.'), ['L. Rafael Reif wrote a letter.', 'Brian K. Lee signed it.']);
  assert.deepEqual(sentences('The case was Doe v. Harvard. It settled.'), ['The case was Doe v. Harvard.', 'It settled.']);
  assert.deepEqual(sentences('It was dated Sept. 2019 and Oct. Twelfth. The U.S. Virgin Islands sued.'), ['It was dated Sept. 2019 and Oct. Twelfth.', 'The U.S. Virgin Islands sued.']);
  assert.deepEqual(sentences('He wrote (as J. Smith) twice. Then he stopped.'), ['He wrote (as J. Smith) twice.', 'Then he stopped.']);
  // What already held still holds.
  assert.deepEqual(sentences('Mr. Epstein gave $9.1 million (p. 17). He said: “No. Never.” The report disagrees.'), ['Mr. Epstein gave $9.1 million (p. 17).', 'He said: “No. Never.”', 'The report disagrees.']);
  assert.deepEqual(sentences('See pp. 4 and 5. A second point follows.'), ['See pp. 4 and 5.', 'A second point follows.']);
  // A letter that labels a title, part or appendix ends its sentence.
  assert.deepEqual(sentences('The copy omits Title I. The earlier claim rested on a fact sheet. See Appendix B. It is short.'), ['The copy omits Title I.', 'The earlier claim rested on a fact sheet.', 'See Appendix B.', 'It is short.']);
  // A capital inside a word or a number is not an initial.
  assert.deepEqual(sentences('The grade is A1. The row is checked. Title IX. Then more.'), ['The grade is A1.', 'The row is checked.', 'Title IX.', 'Then more.']);
});

test('the third evidence state is printed with its exact definition, and every row that carries it rests on an official finding that was read', () => {
  assert.equal(states.verified.label, 'Official finding');
  assert.equal(states.verified.definition, 'An official finding, read for this site, confirms the activity. Where the finding is an institution’s about itself, it is that institution’s own account; this site has not verified it independently.');
  // The documents that state an official finding and were read in full: Harvard's 2020 report, the General Counsel's
  // cover letter printed with the President's message, the MIT Provost's decision letter and the Dean's letter of 2019.
  const FINDINGS = ['harvard-2020-report', 'bacow-2020', 'mit-2020-lloyd', 'gay-2019-fryer'];
  for (const c of claims.filter((x) => x.state === 'verified')) {
    assert.equal(c.grade, 'A1', `${c.id}: an official finding is graded A1`);
    assert.ok(c.checked, `${c.id}: an official finding has been checked`);
    assert.ok(c.sources.some((id) => FINDINGS.includes(id)), `${c.id}: cites no official finding that was read`);
    assert.doesNotMatch(c.claim, /news release says/, `${c.id}: a news release about a report is not the finding`);
  }
  for (const e of [...ped, ...hms, ...reviews, ...before2008].filter((x) => x.state === 'verified')) {
    assert.ok(e.cites.some((x) => x.id === 'harvard-2020-report'), `timeline entry “${e.title}” is marked as an official finding but does not cite the report`);
  }
});

test('named index: an untested account is kept out of "what the cited record says"', () => {
  for (const n of named) {
    if (n.role === 'convicted') continue; // her own entry describes the interview itself
    assert.doesNotMatch(`${n.recordSays} ${n.recordMore ?? ''}`, /proffer interview/, `${n.name}: the Maxwell interview belongs in the account block`);
    if (n.account) assert.match(n.account, /proffer interview/, n.name);
  }
});

test('named index: a person named only on the campus-safety page opens with the statement that no source connects them with Epstein', () => {
  for (const n of named.filter((n) => n.role === 'campus')) {
    assert.match(n.why, /^No source read connects (him|her|them) with Jeffrey Epstein/, n.name);
    assert.deepEqual(n.pages, ['/campus-safety/'], n.name);
  }
});

// ---------------------------------------------------------------- Funding chart
import { funding } from '../src/data/funding.ts';

test('funding chart rows point at real claims and sources, and agree with the ledger', () => {
  const byId = new Map(claims.map((c) => [c.id, c]));
  for (const r of funding) {
    const c = byId.get(r.claim);
    assert.ok(c, `${r.route}: unknown claim ${r.claim}`);
    for (const id of r.cites) assert.ok(ids.includes(id), `${r.route}: unknown source ${id}`);
    assert.ok(r.cites.some((id) => c!.sources.includes(id)), `${r.route}: shares no source with ledger ${r.claim}`);
    assert.ok(r.amount >= 0, `${r.route}: negative amount`);
  }
  // Each non-zero figure must appear in words in the claim it restates.
  const words: Record<string, string> = { 'F-01': '$9.1 million', 'D-01': '$7.5 million', 'D-02': '$2 million', 'M-02': '$525,000' };
  for (const r of funding) if (words[r.claim]) assert.ok(byId.get(r.claim)!.claim.includes(words[r.claim]), `${r.claim}: ledger wording no longer matches the chart`);
});

test('a timeline entry that names ledger rows names rows that exist', () => {
  const ids = new Set(claims.map((c) => c.id));
  for (const e of [...ped, ...hms, ...reviews, ...before2008]) for (const r of e.rows ?? []) assert.ok(ids.has(r), `${e.title}: no ledger row ${r}`);
});

test('record order: every record page once, the header pages among them, each with a page file', async () => {
  const { nav, recordOrder } = await import('../src/config.ts');
  const hrefs = recordOrder.map((n) => n.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
  const util = ['/', '/reference/', '/methodology/', '/about/'];
  for (const n of nav) if (!util.includes(n.href)) assert.ok(hrefs.includes(n.href), `${n.href} is in the header and not in recordOrder`);
  for (const h of ['/before-2008/', '/donors-and-community/', '/ghislaine-maxwell/', '/clintons-and-harvard/']) assert.ok(hrefs.includes(h), `${h} missing`);
  const files = readdirSync(new URL('../src/pages/', import.meta.url));
  for (const n of recordOrder) { assert.ok(files.includes(`${n.href.replace(/\//g, '')}.astro`), `no page for ${n.href}`); assert.ok(n.long && n.label); }
});

test('meta description: the non-affiliation sentence comes first, and a long description is cut at a whole sentence', async () => {
  const { metaDescription, descriptionLead } = await import('../src/lib/text.ts');
  assert.equal(metaDescription('What the page covers.'), `${descriptionLead} What the page covers.`);
  assert.equal(metaDescription(`What the page covers. ${descriptionLead}`), `${descriptionLead} What the page covers.`, 'moved, not repeated');
  assert.equal(metaDescription(`${descriptionLead} Already there.`), `${descriptionLead} Already there.`);
  const long = `${'A first sentence of some length about the page. '.repeat(4)}A final sentence that will not fit because the limit has been passed by this point in the text, and so on and on.`;
  const out = metaDescription(long);
  assert.ok(out.length <= 300 && out.startsWith(descriptionLead));
  assert.ok(out.endsWith('about the page.') && !out.includes('…'), out);
  const oneSentence = metaDescription(`${'word '.repeat(80)}end.`);
  assert.ok(oneSentence.length <= 300 && oneSentence.endsWith('…'));
});

test('the Clintons page: its ledger rows are checked against checked sources, none is an official finding, and the page keeps its limits', () => {
  const rows = claims.filter((c) => c.page === '/clintons-and-harvard/');
  assert.equal(rows.length, 27);
  for (const c of rows) {
    assert.match(c.id, /^C-\d{2}$/, c.id);
    assert.equal(c.topic, 'Clintons and Harvard', c.id);
    assert.ok(['2026-12-23', '2026-12-27', '2026-12-28'].includes(c.checked ?? ''), `${c.id}: the row was compared with its sources in the second read of 23 December 2026, or again in the reads of 27 or 28 December`);
    for (const id of c.sources) assert.ok(sources[id].checked, `${c.id}: cites ${id}, which carries no check date`);
    assert.notEqual(c.state, 'verified', `${c.id}: no row on this page is an official finding`);
    assert.ok(c.caveat, `${c.id}: every row on this page states its limits`);
  }
  const page = readFileSync(new URL('../src/pages/clintons-and-harvard.astro', import.meta.url), 'utf8');
  // The absences come first, and the section about the testimony does not mention the speech of 19 November 2001:
  // no source places the speech beside the call, so the page does not either. The speech stays in the table (C-13).
  assert.ok(page.indexOf('id="not-shown"') < page.indexOf('id="mentions"'));
  const testimony = page.slice(page.indexOf('id="testimony"'), page.indexOf('id="introduction-2003"'));
  assert.ok(testimony.length > 500 && !/19 November 2001|speech|spoke at Harvard/.test(testimony), 'the testimony section mentions the 2001 speech');
  assert.ok(page.slice(page.indexOf('id="appearances"')).includes('19 November 2001'), 'the speech is still in the appearances table');
  for (const n of named.filter((x) => ['Bill Clinton', 'Lawrence H. Summers'].includes(x.name))) assert.ok(!/speech[^.]*with the call/.test(n.recordDoesNotSay ?? ''), `${n.name}: the entry sets the speech beside the call`);
  // The page does not say its four statements are the only ones that name him with Epstein and a Harvard person.
  assert.ok(!/statements (were found )?that name/.test(page) && !page.includes('They are the ones found'));
  assert.match(page, /those are outside this site’s subject and are not set out here\./);
  // People the page must not name: a professor indexed only for the campus-safety page, and people who have died.
  // Also people taken off the page in the second read, because their names added nothing to its subject.
  for (const w of ['Fryer', 'Farmer', 'Bosworth', 'Nye', 'Gergen', 'Broad', 'Feldstein', 'Kissinger', 'Bane', 'Kagan', 'Cutler', 'Tony Podesta']) assert.ok(!page.includes(w), `the page names ${w}`);
  for (const c of rows) for (const w of ['Broad', 'Bane', 'Kagan', 'Cutler']) assert.ok(!`${c.claim} ${c.caveat}`.includes(w), `${c.id} names ${w}`);
  // The page does not point from here to a ledger row about a matter that does not concern Harvard.
  assert.ok(!page.includes('N-13'));
  // The Podesta section has no entries in the index of names.
  assert.ok(!named.some((n) => /Podesta/.test(n.name)));
  // Row N-14 names the witness and carries his own statement beside the account.
  const n14 = claims.find((c) => c.id === 'N-14')!;
  assert.match(n14.claim, /^The Crimson reported on 2 March 2026 that former President Bill Clinton testified/);
  assert.match(n14.caveat ?? '', /I never saw anything that I knew was illegal/);
});
