/**
 * "See also" links between the reference pages, worked out from the pages themselves and kept conservative.
 *
 * The measure is the glossary: the terms an explainer or guide uses are found with the same matcher that links
 * a term's first mention on a record page (src/lib/terms.ts). One page lists another only if
 *   - the two share at least `minShared` glossary terms that are not among the most common ones (a term used
 *     by more than one page in ten says little about what a page is about), or
 *   - the pair is given by hand as related (`allow`),
 * and the pair is not on the deny list (`deny`), which holds pairings that a reader found wrong or misleading.
 * Both lists are in src/data/related-pairs.ts and apply in both directions.
 *
 * Nothing else puts a page on a list. There is no fallback to the words two pages share, and a page is not
 * added to its nearest neighbours to make up a number: a page with no good neighbour shows no list, and a page
 * that no other page lists is still reached from its index.
 * A glossary entry, in turn, lists the explainers and guides that use its term.
 *
 * Pure functions, unit-tested; src/lib/reference.ts feeds them the site's content.
 */
import { linkTerms, type GlossaryTerm } from './terms.ts';

export interface RefDoc { key: string; text: string }
export type Pair = readonly [string, string];
export interface RelateOptions {
  /** The most pages a list holds. */
  perPage?: number;
  /** The fewest uncommon glossary terms two pages must share. */
  minShared?: number;
  /** A term used by more than this many pages is common and does not count. Default: one page in ten, and never fewer than four. */
  commonOver?: number;
  /** Pairs never listed, in either direction. */
  deny?: readonly Pair[];
  /** Pairs listed whatever terms they share, in both directions, unless denied. */
  allow?: readonly Pair[];
}
export interface Related {
  /** For each explainer or guide, the keys of the pages listed under "See also", closest first. May be empty. */
  related: Map<string, string[]>;
  /** For each glossary term id, the keys of the explainers and guides that use it, in the order given. */
  usedIn: Map<string, string[]>;
  /** For each explainer or guide, the glossary term ids found in it. */
  terms: Map<string, string[]>;
  /** The glossary term ids too widely used to count towards a pairing. */
  common: Set<string>;
}

/** Markdown as plain running text: link targets, emphasis marks, headings and citation tokens removed. */
export const plainText = (md: string): string =>
  md.replace(/\]\([^)]*\)/g, ']').replace(/\[@[^\]]*\]/g, ' ').replace(/^#+\s.*$/gm, ' ').replace(/[*_`>#[\]]/g, ' ').replace(/</g, ' ');

/** One name for a pair, whichever way round it is given. */
export const pairKey = (a: string, b: string): string => (a < b ? `${a} | ${b}` : `${b} | ${a}`);

/** The uncommon glossary terms two pages share. */
export function sharedTerms(r: Pick<Related, 'terms' | 'common'>, a: string, b: string): string[] {
  const tb = new Set(r.terms.get(b) ?? []);
  return (r.terms.get(a) ?? []).filter((t) => tb.has(t) && !r.common.has(t));
}

export function relate(docs: RefDoc[], glossary: GlossaryTerm[], opts: RelateOptions = {}): Related {
  const perPage = opts.perPage ?? 4;
  const minShared = opts.minShared ?? 2;
  const order = [...docs].sort((a, b) => a.key.localeCompare(b.key));
  const commonOver = opts.commonOver ?? Math.max(4, Math.floor(order.length / 10));
  const deny = new Set((opts.deny ?? []).map(([a, b]) => pairKey(a, b)));
  const allow = new Set((opts.allow ?? []).map(([a, b]) => pairKey(a, b)));
  const terms = new Map<string, string[]>();
  const usedIn = new Map<string, string[]>();
  for (const d of order) {
    const found = linkTerms(`<p>${plainText(d.text)}</p>`, glossary).linked;
    terms.set(d.key, found);
    for (const t of found) { const l = usedIn.get(t); if (l) l.push(d.key); else usedIn.set(t, [d.key]); }
  }
  const common = new Set([...usedIn].filter(([, l]) => l.length > commonOver).map(([t]) => t));
  // Among the terms that count, one used by two pages says more than one used by ten.
  const weight = (t: string) => Math.log(1 + order.length / usedIn.get(t)!.length);
  const related = new Map<string, string[]>();
  for (const a of order) {
    const list: { key: string; s: number }[] = [];
    for (const b of order) {
      if (b.key === a.key || deny.has(pairKey(a.key, b.key))) continue;
      const shared = sharedTerms({ terms, common }, a.key, b.key);
      const byHand = allow.has(pairKey(a.key, b.key));
      if (!byHand && shared.length < minShared) continue;
      // A pair given by hand goes first.
      list.push({ key: b.key, s: shared.reduce((s, t) => s + weight(t), 0) + (byHand ? 1000 : 0) });
    }
    list.sort((x, y) => y.s - x.s || x.key.localeCompare(y.key));
    related.set(a.key, list.slice(0, perPage).map((x) => x.key));
  }
  return { related, usedIn, terms, common };
}
