/**
 * The words of a page that are held in a data file and not in the page's own .astro text.
 *
 * The search index reads a page's text from its source file after removing every `{...}` expression, so a page
 * that prints its items from a data file would otherwise be found only by its title, description and headings.
 * Add a line here for any such page. Plain text: tags are removed.
 */
import { bothItems, bothNotFound } from '../data/harvard-and-mit.ts';
import { emailEntries, emailReleases } from '../data/epstein-emails.ts';

const plain = (s: string) => s.replace(/<[^>]+>/g, ' ');

export const pageDataText: Record<string, string> = {
  '/harvard-and-mit/': plain([
    ...bothItems.flatMap((i) => [i.heading, i.statement, ...i.passage, i.responses, i.limit, i.row]),
    ...bothNotFound,
  ].join(' ')),
  '/epstein-emails/': plain([
    ...emailEntries.flatMap((e) => [e.heading, e.date, e.from, e.to, e.releaseNote ?? '', e.through, e.statement, ...e.passage, e.responses, e.limit, ...e.people, ...e.rows]),
    ...emailReleases.flatMap((r) => [r.name, r.by, r.when]),
  ].join(' ')),
};
