/**
 * The search itself: building the index (at build time) and scoring it (in the reader's browser).
 * No DOM code, so that tests/search.test.ts can run every rule here against a small index and against the
 * site's own data. src/pages/search-index.json.ts calls buildIndex; src/scripts/search.ts calls prepare and search.
 *
 * What a search does, in order:
 *   1. A ledger reference typed on its own ("H-19", "h19", "B-3") finds that row and puts it first.
 *   2. A sum of money is matched by its amount, however it is written ("$6.5 million", "6.5m", "6,500,000").
 *   3. A title before a name ("Professor", "Dr.", "President") is not required to appear in the entry.
 *   4. A word found nowhere on the site is compared with the site's own words; if one is a letter or two away
 *      ("Epstien", "Nowack", "Dershowits"), the search runs on that word and says so.
 *   5. Every remaining word must appear in an entry. If no entry has them all, the entries that have most of
 *      them are listed, and the page says so.
 *   6. A term of three letters or fewer ("MIT", "PED") counts only where a word begins with it, not inside another word.
 *   7. A source's id typed on its own ("harvard-2020-report") gives that source's record. Other words joined by a
 *      hyphen or a slash that the site does not have as typed are searched as separate words.
 *   8. Entries are ranked: the typed words as a phrase in a title, then whole words in a title, then the summary,
 *      then the full text. An entry in the named index whose name was typed is listed before everything else.
 */
import { amounts, initialDots, otherForm, packGaps, queryTerms, searchFold, unpackGaps, words } from './search-words.ts';

export type Kind = 'n' | 'p' | 'c' | 's' | 'g' | 'l' | 'h' | 'q';
export interface Entry { t: string; u: string; k: string; d: string; x: string }
export interface RawIndex { docs: [string, string, string, string][]; words: string; post: string }
export interface Doc { t: string; u: string; k: Kind; d: string; ft: string; fd: string; tw: string[] }
export interface Index {
  docs: Doc[];
  vocab: string[];
  post: string[];
  /** Ledger references, upper case, to the number of the row's entry. */
  rows: Map<string, number>;
  /** Every word of every title and summary, and every word of the full text: what a mistyped word is compared with. */
  lexicon: Map<string, { n: number; name: boolean }>;
}
export interface Hit { d: Doc; s: number; name: boolean }
export interface Result {
  hits: Hit[];
  /** Folded strings to mark in the results. */
  marks: string[];
  /** The ledger row a typed reference names, as "H-19". */
  row: string | null;
  /** Words that were not found and the site's word the search ran on in their place. */
  corrected: { from: string; to: string }[];
  /** True when no entry has every word and the entries with most of the words are listed. */
  relaxed: boolean;
  /** The kinds of the entries found, in the order their groups are shown. */
  order: Kind[];
}

/** The order of the groups when nothing else decides it. */
export const KIND_ORDER: Kind[] = ['n', 'p', 'c', 's', 'g', 'l', 'h', 'q'];

/** Words that stand before a name. Typed with another word they are not required to appear in an entry. */
export const HONORIFICS = new Set(['prof', 'professor', 'dr', 'mr', 'mrs', 'ms', 'miss', 'president', 'dean', 'provost', 'sen', 'senator', 'rep', 'representative', 'judge', 'sir', 'lord']);

/** May a term count where it stands in a folded text? One of three letters or fewer only at the start of a word, and "us" ("U.S.") only as a whole word, not in "used". A number counts only where no digit stands before or after it. */
const stands = (text: string, at: number, term: string): boolean =>
  /^\$?\d+$/.test(term) ? !/\d/.test(text[at - 1] ?? '') && !/\d/.test(text[at + term.length] ?? '') :
  term.length > 3 || ((at === 0 || !/[a-z0-9]/.test(text[at - 1])) && (term !== 'us' || !/[a-z0-9]/.test(text[at + 2] ?? '')));

/** Does a folded text contain the term? */
export function hasTerm(text: string, term: string): boolean {
  for (let at = text.indexOf(term); at !== -1; at = text.indexOf(term, at + 1)) if (stands(text, at, term)) return true;
  return false;
}

// ---------------------------------------------------------------------------------------------- build

