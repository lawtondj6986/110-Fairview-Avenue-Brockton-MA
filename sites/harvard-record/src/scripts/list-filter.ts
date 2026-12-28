/**
 * Filtering for the long lists: the claim ledger, the source register, the named index and the glossary.
 *
 * Progressive enhancement. Each page prints its whole list as ordinary HTML; the filter form is in the page
 * with the `hidden` attribute and is revealed here, so that with scripts off nothing is shown that does not work.
 * Nothing here makes a network request, sets a cookie or stores anything. The filters are written into the
 * page's own address with history.replaceState so that a filtered view can be linked to.
 *
 * Markup contract:
 *   <form data-lf data-items="[data-claim]" data-groups="[data-topic-section]" data-noun="claim|claims" hidden>
 *     <input name="q">            free text, every word must appear in the item
 *     <select name="state">       matched exactly against the item's data-state
 *     <button data-lf-letter="a"> matched against the item's data-letter (one at a time)
 *     <p data-lf-count aria-live="polite">
 *     <button data-lf-clear>
 *   </form>
 *   <p data-lf-empty hidden>
 */

import { otherForm, searchFold } from './search-words.ts';

/** Does a folded text contain the typed word? One of three letters or fewer counts only at the start of a word: “MIT”, not “committee”. */
export const holds = (text: string, term: string): boolean => {
  for (let at = text.indexOf(term); at !== -1; at = text.indexOf(term, at + 1)) if (term.length > 3 || !/[a-z0-9]/.test(text[at - 1] ?? '')) return true;
  return false;
};

/** Lowercase, without accents, with typographic quotes and dashes made plain, so that typed text matches printed text. */
export const fold = (s: string): string =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―]/g, '-').replace(/\s+/g, ' ');

export interface FilterOptions {
  /** The text a free-text search runs over. Default: the item's data-text, or else everything printed in it. */
  text?: (item: HTMLElement) => string;
  /** Called after every pass with the items now shown, in page order. */
  onApply?: (shown: HTMLElement[], active: boolean) => void;
}

export interface FilterHandle {
  form: HTMLFormElement;
  items: HTMLElement[];
  apply: () => void;
  clear: () => void;
  /** True when at least one filter is set. */
  active: () => boolean;
}

