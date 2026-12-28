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
    if (count) count.textContent = f === 'all' ? '' : `Showing ${n} of ${items.length} entries`;
    mark();
  });
}

// 4. Citation markers: the tooltip a mouse shows is the marker's accessible name (source, locator, grade).
for (const a of document.querySelectorAll<HTMLAnchorElement>('sup.cite a[aria-label]')) a.title = a.getAttribute('aria-label') ?? '';

// 5. Print buttons are shown only when JavaScript can act on them.
for (const b of document.querySelectorAll<HTMLButtonElement>('.print-btn[data-print]')) {
  b.hidden = false;
  b.addEventListener('click', () => window.print());
}