/**
 * The compact index. `docs` holds what a result shows; `words` and `post` hold, once each, the words of the
 * full text that the titles and summaries do not already carry, with the entries each occurs in. An entry
 * that prints a sum of money with a unit also carries the sum in plain digits.
 */
export function buildIndex(entries: Entry[]): RawIndex {
  const postings = new Map<string, number[]>();
  entries.forEach((e, i) => {
    const own = new Set(words(`${e.t} ${e.d}`));
    const all = `${e.t} ${e.d} ${e.x}`;
    for (const w of new Set([...words(e.x), ...amounts(all).map((a) => a.digits)])) {
      if (own.has(w)) continue;
      const list = postings.get(w);
      if (list) list.push(i); else postings.set(w, [i]);
    }
  });
  const vocab = [...postings.keys()].sort();
  return {
    docs: entries.map((e) => [e.t, e.u, e.k, e.d]),
    words: vocab.join(' '),
    post: vocab.map((w) => packGaps(postings.get(w)!)).join('.'),
  };
}

// ---------------------------------------------------------------------------------------------- load

export function prepare(raw: RawIndex): Index {
  const docs = raw.docs.map(([t, u, k, d]) => ({ t, u, k: k as Kind, d, ft: searchFold(t), fd: searchFold(d), tw: words(t) }));
  const vocab = raw.words ? raw.words.split(' ') : [];
  const post = raw.post ? raw.post.split('.') : [];
  const rows = new Map<string, number>();
  const lexicon: Index['lexicon'] = new Map();
  const add = (w: string, name: boolean) => {
    const e = lexicon.get(w);
    if (e) { e.n++; e.name ||= name; } else lexicon.set(w, { n: 1, name });
  };
  docs.forEach((d, i) => {
    if (d.k === 'c') { const id = d.u.split('#')[1]; if (id) rows.set(id.toUpperCase(), i); }
    for (const w of d.tw) add(w, d.k === 'n');
    for (const w of words(d.d)) add(w, false);
  });
  vocab.forEach((w, i) => { const e = lexicon.get(w); const n = post[i]?.length ?? 1; if (e) e.n += n; else lexicon.set(w, { n, name: false }); });
  return { docs, vocab, post, rows, lexicon };
}

// ---------------------------------------------------------------------------------------------- typing mistakes

/**
 * How many single-letter changes turn `a` into `b`: a letter added, dropped or replaced, or two neighbours
 * swapped. Stops counting above `max` and returns max + 1.
 */
