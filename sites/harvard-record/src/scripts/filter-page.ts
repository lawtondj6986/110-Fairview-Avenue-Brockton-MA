/** Named index, glossary and reference page: a filter box (and, on the glossary, the A to Z row). */
import { initFilter, revealTarget, trackBarHeight } from './list-filter';

const form = document.querySelector<HTMLFormElement>('[data-lf]');
if (form) {
  const handle = initFilter(form, {
    // Glossary entries are also found by their other names, which are not printed on the card.
    text: (el) => `${el.textContent ?? ''} ${el.dataset.aliases ?? ''}`,
  });
  if (form.classList.contains('lbar')) trackBarHeight(form);
  revealTarget(handle);
}

// The index of entries starts open; on a phone it starts closed, so the first entry is not a long way down.
const dir = document.querySelector<HTMLDetailsElement>('details.nx-dir');
if (dir && window.matchMedia('(max-width: 47.99rem)').matches) dir.open = false;

// A folded entry is opened for printing, so the printed page leaves nothing out, and closed again afterwards.
const folded = () => Array.from(document.querySelectorAll<HTMLDetailsElement>('details.nx-more'));
let reopened: HTMLDetailsElement[] = [];
window.addEventListener('beforeprint', () => {
  reopened = folded().filter((d) => !d.open);
  for (const d of reopened) d.open = true;
});
window.addEventListener('afterprint', () => {
  for (const d of reopened) d.open = false;
  reopened = [];
});
// A filter word may sit in the folded part of an entry: open the fold while a filter is typed.
document.querySelector<HTMLInputElement>('#nf-q')?.addEventListener('input', (e) => {
  const on = (e.target as HTMLInputElement).value.trim().length > 0;
  for (const d of folded()) d.open = on;
});
