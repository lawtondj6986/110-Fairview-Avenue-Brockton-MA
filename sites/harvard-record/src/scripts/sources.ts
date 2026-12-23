/** Source register: filters, a sticky bar, and sorting by date. The grouped tables are complete without this file. */
import { initFilter, revealTarget, trackBarHeight, initFold } from './list-filter';

const form = document.querySelector<HTMLFormElement>('[data-lf]');
if (form) {
  const sort = form.querySelector<HTMLSelectElement>('select[name="sort"]');
  const groups = [...document.querySelectorAll<HTMLElement>('[data-source-group]')];
  const home = new Map<HTMLElement, HTMLElement>(); // each row's own table body, so the grouping can be put back
  const all = [...document.querySelectorAll<HTMLElement>('[data-source]')]; // in register order
  for (const r of all) home.set(r, r.parentElement as HTMLElement);
  let flat: HTMLElement | null = null;
  let mode = '';

  const arrange = (shown: HTMLElement[]) => {
    const want = sort?.value ?? '';
    if (!want) {
      if (mode) {
        for (const g of groups) { const body = g.querySelector('tbody')!; for (const r of all) if (home.get(r) === body) body.append(r); }
        if (flat) flat.hidden = true;
        // The filter decided which groups to show while their rows were away; decide again now they are back.
        for (const g of groups) g.hidden = !g.querySelector('[data-source]:not([hidden])');
      }
      mode = '';
      return;
    }
    // One table for the whole register, in date order. It is made from the first group's table, so it has the
    // same columns and the same markup; a source with no date goes last.
    if (!flat) {
      flat = groups[0].cloneNode(true) as HTMLElement;
      flat.removeAttribute('data-source-group');
      flat.querySelector('tbody')!.replaceChildren();
      const h = flat.querySelector('h2')!;
      h.id = 'by-date';
      h.textContent = 'All subjects, by date';
      flat.querySelector('table')!.setAttribute('aria-labelledby', 'by-date');
      groups[0].before(flat);
    }
    const key = (r: HTMLElement) => r.dataset.date || '';
    const rows = [...all].sort((a, b) => {
      if (!key(a) || !key(b)) return key(a) ? -1 : key(b) ? 1 : 0;
      return want === 'new' ? key(b).localeCompare(key(a)) : key(a).localeCompare(key(b));
    });
    flat.querySelector('tbody')!.append(...rows);
    flat.hidden = shown.length === 0;
    for (const g of groups) g.hidden = true;
    mode = want;
  };

  if (sort) {
    const v = new URLSearchParams(location.search).get('sort');
    if (v === 'new' || v === 'old') sort.value = v;
  }
  const handle = initFilter(form, {
    onApply: (shown) => {
      arrange(shown);
      const next = new URLSearchParams(location.search);
      if (sort?.value) next.set('sort', sort.value); else next.delete('sort');
      const qs = next.toString();
      history.replaceState(history.state, '', (qs ? `?${qs}` : location.pathname) + location.hash);
    },
  });
  sort?.addEventListener('change', handle.apply);
  form.querySelector('[data-lf-clear]')?.addEventListener('click', () => { if (sort?.value) { sort.value = ''; handle.apply(); } });
  initFold(form);
  trackBarHeight(form);
  revealTarget(handle);
}