export function initFilter(form: HTMLFormElement, opts: FilterOptions = {}): FilterHandle {
  const items = [...document.querySelectorAll<HTMLElement>(form.dataset.items ?? '[data-item]')];
  const groups = form.dataset.groups ? [...document.querySelectorAll<HTMLElement>(form.dataset.groups)] : [];
  const [one, many] = (form.dataset.noun ?? 'entry|entries').split('|');
  const count = form.querySelector<HTMLElement>('[data-lf-count]');
  const empty = document.querySelector<HTMLElement>('[data-lf-empty]');
  const clearBtn = form.querySelector<HTMLButtonElement>('[data-lf-clear]');
  const q = form.querySelector<HTMLInputElement>('input[name="q"]');
  const selects = [...form.querySelectorAll<HTMLSelectElement>('select[name]')].filter((s) => s.dataset.lfIgnore === undefined);
  const letters = [...form.querySelectorAll<HTMLButtonElement>('[data-lf-letter]')];
  let letter = '';
  const note = document.createElement('p');
  note.className = 'print-only lf-print';

  // Search text is read from the page once, on the first search, not on load.
  const cache = new Map<HTMLElement, string>();
  const textOf = (el: HTMLElement) => {
    let t = cache.get(el);
    if (t === undefined) { t = searchFold(fold(opts.text ? opts.text(el) : el.dataset.text ?? el.textContent ?? '')); cache.set(el, t); }
    return t;
  };

  // Letters that begin no entry are switched off.
  if (letters.length) {
    const have = new Set(items.map((i) => i.dataset.letter));
    for (const b of letters) if (b.dataset.lfLetter && !have.has(b.dataset.lfLetter)) b.disabled = true;
  }

  const params = new URLSearchParams(location.search);
  if (q) q.value = params.get('q') ?? '';
  for (const s of selects) {
    const v = params.get(s.name);
    if (v !== null && [...s.options].some((o) => o.value === v)) s.value = v;
  }
  if (letters.length) {
    const v = (params.get('letter') ?? '').toLowerCase();
    if (letters.some((b) => b.dataset.lfLetter === v && !b.disabled)) letter = v;
  }

  const active = () => Boolean(q?.value.trim() || letter || selects.some((s) => s.value));

  const apply = () => {
    // Quotation marks are left out, and a name is also found by the other form the search page knows ("Larry", "Lawrence").
    const terms = (q ? searchFold(fold(q.value)).replace(/"/g, ' ').split(' ').map((t) => t.replace(/[.,;]+$/, '')).filter(Boolean) : []).map((t) => [t, otherForm(t) ?? t]);
    const set = selects.filter((s) => s.value).map((s) => [s.name, s.value] as const);
    const shown: HTMLElement[] = [];
    for (const el of items) {
      const hit = set.every(([k, v]) => el.dataset[k] === v)
        && (!letter || el.dataset.letter === letter)
        && (!terms.length || terms.every((forms) => forms.some((t) => holds(textOf(el), t))));
      if (el.hidden === hit) el.hidden = !hit;
      if (hit) shown.push(el);
    }
    const live = new Set(shown.map((el) => el.closest<HTMLElement>(form.dataset.groups ?? ':not(*)')));
    for (const g of groups) g.hidden = !live.has(g);
    for (const b of letters) b.setAttribute('aria-pressed', String(b.dataset.lfLetter === letter));
    const on = active();
    if (count) count.textContent = on ? `Showing ${shown.length} of ${items.length} ${many}` : `${items.length} ${items.length === 1 ? one : many}`;
    // The bar does not print, so a filtered list says on paper that it is part of a list, and what was chosen.
    if (on) {
      const chosen = [
        ...(q?.value.trim() ? [`search: ${q.value.trim()}`] : []),
        ...selects.filter((s) => s.value).map((s) => `${(s.labels?.[0]?.textContent ?? s.name).trim().toLowerCase()}: ${s.selectedOptions[0].text}`),
        ...(letter ? [`letter: ${letter.toUpperCase()}`] : []),
      ];
      note.textContent = `Filtered list: ${shown.length} of ${items.length} ${many} printed (${chosen.join('; ')}). The full list is at ${location.origin}${location.pathname}`;
      form.after(note);
    } else note.remove();
    if (empty) empty.hidden = shown.length > 0;
    if (clearBtn) clearBtn.hidden = !on;
    form.classList.toggle('is-filtered', on);

    const next = new URLSearchParams(location.search);
    const put = (k: string, v: string) => { if (v) next.set(k, v); else next.delete(k); };
    if (q) put('q', q.value.trim());
    for (const s of selects) put(s.name, s.value);
    if (letters.length) put('letter', letter);
    const qs = next.toString();
    history.replaceState(history.state, '', (qs ? `?${qs}` : location.pathname) + location.hash);
    opts.onApply?.(shown, on);
  };

  const clear = () => {
    if (q) q.value = '';
    for (const s of selects) s.value = '';
    letter = '';
    apply();
    form.dispatchEvent(new Event('change')); // the "Filters (n)" label counts again
  };

  // A filter set part-way down a long list shortens the page: the reader is taken back to the start of what is left,
  // not left at the foot of the page with the bar out of sight.
  const applyFromStart = () => {
    apply();
    form.style.position = 'static'; // where the bar sits when it is not stuck
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: 'start', behavior: 'instant' });
    form.style.position = '';
  };

  let timer = 0;
  form.addEventListener('submit', (e) => e.preventDefault());
  q?.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(applyFromStart, 90); });
  q?.addEventListener('keydown', (e) => { if (e.key === 'Escape' && q.value) { e.preventDefault(); q.value = ''; apply(); } });
  for (const s of selects) s.addEventListener('change', applyFromStart);
  for (const b of letters) b.addEventListener('click', () => { letter = letter === b.dataset.lfLetter ? '' : b.dataset.lfLetter ?? ''; applyFromStart(); });
  clearBtn?.addEventListener('click', () => { clear(); (q ?? form.querySelector<HTMLElement>('select'))?.focus(); });

  // Back can bring an address with other filters in it: the address is written again from the filters that are set.
  window.addEventListener('popstate', apply);
  form.hidden = false;
  document.querySelectorAll<HTMLElement>('[data-lf-reveal]').forEach((e) => { e.hidden = false; });
  apply();
  return { form, items, apply, clear, active };
}

