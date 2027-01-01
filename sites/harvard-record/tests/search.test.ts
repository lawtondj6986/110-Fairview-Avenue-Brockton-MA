import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildIndex, prepare, search, shown, editDistance, tolerance, nearest, rowReference, markSpans, hasTerm, HONORIFICS, type Entry } from '../src/scripts/search-core.ts';
import { words, amounts, queryTerms, searchFold, packGaps, unpackGaps, otherForm } from '../src/scripts/search-words.ts';
import { headlineOf, firstSentence, anchor, curly } from '../src/lib/text.ts';
import { named } from '../src/data/named.ts';
import { claims } from '../src/data/claims.ts';
import { sources } from '../src/data/sources.ts';

// A small index with the shapes the real one has: named entries, pages, ledger rows, sources, glossary, law.
const E = (t: string, u: string, k: string, d = '', x = ''): Entry => ({ t, u, k, d, x });
const small: Entry[] = [
  E('Jeffrey Epstein', '/named/#epstein', 'n', 'The subject of the site.', 'gifts visits office'),
  E('Martin A. Nowak', '/named/#nowak', 'n', 'Director of the Program. Response: He said he regretted it.', 'professor program evolutionary dynamics epstein'),
  E('Lawrence H. Summers', '/named/#summers', 'n', 'President of Harvard from 2001 to 2006.', 'epstein flights'),
  E('Leslie H. Wexner', '/named/#wexner', 'n', 'A donor named in reporting.', 'wexner foundation gift'),
  E('Wexner Foundation', '/named/#wexner-foundation', 'n', 'A foundation.', 'kennedy school'),
  E('Harvard Kennedy School', '/named/#kennedy-school', 'n', 'A school of the University.', 'wexner crimson reported'),
  E('George M. Church', '/named/#church', 'n', 'A professor of genetics.', 'epstein'),
  E('Program for Evolutionary Dynamics', '/program-for-evolutionary-dynamics/', 'p', 'The Program, its funding and its office.', 'nowak epstein $6.5 million gift 2003 office 610 visiting'),
  E('Harvard’s reviews of its Epstein connections', '/harvard-reviews/', 'p', 'What the 2020 review found.', 'second review 2025 nowak summers $9.1 million'),
  E('B-03: The largest gift, $6.5 million in 2003, established the Program for Evolutionary Dynamics.', '/ledger/#B-03', 'c', 'Report, pp. 3 and 5.', 'Before 2008 Harvard University'),
  E('B-30: The Crimson reported in May 2003 that Epstein wanted the gift kept quiet.', '/ledger/#B-30', 'c', '', 'Before 2008 The Harvard Crimson'),
  E('H-19: No source searched reports a published report of the second review.', '/ledger/#H-19', 'c', 'An absence, not a finding.', 'Reviews'),
  E('F-05: The President’s letter said $200,937 was unspent.', '/ledger/#F-05', 'c', '', 'Funding'),
  E('Source: The Harvard Crimson, 7 February 2003', '/sources/crimson-2003-magnate-30m/', 's', 'Headline, in the outlet’s words: “People in the News”.', 'crimson-2003-magnate-30m pledged $30 million'),
  E('Source: The Boston Globe, 1 May 2020', '/sources/globe-2020-report/', 's', 'Description: a news report on the review.', 'globe-2020-report'),
  E('Clery Act', '/glossary/clery-act/', 'g', 'A federal law on campus crime statistics.', 'annual security report'),
  E('Clery geography', '/glossary/clery-geography/', 'g', 'The places a campus must count.', 'clery act'),
  E('Capacity rating', '/glossary/capacity-rating/', 'g', 'An estimate of what a donor could give.', 'prospect research'),
  E('Reading a capacity rating: the 2012 donor rating', '/guides/capacity/', 'h', 'A worked example.', 'capacity rating'),
  E('Section 117 of the Higher Education Act (foreign gifts and contracts)', '/law/section-117/', 'l', 'Disclosure of foreign gifts.', '20 U.S.C. 1011f'),
];
const ix = prepare(buildIndex(small));
const top = (q: string, n = 5) => shown(search(ix, q)).slice(0, n).map((h) => h.d.u);

