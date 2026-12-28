// Progressive enhancement for every page. Nothing here is needed to read the site.

// 1. On-page contents: mark the section being read.
const toc = document.querySelector<HTMLElement>('.toc');
let mark = () => {};
if (toc) {
  const pairs: [HTMLElement, HTMLAnchorElement][] = [];
  for (const a of toc.querySelectorAll<HTMLAnchorElement>('ol a')) {
    const h = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (h) pairs.push([h, a]);
  }
  let active: HTMLAnchorElement | undefined;
  mark = () => {
    // The last heading to have passed the top quarter of the window; none until the first comes into view.
    const line = innerHeight * 0.25;
    let a: HTMLAnchorElement | undefined;
    for (const [h, link] of pairs) {
      if (!h.getClientRects().length) continue; // hidden by a filter
      const t = h.getBoundingClientRect().top;
      if (t <= line || (!a && t <= innerHeight)) a = link; else break;
    }
    if (a === active) return;
    active?.removeAttribute('aria-current');
    a?.setAttribute('aria-current', 'location');
    // In a window too low for the whole list, the list scrolls to keep the section being read in view.
    if (a && toc.scrollHeight > toc.clientHeight) {
      const [box, link] = [toc.getBoundingClientRect(), a.getBoundingClientRect()];
      if (link.bottom > box.bottom) toc.scrollTop += link.bottom - box.bottom + 8;
      else if (link.top < box.top) toc.scrollTop -= box.top - link.top + 8;
    }
    active = a;
  };
  // On a phone the list is a drop-down: choosing a section closes it.
  const box = toc.querySelector('details');
  toc.addEventListener('click', (e) => {
    if (box && (e.target as HTMLElement).closest('ol a') && matchMedia('(max-width: 61.99rem)').matches) box.open = false;
  });
}

// 2. Back to top: offered once the reader has gone well down the page and starts to scroll back up.
const top = document.querySelector<HTMLElement>('.to-top');
let last = scrollY;
let queued = false;
const onScroll = () => {
  queued = false;
  mark();
  const y = scrollY;
  if (top) {
    if (y > last + 4 || y <= innerHeight * 1.5) top.hidden = true;
    else if (y < last) top.hidden = false;
  }
  last = y;
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', mark);
mark();

// 3. Timelines: show one kind of event at a time. The full list is readable without this.
for (const root of document.querySelectorAll<HTMLElement>('[data-timeline]')) {
  const bar = root.querySelector<HTMLElement>('.tl-filter');
  if (!bar) continue;
  bar.hidden = false;
  const items = [...root.querySelectorAll<HTMLElement>('.timeline > li')];
  const count = root.querySelector<HTMLElement>('.tl-count');
  bar.addEventListener('click', (ev) => {
    const btn = (ev.target as HTMLElement).closest('button');
    if (!btn) return;
    const f = btn.dataset.filter;
    bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    let n = 0;
    for (const li of items) { li.hidden = f !== 'all' && li.dataset.kind !== f; if (!li.hidden) n++; }
    // A year with nothing left to show is hidden with its heading.
    for (const y of root.querySelectorAll<HTMLElement>('[data-year]')) y.hidden = !y.querySelector('.timeline > li:not([hidden])');
    if (count) count.textContent = f === 'all' ? '' : `Showing ${n} of ${items.length} entries: ${btn.textContent?.trim()}`;
    mark();
  });
  // A link to a year or an entry that the filter has hidden shows the whole timeline again and goes there.
  const goTo = () => {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const el = document.getElementById(id);
    if (!el || !root.contains(el) || !el.closest('[data-year][hidden], .timeline > li[hidden]')) return;
    bar.querySelector<HTMLButtonElement>('[data-filter="all"]')?.click();
    el.scrollIntoView();
  };
  addEventListener('hashchange', goTo);
  // A link to the place already in the address raises no hashchange.
  document.addEventListener('click', (e) => { const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]'); if (a && a.hash.length > 1 && a.hash === location.hash) goTo(); });
}

// 4. Citation markers: the tooltip a mouse shows is the marker's accessible name (source, locator, grade).
for (const a of document.querySelectorAll<HTMLAnchorElement>('sup.cite a[aria-label]')) a.title = a.getAttribute('aria-label') ?? '';

// 5. Print buttons are shown only when JavaScript can act on them.
for (const b of document.querySelectorAll<HTMLButtonElement>('.print-btn[data-print]')) {
  b.hidden = false;
  b.addEventListener('click', () => window.print());
}

// 6. On a phone the section list and the on-page contents are drop-downs: Escape closes the one that holds the
// focus and returns the focus to its button. On a wide screen both are always open and the key does nothing.
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !matchMedia('(max-width: 61.99rem)').matches) return;
  const box = (document.activeElement as HTMLElement | null)?.closest<HTMLDetailsElement>('#site-nav[open], #page-toc[open]');
  if (!box) return;
  box.open = false;
  box.querySelector<HTMLElement>('summary')?.focus();
});

// 7. A table too wide for its column scrolls sideways inside its frame. Where the frame holds nothing that takes
// the focus (no link or citation), the frame itself takes it, so that the arrow keys can scroll it, and it is
// named after the table's caption or the heading the table sits under. The ledger's frames are left out: they never
// scroll, and measuring them would lay out every topic that the browser has skipped as off screen.
const frames = [...document.querySelectorAll<HTMLElement>('.table-wrap')].filter((f) => !f.closest('.lx-topic'));
const sizeFrames = () => {
  for (const f of frames) {
    const scrolls = f.scrollWidth > f.clientWidth + 1;
    const ours = f.dataset.scrolls === '1';
    if (scrolls && !ours && !f.hasAttribute('tabindex') && !f.querySelector('a[href], button, input, select, summary, [tabindex]')) {
      const t = f.querySelector('table');
      const by = t?.getAttribute('aria-labelledby');
      const name = t?.querySelector('caption')?.textContent ?? t?.getAttribute('aria-label') ?? (by ? document.getElementById(by)?.textContent : '') ?? '';
      f.tabIndex = 0;
      f.setAttribute('role', 'region');
      f.setAttribute('aria-label', `Table, scrolls sideways: ${name.trim().replace(/\s+/g, ' ').slice(0, 120)}`);
      f.dataset.scrolls = '1';
    } else if (!scrolls && ours) {
      f.removeAttribute('tabindex'); f.removeAttribute('role'); f.removeAttribute('aria-label'); delete f.dataset.scrolls;
    }
  }
};
if (frames.length) { sizeFrames(); addEventListener('resize', sizeFrames); addEventListener('load', sizeFrames); }
