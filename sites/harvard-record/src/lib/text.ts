/**
 * Small text helpers shared by the build (search index, source records, named index) and the search page.
 * No imports, so the browser bundle that uses them stays small.
 */

/**
 * Split a passage into whole sentences. A full stop, question mark or exclamation mark ends a sentence only
 * when it stands outside a quotation and outside brackets, and is followed by a space and a capital letter,
 * an opening quotation mark or a bracket. So no sentence returned ever stops inside a quotation.
 * Abbreviations that carry a full stop before a capital ("St. Thomas", "Mr. Epstein", "pp. 4", "Doe v. Harvard",
 * "Sept. 2019", "U.S. Virgin Islands") do not end one, and neither does a single initial: a capital letter and a
 * full stop that follow a space, an opening mark or the start of the text and come before a space and a capital
 * ("Derek C. Bok", "L. Rafael Reif"), unless the letter labels something ("Title I.", "Appendix B."). The rule errs towards not splitting: two sentences returned as one are still
 * whole sentences, and a name cut at its initial is not.
 */
export function sentences(text: string): string[] {
  const out: string[] = [];
  let depth = 0;   // inside “ ”
  let round = 0;   // inside ( )
  let start = 0;
  const abbr = /(?:\b(?:Mr|Mrs|Ms|Dr|St|Prof|Sen|Rep|Gov|Jr|Sr|No|vs|v|pp|p|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|Inc|Co|Corp|et al|[A-Z]\.[A-Z])\.)$/;
  // A single initial: the capital stands at the start, or after a space or an opening mark, and a capital follows.
  // A letter that numbers or labels something ("Title I.", "Appendix B.", "Part A.") is not an initial.
  const label = /\b(?:Title|Part|Section|Appendix|Article|Chapter|Exhibit|Schedule|Annex|Table|Figure|Volume|Phase|Class|Grade|Group|Type|Plan|Option|Row|Column)\s+[A-Z]\.$/;
  const initial = (i: number, rest: string) =>
    /[A-Z]/.test(text[i - 1] ?? '') && (i === 1 || /[\s(“‘]/.test(text[i - 2] ?? '')) && /^\s+[A-Z]/.test(rest)
    && !label.test(text.slice(Math.max(0, i - 14), i + 1));
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '“') depth++;
    else if (ch === '”') depth = Math.max(0, depth - 1);
    else if (ch === '(') round++;
    else if (ch === ')') round = Math.max(0, round - 1);
    if (depth || round) continue;
    // The end may be ". " or ".” " (the stop inside a quotation that has just closed) or ".) ".
    const stop = ch === '.' || ch === '?' || ch === '!' || ((ch === '”' || ch === ')') && /[.?!]/.test(text[i - 1] ?? ''));
    if (!stop) continue;
    const rest = text.slice(i + 1);
    if (!/^\s+[A-Z“‘(\d$]/.test(rest)) continue;
    if (ch === '.' && (abbr.test(text.slice(Math.max(0, i - 6), i + 1)) || initial(i, rest))) continue;
    out.push(text.slice(start, i + 1).trim());
    start = i + 1;
  }
  const tail = text.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

/** The first whole sentence of a passage. */
export const firstSentence = (text: string): string => sentences(text)[0] ?? '';

/** Straight quotation marks and apostrophes to curly ones, for frontmatter, which the Markdown step does not touch. */
export const curly = (s: string): string => s
  .replace(/(^|[\s(\[“‘])"/g, '$1“').replace(/"/g, '”')
  .replace(/(^|[\s(\[“])'/g, '$1‘').replace(/'/g, '’');

/** Anchor for a name or a heading: lower case, accents removed, hyphens between words. */
export const anchor = (s: string): string =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The label of a back-link in a reference list, counting from 0: a to z, then aa, ab, ac. */
export const letters = (k: number): string => (k > 25 ? String.fromCharCode(96 + Math.floor(k / 26)) : '') + String.fromCharCode(97 + (k % 26));

/**
 * A source's title as the register holds it is either the outlet's own headline or, where the headline is
 * withheld, this site's description of the item in square brackets.
 */
export function headlineOf(title: string): { kind: 'headline' | 'description'; text: string } {
  const m = title.match(/^\[(.*)\]$/s);
  return m ? { kind: 'description', text: m[1] } : { kind: 'headline', text: title };
}

/** The non-affiliation sentence that opens every meta description, so that a search result or link preview shows it even when the description is cut short. */
export const descriptionLead = 'Independent; not affiliated with Harvard University.';

/**
 * The meta description of a page: the non-affiliation sentence first, then the page's own description.
 * A description too long for the limit keeps only the whole sentences that fit, so it never stops mid-sentence;
 * if not even its first sentence fits, it is cut at a word and marked with an ellipsis.
 */
export function metaDescription(raw: string, max = 300): string {
  let d = raw.trim();
  if (d.startsWith(descriptionLead)) return d;
  // A description written with the sentence at its end has it moved to the front, not repeated.
  if (d.endsWith(descriptionLead)) d = d.slice(0, -descriptionLead.length).trim();
  const room = max - descriptionLead.length - 1;
  if (d.length > room) {
    let kept = '';
    for (const s of sentences(d)) {
      const next = kept ? `${kept} ${s}` : s;
      if (next.length > room) break;
      kept = next;
    }
    d = kept || d.slice(0, room - 1).replace(/\s+\S*$/, '').replace(/[,;:]$/, '') + '…';
  }
  return `${descriptionLead} ${d}`;
}