export function editDistance(a: string, b: string, max = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      row.push(v);
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

/** How far a mistyped word may be from the site's word: one change from four letters, two from eight. Numbers are never guessed. */
export const tolerance = (term: string): number => (/\d/.test(term) || term.length < 4 ? 0 : term.length < 8 ? 1 : 2);

/** The site's words nearest to a word it does not have: names first, then the commoner word. At most three. */
export function nearest(ix: Index, term: string): string[] {
  const max = tolerance(term);
  if (!max) return [];
  let found: { w: string; d: number; name: boolean; n: number }[] = [];
  for (const [w, info] of ix.lexicon) {
    if (w.length < 4 || /\d/.test(w)) continue;
    if (term.length - w.length > 1 && term.startsWith(w)) continue; // "Virginia" is not a slip for "virgin"
    const d = editDistance(term, w, max);
    // A short word becomes an ordinary one only for a letter missed, added or swapped, never for a letter replaced:
    // a surname the site does not have is not a slip. No word becomes an ordinary one at two changes.
    if (!info.name && (d > 1 || (d === 1 && term.length < 7 && term.length === w.length && [...term].sort().join('') !== [...w].sort().join('')))) continue;
    if (d <= max) found.push({ w, d, name: info.name, n: info.n });
  }
  if (!found.length) return [];
  const best = Math.min(...found.map((f) => f.d));
  found = found.filter((f) => f.d === best).sort((a, b) => Number(b.name) - Number(a.name) || b.n - a.n || a.w.localeCompare(b.w));
  return found.slice(0, 3).map((f) => f.w);
}

// ---------------------------------------------------------------------------------------------- search

/** A ledger reference as the ledger prints it ("h19" and "H-19" give "H-19", "b-3" gives "B-03"), or null. */
export function rowReference(ix: Index, query: string): string | null {
  const m = query.trim().match(/^(?:row\s+)?([a-z]{1,3})[\s-]?(\d{1,3})$/i);
  if (!m) return null;
  const letter = m[1].toUpperCase();
  for (const id of [`${letter}-${m[2]}`, `${letter}-${m[2].padStart(2, '0')}`, `${letter}-${String(Number(m[2]))}`]) if (ix.rows.has(id)) return id;
  return null;
}

interface Term { forms: string[]; optional: boolean; weight: number }

/** The entries in which any word of the full text contains the term. */
function inText(ix: Index, form: string, into: Uint8Array): void {
  if (form.includes(' ')) return;
  for (let w = 0; w < ix.vocab.length; w++) if (hasTerm(ix.vocab[w], form)) for (const n of unpackGaps(ix.post[w])) into[n] = 1;
}

/** Is the word anywhere on the site, in a title, a summary or the full text? */
function known(ix: Index, form: string): boolean {
  for (const w of ix.lexicon.keys()) if (w.includes(form)) return true;
  return ix.docs.some((d) => d.ft.includes(form) || d.fd.includes(form));
}

export function search(ix: Index, query: string): Result {
  const q = searchFold(query).replace(/"/g, ' ').replace(/\s+/g, ' ').trim();
  const empty: Result = { hits: [], marks: [], row: null, corrected: [], relaxed: false, order: [] };
  if (!q) return empty;
  const row = rowReference(ix, q);
  // A source's id, as its record prints it, is that record and nothing else.
  const own = q.includes('-') ? ix.docs.find((d) => d.u === `/sources/${q}/`) : undefined;
  if (own) return { ...empty, hits: [{ d: own, s: 1, name: false }], order: ['s'] };

  // ---- The typed words: sums of money first, then the rest.
  const terms: Term[] = [];
  const marks: string[] = [];
  const corrected: Result['corrected'] = [];
  const said = row ? q.replace(/^row\s+/, '') : q; // "row H-19" is "H-19"
  let rest = said;
  for (const a of amounts(said).reverse()) {
    terms.push({ forms: [a.digits, a.plain, `$${a.digits}`], optional: false, weight: 1 });
    marks.push(a.plain, a.digits);
    rest = `${rest.slice(0, a.at)} ${rest.slice(a.at + a.text.length)}`;
  }
  // Words joined by a hyphen or a slash that the site does not have as typed are searched one by one. A date in
  // figures is left whole: its bare numbers would match loosely.
  const typed = queryTerms(rest).flatMap((w) => (!row && /[-\/]/.test(w) && !/^\d{4}-\d\d-\d\d$/.test(w) && !known(ix, w) && words(w).length ? words(w) : [w]));
  const plain = typed.filter((w) => !HONORIFICS.has(w));
  const hasName = plain.length > 0 || terms.length > 0;
  for (const w of typed) {
    if (HONORIFICS.has(w) && hasName) { terms.push({ forms: [w], optional: true, weight: 0.5 }); continue; }
    const forms = [w];
    const other = otherForm(w);
    if (other) forms.push(other);
    if (!row && !other && !known(ix, w)) {
      const near = nearest(ix, w);
      if (near.length) { forms.push(...near); corrected.push({ from: w, to: near[0] }); }
    }
    terms.push({ forms, optional: false, weight: 1 });
    marks.push(...forms);
  }
  if (!terms.length) return empty;

  // ---- Score every entry for every word.
  const n = ix.docs.length;
  const score = new Float32Array(n);
  const matched = new Uint8Array(n);   // how many required words the entry has
  const titled = new Uint8Array(n);    // how many required words are whole words of its title
  const name = new Uint8Array(n);      // a distinctive word of a named-index entry's name was typed
  const titleWords = new Uint8Array(n); // how many typed words, required or not, are whole words of its title
  const required = terms.filter((t) => !t.optional).length;
  let absent = false; // a required word is in no entry at all
  const last = new Uint8Array(n);      // a required word is the last word of a named-index entry's name: a surname, or the end of a body's name
  for (const term of terms) {
    const best = new Float32Array(n);
    const inTitle = new Uint8Array(n);
    term.forms.forEach((form, f) => {
      // The word as typed counts in full; a nickname's full form and a corrected spelling count a little less.
      const scale = f === 0 ? 1 : 0.85;
      const text = new Uint8Array(n);
      inText(ix, form, text);
      for (let i = 0; i < n; i++) {
        const d = ix.docs[i];
        let s = 0;
        if (d.ft === form) s += 12;
        else if (d.tw.includes(form)) { s += 9; inTitle[i] = 1; }
        else if (form !== 'us' && !/^\$?\d+$/.test(form) && d.tw.some((w) => w.startsWith(form))) s += 7;
        else if (hasTerm(d.ft, form)) s += 5;
        if (d.ft === form) inTitle[i] = 1;
        // The summary and the full text count where the title does not have the word: an entry whose title is
        // the word is not ranked below another for defining it without repeating it.
        if (!s) { if (d.k === 'n') s = hasTerm(d.fd, form) || text[i] ? 1 : 0; else { if (hasTerm(d.fd, form)) s += 2; if (text[i]) s += 1; } }
        // A word of a name in the named index: the entry counts for more, and a person (whose surname ends the
        // name) comes before a body that carries the same name.
        if (s && d.k === 'n' && inTitle[i]) s += d.tw[d.tw.length - 1] === form ? 8 : 6;
        if (s && d.k === 'n' && !term.optional && d.tw[d.tw.length - 1] === form) last[i] = 1;
        if (s * scale > best[i]) best[i] = s * scale;
      }
    });
    let found = 0;
    for (let i = 0; i < n; i++) if (best[i]) found++;
    // A word that a large part of the site carries ("Harvard", "Epstein") does not by itself make a search a
    // search for a name; a word that few entries carry ("Wexner", "Church") does.
    const distinctive = found <= n * 0.15;
    if (!found && !term.optional) absent = true;
    for (let i = 0; i < n; i++) {
      if (!best[i]) continue;
      score[i] += best[i] * term.weight;
      if (inTitle[i]) titleWords[i]++;
      if (!term.optional) {
        matched[i]++;
        if (inTitle[i]) { titled[i]++; if (distinctive && ix.docs[i].k === 'n') name[i] = 1; }
      }
    }
  }

  // ---- Which entries are listed: those with every word, or else those with most of the words.
  let need = required;
  let top = 0;
  for (let i = 0; i < n; i++) if (matched[i] > top) top = matched[i];
  // "Most of the words" needs one of them whole: "roberts" inside "Robertson" is not an answer.
  const whole = terms.some((t) => !t.optional && t.forms.some((f) => ix.lexicon.has(f) || ix.vocab.includes(f)));
  const relaxed = whole && (required > 2 || !absent) && required > 1 && top < required && top >= Math.ceil(required / 2);
  if (relaxed) need = top;

  // ---- Bonuses: the typed words as a phrase, every word in the title, and the ledger row asked for by reference.
  const phrase = terms.length > 1 || q.includes(' ') ? q : '';
  const rowDoc = row ? ix.rows.get(row)! : -1;
  const hits: Hit[] = [];
  for (let i = 0; i < n; i++) {
    if (i !== rowDoc && (matched[i] < need || !matched[i])) continue;
    const d = ix.docs[i];
    // With only most of the words, a person or body is listed for the last word of the name and not for a first name
    // shared with someone the site does not carry (“Prince Andrew” is not an answer to be given as “Andrew Farkas”).
    if (relaxed && d.k === 'n' && !last[i] && i !== rowDoc) continue;
    let s = score[i];
    if (d.ft === q) s += 20; else if (d.k !== 'n' && d.ft.startsWith(q) && !/[a-z0-9]/.test(d.ft[q.length] ?? '')) s += 4;
    if (phrase) { if (d.ft.includes(phrase)) s += 15; else if (d.k !== 'n' && d.fd.includes(phrase)) s += 10; }
    if (required > 1 && titled[i] === required) s += 6;
    // The share of the title that was typed: "Clery Act" is a closer answer to "clery act" than a long sentence that contains it.
    // Of two titles that carry the words equally, the shorter is very slightly ahead.
    if (d.tw.length && titleWords[i]) s += 6 * Math.min(1, titleWords[i] / d.tw.length) + 1 / (1 + d.ft.length);
    if (i === rowDoc) s += 1000;
    // Every word typed is in the name of this entry of the named index: a search for that person or body.
    hits.push({ d, s, name: name[i] === 1 || (d.k === 'n' && required > 0 && titled[i] === required) });
  }
  // Best first. Equal entries keep the index's order, which is the site's own: the named index, then the pages
  // in the order of the navigation, the ledger, the register.
  hits.sort((a, b) => b.s - a.s);

  // ---- Group order: the row asked for, then the named index and the pages when a name was typed, then by each group's best entry.
  // A page counts for a quarter more than its score here: one page covers what many ledger rows and sources say singly.
  const bestOf = new Map<Kind, number>();
  for (const h of hits) if (!bestOf.has(h.d.k)) bestOf.set(h.d.k, h.s * (h.d.k === 'p' ? 1.25 : 1));
  const namedFirst = hits.some((h) => h.name);
  // A word such as "report" is in many glossary titles, but the reader most often wants the record. The pages lead
  // a reference group (glossary, law, guides, questions) unless what was typed is the title, or the start of the
  // title, of a reference entry: "Clery" still opens on the Clery Act.
  const REFERENCE: Kind[] = ['g', 'l', 'h', 'q'];
  const termAsked = hits.some((h) => REFERENCE.includes(h.d.k) && (h.d.ft === q || (h.d.ft.startsWith(q) && !/[a-z0-9]/.test(h.d.ft[q.length] ?? ''))));
  const lead = [...bestOf.keys()].sort((a, b) => bestOf.get(b)! - bestOf.get(a)!)[0];
  const order = [...bestOf.keys()].sort((a, b) =>
    (row ? Number(b === 'c') - Number(a === 'c') : 0)
    || (namedFirst ? Number(b === 'n') - Number(a === 'n') : 0)
    || (namedFirst ? Number(b === 'p') - Number(a === 'p') : 0)
    || (termAsked || !REFERENCE.includes(lead) ? 0 : Number(b === 'p') - Number(a === 'p'))
    || bestOf.get(b)! - bestOf.get(a)!
    || KIND_ORDER.indexOf(a) - KIND_ORDER.indexOf(b));
  if (row) marks.push(row.toLowerCase());
  return { hits, marks: [...new Set(marks)], row, corrected, relaxed, order };
}

/** The results in the order the page shows them: group by group, best first within each. */
export const shown = (r: Result): Hit[] => r.order.flatMap((k) => r.hits.filter((h) => h.d.k === k));

/**
 * Fold a text one character at a time, remembering where each folded character came from, so that a match
 * found in the folded text can be marked in the text as printed. Thousands separators are dropped, as
 * searchFold drops them.
 */
export function foldMap(text: string): { folded: string; from: number[] } {
  let folded = '';
  const from: number[] = [];
  const dots = initialDots(text);
  for (let i = 0; i < text.length; i++) {
    if (dots.has(i)) continue;
    if (text[i] === ',' && /\d/.test(text[i - 1] ?? '') && /^\d{3}(?!\d)/.test(text.slice(i + 1))) continue;
    const f = searchFold(text[i]);
    for (let j = 0; j < f.length; j++) { folded += f[j]; from.push(i); }
  }
  return { folded, from };
}

/** The stretches of a text to mark, as [start, end) pairs in the text as printed, in order and not overlapping. */
export function markSpans(text: string, marks: string[]): [number, number][] {
  const { folded, from } = foldMap(text);
  const spans: [number, number][] = [];
  for (const t of marks) {
    if (!t) continue;
    for (let at = folded.indexOf(t); at !== -1; at = folded.indexOf(t, at + t.length)) if (stands(folded, at, t)) spans.push([from[at], from[at + t.length - 1] + 1]);
  }
  spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out: [number, number][] = [];
  let pos = 0;
  for (const [a, b] of spans) {
    if (b <= pos) continue;
    out.push([Math.max(a, pos), b]);
    pos = b;
  }
  return out;
}
