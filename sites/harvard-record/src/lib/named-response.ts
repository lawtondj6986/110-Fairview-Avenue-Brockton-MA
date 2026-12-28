/**
 * The line printed under "Response" on /named/ for an entry that has no response of its own.
 *
 * It is made here, from the entry's data, and is never written by hand for a person: an entry about whom the site
 * states something a person or body might answer, and for whom the pages read were searched for a published response
 * without result, carries `responseSearched` (the date of the search) and prints the standard line. An entry that
 * prints no line says why in `noResponseLine`. An entry with a `response` prints that and nothing else.
 */
import type { Named } from '../data/named.ts';
import { formatDate } from './citations.ts';

export function responseSearchedLine(n: Pick<Named, 'response' | 'responseSearched'>): string | null {
  if (n.response || !n.responseSearched) return null;
  return `No published response was found in the pages read for this site, which were searched for one on ${formatDate(n.responseSearched)}.`;
}
