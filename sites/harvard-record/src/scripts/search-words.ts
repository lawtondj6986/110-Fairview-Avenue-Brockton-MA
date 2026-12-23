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

/** The words of a text, as they are indexed: folded, split on anything that is not a letter, digit, $ or %, small words dropped. */
export const words = (s: string): string[] =>
  fold(s).split(/[^a-z0-9$%']+/).map((w) => w.replace(/^'+|'+$/g, '').replace(/'s$/, '')).filter((w) => w.length > 1 && !STOP.has(w));

/** The words of a query. Small words are dropped unless nothing else was typed. */
export const queryTerms = (q: string): string[] => {
  const all = fold(q).trim().split(/\s+/).filter(Boolean);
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
