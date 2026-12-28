/**
 * How much of the glossary, the law explainers and the guides has been compared with a source, counted from the entries.
 * Used by /status/ and /transparency/, so that the two pages cannot give different figures.
 */
import { getCollection } from 'astro:content';
import { sentences, flags } from '../../scripts/lib/factcheck-rules.mjs';

export async function referenceStatus() {
  const [glossary, law, guides] = await Promise.all([getCollection('glossary'), getCollection('law'), getCollection('guides')]);
  // A law explainer that carries a check date has been compared with the legal text, so its statements are no
  // longer queued. The worked examples among the guides restate ledger rows and are checked with the ledger.
  const lawChecked = law.filter((e) => e.data.checked).length;
  const worked = guides.filter((g) => g.data.series === 'Worked examples').length;
  const glossaryChecked = glossary.filter((e) => e.data.checked).length;
  const guidesChecked = guides.filter((g) => g.data.checked).length;
  const sections = [
    { name: 'Law explainers', href: '/law/', count: law.length, checked: lawChecked, worked: 0, entries: law.filter((e) => !e.data.checked), note: `${lawChecked} of ${law.length} carry a check date; the statements counted are in the other ${law.length - lawChecked}` },
    { name: 'Glossary', href: '/glossary/', count: glossary.length, checked: glossaryChecked, worked: 0, entries: glossary.filter((e) => !e.data.checked), note: `${glossaryChecked} of ${glossary.length} carry a check date; the statements counted are in the others` },
    { name: 'Guides', href: '/guides/', count: guides.length, checked: guidesChecked, worked, entries: guides.filter((g) => g.data.series !== 'Worked examples' && !g.data.checked), note: `${guidesChecked} carry a check date; the ${worked} worked examples restate ledger rows and are checked with the ledger; the statements counted are in the others` },
  ].map(({ entries, ...c }) => ({ ...c, statements: entries.reduce((n, e) => n + sentences(e.body ?? '').filter((s: string) => flags(s).length).length, 0) }));
  return { sections, law: law.length, lawChecked };
}
