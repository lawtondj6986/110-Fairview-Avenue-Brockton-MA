/**
 * What the ledger rests on, counted from the data: how many publishers stand behind a row, how the sources were read,
 * and what the correction log records. Pure functions, used by the ledger, the downloads and /transparency/, and
 * tested in tests/transparency.test.ts. The counts on those pages are made here and not typed. Two things in them are
 * judgements made by reading an entry: a publisher's group (src/data/publishers.ts) and what a correction corrected
 * (`about` in src/data/updates.ts). The number of pairs compared is kept by hand in src/data/research.ts.
 */
import type { Claim } from '../data/claims.ts';
import type { Source } from '../data/sources.ts';
import { sources as register } from '../data/sources.ts';
import { publisherGroupOf, publisherGroups, type PublisherGroup } from '../data/publishers.ts';
import type { CorrectionKind, UpdateEntry } from '../data/updates.ts';
import { isUnread } from './rows.ts';
import { updateId } from './export.ts';

/** The words printed under the sources of a row that rests on one publisher. */
export const ONE_PUBLISHER = 'One publisher';

type Register = Record<string, Source>;

/** The publisher group of a source. A name that is not in the map is an error, never a guess. */
export function groupOf(publisher: string): PublisherGroup {
  const g = publisherGroupOf[publisher];
  if (!g) throw new Error(`Publisher “${publisher}” has no group in src/data/publishers.ts`);
  return g;
}

/** The publisher groups behind a row, each once. A source that was listed and not read is left out: nothing rests on it. */
export function rowPublishers(row: Pick<Claim, 'sources'>, reg: Register = register): PublisherGroup[] {
  return [...new Set(row.sources.filter((id) => !isUnread(reg[id])).map((id) => groupOf(reg[id].publisher)))];
}

/** True where every source the row rests on comes from one publisher. */
export const onePublisher = (row: Pick<Claim, 'sources'>, reg: Register = register): boolean => rowPublishers(row, reg).length === 1;

export interface PublisherCount { group: PublisherGroup; name: string; kind: string; rows: Claim[] }

/** The one-publisher rows by publisher, the largest group first, then by name. */
export function onePublisherRows(rows: Claim[], reg: Register = register): PublisherCount[] {
  const by = new Map<PublisherGroup, Claim[]>();
  for (const r of rows) {
    const g = rowPublishers(r, reg);
    if (g.length === 1) by.set(g[0], [...(by.get(g[0]) ?? []), r]);
  }
  return [...by].map(([group, list]) => ({ group, name: publisherGroups[group].name, kind: publisherGroups[group].kind, rows: list }))
    .sort((a, b) => b.rows.length - a.rows.length || a.name.localeCompare(b.name));
}

/** How a source was read: in full or as far as the page printed it on its publisher's own site, on another site, in part, or not at all. */
export type Reading = 'own' | 'copy' | 'part' | 'not';
export function readingOf(s: Source): Reading {
  if (isUnread(s)) return 'not';
  if (s.unreadable) return 'part';
  return s.copyOn ? 'copy' : 'own';
}

/** Rows that cite Harvard's 2020 report or the letter that published it, and rows that rest on Harvard's own account alone. */
export const HARVARD_REVIEW = ['harvard-2020-report', 'bacow-2020'];
export const citesHarvardReview = (row: Pick<Claim, 'sources'>): boolean => row.sources.some((id) => HARVARD_REVIEW.includes(id));
export const restsOnHarvardAlone = (row: Pick<Claim, 'sources'>, reg: Register = register): boolean => {
  const g = rowPublishers(row, reg);
  return g.length === 1 && g[0] === 'harvard';
};

/**
 * Rows counted with more than one publisher whose sources are only the 2020 report, the letter that published it and
 * Harvard Magazine's account of it. For what Harvard did they rest on one document, though two publishers are cited.
 * An article that adds reporting of its own is not in the list; add another account of the report here if one is cited.
 */
export const REPORT_ACCOUNTS = ['hm-2020-report'];
export const restsOnReportAndItsAccount = (row: Pick<Claim, 'sources'>, reg: Register = register): boolean => {
  const read = row.sources.filter((id) => !isUnread(reg[id]));
  return citesHarvardReview({ sources: read }) && read.some((id) => REPORT_ACCOUNTS.includes(id)) && read.every((id) => HARVARD_REVIEW.includes(id) || REPORT_ACCOUNTS.includes(id));
};

export interface CorrectionRef { id: string; n: number; date: string }

/** The correction entries of the log under each kind of thing they correct, newest first. An entry can stand under several. */
export function correctionsByKind(updates: UpdateEntry[]): Record<CorrectionKind, CorrectionRef[]> {
  const out = {} as Record<CorrectionKind, CorrectionRef[]>;
  updates.forEach((u, i) => {
    if (u.kind !== 'Correction') return;
    for (const k of u.about ?? []) (out[k] ??= []).push({ id: updateId(u, i, updates.length), n: updates.length - i, date: u.date });
  });
  return out;
}
