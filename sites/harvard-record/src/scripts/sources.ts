/** Source register: filters, a sticky bar, and sorting by date. The grouped tables are complete without this file. */
import { initFilter, revealTarget, trackBarHeight, initFold } from './list-filter';

const form = document.querySelector<HTMLFormElement>('[data-lf]');
if (form) {
  const sort = form.querySelector<HTMLSelectElement>('select[name="sort"]');
  const groups = [...document.querySelectorAll<HTMLElement>('[data-source-group]')];
  const home = new Map<HTMLElement, HTMLElement>(); // each row's own table body, so the grouping can be put back
  const all = [...document.querySelectorAll<HTMLElement>('[data-source]')]; // in register order
  for (const r of all) home.set(r, r.parentElement as HTMLElement);
  // What the filters match is read from each row's own cells, so the page prints every fact once.
  // A1 is the grade for a primary official record; the other three grades are reporting and analysis.
  for (const r of all) {
    const cell = (c: string) => (r.querySelector(`.${c}`)?.textContent ?? '').trim();
    const date = cell('sx-date');
    const dated = /^\d{4}/.test(date);
    const checked = cell('sx-chk');
    const grade = r.querySelector('.grade')?.className.match(/grade-(\w+)/)?.[1] ?? '';
    r.dataset.publisher = cell('sx-pub');
    r.dataset.date = dated ? date : '';
    r.dataset.year = dated ? date.slice(0, 4) : 'undated';
    r.dataset.grade = grade;
    r.dataset.kind = grade === 'A1' ? 'primary' : 'reporting';
    r.dataset.status = /^\d{4}/.test(checked) ? 'checked' : /opened/.test(checked) ? 'unreadable' : 'pending';
  }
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
