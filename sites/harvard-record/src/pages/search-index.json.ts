import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { sources } from '../data/sources';
import { claims } from '../data/claims';
import { faq } from '../data/faq';
import { nav } from '../config';
import { words, packGaps } from '../scripts/search-words';

/**
 * Compact search index, read only by /search/ in the reader's own browser.
 *
 *   docs   one entry per result: [title, url, kind, summary]. Kinds: p page, c ledger row, s source,
 *          g glossary term, l law explainer, h guide, q question.
 *   words  every other word found in the full text of those entries, once each, space-separated.
 *   post   for each word, in the same order and separated by full stops, the entries it occurs in: the gaps
 *          between ascending entry numbers, each written in base 32 with the digits of src/scripts/search-words.ts.
 *
 * Titles and summaries are searched directly, so the word list carries only what they do not already say.
 * Listing each word once, with the entries it is in, covers the whole text of every entry in about a
 * quarter of the space that repeating the text per entry took.
 */
const pageFiles = import.meta.glob(['./*.astro', './*/index.astro', './tools/*.astro'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** Title, summary and visible text of a page, read from its source file. */
function pages() {
  const out: { t: string; u: string; d: string; x: string }[] = [];
  const longNames = new Map(nav.map((n) => [n.href, n.long ?? n.label]));
  for (const [file, raw] of Object.entries(pageFiles)) {
    const name = file.replace(/^\.\//, '').replace(/\.astro$/, '');
    if (name === '404' || name === 'search') continue;
    const u = name === 'index' ? '/' : `/${name.replace(/\/index$/, '')}/`;
    const base = raw.slice(raw.indexOf('<Base'));
    const attr = (k: string) => base.match(new RegExp(`\\b${k}="([^"]*)"`))?.[1] ?? '';
    const t = attr('title') || longNames.get(u);
    if (!t) continue;
    let body = base.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
    for (let i = 0; i < 4; i++) body = body.replace(/\{[^{}]*\}/g, ' ');
    out.push({ t, u, d: attr('description'), x: `${longNames.get(u) ?? ''} ${body}` });
  }
  // The pages in the site's navigation come first, in its order.
  const order = nav.map((n) => n.href);
  const rank = (u: string) => (order.indexOf(u) + 1) || 99;
  return out.sort((a, b) => rank(a.u) - rank(b.u) || a.t.localeCompare(b.t));
}

export const GET: APIRoute = async () => {
  const [glossary, law, guides] = await Promise.all([getCollection('glossary'), getCollection('law'), getCollection('guides')]);
  const md = (s?: string) => (s ?? '').replace(/\]\([^)]*\)/g, '] ').replace(/<[^>]+>/g, ' ');
  const entries: { t: string; u: string; k: string; d: string; x: string }[] = [
    ...pages().map((p) => ({ ...p, k: 'p' })),
    ...claims.map((c) => ({ t: `${c.id}: ${c.claim}`, u: `/ledger/#${c.id}`, k: 'c', d: c.caveat ?? '', x: `${c.topic} ${c.sources.map((id) => sources[id]?.publisher ?? '').join(' ')}` })),
    ...Object.entries(sources).map(([id, s]) => ({ t: s.title, u: `/sources/${id}/`, k: 's', d: `${s.publisher}. Grade ${s.grade}.`, x: `${s.author ?? ''} ${s.date ?? ''} ${s.note ?? ''} ${id}` })),
    ...glossary.map((e) => ({ t: e.data.term, u: `/glossary/${e.id}/`, k: 'g', d: e.data.short, x: `${e.data.aliases.join(' ')} ${e.data.category} ${md(e.body)}` })),
    ...law.map((e) => ({ t: e.data.title, u: `/law/${e.id}/`, k: 'l', d: e.data.short, x: `${e.data.citation} ${e.data.jurisdiction} ${md(e.body)}` })),
    ...guides.map((e) => ({ t: e.data.title, u: `/guides/${e.id}/`, k: 'h', d: e.data.description, x: md(e.body) })),
    ...faq.flatMap((s) => s.items).map((i) => { const a = i.a.replace(/<[^>]+>/g, ''); return { t: i.q, u: '/faq/', k: 'q', d: a.slice(0, 180), x: a.slice(180) }; }),
  ];

  const postings = new Map<string, number[]>();
  entries.forEach((e, i) => {
    const own = new Set(words(`${e.t} ${e.d}`));
    for (const w of new Set(words(e.x))) {
      if (own.has(w)) continue;
      const list = postings.get(w);
      if (list) list.push(i); else postings.set(w, [i]);
    }
  });
  const vocab = [...postings.keys()].sort();
  const index = {
    docs: entries.map((e) => [e.t, e.u, e.k, e.d]),
    words: vocab.join(' '),
    post: vocab.map((w) => packGaps(postings.get(w)!)).join('.'),
  };
  return new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json' } });
};
