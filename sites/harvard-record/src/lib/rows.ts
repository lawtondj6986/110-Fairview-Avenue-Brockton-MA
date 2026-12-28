/**
 * Small rules about ledger rows and the sources they cite, kept free of page code so that they can be tested.
 */
import type { Grade } from '../data/grades.ts';

/** The words printed beside the grade of a row that reached the site through another outlet. */
export const SECOND_HAND = 'Second-hand';
/** The words printed beside the grade of a row that says it is second-hand as to one of the statements in it. */
export const SECOND_HAND_IN_PART = 'Second-hand in part';

/**
 * A ledger row graded B2 rests only on a second-hand account (tests/rows.test.ts holds every B2 row to that), so the
 * marker is worked out from the grade and is never typed on a row.
 */
export const isSecondHand = (grade: Grade): boolean => grade === 'B2';

/**
 * The marker for a ledger row, or null. A row graded B2 is second-hand. A row with a higher grade whose claim or
 * whose limits open with the words “Second-hand” is second-hand as to one statement in it (“Second-hand as to …”)
 * and is marked as second-hand in part. Nothing is typed on a row: the marker follows the grade and the row's own
 * opening words.
 */
export function secondHandLabel(row: { grade: Grade; claim: string; caveat?: string }): string | null {
  if (isSecondHand(row.grade)) return SECOND_HAND;
  return /^Second-hand\b/.test(row.claim) || /^Second-hand\b/.test(row.caveat ?? '') ? SECOND_HAND_IN_PART : null;
}

/** The words printed beside a source that a row lists but that was not read for this site. */
export const NOT_READ = 'listed, not read';

/**
 * A source with neither a check date nor an `opened` date was not read for this site: nothing in a row is taken from it.
 * One with only an `opened` date was read when its rows were written and prints “pending check”, not “listed, not read”.
 */
export const isUnread = (s: { checked?: string; opened?: string }): boolean => !s.checked && !s.opened;

/** Ledger references in row order: by series letter, then by number. “B-2” comes before “B-10”, and “B” before “X”. */
export function sortRowIds(ids: readonly string[]): string[] {
  const key = (id: string): [string, number] => {
    const m = id.match(/^([A-Z]+)-(\d+)$/);
    return m ? [m[1], Number(m[2])] : [id, 0];
  };
  return [...ids].sort((a, b) => {
    const [la, na] = key(a);
    const [lb, nb] = key(b);
    return la < lb ? -1 : la > lb ? 1 : na - nb;
  });
}
