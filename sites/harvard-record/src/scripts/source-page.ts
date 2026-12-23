/** Source record page: the two "Copy" buttons beside the citation forms. */
import { initCopy } from './list-filter';

document.querySelectorAll<HTMLElement>('[data-js-only]').forEach((e) => { e.hidden = false; });
initCopy();
