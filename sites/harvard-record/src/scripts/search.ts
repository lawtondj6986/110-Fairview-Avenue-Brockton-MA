/**
 * The search page. Everything happens in the reader's browser: the index is one static file fetched from this
 * site, what is typed is never sent anywhere, and nothing is stored. The query is kept in the part of the
 * address after "#", which browsers do not send to a server, so a search can be bookmarked or shared by the
 * reader without it reaching the site's logs.
 */
import { fold, queryTerms, unpackGaps } from './search-words';
import { sentences } from '../lib/text';

type Kind = 'n' | 'p' | 'c' | 's' | 'g' | 'l' | 'h' | 'q';
interface Doc { t: string; u: string; k: Kind; d: string; ft: string; fd: string }
interface Index { docs: Doc[]; vocab: string[]; post: string[] }

const KINDS: { k: Kind; label: string; one: string; many: string }[] = [
  // First, so that a search for a name opens on the entry that carries the person's response.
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

let index: Promise<Index> | null = null;
let only: Kind | '' = '';
const expanded = new Set<Kind>();

function load(): Promise<Index> {
  index ??= fetch(form.dataset.index!, { credentials: 'omit', referrerPolicy: 'no-referrer' })
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((raw: { docs: [string, string, Kind, string][]; words: string; post: string }) => ({
      docs: raw.docs.map(([t, u, k, d]) => ({ t, u, k, d, ft: fold(t), fd: fold(d) })),
      vocab: raw.words.split(' '),
      post: raw.post.split('.'),
    }));
  index.catch(() => { index = null; });
  return index;
}

/** Score every entry for the typed words. Every word must appear in the title, the summary or the full text. */
function search(ix: Index, terms: string[]): { d: Doc; s: number }[] {
  const score = new Float32Array(ix.docs.length);
  const alive = new Uint8Array(ix.docs.length).fill(1);
  for (const term of terms) {
    const inText = new Uint8Array(ix.docs.length);
    for (let w = 0; w < ix.vocab.length; w++) if (ix.vocab[w].includes(term)) for (const n of unpackGaps(ix.post[w])) inText[n] = 1;
    for (let i = 0; i < ix.docs.length; i++) {
      if (!alive[i]) continue;
      const { ft, fd } = ix.docs[i];
      let s = 0;
      if (ft === term) s += 12; else if (ft.startsWith(term)) s += 8; else if (ft.includes(term)) s += 5;
      if (fd.includes(term)) s += 2;
      if (inText[i]) s += 1;
      if (s === 0) alive[i] = 0; else score[i] += s;
    }
  }
  const hits: { d: Doc; s: number }[] = [];
  for (let i = 0; i < ix.docs.length; i++) if (alive[i]) hits.push({ d: ix.docs[i], s: score[i] });
  return hits.sort((a, b) => b.s - a.s);
}

/** The text as nodes, with each typed word marked where it occurs. Matching ignores case, accents and quote style. */
function marked(text: string, terms: string[]): DocumentFragment {
  const frag = document.createDocumentFragment();
  // Fold one character at a time, remembering where each folded character came from.
  let folded = '';
  const from: number[] = [];
  for (let i = 0; i < text.length; i++) { const f = fold(text[i]); for (let j = 0; j < f.length; j++) { folded += f[j]; from.push(i); } }
  const spans: [number, number][] = [];
  for (const t of terms) {
    for (let at = folded.indexOf(t); at !== -1; at = folded.indexOf(t, at + t.length)) spans.push([from[at], from[at + t.length - 1] + 1]);
  }
  spans.sort((a, b) => a[0] - b[0]);
  let pos = 0;
  for (const [a, b] of spans) {
    if (b <= pos) continue;
    const start = Math.max(a, pos);
    if (start > pos) frag.append(text.slice(pos, start));
    const m = document.createElement('mark');
    m.textContent = text.slice(start, b);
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
  const hit = all.findIndex((s, i) => i > 0 && terms.some((t) => fold(s).includes(t)));
  if (hit === -1 || terms.some((t) => fold(all[0]).includes(t))) return all[0];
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

let last: { q: string; hits: { d: Doc; s: number }[]; terms: string[] } | null = null;

async function run() {
  const raw = input.value.trim();
  const q = fold(raw);
  history.replaceState(history.state, '', raw ? `${location.pathname}#q=${encodeURIComponent(raw)}` : location.pathname);
  if (q.length < 2) {
    last = null;
    results.replaceChildren(); kinds.replaceChildren(); kinds.hidden = true;
    idle.hidden = false; none.hidden = true;
    status.textContent = START;
    return;
  }
  let ix: Index;
  // On a slow connection, say that the index is on its way. The note goes where the results will be.
  const slow = window.setTimeout(() => {
    const p = document.createElement('p');
    p.className = 'sr-loading';
    p.textContent = 'Loading the index…';
    idle.hidden = true;
    results.replaceChildren(p);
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
  const terms = queryTerms(q);
  if (last?.q !== q) { only = ''; expanded.clear(); }
  last = { q, hits: search(ix, terms), terms };
  render(false);
}

function render(keepFocus: boolean) {
  if (!last) return;
  const { hits, terms } = last;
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
  const present = KINDS.filter((k) => by.has(k.k));
  status.textContent = `${plural(hits.length, 'result', 'results')}: ${present.map((k) => plural(by.get(k.k)!.length, k.one, k.many)).join(', ')}.`;

  const pressed = keepFocus ? KINDS.findIndex((k) => k.k === only) + 1 : -1;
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
form.addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(timer); run(); });
input.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(run, 80); });
input.addEventListener('focus', () => { load().catch(() => {}); }, { once: true });
document.querySelectorAll<HTMLButtonElement>('[data-try]').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.try ?? ''; input.focus(); run(); }));
window.addEventListener('hashchange', () => { const v = fromAddress(); if (v !== input.value.trim()) { input.value = v; run(); } });

/** The query in the address: after "#" as this page writes it, or after "?" as an outside link may give it. */
function fromAddress(): string {
  const hash = new URLSearchParams(location.hash.slice(1)).get('q');
  return (hash ?? new URLSearchParams(location.search).get('q') ?? '').trim();
}

// The stylesheet already shows these from first paint (see index-pages.css); from here on `hidden` is in charge.
document.querySelectorAll<HTMLElement>('[data-js-only]').forEach((e) => { e.hidden = false; e.removeAttribute('data-js-only'); });
const initial = fromAddress();
if (initial) { input.value = initial; run(); }
