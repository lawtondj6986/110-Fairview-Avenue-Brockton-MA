/**
 * The search page. Everything happens in the reader's browser: the index is one static file fetched from this
 * site, what is typed is never sent anywhere, and nothing is stored. The query is kept in the part of the
 * address after "#", which browsers do not send to a server, so a search can be bookmarked or shared by the
 * reader without it reaching the site's logs.
 */
import { searchFold } from './search-words';
import { hasTerm, markSpans, prepare, search, type Doc, type Index, type Kind, type RawIndex, type Result } from './search-core';
import { sentences } from '../lib/text';

const KINDS: { k: Kind; label: string; one: string; many: string }[] = [
  // The groups are shown in the order search-core.ts decides: when a name is typed, the named index is first,
  // so that the search opens on the entry that carries the person's response.
  { k: 'n', label: 'People and bodies named', one: 'entry in the named index', many: 'entries in the named index' },
  { k: 'p', label: 'Pages', one: 'page', many: 'pages' },
  { k: 'c', label: 'Ledger rows', one: 'ledger row', many: 'ledger rows' },
  { k: 's', label: 'Sources', one: 'source', many: 'sources' },
  { k: 'g', label: 'Glossary', one: 'glossary term', many: 'glossary terms' },
  { k: 'l', label: 'Law', one: 'law explainer', many: 'law explainers' },
  { k: 'h', label: 'Guides', one: 'guide', many: 'guides' },
  { k: 'q', label: 'Questions', one: 'question', many: 'questions' },
];
const PER_GROUP = 6;   // shown per kind until the reader asks for the rest

const input = document.getElementById('q') as HTMLInputElement;
const form = document.getElementById('search-form') as HTMLFormElement;
const status = document.getElementById('status')!;
const results = document.getElementById('results')!;
const kinds = document.getElementById('kinds')!;
const idle = document.getElementById('search-idle')!;
const none = document.getElementById('search-none')!;
const START = status.textContent ?? '';
// The visible line changes as each letter is typed. A screen reader is told the count once typing has paused,
// through a second, hidden line, so that it does not queue a sentence per letter.
const live = document.getElementById('status-live')!;
let spoken = 0;
new MutationObserver(() => {
  clearTimeout(spoken);
  spoken = window.setTimeout(() => { live.textContent = status.textContent; }, 600);
}).observe(status, { childList: true });

let index: Promise<Index> | null = null;
let only: Kind | '' = '';
const expanded = new Set<Kind>();

function load(): Promise<Index> {
  index ??= fetch(form.dataset.index!, { credentials: 'omit', referrerPolicy: 'no-referrer' })
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((raw: RawIndex) => prepare(raw));
  index.catch(() => { index = null; });
  return index;
}

/** The text as nodes, with each typed word marked where it occurs. Matching ignores case, accents, quote style and thousands separators. */
function marked(text: string, terms: string[]): DocumentFragment {
  const frag = document.createDocumentFragment();
  let pos = 0;
  for (const [a, b] of markSpans(text, terms)) {
    if (a > pos) frag.append(text.slice(pos, a));
    const m = document.createElement('mark');
    m.textContent = text.slice(a, b);
    frag.append(m);
    pos = b;
  }
  if (pos < text.length) frag.append(text.slice(pos));
  return frag;
}

/**
 * The summary shown under a result, in whole sentences only. The first sentence is always given whole: for a
 * ledger row that is the first sentence of its caveat, which is where a response or a limit is stated. If
 * the typed words occur in a later sentence, that sentence follows, whole. Nothing is cut at a character
 * count, so a summary never stops inside a sentence or inside a quotation. An entry in the named index is
 * given in full.
 */
function snippet(d: Doc, terms: string[]): string {
  if (d.k === 'n') return d.d;
  const all = sentences(d.d);
  if (all.length <= 1) return d.d;
  const hit = all.findIndex((s, i) => i > 0 && terms.some((t) => hasTerm(searchFold(s), t)));
  if (hit === -1 || terms.some((t) => hasTerm(searchFold(all[0]), t))) return all[0];
  return `${all[0]}${hit > 1 ? ' …' : ''} ${all[hit]}`;
}