test('search words: numbers keep their decimals and lose their thousands separators', () => {
  assert.deepEqual(words('A gift of $6.5 million, then $200,937 and 2.4 per cent.'), ['gift', '$6.5', 'million', '$200937', '2.4', 'per', 'cent']);
  assert.equal(searchFold('“Épstein’s” $1,234,567'), '"epstein\'s" $1234567');
  assert.deepEqual(queryTerms('Dr. Church'), ['dr', 'church']);
  assert.deepEqual(queryTerms('"second review"'), ['second', 'review']);
  assert.deepEqual(unpackGaps(packGaps([0, 3, 40, 2000])), [0, 3, 40, 2000]);
});

test('search words: a sum of money is read as the same amount however it is written', () => {
  for (const q of ['$6.5 million', '6.5 million', '$6.5m', '6.5m', '$6.5-million', '6.5 mil', '6.5mn']) {
    assert.deepEqual(amounts(q).map((a) => a.digits), ['6500000'], q);
    assert.equal(amounts(q)[0].plain, '6.5 million');
  }
  assert.deepEqual(amounts('$110k and $2.4 billion').map((a) => a.digits), ['110000', '2400000000']);
  assert.deepEqual(amounts('in 2008 a member of staff'), []);
  assert.deepEqual(amounts('section 117'), []);
});

test('search: a mistyped name within one or two letters finds the name, and the result says what was changed', () => {
  assert.equal(editDistance('epstien', 'epstein'), 1, 'two neighbours swapped is one change');
  assert.equal(editDistance('nowack', 'nowak'), 1);
  assert.equal(editDistance('dershowits', 'dershowitz'), 1);
  assert.equal(editDistance('sumers', 'summers'), 1);
  assert.equal(editDistance('abc', 'xyz', 2), 3);
  assert.equal(tolerance('nowk'), 1);
  assert.equal(tolerance('bok'), 0, 'a three-letter word is not guessed');
  assert.equal(tolerance('2008'), 0, 'a number is never guessed');
  assert.equal(tolerance('evolutionery'), 2);
  for (const [typed, want, url] of [['Epstien', 'epstein', '/named/#epstein'], ['Nowack', 'nowak', '/named/#nowak'], ['Sumers', 'summers', '/named/#summers'], ['Wexnar', 'wexner', '/named/#wexner']]) {
    const r = search(ix, typed);
    assert.deepEqual(r.corrected, [{ from: typed.toLowerCase(), to: want }], typed);
    assert.equal(shown(r)[0].d.u, url, typed);
  }
  assert.deepEqual(nearest(ix, 'evolutionery'), ['evolutionary']);
  // A word the site has is never "corrected", and a correction is never applied to part of a correct search.
  assert.deepEqual(search(ix, 'Nowak').corrected, []);
  assert.deepEqual(search(ix, 'church').corrected, []);
  assert.equal(search(ix, 'zzzqqq').hits.length, 0);
  assert.deepEqual(search(ix, 'zzzqqq').corrected, []);
});

test('search: a name opens on the named index, a person before a body with the same name, with or without a title', () => {
  assert.equal(top('Wexner')[0], '/named/#wexner');
  assert.equal(top('Wexner')[1], '/named/#wexner-foundation');
  assert.equal(top('Martin Nowak')[0], '/named/#nowak');
  assert.equal(top('Nowak')[0], '/named/#nowak');
  for (const q of ['Professor Nowak', 'Prof. Nowak', 'Dr. Church', 'President Summers', 'Larry Summers', 'Mr Epstein']) {
    const r = search(ix, q);
    assert.equal(r.order[0], 'n', `${q}: the named index is the first group`);
    assert.ok(shown(r)[0].name, q);
  }
  assert.equal(top('Dr. Church')[0], '/named/#church');
  assert.equal(top('Larry Summers')[0], '/named/#summers');
  assert.ok(HONORIFICS.has('professor'));
  // A title typed alone is an ordinary word.
  assert.ok(search(ix, 'professor').hits.length > 0);
  // A word most of the site carries does not make a search a search for a name.
  const r = search(ix, 'Harvard Crimson');
  assert.equal(r.order[0], 's', 'a publisher opens on its sources, not on a body whose name shares a word');
  assert.equal(shown(r)[0].d.u, '/sources/crimson-2003-magnate-30m/');
});

