/** Claim ledger: filters, a sticky bar, and a "copy link" button on every row. The table is complete without this file. */
import { initFilter, revealTarget, trackBarHeight, initFold, initCopy } from './list-filter';

const form = document.querySelector<HTMLFormElement>('[data-lf]');
if (form) {
  // A row's topic is its section's: the page prints it once, on the section, and it is copied to the rows here
  // so that the Topic filter can match it like the other filters. The grade, the check status and the
  // “One publisher” mark are read from the row's own cells in the same way, so the page does not print them twice.
  for (const section of document.querySelectorAll<HTMLElement>('[data-topic-section]')) {
    const topic = section.dataset.topicSection ?? '';
    for (const row of section.querySelectorAll<HTMLElement>('[data-claim]')) {
      row.dataset.topic = topic;
      row.dataset.grade = row.querySelector('.grade')?.className.match(/grade-(\w+)/)?.[1] ?? '';
      row.dataset.check = row.querySelector('.lg-chk.is-pending') ? 'pending' : 'checked';
      row.dataset.pubs = row.querySelector('.lg-one') ? 'one' : 'several';
    }
  }
  const handle = initFilter(form, {
    // A search runs over the reference, the claim, its limits and response, and the full names of the publishers.
    text: (row) => {
      const part = (sel: string) => row.querySelector(sel)?.textContent ?? '';
      const pubs = [...row.querySelectorAll<HTMLElement>('.lg-src a')].map((a) => a.dataset.pub ?? (a.textContent ?? '').replace(/, \d{4}$/, ''));
      return `${row.id} ${part('.lg-claim')} ${part('.lg-caveat').replace(/^Limits and response: /, '')} ${pubs.join(' ')}`;
    },
  });
  initFold(form);
  trackBarHeight(form);
  revealTarget(handle);
  initCopy();

  // One button per row, added here so that a reader without scripts is not shown a button that does nothing.
  for (const row of handle.items) {
    const tools = row.querySelector('.lg-tools');
    if (!tools) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lg-copy';
    b.dataset.copy = `#${row.id}`;
    b.textContent = 'Copy link';
    b.setAttribute('aria-label', `Copy link to row ${row.id}`);
    tools.append(b);
  }

  // The legend starts open; on a phone it starts closed so the first rows are not pushed far down the page.
  const legend = document.querySelector<HTMLDetailsElement>('[data-legend]');
  if (legend && window.matchMedia('(max-width: 47.99rem)').matches) legend.open = false;
}
