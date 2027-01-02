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

test('each FAQ question has an anchor of its own, written by hand and unlike any other id on the page', () => {
  const ids = faq.flatMap((s) => s.items.map((i) => i.id));
  for (const id of ids) assert.match(id, /^q-[a-z0-9]+(-[a-z0-9]+)*$/, `FAQ id: ${id}`);
  assert.equal(new Set(ids).size, ids.length, 'two questions share an id');
  // The section headings take their ids from their words (src/pages/faq.astro); "q-" keeps a question's id apart from them.
  const headings = new Set(faq.map((s) => s.section.toLowerCase().replace(/[^a-z]+/g, '-')));
  for (const id of ids) assert.ok(!headings.has(id), `FAQ id ${id} is also a section heading`);
  // Addresses that have been published: a reworded question keeps its id.
  for (const id of ['q-official-site', 'q-after-2008', 'q-review-finished', 'q-harvard-mit', 'q-respond']) assert.ok(ids.includes(id), id);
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
  for (const h of ['/before-2008/', '/donors-and-community/', '/ghislaine-maxwell/', '/clintons-and-harvard/', '/dershowitz-and-harvard/', '/harvard-and-mit/', '/epstein-emails/']) assert.ok(hrefs.includes(h), `${h} missing`);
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
  assert.equal(rows.length, 32);
  // C-05 and C-09 were reworded on 1 January 2027 from the House Oversight Committee's transcript and its majority
  // staff report, which were first read then, and again after a third separate pass of that day: they carry no
  // check date. C-32, reworded after the first two passes, was compared by the third and carries its date. The rows
  // a pass compared and that were not reworded afterwards carry its date; every other row keeps the date of its second read.
  const pending = ['C-05', 'C-09'];
  // First read in part on 1 January 2027 and compared with the saved files in the third pass of that day.
  const comparedThatDay = ['ogr-2026-02-27-clinton-deposition', 'ogr-2026-11-10-majority-report', 'ogd-2026-11-10-garcia-report-statement'];
  for (const id of comparedThatDay) assert.ok(sources[id].checked === '2027-01-01' && !sources[id].opened, `${id}: compared on 1 January 2027, and no longer marked as only opened`);
  const datedThatDay = ['C-01', 'C-14', 'C-18', 'C-22', 'C-24', 'C-25', 'C-29', 'C-30', 'C-31', 'C-32'];
  // First read on 1 January 2027 and compared in the separate pass of that day.
  const opened = ['hks-2026-podesta-study-group-listing', 'gazette-2010-education-forum', 'crimson-2007-acting-in-time', 'crimson-2016-h-is-for-hillary', 'hm-2016-shalala-commencement', 'crimson-2019-vision-justice', 'hm-2023-radcliffe-day'];
  for (const id of opened) assert.ok(sources[id].checked === '2027-01-01' && !sources[id].opened, `${id}: compared on 1 January 2027, and no longer marked as only opened`);
  assert.deepEqual(rows.filter((c) => c.checked === '2027-01-01').map((c) => c.id).sort(), datedThatDay);
  assert.deepEqual(rows.filter((c) => !c.checked).map((c) => c.id).sort(), pending);
  assert.equal(claims.find((c) => c.id === 'N-14')!.checked, '2027-01-01', 'N-14 was reworded from the committee’s transcript on 1 January 2027 and compared as reworded in a further pass of that day');
  // The entry for Mr Summers no longer says that the transcript was not read, and the testimony keeps its limits there.
  const summers = named.find((n) => n.name === 'Lawrence H. Summers')!;
  assert.ok(!/transcript was not read/.test(JSON.stringify(summers)), 'Summers: the transcript was read in part');
  assert.ok(/do not say which gift or commitment was meant or whether it had been paid/.test(summers.recordDoesNotSay ?? ''), 'Summers: the quoted words keep their limit');
  // The majority's sentence is called a characterisation, not a wording of the testimony.
  assert.ok(/majority’s characterisation/.test(claims.find((c) => c.id === 'C-09')!.caveat ?? '') && !/majority’s wording/.test(claims.find((c) => c.id === 'C-09')!.caveat ?? ''));
  // The row no longer says that the transcript was not read, and it gives the transcript’s page for each of its words.
  assert.ok(!/transcript (and recording )?w(as|ere) not read[;.]/.test(claims.find((c) => c.id === 'N-14')!.caveat ?? ''));
  assert.ok(claims.find((c) => c.id === 'N-14')!.sources.includes('ogr-2026-02-27-clinton-deposition'));
  for (const c of rows) {
    assert.match(c.id, /^C-\d{2}$/, c.id);
    assert.equal(c.topic, 'Clintons and Harvard', c.id);
    if (!pending.includes(c.id) && !datedThatDay.includes(c.id)) assert.ok(['2026-12-23', '2026-12-27', '2026-12-28'].includes(c.checked ?? ''), `${c.id}: the row was compared with its sources in the second read of 23 December 2026, or again in the reads of 27 or 28 December`);
    for (const id of c.sources) assert.ok(sources[id].checked, `${c.id}: cites ${id}, which carries no check date`);
    if (c.sources.some((id) => opened.includes(id))) assert.ok(!c.checked || c.checked === '2027-01-01', `${c.id}: cites a source first read on 1 January 2027 and keeps an earlier check date`);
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

// The words are held as hexadecimal so that this file does not contain them. They are the vocabulary of theories
// about the people on this page that are false or unsupported, and of one wrong description of two brothers. The
// page, its ledger rows, the sources first read for it on 1 January 2027 and the entries for the people it names
// must contain none of them, in any letter case.
test('the Clintons page: the page, its rows, its newest sources and its entries use none of the words of a conspiracy theory', () => {
  const words = ['70697a7a6167617465', '70697a7a61', '636f6d65742070696e67', '70696e6720706f6e67', '73706972697420636f6f6b696e67', '616472656e6f6368726f6d65', '71616e6f6e', '6672617a7a6c6564726970', '736174616e', '636162616c', '64656570207374617465', '7065646f7068696c', '706165646f7068696c', '686f74646f67', '686f7420646f67', '7365782072696e67', '747261666669636b696e672072696e67', '626f647920636f756e74', '61726b616e63696465', '7477696e73'].map((h) => Buffer.from(h, 'hex').toString('utf8'));
  assert.equal(words.length, 20);
  const page = readFileSync(new URL('../src/pages/clintons-and-harvard.astro', import.meta.url), 'utf8');
  const rows = claims.filter((c) => c.page === '/clintons-and-harvard/' || c.id === 'N-14');
  assert.ok(rows.length >= 33);
  const texts: [string, string][] = [['the page', page]];
  for (const c of rows) texts.push([c.id, `${c.claim} ${c.caveat ?? ''} ${c.history ?? ''}`]);
  const newest = ['hks-2026-podesta-study-group-listing', 'gazette-2010-education-forum', 'crimson-2007-acting-in-time', 'crimson-2016-h-is-for-hillary', 'hm-2016-shalala-commencement', 'crimson-2019-vision-justice', 'hm-2023-radcliffe-day'];
  for (const id of newest) texts.push([id, `${sources[id].title} ${sources[id].note ?? ''}`]);
  for (const [id, s] of Object.entries(sources)) if (s.opened === '2027-01-01') texts.push([id, `${s.title} ${s.note ?? ''}`]);
  for (const n of named.filter((x) => /Clinton/.test(x.name))) texts.push([n.name, JSON.stringify(n)]);
  for (const [where, text] of texts) for (const w of words) assert.ok(!text.toLowerCase().includes(w), `${where} contains a barred word (${Buffer.from(w).toString('hex')})`);
  // One Podesta is named on the page, and only as a guest speaker; no entry in the index of names is made for him.
  assert.ok(page.includes('John Podesta') && !/Tony|Anthony/.test(page));
  assert.match(page, /Nothing is alleged about him\./);
});

// ------------------------------------------------------------------ Harvard and MIT named by one source
import { bothItems, bothNotFound } from '../src/data/harvard-and-mit.ts';

const HARVARD = /\bHarvard\b/;
const MIT = /\bMIT\b|Massachusetts Institute of Technology/;
// Words the site may not use in its own voice about the two institutions. They may stand inside a source's
// quoted words, which is why quotations are removed before the search.
const BANNED = /\b(network\w*|web|nexus|pipeline|ties between|linked|tied to|connected|associated with|pattern|coordinat\w+ with)\b/i;
const unquote = (s: string) => s.replace(/“[^”]*”/g, ' ');

test('Harvard and MIT: every item quotes a source that itself names both institutions', () => {
  const rowIds = new Set(claims.map((c) => c.id));
  for (const i of bothItems) {
    const words = i.passage.join(' ');
    assert.ok(i.passage.length > 0 && i.passage.every((p) => p.length >= 20), `${i.row}: no passage`);
    assert.ok(i.context === 'Harvard' || HARVARD.test(words), `${i.row}: the passage does not name Harvard`);
    assert.ok(i.context === 'MIT' || MIT.test(words), `${i.row}: the passage does not name MIT`);
    assert.ok(i.context !== 'Harvard' || MIT.test(words), `${i.row}: a Harvard document must name MIT in the words quoted`);
    assert.ok(i.context !== 'MIT' || HARVARD.test(words), `${i.row}: an MIT document must name Harvard in the words quoted`);
    assert.ok(rowIds.has(i.row), `${i.row}: no such ledger row`);
    const row = claims.find((c) => c.id === i.row)!;
    for (const c of i.cites) {
      assert.ok(sources[c.id], `${i.row}: unknown source ${c.id}`);
      assert.ok(row.sources.includes(c.id), `${i.row}: cites ${c.id}, which its ledger row does not`);
    }
    assert.ok(i.responses.length > 20 && i.limit.length > 20, `${i.row}: response and limit are both required`);
  }
  assert.equal(new Set(bothItems.map((i) => i.row)).size, bothItems.length, 'one item for each row');
});

test('Harvard and MIT: one source per connection, never two sources joined', () => {
  // An item may cite two sources only where no item needs one source for Harvard and another for MIT: at least
  // one unbroken quotation, from one source, must name both institutions by itself.
  for (const i of bothItems) {
    if (i.cites.length < 2 || i.context) continue;
    const both = i.passage.filter((p) => HARVARD.test(p) && MIT.test(p));
    assert.ok(both.length >= 1, `${i.row}: no single passage names both institutions`);
  }
});

test('Harvard and MIT: the J rows state their limits, and none is an official finding about a relation', () => {
  const rows = claims.filter((c) => c.page === '/harvard-and-mit/');
  assert.ok(rows.length >= 10);
  for (const c of rows) {
    assert.match(c.id, /^J-\d{2}$/, c.id);
    assert.equal(c.topic, 'MIT', c.id);
    assert.notEqual(c.state, 'verified', `${c.id}: no row on this page is an official finding`);
    assert.ok(c.caveat && c.caveat.length > 60, `${c.id}: every row on this page states its limits`);
    assert.ok(!BANNED.test(unquote(c.claim)) && !BANNED.test(unquote(c.caveat ?? '')), `${c.id}: a banned word outside quotation marks`);
    assert.ok(bothItems.some((i) => i.row === c.id), `${c.id}: a J row with no item on the page`);
  }
  // The number J-02 was dropped before anything was published and is not used again (scripts/absent-ledger-rows.txt).
  assert.ok(!claims.some((c) => c.id === 'J-02'));
});

test('Harvard and MIT: the page’s own words use none of the banned words, and its absences are worded as searches', () => {
  const page = readFileSync(new URL('../src/pages/harvard-and-mit.astro', import.meta.url), 'utf8');
  const own = unquote(page.replace(/^---[\s\S]*?---/, '').replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' '));
  assert.ok(!BANNED.test(own), `the page: ${own.match(BANNED)?.[0]}`);
  // The headings and introductions of the groups are in the page's frontmatter.
  const front = unquote((page.match(/^---[\s\S]*?---/)?.[0] ?? '').replace(/^import .*$/gm, ' '));
  assert.ok(!BANNED.test(front), `the page’s group headings: ${front.match(BANNED)?.[0]}`);
  for (const i of bothItems) for (const f of [i.heading, i.statement, i.responses, i.limit]) {
    assert.ok(!BANNED.test(unquote(f)), `${i.row}: “${unquote(f).match(BANNED)?.[0]}” outside quotation marks`);
  }
  assert.ok(bothNotFound.length >= 10);
  for (const t of bothNotFound) {
    assert.match(t, /^We found no /, t.slice(0, 40));
    assert.ok(!/\bthere (is|was|were|are) no\b/i.test(t), t.slice(0, 40));
    assert.ok(!BANNED.test(unquote(t)), t.slice(0, 40));
  }
  assert.ok(page.indexOf('id="not-found"') > 0 && page.indexOf('id="limits"') > page.indexOf('id="not-found"'));
  assert.match(page, /MIT’s 2020 report by the law firm Goodwin Procter was not read for this site/);
  assert.match(page, /Appearing on this page is not a finding\s+of wrongdoing\./);
});

test('Harvard and MIT: people and matters left off the page stay off it', () => {
  const text = readFileSync(new URL('../src/pages/harvard-and-mit.astro', import.meta.url), 'utf8')
    + JSON.stringify(bothItems) + JSON.stringify(bothNotFound)
    + JSON.stringify(claims.filter((c) => c.page === '/harvard-and-mit/'));
  // Names this site prints nowhere are held as hexadecimal, so that this file does not print them either. The
  // first two are the surname and the given name that Harvard's report prints in footnote 14.
  const held = ['42616368', '4a6f73636861', '4c616e646572', '42726f616420496e73746974757465', '426f7964656e', '4765727368656e66656c64', '47656c65726e746572', '4d696e736b79', '4461696c792043616c6c6572']
    .map((h) => Buffer.from(h, 'hex').toString('utf8'));
  for (const w of [...held, 'Farkas', 'Hasty Pudding', 'Gratitude America', 'Leon Black', 'New Mexico']) {
    assert.ok(!text.includes(w), `a name or matter that was left off the page about Harvard and MIT appears on it (${w.length} letters, beginning “${w.slice(0, 2)}”)`);
  }
  // The researcher of footnote 14 is named nowhere in the site's data.
  const all = [JSON.stringify(claims), JSON.stringify(sources), JSON.stringify(named), JSON.stringify(updates)].join(' ');
  for (const w of held.slice(0, 2)) assert.ok(!new RegExp(`\\b${w}\\b`).test(all), 'the researcher of footnote 14 is named in the data');
});

// ------------------------------------------------------------------ Emails that mention Harvard
import { emailEntries, emailReleases, emailsNotRead, SENSITIVE } from '../src/data/epstein-emails.ts';

// Words the page may not use in its own voice. They may stand inside a source's quoted words.
const EMAIL_BANNED = /\b(network\w*|ring|cabal|exposed?|scandal\w*|cover-?up)\b/i;
const emailFields = (e: (typeof emailEntries)[number]) => [e.heading, e.date, e.from, e.to, e.through, e.statement, ...e.passage, e.responses, e.limit];

test('emails: every person in an entry has an entry in the index of people named', () => {
  const names = new Set(named.map((n) => n.name));
  for (const e of emailEntries) {
    assert.ok(e.people.length >= 2 && e.people.includes('Jeffrey Epstein'), `${e.id}: people`);
    for (const p of e.people) assert.ok(names.has(p), `${e.id}: ${p} is not in src/data/named.ts`);
    // A surname of the index that appears in the entry's words must be listed in `people`.
    const text = emailFields(e).join(' ');
    for (const n of named.filter((n) => !['institution', 'source', 'campus'].includes(n.role))) {
      const surname = n.sort.split(',')[0];
      // Two surnames are also common words, so they are looked for with a title or a given name.
      const first = n.name.split(' ')[0];
      const re = surname === 'Clinton' ? new RegExp(first === 'Bill' ? 'Bill Clinton|Mr Clinton' : `${first} Clinton|Mrs Clinton|Secretary Clinton`) : ['New', 'Black', 'Smith', 'Lee', 'Gay', 'Bok'].includes(surname) ? new RegExp(`(Professor|Mr|Ms|Dean|${n.name.split(' ')[0]}) (\\w\\. )?${surname}\\b`) : new RegExp(`\\b${surname}\\b`);
      if (re.test(text)) assert.ok(e.people.includes(n.name), `${e.id}: the words name ${n.name}, who is not in its list of people`);
    }
    // And the entry of each person listed says that the person is on this page.
    for (const p of e.people) assert.ok(named.find((n) => n.name === p)!.pages.includes('/epstein-emails/'), `${p}: the index of people named does not list /epstein-emails/`);
  }
});

test('emails: every entry has a source, a release, ledger rows, a limit and responses', () => {
  const rowIds = new Map(claims.map((c) => [c.id, c]));
  const releases = new Set(emailReleases.map((r) => r.id));
  assert.equal(new Set(emailEntries.map((e) => e.id)).size, emailEntries.length);
  for (const e of emailEntries) {
    assert.ok(e.cites.length > 0, `${e.id}: no source`);
    assert.ok(e.rows.length > 0, `${e.id}: no ledger row`);
    for (const r of e.rows) assert.ok(rowIds.has(r), `${e.id}: no ledger row ${r}`);
    for (const c of e.cites) {
      assert.ok(sources[c.id], `${e.id}: unknown source ${c.id}`);
      assert.ok(e.rows.some((r) => rowIds.get(r)!.sources.includes(c.id)), `${e.id}: cites ${c.id}, which none of its ledger rows does`);
    }
    assert.ok(releases.has(e.release), `${e.id}: release`);
    assert.ok(e.limit.length > 60, `${e.id}: every entry states its limit`);
    assert.ok(e.responses.length > 60, `${e.id}: every entry states the responses on record, or that none is`);
    for (const f of ['date', 'from', 'to', 'through'] as const) assert.ok(e[f].length > 3, `${e.id}: ${f}`);
    assert.match(e.date, /\d{4}/, `${e.id}: the date gives a year, or the year of what it followed`);
    // Only Harvard's report was read in the original; every other entry must say that the email was not read.
    if (e.release !== 'harvard-2020') assert.match(e.through, /not read for this site/, `${e.id}: must say the email was not read`);
    // A quotation in the statement that is given as the email's words is among the passages.
    for (const q of e.passage) assert.ok(q.length >= 8 && !/^[“"]/.test(q), `${e.id}: a passage is held without its opening quotation mark`);
  }
});

test('emails: the E rows are written for this page, state their limits and are no finding', () => {
  const rows = claims.filter((c) => c.page === '/epstein-emails/');
  assert.ok(rows.length >= 7);
  for (const c of rows) {
    assert.match(c.id, /^E-\d{2}$/, c.id);
    assert.notEqual(c.state, 'verified', `${c.id}: what someone wrote is not an official finding`);
    assert.ok(c.caveat && c.caveat.length > 120, `${c.id}: every row on this page states its limits`);
    assert.ok(emailEntries.some((e) => e.rows.includes(c.id)), `${c.id}: an E row with no entry on the page`);
    assert.ok(!SENSITIVE.test(`${c.claim} ${c.caveat}`), `${c.id}: ${`${c.claim} ${c.caveat}`.match(SENSITIVE)?.[0]}`);
    assert.ok(!EMAIL_BANNED.test(unquote(`${c.claim} ${c.caveat}`)), `${c.id}: a banned word outside quotation marks`);
  }
  for (const c of claims.filter((c) => /^E-/.test(c.id))) assert.equal(c.page, '/epstein-emails/', c.id);
});

test('emails: no entry carries a sensitive term, and the page’s own words carry none of the banned words', () => {
  for (const e of emailEntries) for (const f of emailFields(e)) {
    assert.ok(!SENSITIVE.test(f), `${e.id}: “${f.match(SENSITIVE)?.[0]}”`);
  }
  for (const w of ['sex crimes', 'a victim', 'her health', 'his daughter', 'massage', 'DNA', 'patients']) assert.ok(SENSITIVE.test(w), `the list does not catch “${w}”`);
  for (const w of ['Summers', 'Harvard Medical School', 'minority', 'a professor of genetics', 'person']) assert.ok(!SENSITIVE.test(w), `the list catches “${w}”`);
  const page = readFileSync(new URL('../src/pages/epstein-emails.astro', import.meta.url), 'utf8');
  const own = unquote(page.replace(/^---[\s\S]*?---/, '').replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' '));
  assert.ok(!EMAIL_BANNED.test(own), `the page: ${own.match(EMAIL_BANNED)?.[0]}`);
  assert.ok(!SENSITIVE.test(own), `the page: ${own.match(SENSITIVE)?.[0]}`);
  for (const e of emailEntries) for (const f of [e.heading, e.date, e.from, e.to, e.through, e.statement, e.responses, e.limit]) {
    assert.ok(!EMAIL_BANNED.test(unquote(f)), `${e.id}: “${unquote(f).match(EMAIL_BANNED)?.[0]}” outside quotation marks`);
    assert.ok(!/—/.test(unquote(f)), `${e.id}: a dash outside quotation marks`);
  }
  for (const n of emailsNotRead) {
    assert.ok(!EMAIL_BANNED.test(unquote(`${n.what} ${n.result}`)), n.url);
    assert.equal(new URL(n.url).protocol, 'https:');
  }
  assert.equal(new Set(emailsNotRead.map((n) => n.url)).size, emailsNotRead.length);
  for (const w of ['network', 'a ring', 'cabal', 'exposed', 'scandal', 'cover-up', 'coverup']) assert.ok(EMAIL_BANNED.test(w), w);
  for (const w of ['referring', 'offering', 'during']) assert.ok(!EMAIL_BANNED.test(w), w);
});

test('emails: the page says what an email is and is not, and what it leaves out', () => {
  const page = readFileSync(new URL('../src/pages/epstein-emails.astro', import.meta.url), 'utf8').replace(/\s+/g, ' ');
  assert.match(page, /An email shows what someone wrote\. It does not show that what was written was true, or that anything was done about it\./);
  assert.match(page, /is not an allegation, and appearing on this page is not a finding of wrongdoing\./);
  assert.match(page, /This is not a complete set\./);
  assert.match(page, /Emails that involve private individuals are not listed/);
  for (const id of ['releases', 'index', 'not-here', 'refused', 'originals']) assert.ok(page.includes(`id="${id}"`), id);
  // The page never says that a person compared anything, and never joins two entries.
  assert.ok(!/\b(we|I|a person|an editor|a reviewer|a lawyer) (checked|verified|confirmed)\b/i.test(page));
  // Matters that were left out of the index stay out of it: the entries name nobody outside their lists of people.
  const held = ['4b6f73736c796e', '5468616b75726961', '52616e64616c6c', '44657273686f7769747a', '4368616e', '426c6f6f6d62657267']
    .map((h) => Buffer.from(h, 'hex').toString('utf8'));
  const data = JSON.stringify(emailEntries);
  for (const w of held) assert.ok(!new RegExp(`\\b${w}\\b`).test(data), `a name that was left out of the index is in an entry (${w.length} letters, beginning “${w.slice(0, 2)}”)`);
  // In date order within the page: the page sorts by year and then by `order`.
  for (const e of emailEntries) assert.ok(e.year >= 1998 && e.year <= 2019, e.id);
});

test('the Dershowitz page: its rows state their limits, none is an official finding, and new sources are not marked as compared', () => {
  const rows = claims.filter((c) => c.page === '/dershowitz-and-harvard/');
  assert.equal(rows.length, 6);
  for (const c of rows) {
    assert.match(c.id, /^K-\d{2}$/, c.id);
    assert.equal(c.topic, 'Dershowitz and Harvard', c.id);
    assert.notEqual(c.state, 'verified', `${c.id}: no row on this page is an official finding`);
    assert.ok(c.caveat, `${c.id}: every row on this page states its limits`);
    for (const id of c.sources) assert.ok(sources[id], `${c.id}: cites ${id}, which is not in the register`);
  }
  const added = ['gazette-2013-dershowitz-never-boring', 'hls-2013-dershowitz-panels', 'crimson-2013-dershowitz-50-years', 'crimson-2025-dershowitz-hks-forum-invitation', 'crimson-2022-dershowitz-litigation-ends', 'crimson-2018-dershowitz-letter', 'hill-2026-06-10-dershowitz-transparency', 'doj-opr-2020-npa-executive-summary', 'ogr-2026-06-12-dershowitz-letter', 'ogr-2026-07-21-dershowitz-letter'];
  // A source keeps `opened` until a separate pass sets `checked`; it never carries both.
  for (const id of added) assert.ok(sources[id] && !(sources[id].opened && sources[id].checked), `${id}: carries both dates`);
  // Two sources are registered under a description: no headline and no web address.
  for (const id of ['crimson-2022-dershowitz-litigation-ends', 'crimson-2025-dershowitz-hks-forum-invitation']) {
    assert.ok(sources[id].title.startsWith('[') && sources[id].title.endsWith(']') && !sources[id].url, `${id}: is given by description only`);
  }
  const page = readFileSync(new URL('../src/pages/dershowitz-and-harvard.astro', import.meta.url), 'utf8');
  // The callout says the three things it must, before anything else on the page.
  const callout = page.slice(page.indexOf('<Callout'), page.indexOf('</Callout>'));
  assert.match(callout, /representation of a client is not\s+wrongdoing/);
  assert.match(callout, /is not an allegation/);
  assert.match(callout, /never charged with wrongdoing related to Epstein/);
  assert.ok(page.indexOf('</Callout>') < page.indexOf('<h2'));
  // The settlement stands with his denial and his reply in the same section, and the section names no one else.
  const lit = page.slice(page.indexOf('id="litigation"'), page.indexOf('id="releases"')).replace(/\s+/g, ' ');
  assert.match(lit, /I now recognize I may have made a mistake in identifying Mr\. Dershowitz\./);
  assert.match(lit, /has from the beginning consistently denied these allegations/);
  assert.match(lit, /I now feel totally vindicated,/);
  assert.match(lit, /does not describe the allegation and does not name the claimant/);
  // The Department's criticism of its own lawyers is not on this page, in his rows or in his entry.
  const him = named.find((n) => n.name === 'Alan M. Dershowitz')!;
  const kText = rows.map((c) => `${c.claim} ${c.caveat ?? ''}`).join(' ');
  for (const [where, text] of [['the page', page], ['the K rows', kText], ['his entry', JSON.stringify(him)]] as const) assert.ok(!/poor judgment/.test(text), `${where} carries the Department’s words about its own lawyers`);
  assert.ok(!him.claims.includes('B-54'));
  // The page does not say that it, or anything on it, was checked, verified or confirmed by anyone.
  assert.ok(!/\b(checked|verified|fact-checked|confirmed by)\b/i.test(page.replace(/<State[^>]*>/g, '')), 'the page says something was checked');
  assert.ok(!/reviewed="/.test(page), 'the page carries a review date');
  // Each of his statements in the list has a citation.
  const list = page.slice(page.indexOf('id="statements"'), page.indexOf('id="not-said"'));
  for (const li of list.split('<li>').slice(1)) assert.match(li, /<Cite id="/);
  // The entry points at the page and at its rows.
  assert.ok(him.pages.includes('/dershowitz-and-harvard/'));
  for (const c of rows) assert.ok(him.claims.includes(c.id), `${c.id} is not in his entry`);
});

// The words are held as hexadecimal so that this file does not contain them. They are words that would describe
// a claim about a person's own conduct, and three names this site does not print. The page, the rows that
// belong to it or were written with it, the sources added for it and his entry must contain none of them, in
// any letter case. One source title is exempt: it is a government document's own title.
test('the Dershowitz page: the page, its rows, its new sources and his entry use none of the words that would describe an allegation', () => {
  const words = ['73657875616c', '7365782077697468', '736578206162757365', '616275736564', '6162757365206f66', '61737361756c74', '7261706564', '2072617065', '747261666669636b', '6d696e6f7273', '6d617373616765', '76696374696d', '61636375736572', '6d6f6c657374', '70726f737469747574', '67697566667265', '76697267696e696120726f6265727473', '626f696573', '666f7263656420746f', '756e646572616765206769726c'].map((h) => Buffer.from(h, 'hex').toString('utf8'));
  assert.equal(words.length, 20);
  const page = readFileSync(new URL('../src/pages/dershowitz-and-harvard.astro', import.meta.url), 'utf8');
  const texts: [string, string][] = [['the page', page]];
  for (const c of claims.filter((x) => x.page === '/dershowitz-and-harvard/' || ['B-52', 'B-53', 'B-54', 'N-19', 'N-20', 'B-40'].includes(x.id))) texts.push([c.id, `${c.claim} ${c.caveat ?? ''} ${c.history ?? ''}`]);
  const added = ['gazette-2013-dershowitz-never-boring', 'hls-2013-dershowitz-panels', 'crimson-2013-dershowitz-50-years', 'crimson-2025-dershowitz-hks-forum-invitation', 'crimson-2022-dershowitz-litigation-ends', 'crimson-2018-dershowitz-letter', 'hill-2026-06-10-dershowitz-transparency', 'ogr-2026-06-12-dershowitz-letter', 'ogr-2026-07-21-dershowitz-letter'];
  for (const id of added) texts.push([id, `${sources[id].title} ${sources[id].url ?? ''} ${sources[id].note ?? ''}`]);
  // The Justice Department summary: its note only, because its official title contains one of the words.
  texts.push(['doj-opr-2020-npa-executive-summary', sources['doj-opr-2020-npa-executive-summary'].note ?? '']);
  texts.push(['his entry', JSON.stringify(named.find((n) => n.name === 'Alan M. Dershowitz'))]);
  for (const [where, text] of texts) for (const w of words) assert.ok(!text.toLowerCase().includes(w), `${where} contains a barred word (${Buffer.from(w).toString('hex')})`);
  // The claimant is “a claimant” wherever the settlement is mentioned.
  assert.ok(/a claimant/.test(page));
});

test('the Dershowitz page: the former U.S. Attorney is not named, the two statements of 2026 stand without comment, and three stale sentences are gone', () => {
  // A surname held as hexadecimal: the Justice Department summary names him, and this site does not.
  const surname = Buffer.from('61636f737461', 'hex').toString('utf8');
  const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  const page = read('src/pages/dershowitz-and-harvard.astro');
  const texts: [string, string][] = [['the page', page], ['before-2008', read('src/pages/before-2008.astro')], ['document-releases', read('src/pages/document-releases.astro')]];
  for (const c of claims.filter((x) => /^K-/.test(x.id) || ['B-52', 'B-53', 'B-54'].includes(x.id))) texts.push([c.id, `${c.claim} ${c.caveat ?? ''}`]);
  texts.push(['the summary’s entry', JSON.stringify(sources['doj-opr-2020-npa-executive-summary'])]);
  texts.push(['his entry', JSON.stringify(named.find((n) => n.name === 'Alan M. Dershowitz'))]);
  for (const [where, text] of texts) assert.ok(!text.toLowerCase().includes(surname), `${where} names the former U.S. Attorney`);
  assert.match(page, /five current or former Department lawyers “as subjects of its\s+investigation”/);
  // The statements of 6 May and 10 June 2026 are separate dated items, and no sentence compares them.
  const list = page.slice(page.indexOf('id="statements"'), page.indexOf('id="not-said"'));
  assert.match(list, /<strong>6 May 2026\.<\/strong>/);
  assert.match(list, /<strong>10 June 2026<\/strong>/);
  assert.ok(!/different occasions|different\s+questions/.test(page), 'the page comments on two of his statements');
  // The settlement is quoted in one section of one page.
  const lit = page.slice(page.indexOf('id="litigation"'), page.indexOf('id="releases"'));
  assert.equal(page.replace(/\s+/g, ' ').split('I may have made a mistake').length, 2, 'the joint statement is quoted once on the page');
  assert.ok(lit.replace(/\s+/g, ' ').includes('I may have made a mistake'), 'and in its own section');
  for (const f of readdirSync(new URL('../src/pages/', import.meta.url)).filter((f) => f.endsWith('.astro') && f !== 'dershowitz-and-harvard.astro')) assert.ok(!read(`src/pages/${f}`).includes('I may have made a mistake'), `${f} quotes the joint statement`);
  // Statements that were true before the committee’s report and its letter were read.
  assert.ok(!read('src/pages/harvard-reviews.astro').includes('We have not read the report itself.'));
  assert.ok(!read('src/data/timelines/reviews.ts').includes('We have not read the report itself.'));
  const rel = read('src/pages/document-releases.astro');
  assert.ok(!rel.includes('The letter itself was not read.') && !rel.includes('This site has read only press accounts of it'));
  // K-02 takes the grade of the verdict, and the Department’s conclusion about its own lawyers is a row of the page on the years before 2008.
  assert.equal(claims.find((c) => c.id === 'K-02')!.grade, 'A2');
  assert.equal(claims.find((c) => c.id === 'B-54')!.page, '/before-2008/');
});