test('search: a ledger reference goes straight to its row', () => {
  assert.equal(rowReference(ix, 'H-19'), 'H-19');
  assert.equal(rowReference(ix, 'h19'), 'H-19');
  assert.equal(rowReference(ix, 'row h 19'), 'H-19');
  assert.equal(rowReference(ix, 'B-3'), 'B-03');
  assert.equal(rowReference(ix, 'b3'), 'B-03');
  assert.equal(rowReference(ix, 'Z-99'), null);
  assert.equal(rowReference(ix, 'H-19 report'), null);
  for (const q of ['H-19', 'h19', 'h-19']) {
    const r = search(ix, q);
    assert.equal(r.row, 'H-19');
    assert.equal(shown(r)[0].d.u, '/ledger/#H-19');
    assert.equal(r.order[0], 'c');
    assert.deepEqual(r.corrected, [], 'a reference is not treated as a mistyped word');
  }
  // "B-3" is row B-03, listed before B-30.
  assert.deepEqual(top('B-3', 2), ['/ledger/#B-03', '/ledger/#B-30']);
});

test('search: sums of money and numbers match however they are typed', () => {
  const want = top('$6.5 million');
  assert.ok(want.includes('/ledger/#B-03') && want.includes('/program-for-evolutionary-dynamics/'));
  for (const q of ['6.5m', '$6.5m', '6.5 million', '6,500,000', '6500000']) assert.deepEqual(top(q).sort(), [...want].sort(), q);
  assert.equal(top('200,937')[0], '/ledger/#F-05');
  assert.equal(top('200937')[0], '/ledger/#F-05');
  assert.equal(top('$200,937')[0], '/ledger/#F-05');
  assert.ok(top('$30 million').includes('/sources/crimson-2003-magnate-30m/'));
  assert.ok(top('9.1 million').includes('/harvard-reviews/'));
  assert.equal(top('2003')[0].startsWith('/'), true);
  assert.ok(top('section 117').includes('/law/section-117/'));
});

test('search: the typed words as a title come first, then as a phrase', () => {
  assert.equal(top('clery act')[0], '/glossary/clery-act/');
  assert.equal(top('clery')[0], '/glossary/clery-act/', 'of two equal entries, the shorter title');
  assert.equal(top('capacity rating')[0], '/glossary/capacity-rating/');
  assert.equal(top('capacity rating')[1], '/guides/capacity/');
  assert.equal(top('second review')[0], '/ledger/#H-19', 'the phrase in a title outranks the two words apart');
  assert.equal(top('Program for Evolutionary Dynamics')[0], '/program-for-evolutionary-dynamics/');
  assert.equal(top('Boston Globe')[0], '/sources/globe-2020-report/');
});

test('search: every word must match; where none has them all, the entries with most are listed and the result says so', () => {
  const all = search(ix, 'clery geography');
  assert.equal(all.relaxed, false);
  assert.deepEqual(all.hits.map((h) => h.d.u), ['/glossary/clery-geography/']);
  const most = search(ix, 'clery geography wexner pudding');
  assert.equal(most.relaxed, true);
  assert.equal(most.hits[0].d.u, '/glossary/clery-geography/');
  assert.equal(search(ix, 'clery zzzqqq xxyyzz').hits.length, 0, 'one word in three is not most of them');
  assert.equal(search(ix, '').hits.length, 0);
  assert.equal(search(ix, '   ').hits.length, 0);
});

test('search: marks follow the text as printed, through accents, curly quotes and thousands separators', () => {
  const text = 'The letter said $200,937 was unspent; Domínguez’s reply';
  const cut = (marks: string[]) => markSpans(text, marks).map(([a, b]) => text.slice(a, b));
  assert.deepEqual(cut(['200937']), ['200,937']);
  assert.deepEqual(cut(['dominguez']), ['Domínguez']);
  assert.deepEqual(cut(["dominguez's", 'letter']), ['letter', 'Domínguez’s']);
  assert.deepEqual(cut(['unspent', 'spent']), ['unspent'], 'overlapping marks are merged');
  assert.deepEqual(cut(['']), []);
});

