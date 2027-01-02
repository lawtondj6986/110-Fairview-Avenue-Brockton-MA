/**
 * Which publisher stands behind each source, for one purpose: to say how many ledger rows rest on one publisher only
 * (the “One publisher” mark in the ledger, the last column of the downloads, and /transparency/).
 *
 * The register prints a publisher as its page gives it, so one publisher appears under several names. Each name is
 * put in its group here by hand, never guessed from words; a test fails if a name in the register is missing here.
 * The rules for grouping are printed on /transparency/ and set out in docs/MAINTAINING.md:
 *   - every office and school of Harvard is one group, because each speaks for the same institution; so with MIT;
 *   - a department of government is one group with its offices;
 *   - an article written by one outlet with another (a joint byline) belongs to the outlet that published it;
 *   - an article carried or republished by another outlet belongs to the outlet that reported it;
 *   - a legal text belongs to the body that made it, not to the site that carries it.
 */
export type PublisherKind = 'institution' | 'government' | 'news';

export const publisherGroups = {
  harvard: { name: 'Harvard', kind: 'institution' },
  mit: { name: 'MIT', kind: 'institution' },
  crimson: { name: 'The Harvard Crimson', kind: 'news' },
  hm: { name: 'Harvard Magazine', kind: 'news' },
  tech: { name: 'The Tech', kind: 'news' },
  mittr: { name: 'MIT Technology Review', kind: 'news' },
  doj: { name: 'U.S. Department of Justice', kind: 'government' },
  ed: { name: 'U.S. Department of Education', kind: 'government' },
  congress: { name: 'U.S. Congress (statutes)', kind: 'government' },
  hjd: { name: 'House Judiciary Committee, Democratic members', kind: 'government' },
  ogr: { name: 'House Oversight Committee (the committee’s own site and its majority)', kind: 'government' },
  ogd: { name: 'House Oversight Committee, Democratic members', kind: 'government' },
  usvi: { name: 'U.S. Virgin Islands Department of Justice', kind: 'government' },
  ap: { name: 'Associated Press', kind: 'news' },
  nyt: { name: 'The New York Times', kind: 'news' },
  stat: { name: 'STAT', kind: 'news' },
  globe: { name: 'The Boston Globe', kind: 'news' },
  cnn: { name: 'CNN', kind: 'news' },
  ihe: { name: 'Inside Higher Ed', kind: 'news' },
  reuters: { name: 'Reuters', kind: 'news' },
  nbc: { name: 'NBC News', kind: 'news' },
  guardian: { name: 'The Guardian', kind: 'news' },
  abc: { name: 'ABC News', kind: 'news' },
  sfgate: { name: 'SFGate', kind: 'news' },
  newsweek: { name: 'Newsweek', kind: 'news' },
  cbs: { name: 'CBS News', kind: 'news' },
  tampa: { name: 'Tampa Free Press', kind: 'news' },
  nypost: { name: 'New York Post', kind: 'news' },
  hill: { name: 'The Hill', kind: 'news' },
} satisfies Record<string, { name: string; kind: PublisherKind }>;

export type PublisherGroup = keyof typeof publisherGroups;

/** Every publisher name used in src/data/sources.ts, and the group it belongs to. */
export const publisherGroupOf: Record<string, PublisherGroup> = {
  'ABC News': 'abc',
  'Associated Press': 'ap',
  'The Boston Globe (Associated Press)': 'ap',
  'CBS News': 'cbs',
  'CNN': 'cnn',
  'Harvard Faculty of Arts and Sciences (copy hosted by WBUR)': 'harvard',
  'Harvard Gazette': 'harvard',
  'Harvard Kennedy School': 'harvard',
  'Harvard Law School': 'harvard',
  'Harvard Kennedy School, Malcolm Wiener Center for Social Policy': 'harvard',
  'Harvard University': 'harvard',
  'Harvard University (report prepared by Westat)': 'harvard',
  'Harvard University Police Department': 'harvard',
  'Harvard University, Media Relations': 'harvard',
  'Harvard University, Office of the General Counsel': 'harvard',
  'Harvard University, Office of the President': 'harvard',
  'Harvard Magazine': 'hm',
  'Inside Higher Ed': 'ihe',
  'Massachusetts Institute of Technology': 'mit',
  'MIT News': 'mit',
  'MIT News Office': 'mit',
  'MIT, Office of the President': 'mit',
  'MIT, Office of the Provost': 'mit',
  'MIT Technology Review': 'mittr',
  'NBC News': 'nbc',
  'New York Post': 'nypost',
  'Newsweek': 'newsweek',
  'Reuters': 'reuters',
  'SFGate': 'sfgate',
  'STAT': 'stat',
  'The Boston Globe (excerpt of a STAT article)': 'stat',
  'Tampa Free Press': 'tampa',
  'The Boston Globe': 'globe',
  'The Boston Globe (republishing The New York Times)': 'nyt',
  'The Guardian': 'guardian',
  'The Harvard Crimson': 'crimson',
  'The Hill': 'hill',
  'The Harvard Crimson (opinion)': 'crimson',
  'The Harvard Crimson, with Pablo Torre Finds Out': 'crimson',
  'The Tech (MIT)': 'tech',
  'U.S. Congress (statute text published by the U.S. Equal Employment Opportunity Commission)': 'congress',
  'U.S. Congress (statute text republished by the Legal Information Institute, Cornell Law School)': 'congress',
  'U.S. Department of Education (regulation text republished by the Legal Information Institute, Cornell Law School)': 'ed',
  'U.S. Department of Education, Office for Civil Rights': 'ed',
  'U.S. Department of Education, Office of Postsecondary Education': 'ed',
  'U.S. Department of Justice': 'doj',
  'U.S. Department of Justice and Federal Bureau of Investigation': 'doj',
  'U.S. Department of Justice, Office of Professional Responsibility': 'doj',
  'U.S. Department of Justice, Office of Public Affairs': 'doj',
  'U.S. Department of Justice, Office of the Deputy Attorney General': 'doj',
  'U.S. House Committee on the Judiciary, Democrats': 'hjd',
  'U.S. House Committee on the Judiciary, Ranking Member Jamie Raskin': 'hjd',
  'U.S. House Committee on Oversight and Government Reform': 'ogr',
  'U.S. House Committee on Oversight and Government Reform, majority staff': 'ogr',
  'U.S. House Committee on Oversight and Government Reform, Republican staff': 'ogr',
  'U.S. House Committee on Oversight and Government Reform, Democrats': 'ogd',
  'U.S. Virgin Islands Department of Justice': 'usvi',
};
