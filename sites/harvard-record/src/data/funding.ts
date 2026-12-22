/**
 * The figures behind the funding chart. Every row restates a ledger claim and
 * cites a source that the ledger claim also cites; change the ledger and this
 * file together. Harvard's 2020 report could not be downloaded, so Harvard rows
 * cite the documents that quote it and that were read.
 */
export interface FundingRow {
  institution: 'Harvard' | 'MIT';
  route: string;
  period: string;
  after: boolean; // received after the 2008 conviction
  amount: number; // US dollars
  display: string; // how the amount is written
  note?: string;
  claim: string; // ledger id
  cites: string[];
}

export const funding: FundingRow[] = [
  {
    institution: 'Harvard', route: 'Direct gifts from Epstein', period: '1998 to 2007', after: false,
    amount: 9_179_000, display: '$9.18M',
    note: 'The review counted $9,179,000. The President’s letter gives the total as $9.1 million between 1998 and 2008. Of this, $6.5 million in 2003 helped create the Program for Evolutionary Dynamics.',
    claim: 'F-01', cites: ['bacow-2020', 'hm-2020-report'],
  },
  {
    institution: 'Harvard', route: 'Direct gifts from Epstein', period: 'After the 2008 conviction', after: true,
    amount: 0, display: 'None', note: 'The review found that Harvard accepted no gifts from him after the conviction, following a decision by its President in 2008.',
    claim: 'F-03', cites: ['bacow-2020'],
  },
  {
    institution: 'Harvard', route: 'Donors he introduced, to support Martin Nowak’s work', period: '2010 to 2015, as the Boston Globe reports the review', after: true,
    amount: 7_500_000, display: '$7.5M',
    note: 'The amount as the Crimson reported it from the review; the period as the Boston Globe reported it. Both donors told the review the gifts were their own decisions and their own money, and the review found nothing to the contrary.',
    claim: 'D-01', cites: ['crimson-2020-report', 'globe-2020-seven-things', 'bacow-2020'],
  },
  {
    institution: 'Harvard', route: 'Donors he introduced, to support George Church’s work', period: '2010 to 2015, as the Boston Globe reports the review', after: true,
    amount: 2_000_000, display: '$2.0M',
    note: 'The amount as the Crimson reported it from the review; the period as the Boston Globe reported it. Both donors told the review the gifts were their own decisions and their own money, and the review found nothing to the contrary.',
    claim: 'D-02', cites: ['crimson-2020-report', 'globe-2020-seven-things', 'bacow-2020'],
  },
  {
    institution: 'MIT', route: 'Direct gifts from Epstein', period: '2002', after: false,
    amount: 100_000, display: '$0.1M', note: 'One gift, the earliest of ten, before the conviction.',
    claim: 'M-01', cites: ['mit-2020-report', 'techreview-2020-mit'],
  },
  {
    institution: 'MIT', route: 'Direct gifts from Epstein', period: 'After the 2008 conviction, 2012 to 2017', after: true,
    amount: 750_000, display: '$0.75M', note: 'Nine gifts, including $525,000 to the Media Lab and $225,000 to Seth Lloyd.',
    claim: 'M-02', cites: ['mit-2020-report'],
  },
];