// ---- The site's own data, built the way src/pages/search-index.json.ts builds it (pages and Markdown left out).
const real: Entry[] = [
  ...named.map((n) => ({ t: n.name, u: `/named/#${anchor(n.sort)}`, k: 'n', d: firstSentence(n.why), x: `${n.why} ${n.recordSays} ${n.recordMore ?? ''} ${n.response ?? ''} ${n.recordDoesNotSay} ${n.claims.join(' ')}` })),
  ...claims.map((c) => ({ t: `${c.id}: ${c.claim}`, u: `/ledger/#${c.id}`, k: 'c', d: c.caveat ?? '', x: `${c.topic} ${c.sources.map((id) => sources[id]?.publisher ?? '').join(' ')}` })),
  ...Object.entries(sources).map(([id, s]) => {
    const h = headlineOf(s.title);
    return { t: `Source: ${s.publisher}, ${s.date ?? 'undated'}`, u: `/sources/${id}/`, k: 's', d: h.kind === 'headline' ? `Headline, in the outlet’s words: “${h.text}”` : `Description: ${h.text}.`, x: `${s.author ?? ''} ${s.note ?? ''} ${id}` };
  }),
];
const site = prepare(buildIndex(real));

test('search, on the site’s data: every person in the named index is the first result for their surname, misspelt by one letter', () => {
  const people = named.filter((n) => /^[A-Z][a-zí]+$/.test(n.sort) && n.sort.length >= 5 && n.name.endsWith(n.sort));
  assert.ok(people.length >= 25, 'the index names people by surname');
  for (const n of people) {
    const exact = shown(search(site, n.sort))[0];
    assert.equal(exact.d.u, `/named/#${anchor(n.sort)}`, `${n.sort}: the entry is first`);
    // Swap two letters in the middle of the name, as a hurried typist does.
    const s = n.sort.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    const typo = s.slice(0, 2) + s[3] + s[2] + s.slice(4);
    if (typo === s) continue;
    const r = search(site, typo);
    if (!r.corrected.length) continue; // the misspelling happens to be part of another word the site prints
    assert.equal(shown(r)[0].d.u, `/named/#${anchor(n.sort)}`, `${typo} for ${n.sort}`);
  }
});

test('search, on the site’s data: every ledger reference finds its row first, typed as printed or without the hyphen', () => {
  for (const c of claims) {
    for (const q of [c.id, c.id.toLowerCase().replace('-', '')]) {
      const r = search(site, q);
      assert.equal(r.row, c.id, q);
      assert.equal(shown(r)[0].d.u, `/ledger/#${c.id}`, q);
    }
  }
});