function item(d: Doc, terms: string[]): HTMLLIElement {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = d.u;
  a.rel = 'noreferrer';
  // A ledger row is titled "B-01: the claim": the reference is set apart from the claim it names.
  const ref = d.k === 'c' ? d.t.match(/^([A-Z]+-\d+): /) : null;
  if (ref) {
    a.className = 'sr-claim';
    const b = document.createElement('b');
    b.append(marked(ref[1], terms));
    a.append(b, marked(d.t.slice(ref[0].length), terms));
  } else a.append(marked(d.t, terms));
  li.append(a);
  if (d.d) { const p = document.createElement('p'); p.append(marked(snippet(d, terms), terms)); li.append(p); }
  const path = document.createElement('span');
  path.className = 'sr-path';
  path.textContent = d.u;
  li.append(path);
  return li;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function chip(label: string, n: number, k: Kind | ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.setAttribute('aria-pressed', String(only === k));
  b.append(label, ' ');
  const c = document.createElement('span'); c.className = 'chip-n'; c.textContent = String(n);
  b.append(c);
  b.addEventListener('click', () => { only = k; render(true); });
  return b;
}

let last: ({ q: string } & Result) | null = null;

async function run() {
  const raw = input.value.trim();
  const q = searchFold(raw);
  history.replaceState(history.state, '', raw ? `${location.pathname}#q=${encodeURIComponent(raw)}` : location.pathname);
  if (q.length < 2) {
    last = null;
    results.replaceChildren(); kinds.replaceChildren(); kinds.hidden = true;
    idle.hidden = false; none.hidden = true;
    status.textContent = START;
    return;
  }
  let ix: Index;
  // On a slow connection, say that the index is on its way, in the status line, which is read aloud. If the
  // reader has typed more or cleared the box since, this run no longer speaks for the page.
  const slow = window.setTimeout(() => {
    if (input.value.trim() !== raw) return;
    idle.hidden = true;
    status.textContent = 'Loading the index…';
  }, 500);
  try {
    ix = await load();
  } catch {
    results.replaceChildren();
    status.textContent = 'The search index could not be loaded. Check your connection and try again.';
    return;
  } finally {
    clearTimeout(slow);
  }
  if (input.value.trim() !== raw) return; // the reader has typed more since
  if (last?.q !== q) { only = ''; expanded.clear(); }
  last = { q, ...search(ix, raw) };
  render(false);
}

function render(keepFocus: boolean) {
  if (!last) return;
  const { hits, marks: terms } = last;
  const by = new Map<Kind, Doc[]>();
  for (const h of hits) { const l = by.get(h.d.k); if (l) l.push(h.d); else by.set(h.d.k, [h.d]); }
  if (only && !by.has(only)) only = '';
  idle.hidden = true;
  none.hidden = hits.length > 0;
  if (!hits.length) {
    results.replaceChildren(); kinds.replaceChildren(); kinds.hidden = true;
    status.textContent = `No results for “${input.value.trim()}”.`;
    return;
  }
  const present = last.order.map((k) => KINDS.find((x) => x.k === k)!);
  // What the search did with the words, said before the count: a reference it recognised, a spelling it
  // changed, or words it could not find together.
  const notes: string[] = [];
  if (last.row) notes.push(`Ledger row ${last.row} is listed first. Press Enter to open it in the ledger.`);
  for (const c of last.corrected) notes.push(`Nothing on the site has “${c.from}”. Showing results for “${c.to}”.`);
  if (last.relaxed) notes.push('No entry has every word you typed. These have most of them.');
  status.textContent = `${notes.length ? notes.join(' ') + ' ' : ''}${plural(hits.length, 'result', 'results')}: ${present.map((k) => plural(by.get(k.k)!.length, k.one, k.many)).join(', ')}.`;

  const pressed = keepFocus ? 0 : -1;
  kinds.replaceChildren(chip('All', hits.length, ''), ...present.map((k) => chip(k.label, by.get(k.k)!.length, k.k)));
  kinds.hidden = present.length < 2;
  if (pressed >= 0) (kinds.querySelector<HTMLButtonElement>('[aria-pressed="true"]'))?.focus();

  const out: HTMLElement[] = [];
  for (const k of present) {
    if (only && only !== k.k) continue;
    const docs = by.get(k.k)!;
    const all = Boolean(only) || expanded.has(k.k) || docs.length <= PER_GROUP + 1;
    const sec = document.createElement('section');
    sec.className = 'sr-group';
    const h = document.createElement('h2');
    h.id = `sr-${k.k}`;
    h.append(k.label, ' ');
    const n = document.createElement('span'); n.className = 'sr-n'; n.textContent = String(docs.length);
    h.append(n);
    sec.setAttribute('aria-labelledby', h.id);
    const ol = document.createElement('ol');
    ol.className = 'search-results';
    for (const d of all ? docs : docs.slice(0, PER_GROUP)) ol.append(item(d, terms));
    sec.append(h, ol);
    if (!all) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'sr-more';
      more.textContent = `Show all ${docs.length} ${k.many}`;
      more.addEventListener('click', () => {
        expanded.add(k.k);
        const next = docs.slice(PER_GROUP).map((d) => item(d, terms));
        ol.append(...next);
        more.remove();
        next[0]?.querySelector('a')?.focus();
      });
      sec.append(more);
    }
    out.push(sec);
  }
  results.replaceChildren(...out);
}

