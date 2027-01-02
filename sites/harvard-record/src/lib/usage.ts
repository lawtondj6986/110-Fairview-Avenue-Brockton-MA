/**
 * Works out, at build time, which pages cite which source.
 * Page files are read as raw text; data files are mapped to the page that renders them.
 */
import { ped, hms, reviews, before2008 } from '../data/timelines';
import { comparison } from '../data/comparison';
import { bothItems } from '../data/harvard-and-mit';
import { emailEntries } from '../data/epstein-emails';

const pageFiles = import.meta.glob('../pages/*.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const titles: Record<string, string> = {
  '/': 'Overview',
  '/program-for-evolutionary-dynamics/': 'Program for Evolutionary Dynamics',
  '/harvard-medical-school/': 'Harvard Medical School and the Personal Genome Project',
  '/donor-pathways/': 'Donors Epstein introduced: what the reviews found',
  '/dna-genetics/': 'The DNA and genetics record',
  '/campus-safety/': 'Campus safety and sexual misconduct',
  '/comparison/': 'Cross-institutional comparison',
  '/harvard-and-mit/': 'Harvard and MIT named in the same source',
  '/harvard-reviews/': 'Harvard’s reviews of its Epstein connections',
  '/before-2008/': 'Before the conviction: 1992 to 2008',
  '/document-releases/': 'The 2025–26 document releases',
  '/epstein-emails/': 'Emails that mention Harvard',
  '/donors-and-community/': 'Donors named, and the community response',
  '/ghislaine-maxwell/': 'What Ghislaine Maxwell said about Harvard, and why it is untested',
  '/clintons-and-harvard/': 'Bill and Hillary Clinton, the Clinton Foundation and Harvard: what the sources we read show and do not show',
  '/dershowitz-and-harvard/': 'Alan M. Dershowitz, Harvard Law School and Jeffrey Epstein: what the sources we read show and do not show',
};

export interface Usage { path: string; title: string; count: number }

export function buildUsage(): Record<string, Usage[]> {
  const out: Record<string, Record<string, number>> = {};
  const add = (id: string, path: string, n = 1) => {
    if (!titles[path]) return;
    out[id] ??= {};
    out[id][path] = (out[id][path] ?? 0) + n;
  };
  for (const [file, text] of Object.entries(pageFiles)) {
    const name = file.split('/').pop()!.replace('.astro', '');
    const path = name === 'index' ? '/' : `/${name}/`;
    for (const m of text.matchAll(/<Cite\s+id="([^"]+)"/g)) add(m[1], path);
  }
  ped.forEach((e) => e.cites.forEach((c) => add(c.id, '/program-for-evolutionary-dynamics/')));
  hms.forEach((e) => e.cites.forEach((c) => add(c.id, '/harvard-medical-school/')));
  reviews.forEach((e) => e.cites.forEach((c) => add(c.id, '/harvard-reviews/')));
  before2008.forEach((e) => e.cites.forEach((c) => add(c.id, '/before-2008/')));
  comparison.rows.forEach((r) => r.cells.forEach((c) => c.cites.forEach((id) => add(id, '/comparison/'))));
  // The citations of this page are in its data file, not in the page's text, so they are counted here.
  bothItems.forEach((i) => i.cites.forEach((c) => add(c.id, '/harvard-and-mit/')));
  emailEntries.forEach((e) => e.cites.forEach((c) => add(c.id, '/epstein-emails/')));

  return Object.fromEntries(
    Object.entries(out).map(([id, pages]) => [
      id,
      Object.entries(pages).map(([path, count]) => ({ path, title: titles[path], count })).sort((a, b) => b.count - a.count),
    ]),
  );
}

export const pageTitles = titles;