test('search, on the site’s data: a result never shows a withheld headline', () => {
  const terms = readFileSync(new URL('../scripts/withheld-terms.txt', import.meta.url), 'utf8').split('\n')
    .map((l) => l.replace(/#.*$/, '').trim().toLowerCase()).filter((l) => l && !l.startsWith('id:'));
  assert.ok(terms.length > 4);
  const withheld = Object.entries(sources).filter(([, s]) => s.title.startsWith('['));
  assert.ok(withheld.length > 0, 'the register has sources whose headline is withheld');
  // What a result prints is its title and its summary. Neither may carry a withheld word, for any entry.
  for (const d of site.docs) for (const t of terms) assert.ok(!`${d.t} ${d.d} ${d.u}`.toLowerCase().includes(t), `${d.u} shows withheld term “${t}”`);
  for (const [id] of withheld) {
    const d = site.docs.find((x) => x.u === `/sources/${id}/`)!;
    assert.match(d.d, /^Description: /, `${id}: a withheld headline is shown as this site’s description`);
    assert.doesNotMatch(d.d, /Headline, in the outlet/);
    assert.match(d.t, /^Source: /, `${id}: titled by publisher and date`);
  }
  // And a search for a withheld word finds nothing to show it in.
  for (const t of terms) for (const h of search(site, t).hits) assert.ok(!`${h.d.t} ${h.d.d}`.toLowerCase().includes(t), `“${t}” in ${h.d.u}`);
  // No vocabulary word carries one either: the index is a public file.
  const raw = buildIndex(real);
  for (const t of terms) assert.ok(!raw.words.includes(t), `withheld term “${t}” in the index’s word list`);
});

// ---- Cases found by typing into the page on 28 December 2026.
const urls = (q: string) => shown(search(site, q)).map((h) => h.d.u);

test('search, on the site’s data: a possessive name gives the same results as the name', () => {
  assert.deepEqual(queryTerms('Wexner’s'), ['wexner']);
  assert.deepEqual(queryTerms("Church's lab"), ['church', 'lab']);
  assert.deepEqual(queryTerms("Summers'"), ['summers']);
  assert.deepEqual(queryTerms("'Wexner'"), ['wexner']);
  for (const n of named.filter((n) => /^[A-Z][a-zí]+$/.test(n.sort) && n.name.endsWith(n.sort))) {
    const plain = urls(n.sort);
    for (const end of ["'s", '’s', '’']) assert.deepEqual(urls(n.sort + end), plain, n.sort + end);
  }
});

test('search: a word that every JavaScript object carries is an ordinary word', () => {
  for (const q of ['constructor', 'valueOf', 'toString', '__proto__', 'hasOwnProperty']) {
    assert.doesNotThrow(() => search(site, q), q);
    assert.ok(Array.isArray(search(site, q).marks), q);
  }
});

test('search, on the site’s data: “Virginia” is not taken for a slip of “virgin”', () => {
  assert.ok(site.lexicon.has('virgin'), 'the site has the word it was changed to');
  assert.deepEqual(nearest(site, 'virginia'), []);
  for (const q of ['Virginia', 'Virginia Giuffre', 'Virginia Roberts']) assert.deepEqual(search(site, q).corrected, [], q);
  for (const q of ['Virginia', 'Virginia Giuffre']) assert.equal(search(site, q).hits.length, 0, q);
  // One letter too many at the end is still put right.
  assert.equal(nearest(site, 'wexnerr')[0], 'wexner');
});

test('search: a term of three letters or fewer counts only at the start of a word', () => {
  assert.equal(hasTerm('the mit report', 'mit'), true);
  assert.equal(hasTerm('(mit)', 'mit'), true);
  assert.equal(hasTerm('commit to mitigate', 'mit'), true, 'a later word may begin with it');
  assert.equal(hasTerm('admit, submit and committee', 'mit'), false);
  assert.equal(hasTerm('evolutionary', 'ution'), true, 'a longer term may stand inside a word');
  const cut = (text: string, marks: string[]) => markSpans(text, marks).map(([a, b]) => text.slice(a, b));
  assert.deepEqual(cut('The MIT committee will admit it', ['mit']), ['MIT']);
  // Every result for MIT has a word that begins with it, or its full name.
  const byUrl = new Map(real.map((e) => [e.u, e]));
  const r = search(site, 'MIT');
  assert.ok(r.hits.length > 0);
  for (const h of r.hits) {
    const e = byUrl.get(h.d.u)!;
    assert.match(searchFold(`${e.t} ${e.d} ${e.x}`), /(^|[^a-z0-9])mit|massachusetts institute of technology/, h.d.u);
  }
  assert.equal(urls('MIT')[0], `/named/#${anchor(named.find((n) => n.name.startsWith('Massachusetts Institute of Technology'))!.sort)}`);
});

test('search, on the site’s data: other forms of an indexed name open on the entry, with no spelling note', () => {
  const entry = (part: string) => `/named/#${anchor(named.find((n) => n.name.includes(part))!.sort)}`;
  for (const [typed, part] of [['William Clinton', 'Bill Clinton'], ['Stephen Hyman', 'Hyman'], ['Joichi Ito', 'Joi'], ['Marty Nowak', 'Nowak'], ['MGH', 'Massachusetts General Hospital']]) {
    assert.equal(urls(typed)[0], entry(part), typed);
    assert.deepEqual(search(site, typed).corrected, [], typed);
  }
});

test('search, on the site’s data: a source id typed on its own gives that source’s record', () => {
  for (const id of Object.keys(sources)) assert.deepEqual(urls(id), [`/sources/${id}/`], id);
  assert.deepEqual(urls('Harvard-2020-Report'), ['/sources/harvard-2020-report/']);
});

test('search: words joined by a hyphen or a slash find what the separate words find', () => {
  const same = (joined: string, apart: string) => assert.deepEqual(top(joined, 50), top(apart, 50), joined);
  same('clery-geography', 'clery geography');
  same('nowak/epstein', 'nowak epstein');
  assert.ok(top('clery-geography').length > 0);
  for (const q of ['1998-2007', '2003–2007', 'Harvard/MIT']) assert.ok(urls(q).length > 0, q);
  // A date in figures is not split into bare numbers, and a ledger reference is still a reference.
  assert.deepEqual(search(ix, '2020-05-01').hits, []);
  assert.equal(search(ix, 'H-19').row, 'H-19');
});

test('search, on the site’s data: “row H-19” is the same search as “H-19”', () => {
  for (const id of ['H-19', 'B-3']) {
    const said = search(site, `row ${id}`);
    assert.equal(said.relaxed, false);
    assert.deepEqual(said.marks, search(site, id).marks);
    assert.deepEqual(urls(`row ${id}`), urls(id));
  }
  assert.equal(urls('row B-3')[0], '/ledger/#B-03');
});

test('search, on the site’s data: a surname the site does not have is not changed to an everyday word, and short slips are still put right', () => {
  for (const [typed, never] of [['farmer', 'former'], ['courtney', 'courtesy'], ['wild', 'mild']]) assert.ok(!nearest(site, typed).includes(never), `${typed} became ${never}`);
  for (const [typed, want] of [['reveiw', 'review'], ['offce', 'office'], ['gfit', 'gift']]) assert.ok(nearest(site, typed).includes(want), typed);
  // “roberts” inside “Robertson” is not most of “Virginia Roberts”.
  assert.equal(search(site, 'Virginia Roberts').hits.length, 0);
});

test('search: initials with full stops are the same word as initials without, and "us" counts only whole', () => {
  const dotted = prepare(buildIndex([
    E('The document releases', '/releases/', 'p', 'What was released.', 'a filing in the U.S. Virgin Islands and an M.I.T. letter'),
    E('Budget', '/budget/', 'p', 'How the money was used.', 'used for the Virgin group and other islands'),
  ]));
  const urls = (q: string) => shown(search(dotted, q)).map((h) => h.d.u);
  assert.equal(searchFold('U.S. and M.I.T., 20 U.S.C. 1011f; Jeffrey E. Epstein, $6.5 million'), 'us and mit, 20 usc 1011f; jeffrey e. epstein, $6.5 million');
  for (const q of ['U.S. Virgin Islands', 'US Virgin Islands', 'u.s virgin islands']) assert.deepEqual(urls(q), ['/releases/'], q);
  assert.deepEqual(urls('M.I.T.'), ['/releases/']);
  assert.equal(hasTerm('money used', 'us'), false);
  // A match is marked in the text as printed, full stops included.
  const text = 'in the U.S. Virgin Islands';
  assert.deepEqual(markSpans(text, ['us']).map(([a, b]) => text.slice(a, b)), ['U.S']);
});

test('search: "timeline" finds the chronology first', () => {
  const pages = prepare(buildIndex([
    E('Building a timeline from documents', '/guides/timeline/', 'h', 'How to make a timeline.', 'timeline of events'),
    E('Chronology', '/chronology/', 'p', 'A timeline of the dated events on the site in one list.'),
  ]));
  assert.ok(shown(search(pages, 'timeline')).some((h) => h.d.u === '/chronology/'));
  assert.ok(shown(search(ix, 'timeline')).length === 0, 'the word is not taken for anything else');
});

test('list filter: a name is also looked for in the other form the search page knows', () => {
  assert.equal(otherForm('larry'), 'lawrence');
  assert.equal(otherForm('marty'), 'martin');
  assert.equal(otherForm('constructor'), undefined);
});

test('frontmatter: straight quotation marks and apostrophes become curly ones', () => {
  assert.equal(curly("Two universities' data, the defendant's reply and a \"finding\""), 'Two universities’ data, the defendant’s reply and a “finding”');
  assert.equal(curly("('quoted') and \"'nested' words\""), '(‘quoted’) and “‘nested’ words”');
  assert.equal(curly('Already “curly” and ’tis left'), 'Already “curly” and ’tis left');
});

test('search: a page is found by the words of its own address, as /transparency/ is, whose title does not use the word', () => {
  const src = readFileSync(new URL('../src/pages/search-index.json.ts', import.meta.url), 'utf8');
  assert.match(src, /x: `[^`]*\$\{name\.replace\(\/\[-\/\]\/g, ' '\)\}/, 'the words of the address are in the text searched');
  const own = prepare(buildIndex([E('How solid is this record?', '/transparency/', 'p', 'Counts of what the record rests on.', 'transparency'), ...small]));
  assert.equal(shown(search(own, 'transparency'))[0].d.u, '/transparency/');
});

test('search: a named entry that only repeats the typed name in its summary does not outrank the others', () => {
  const je = search(site, 'Jeffrey Epstein').hits.filter((h) => h.d.k === 'n');
  assert.equal(je[0].d.t, 'Jeffrey Epstein');
  assert.equal(new Set(je.slice(1).map((h) => h.s)).size, 1);
});

test('search: a two-word name whose other word is nowhere on the site finds nothing, not everyone with the first name', () => {
  for (const q of ['Larry Nassar', 'Bill Richardson', 'George Mitchell']) assert.equal(search(site, q).hits.length, 0, q);
  assert.equal(shown(search(site, 'Joe Thakuria')).filter((h) => h.d.k === 'n')[0].d.t, 'Joseph Thakuria');
});

test('search: a sum is not found inside a longer number', () => {
  assert.equal(search(site, '500k').hits.length, search(site, '$500,000').hits.length);
  for (const h of search(site, '$50,000').hits) assert.ok(!/\$500,000/.test(h.d.t) || /\$50,000/.test(`${h.d.t} ${h.d.d}`), h.d.u);
});

test('search: with only most of the words found, nobody is listed for a shared first name', () => {
  for (const q of ['Prince Andrew', 'Michael Jackson', 'Stephen Hawking']) {
    const r = search(site, q);
    if (r.relaxed) assert.deepEqual(r.hits.filter((h) => h.d.k === 'n').map((h) => h.d.t), [], q);
  }
  assert.ok(search(site, 'Prince Andrew').relaxed);
  assert.equal(shown(search(site, 'Larry Summers')).filter((h) => h.d.k === 'n')[0].d.t, 'Lawrence H. Summers');
});

// ------------------------------------------------------------------ pages printed from a data file
import { pageDataText } from '../src/lib/page-data-text.ts';

test('search: a page printed from a data file is found by the words of its items', () => {
  const index = readFileSync(new URL('../src/pages/search-index.json.ts', import.meta.url), 'utf8');
  assert.match(index, /\$\{pageDataText\[u\] \?\? ''\}/, 'the index does not add the words held in data files');
  const x = pageDataText['/harvard-and-mit/'];
  for (const w of ['Media Lab', 'Chomsky', 'Raskin', 'Ito', 'CNN', 'Kornbluth', 'J-01', 'X-11']) {
    if (w === 'Chomsky') { assert.ok(!x.includes(w), 'a name left off the page is in its search text'); continue; }
    assert.ok(x.includes(w), `the page about Harvard and MIT is not found by “${w}”`);
  }
  assert.ok(!/<[^>]+>/.test(x), 'tags in the search text');
  // The same words through the real ranking: the page is listed for “media lab”.
  const E2 = (t: string, u: string, k: string, d = '', xx = ''): Entry => ({ t, u, k, d, x: xx });
  const ix2 = prepare(buildIndex([...small, E2('Harvard and MIT in one source', '/harvard-and-mit/', 'p', 'The matters in which a single source names both.', x)]));
  assert.ok(shown(search(ix2, 'media lab')).some((h) => h.d.u === '/harvard-and-mit/'));
});

test('search: the index of released emails is found by the words of its entries', () => {
  const x = pageDataText['/epstein-emails/'];
  for (const w of ['Hallelujah', 'Rosovsky', 'Georgarage', 'wonderful supporter', 'Hasty Pudding', 'E-04', 'N-47', 'House Oversight']) {
    if (w === 'Georgarage') { assert.ok(!x.includes(w), 'a matter the index leaves to another page is in its search text'); continue; }
    assert.ok(x.includes(w), `the index of emails is not found by “${w}”`);
  }
  assert.ok(!/<[^>]+>/.test(x), 'tags in the search text');
});