// ---- Keyboard: the arrow keys walk from the box through the results and back, Escape clears. ----
// No single-character shortcut is used, so nothing fires while the reader is typing or dictating elsewhere.
const links = () => [...results.querySelectorAll<HTMLAnchorElement>('.search-results a')];
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (e.key === 'Escape' && (t === input || results.contains(t)) && input.value) { e.preventDefault(); input.value = ''; input.focus(); run(); return; }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  if (t !== input && !(t instanceof HTMLAnchorElement && results.contains(t))) return;
  const list = links();
  if (!list.length) return;
  const at = t === input ? -1 : list.indexOf(t as HTMLAnchorElement);
  const next = e.key === 'ArrowDown' ? at + 1 : at - 1;
  if (next >= list.length) return;
  e.preventDefault();
  if (next < 0) input.focus(); else list[next].focus();
});

let timer = 0;
// Enter runs the search at once. Where what was typed is a ledger reference and nothing else, Enter opens that row.
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearTimeout(timer);
  await run();
  if (last?.row && last.q === searchFold(input.value.trim())) location.assign(`/ledger/#${last.row}`);
});
input.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(run, 80); });
input.addEventListener('focus', () => { load().catch(() => {}); }, { once: true });
document.querySelectorAll<HTMLButtonElement>('[data-try]').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.try ?? ''; input.focus(); run(); }));
// A link within the page ("Skip to content") changes the address too; it is not a query and leaves the search as it is.
window.addEventListener('hashchange', () => { 
  // The skip link: the search stays, and so does its address, so that Back and reload still find it.
  if (location.hash && !new URLSearchParams(location.hash.slice(1)).has('q')) { const kept = input.value.trim(); if (kept) history.replaceState(history.state, '', `${location.pathname}#q=${encodeURIComponent(kept)}`); return; }
  const v = fromAddress(); if (v !== input.value.trim()) { input.value = v; run(); } });

/** The query in the address: after "#" as this page writes it, or after "?" as an outside link may give it. */
function fromAddress(): string {
  const hash = new URLSearchParams(location.hash.slice(1)).get('q');
  return (hash ?? new URLSearchParams(location.search).get('q') ?? '').trim();
}

// The stylesheet already shows these from first paint (see index-pages.css); from here on `hidden` is in charge.
document.querySelectorAll<HTMLElement>('[data-js-only]').forEach((e) => { e.hidden = false; e.removeAttribute('data-js-only'); });
const initial = fromAddress();
if (initial) { input.value = initial; run(); }