/**
 * Makes sure the entry or section named in the address (…/#B-01) can be seen: if the filters, or an order that
 * takes the sections away, hide it, they are cleared. Runs on load and whenever the fragment changes.
 */
export function revealTarget(handle: FilterHandle): void {
  const show = () => {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    const item = handle.items.find((i) => i === el || i.contains(el));
    const groups = handle.form.dataset.groups;
    const group = !item && groups ? el.closest<HTMLElement>(groups) : null;
    const inHiddenGroup = Boolean(group?.hidden);
    if (inHiddenGroup) { const sort = handle.form.querySelector<HTMLSelectElement>('select[name="sort"]'); if (sort) sort.value = ''; }
    if (item?.hidden || inHiddenGroup) handle.clear();
    if (item || inHiddenGroup) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  };
  window.addEventListener('hashchange', show);
  // A link to the section already in the address raises no hashchange.
  document.addEventListener('click', (e) => { const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]'); if (a && a.hash.length > 1 && a.hash === location.hash) show(); });
  show();
}

/**
 * Keeps the height of a sticky filter bar in a custom property, so that a row reached by its anchor
 * stops below the bar and not underneath it.
 */
export function trackBarHeight(bar: HTMLElement): void {
  const set = () => document.documentElement.style.setProperty('--bar-h', `${Math.ceil(bar.getBoundingClientRect().height)}px`);
  if ('ResizeObserver' in window) new ResizeObserver(set).observe(bar);
  set();
}

/** On a narrow screen the selects fold away behind a "Filters" button, so the sticky bar stays one line tall. */
export function initFold(form: HTMLFormElement): void {
  const btn = form.querySelector<HTMLButtonElement>('[data-lf-more]');
  const panel = form.querySelector<HTMLElement>('[data-lf-panel]');
  if (!btn || !panel) return;
  const label = btn.textContent ?? 'Filters';
  const sync = () => {
    const n = [...panel.querySelectorAll<HTMLSelectElement>('select[name]')].filter((s) => s.value && s.dataset.lfIgnore === undefined).length;
    btn.textContent = n ? `${label} (${n})` : label;
  };
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
  });
  form.addEventListener('change', sync);
  form.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-lf-clear]')) sync(); });
  sync();
}

/** Copy buttons. <button data-copy="text"> or <button data-copy-from="#id">; the button says what happened. */
export function initCopy(root: ParentNode = document): void {
  root.addEventListener('click', async (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy], [data-copy-from]');
    if (!btn) return;
    const from = btn.dataset.copyFrom ? document.querySelector<HTMLElement>(btn.dataset.copyFrom) : null;
    // A link to a row is the page's plain address plus the row's anchor, without whatever filters are set.
    const target = btn.dataset.copy ?? '';
    const text = from ? (from.textContent ?? '').trim() : target.startsWith('#') ? location.origin + location.pathname + target : target;
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch {
      // Older browsers and pages opened from a file: fall back to a selection the reader can copy.
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'visually-hidden';
      document.body.append(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    const label = btn.dataset.label ?? (btn.dataset.label = btn.textContent ?? '');
    btn.textContent = ok ? 'Copied' : 'Could not copy';
    const status = document.querySelector<HTMLElement>('[data-copy-status]');
    if (status) status.textContent = ok ? `${btn.dataset.copied ?? 'Link'} copied.` : 'Could not copy. Select the text and copy it by hand.';
    window.setTimeout(() => { btn.textContent = label; }, 1800);
  });
}
