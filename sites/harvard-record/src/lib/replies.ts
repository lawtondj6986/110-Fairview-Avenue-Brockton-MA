/** The words /responses/ prints for an entry of the named index. The page and its test share them. */
import type { Named, Reply } from '../data/named.ts';
import { formatDate } from './citations.ts';

export const replyKindLabels: Record<Reply['kind'], string> = {
  statement: 'Statement',
  for: 'Statement by a representative',
  declined: 'Declined to comment',
};

/** The line for an entry that records no reply. It says what was looked for, and nothing about the person. */
export function noReplyLine(n: Pick<Named, 'role' | 'noResponseLine' | 'responseSearched'>): string {
  if (n.noResponseLine === 'not-searched') return 'Not looked for.';
  if (n.noResponseLine === 'source') return 'Not looked for: named only as a source.';
  if (n.noResponseLine === 'official-role') return 'Not looked for: named only for an official role.';
  if (n.noResponseLine === 'own-statement') return 'Not looked for: the entry records the body’s own statement or decision.';
  if (n.responseSearched) return `None found in the sources read, which were searched for one on ${formatDate(n.responseSearched)}.`;
  return 'None found in the sources read.';
}
