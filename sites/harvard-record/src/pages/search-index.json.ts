import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { sources } from '../data/sources';
import { claims } from '../data/claims';
import { faq } from '../data/faq';
import { named } from '../data/named';
import { openQuestions } from '../data/open-questions';
import { formatDate } from '../lib/citations';
import { anchor, firstSentence, headlineOf, sentences } from '../lib/text';
import { nav } from '../config';
import { buildIndex } from '../scripts/search-core';
import { pageDataText } from '../lib/page-data-text';

/**
 * Compact search index, read only by /search/ in the reader's own browser.
 *
 *   docs   one entry per result: [title, url, kind, summary]. Kinds: n entry in the named index, p page,
 *          c ledger row, s source, g glossary term, l law explainer, h guide, q question (of /faq/, or one of /open-questions/).
 *
 * Three rules for what a result may show about a person. An entry in the named index is listed first and
 * its summary is whole: why the name appears, the response, and what the record does not say. A source is
 * titled by its publisher and date, never by the outlet's headline standing alone as a link; the headline is
 * given in the summary, in quotation marks and attributed. A ledger row's summary is its whole caveat, and
 * the search page shows whole sentences of it. The edit history of a row is not indexed.
 *   words  every other word found in the full text of those entries, once each, space-separated. An entry that
 *          prints a sum of money with a unit ("$6.5 million") also carries the sum in plain digits ("6500000"),
 *          so that a search finds it however the sum is typed.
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
    // A page whose items are printed from a data file has their words added (src/lib/page-data-text.ts).
    // The words of the page's own address are searched too: /transparency/ does not use its name in its title or text.
    out.push({ t, u, d: attr('description'), x: `${longNames.get(u) ?? ''} ${name.replace(/[-/]/g, ' ')} ${body} ${pageDataText[u] ?? ''}` });
  }
  // The pages in the site's navigation come first, in its order.
  const order = nav.map((n) => n.href);
  const rank = (u: string) => (order.indexOf(u) + 1) || 99;
  return out.sort((a, b) => rank(a.u) - rank(b.u) || a.t.localeCompare(b.t));
}

export const GET: APIRoute = async () => {
  const [glossary, law, guides] = await Promise.all([getCollection('glossary'), getCollection('law'), getCollection('guides')]);
  for (const list of [glossary, law, guides]) list.sort((a, b) => (a.id < b.id ? -1 : 1)); // the collections come in whatever order Astro's cache holds them
  const md = (s?: string) => (s ?? '').replace(/\]\([^)]*\)/g, '] ').replace(/<[^>]+>/g, ' ');
  const sourceEntry = (id: string, s: (typeof sources)[string]) => {
    const h = headlineOf(s.title);
    const note = firstSentence(s.note ?? '');
    const d = h.kind === 'headline' ? `Headline, in the outlet’s words: “${h.text}”${/[.?!]$/.test(h.text) ? '' : '.'}${note ? ` ${note}` : ''}` : `Description: ${h.text}.${note ? ` ${note}` : ''}`;
    return { t: `Source: ${s.publisher}, ${formatDate(s.date) || 'undated'}`, u: `/sources/${id}/`, k: 's', d, x: `${s.author ?? ''} ${s.date ?? ''} ${s.note ?? ''} ${id}` };
  };
  const namedEntry = (n: (typeof named)[number]) => {
    const response = n.brief?.response ?? (n.response ? firstSentence(n.response) : '');
    const d = [firstSentence(n.why), response && `Response: ${response}`, firstSentence(n.recordDoesNotSay)].filter(Boolean).join(' ');
    return { t: n.name, u: `/named/#${anchor(n.sort)}`, k: 'n', d, x: `${n.why} ${n.recordSays} ${n.recordMore ?? ''} ${n.response ?? ''} ${n.recordDoesNotSay} ${n.claims.join(' ')}` };
  };
  const entries: { t: string; u: string; k: string; d: string; x: string }[] = [
    ...[...named.filter((n) => n.role !== 'campus'), ...named.filter((n) => n.role === 'campus')].map(namedEntry), // the campus-safety entries last: equal results keep this order
    ...pages().map((p) => ({ ...p, k: 'p' })),
    ...claims.map((c) => ({ t: `${c.id}: ${c.claim}`, u: `/ledger/#${c.id}`, k: 'c', d: c.caveat ?? '', x: `${c.topic} ${c.sources.map((id) => sources[id]?.publisher ?? '').join(' ')}` })),
    ...Object.entries(sources).map(([id, s]) => sourceEntry(id, s)),
    ...glossary.map((e) => ({ t: e.data.term, u: `/glossary/${e.id}/`, k: 'g', d: e.data.short, x: `${e.data.aliases.join(' ')} ${e.data.category} ${md(e.body)}` })),
    ...law.map((e) => ({ t: e.data.title, u: `/law/${e.id}/`, k: 'l', d: e.data.short, x: `${e.data.citation} ${e.data.jurisdiction} ${md(e.body)}` })),
    ...guides.map((e) => ({ t: e.data.title, u: `/guides/${e.id}/`, k: 'h', d: e.data.description, x: md(e.body) })),
    ...faq.flatMap((s) => s.items).map((i) => { const a = i.a.replace(/<[^>]+>/g, ''); const [first, ...rest] = sentences(a); return { t: i.q, u: '/faq/', k: 'q', d: first ?? '', x: rest.join(' ') }; }),
    // The reply stands in the summary, so that a result about a person shows it beside what the sources say.
    ...openQuestions.map((q) => ({ t: q.question, u: `/open-questions/#${q.id}`, k: 'q', d: `Open question. ${q.say}${q.reply ? ` What those concerned have said: ${q.reply}` : ''}`, x: `unanswered ${q.why} ${q.settle} ${q.rows.join(' ')}` })),
  ];

  const index = buildIndex(entries);
  return new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json' } });
};
