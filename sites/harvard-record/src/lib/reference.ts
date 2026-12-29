/**
 * The site's reference content (law explainers and guides) fed to src/lib/related.ts, once per build.
 * Used by the pages of the three collections to print their "See also" and "Used in" lists.
 */
import { getCollection } from 'astro:content';
import { relate, type Related } from './related.ts';
import { relatedDeny, relatedAllow } from '../data/related-pairs.ts';

export interface RefPage { key: string; href: string; title: string; short: string; kind: 'Law explainer' | 'Guide' }

let cache: Promise<{ rel: Related; pages: Map<string, RefPage> }> | null = null;

export function referenceLinks(): Promise<{ rel: Related; pages: Map<string, RefPage> }> {
  cache ??= (async () => {
    const [glossary, law, guides] = await Promise.all([getCollection('glossary'), getCollection('law'), getCollection('guides')]);
    const pages = new Map<string, RefPage>();
    const docs: { key: string; text: string }[] = [];
    for (const e of law) {
      const key = `law/${e.id}`;
      pages.set(key, { key, href: `/law/${e.id}/`, title: e.data.title, short: e.data.short, kind: 'Law explainer' });
      docs.push({ key, text: `${e.data.title}. ${e.data.short} ${e.body ?? ''}` });
    }
    for (const e of guides) {
      const key = `guides/${e.id}`;
      pages.set(key, { key, href: `/guides/${e.id}/`, title: e.data.title, short: e.data.description, kind: 'Guide' });
      docs.push({ key, text: `${e.data.title}. ${e.data.description} ${e.body ?? ''}` });
    }
    const terms = glossary.map((e) => ({ id: e.id, term: e.data.term, short: e.data.short, aliases: e.data.aliases })).sort((a, b) => (a.id < b.id ? -1 : 1));
    return { rel: relate(docs, terms, { deny: relatedDeny, allow: relatedAllow }), pages };
  })();
  return cache;
}

/** The pages listed under "Related" on an explainer or guide. */
export async function relatedPages(key: string): Promise<RefPage[]> {
  const { rel, pages } = await referenceLinks();
  return (rel.related.get(key) ?? []).map((k) => pages.get(k)!).filter(Boolean);
}

/** The explainers and guides that use a glossary term: explainers first, at most `max`. */
export async function pagesUsing(termId: string, max = 6): Promise<RefPage[]> {
  const { rel, pages } = await referenceLinks();
  const all = (rel.usedIn.get(termId) ?? []).map((k) => pages.get(k)!).filter(Boolean);
  return [...all.filter((p) => p.kind === 'Law explainer'), ...all.filter((p) => p.kind === 'Guide')].slice(0, max);
}
