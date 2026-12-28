/**
 * Shared by the search index (built once, at build time) and the search page (in the browser), so that both
 * fold text and drop the same small words in the same way. No DOM code and no imports.
 */

/** Lowercase, without accents, with typographic quotes and dashes made plain. */
export const fold = (s: string): string =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―]/g, '-');

/** Words too common to index. A query made only of these still searches titles and summaries. */
export const STOP = new Set(('a an and are as at be been but by can could did do does for from had has have he her his if in into is it its ' +
  'may more most no nor not of on one or our out she so some such than that the their them then there these they this those to under up was we ' +
  'were what when where which who whom will with would you your').split(' '));

/** A number written with thousands separators, without them: "200,937" becomes "200937". */
export const plainNumbers = (s: string): string => s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1');

/** Initials written with full stops, and what stands before them: "U.S.", "M.I.T.", "20 U.S.C.". One letter and a stop ("Jeffrey E.") is not one. */
const INITIALS = /(^|[^a-z0-9.])((?:[a-z]\.)+[a-z]\.?)(?![a-z0-9])/gi;

/** Initials without their full stops: "u.s." becomes "us", so that "U.S." and "US" are one word. */
export const plainInitials = (s: string): string => s.replace(INITIALS, (_, before: string, w: string) => before + w.replace(/\./g, ''));

/** Where those full stops are in a text, for marking a match in the text as printed. */
export function initialDots(s: string): Set<number> {
  const out = new Set<number>();
  for (const m of s.matchAll(INITIALS)) for (let i = m.index! + m[1].length; i < m.index! + m[0].length; i++) if (s[i] === '.') out.add(i);
  return out;
}

/** Text as the search compares it: folded, and without thousands separators or the full stops in initials. Used for entries and for what is typed. */
export const searchFold = (s: string): string => plainInitials(plainNumbers(fold(s)));

/** Other forms of a name, each with the form the named index prints, and one other word for a page’s title. */
export const NICKNAMES: Record<string, string> = { larry: 'lawrence', timeline: 'chronology', les: 'leslie', marty: 'martin', steve: 'stephen', steven: 'stephen', bill: 'william', hilary: 'hillary', stephen: 'steven', joichi: 'joi', william: 'bill clinton', mgh: 'massachusetts general hospital', mit: 'massachusetts institute of technology' };
/** The other form, or undefined. The check is for the list's own words, so that "constructor" is an ordinary word. */
export const otherForm = (w: string): string | undefined => (Object.prototype.hasOwnProperty.call(NICKNAMES, w) ? NICKNAMES[w] : undefined);

/**
 * The words of a text, as they are indexed: folded, small words dropped. A word is a run of letters, digits,
 * $, % and apostrophes; a decimal number stays whole ("$6.5", "2.4"), and so does a number written with
 * thousands separators ("$200,937" is indexed as "$200937").
 */
export const words = (s: string): string[] =>
  (searchFold(s).match(/\$?\d+(?:\.\d+)+%?|[a-z0-9$%']+/g) ?? []).map((w) => w.replace(/^'+|'+$/g, '').replace(/'s$/, '')).filter((w) => w.length > 1 && !STOP.has(w));

const UNITS: Record<string, number> = { thousand: 1e3, k: 1e3, million: 1e6, mil: 1e6, mn: 1e6, m: 1e6, billion: 1e9, bn: 1e9, b: 1e9 };
const AMOUNT = /\$?(\d+(?:\.\d+)?)(?:[ -]?(thousand|million|billion|mil)|(mn|bn|[kmb]))(?![a-z0-9])/g;

/**
 * Sums of money written with a unit, each as { at, text, digits, plain }: where it was found, the words found,
 * the amount in plain digits and in the site's usual wording. "$6.5 million", "6.5m" and "$6.5-million" all
 * give digits "6500000" and plain "6.5 million". The index adds the digits to every entry that prints such a
 * sum, and the search page turns a typed sum into the same digits, so that the two meet however each is written.
 */
export function amounts(s: string): { at: number; text: string; digits: string; plain: string }[] {
  const out: { at: number; text: string; digits: string; plain: string }[] = [];
  for (const m of searchFold(s).matchAll(AMOUNT)) {
    const unit = m[2] ?? m[3];
    const word = UNITS[unit] === 1e3 ? 'thousand' : UNITS[unit] === 1e6 ? 'million' : 'billion';
    out.push({ at: m.index!, text: m[0], digits: String(Math.round(parseFloat(m[1]) * UNITS[unit])), plain: `${m[1]} ${word}` });
  }
  return out;
}

/** The words of a query. A possessive ending is dropped, as words() drops it ("Wexner's" and "Summers'" are searched as the names). Small words are dropped unless nothing else was typed. */
export const queryTerms = (q: string): string[] => {
  const all = searchFold(q).replace(/"/g, ' ').trim().split(/\s+/).map((w) => w.replace(/^[.,;:!?()]+|[.,;:!?()]+$/g, '').replace(/^'+/, '').replace(/'s?$/, '')).filter(Boolean);
  const kept = all.filter((w) => w.length > 1 && !STOP.has(w));
  return kept.length ? kept : all;
};

const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/**
 * Ascending entry numbers written as the gaps between them. Each gap is a base-32 number, lowest digit first;
 * every digit but the last is taken from the second half of DIGITS, which marks "more to come".
 */
export function packGaps(ascending: number[]): string {
  let out = '';
  let prev = 0;
  for (const n of ascending) {
    let gap = n - prev;
    prev = n;
    while (gap >= 32) { out += DIGITS[32 + (gap & 31)]; gap >>>= 5; }
    out += DIGITS[gap];
  }
  return out;
}

/** The reverse of packGaps. */
export function unpackGaps(packed: string): number[] {
  const out: number[] = [];
  let n = 0, gap = 0, shift = 0;
  for (let i = 0; i < packed.length; i++) {
    const d = DIGITS.indexOf(packed[i]);
    if (d >= 32) { gap |= (d - 32) << shift; shift += 5; continue; }
    gap |= d << shift;
    n += gap;
    out.push(n);
    gap = 0; shift = 0;
  }
  return out;
}
