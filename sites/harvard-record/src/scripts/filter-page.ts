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
