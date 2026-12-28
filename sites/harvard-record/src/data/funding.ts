/**
 * The figures behind the funding chart. Every row restates a ledger claim and
 * cites a source that the ledger claim also cites; change the ledger and this
 * file together. Harvard rows cite Harvard's 2020 report, which was read in full
 * on 22 December 2026, and the President's letter where it adds something.
 */
export interface FundingRow {
  institution: 'Harvard' | 'MIT';
  route: string;
  period: string;
  after: boolean; // received after the 2008 conviction
  amount: number; // US dollars
  display: string; // how the amount is written
  note?: string;
  /** Label shown beside the period in place of “After conviction”, for rows that are not Epstein’s own money. */
  flag?: string;
  claim: string; // ledger id
  cites: string[];
}

export const funding: FundingRow[] = [
  {
    institution: 'Harvard', route: 'Direct gifts from Epstein', period: '1998 to 2007', after: false,
    amount: 9_179_000, display: '$9.18M',
    note: 'The report counted $9,179,000 (pp. 3, 5 and 10): 22 gifts totalling $8,443,000 between 1998 and 2006, and four totalling $736,000 between July 2006 and 1 July 2007. The President’s letter gives the total as $9.1 million between 1998 and 2008. Of this, $6.5 million in 2003 helped create the Program for Evolutionary Dynamics.',
    claim: 'F-01', cites: ['harvard-2020-report', 'bacow-2020'],
  },
  {
    institution: 'Harvard', route: 'Direct gifts from Epstein', period: 'After the 2008 conviction', after: true,
    amount: 0, display: 'None', note: 'The report found that Harvard accepted no gifts from him after the conviction (p. 3), following a decision by its President that records indicate was made no later than November 2008 (p. 10).',
    claim: 'F-03', cites: ['harvard-2020-report', 'bacow-2020'],
  },
  {
    institution: 'Harvard', route: 'Donors he introduced, to support Martin Nowak’s work', period: '2010 to 2015', after: true, flag: 'Other donors’ money, 2010–2015',
    amount: 7_500_000, display: '$7.5M',
    note: 'The donors denied that Epstein directed their donations, and the report says its review did not reveal anything to establish that the money came from Epstein. The report’s figure and period (p. 3). Its table lists four gifts: $500,000 in September 2010, $2 million in November 2011, $4 million in December 2014 and $1 million in October 2015 (p. 13).',
    claim: 'D-01', cites: ['harvard-2020-report', 'bacow-2020'],
  },
  {
    institution: 'Harvard', route: 'Donors he introduced, to support George Church’s work', period: '2010 to 2015', after: true, flag: 'Other donors’ money, 2010–2015',
    amount: 2_000_000, display: '$2.0M',
    note: 'The donors denied that Epstein directed their donations, and the report says its review did not reveal anything to establish that the money came from Epstein. The report’s figure and period (p. 3). The report does not give the date of the gift.',
    claim: 'D-02', cites: ['harvard-2020-report', 'bacow-2020'],
  },
  {
    institution: 'MIT', route: 'Direct gifts from Epstein', period: '2002', after: false,
    amount: 100_000, display: '$0.1M', note: 'One gift, the earliest of ten, before the conviction.',
    claim: 'M-01', cites: ['mit-2020-report', 'techreview-2020-mit'],
  },
  {
    institution: 'MIT', route: 'Direct gifts from Epstein', period: 'After the 2008 conviction, 2012 to 2017', after: true,
    amount: 750_000, display: '$0.75M', note: 'Nine gifts, including $525,000 to the Media Lab and $225,000 to support Professor Seth Lloyd’s work.',
    claim: 'M-02', cites: ['mit-2020-report'],
  },
];
