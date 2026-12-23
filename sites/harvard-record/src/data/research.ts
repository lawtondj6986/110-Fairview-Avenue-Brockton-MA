/**
 * Figures about the checking work that cannot be counted from the data files at build time.
 * Update these when a new full check is run; the method is described on /methodology/.
 */
export const research = {
  /** Statement-and-source pairs compared with the saved source text in a second, separate pass in December 2026 (983 in the second check of 18 December; 129 for the sources first added on 22 December; 234 for three further batches added and read that day; 173 for Harvard’s 2020 report and 231 for the page about Ghislaine Maxwell, both read a second time on 22 December; 36 for the section on the 2020 federal inquiry into foreign funding; and 108 read in a second read of the fairness pass of 22 December: 20 ledger rows, 15 passages, the 57 entries in the index of names, 12 statements about the site’s own method, 2 register notes and 2 reference passages; and, in the second read of the additions of 23 December, 31 for the third sweep of the Crimson and 43 for the sweep of The Tech, Harvard Magazine and MIT News: 11 ledger rows, 14 passages, 7 entries in the index of names and 11 register entries; and 144 in the second read of the page about the Clintons and Harvard, also on 23 December: 31 ledger rows, 34 register entries, 5 entries in the index of names, 62 passages and 12 statements about the site’s own method). */
  pairsChecked: 2112,
  /** Of those, the number that needed a change of wording or citation (all were changed). 118 before; 31 from the report; 22 from the Maxwell page (a 23rd item was marked but needed no edit); 5 more found on re-reading that page; 12 from the federal-inquiry section; 16 from the second read of the fairness pass; 5 from the second read of the third Crimson sweep; 12 from the second read of the sweep of the three other outlets, three of them the removal of one item; 56 from the second read of the page about the Clintons and Harvard, seven of them removals (three ledger rows and four register entries). */
  pairsChanged: 277,
  /** Date the last full check finished. */
  lastFullCheck: '2026-12-23',
};
