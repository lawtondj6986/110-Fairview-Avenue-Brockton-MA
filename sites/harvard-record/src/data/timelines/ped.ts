import type { TimelineEvent } from '../timelines.ts';

/**
 * Program for Evolutionary Dynamics: funding, access and institutional response.
 *
 * Harvard's 2020 report could not be read directly. Statements about it are cited to
 * documents that reproduce or quote it: the President's message with the General
 * Counsel's cover letter (bacow-2020), Harvard Magazine (hm-2020-report) and the
 * Crimson (crimson-2020-report, crimson-2020-nowak-leave).
 */
export const ped: TimelineEvent[] = [
  {
    date: '1998 to 2007', iso: '1998',
    title: 'Gifts to Harvard total $9,179,000',
    body: 'The General Counsel’s cover letter says Epstein donated $9,179,000 to support Harvard faculty and programs, in gifts made between 1998 and 2007, typically between $10,000 and $200,000. The President’s letter gives the same total as “$9.1 million” between 1998 and 2008. This is the figure for all of Harvard, not for the Program alone. The Crimson reported, from the report, that there were 22 gifts and that $736,000 was given after his 2006 arrest and before his 2008 conviction.',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'bacow-2020' }, { id: 'crimson-2020-report' }],
  },
  {
    date: '2003', iso: '2003',
    title: 'A $6.5 million gift helps create the Program',
    body: 'The cover letter says Epstein made one gift of $6.5 million in 2003 “to help create” the Program for Evolutionary Dynamics, directed by Professor Martin Nowak. Harvard Magazine’s account of the report places the Program’s offices at One Brattle Square in Harvard Square.',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'bacow-2020' }, { id: 'hm-2020-report' }],
  },
  {
    date: '2005 to 2006', iso: '2005',
    title: 'Visiting Fellow in the Department of Psychology',
    body: 'Epstein was appointed a Visiting Fellow in 2005 on a department chair’s recommendation. The review concluded that he lacked the academic qualifications Visiting Fellows typically have. He was readmitted for 2006–07 and withdrew following his arrest.',
    kind: 'access', state: 'verified',
    cites: [{ id: 'bacow-2020' }, { id: 'crimson-2020-report' }],
  },
  {
    date: '2008', iso: '2008',
    title: 'President Faust decides Harvard should take no more gifts',
    body: 'The cover letter says that in 2008, shortly after taking office, President Drew Faust was asked to consider a new gift from Epstein and, after being briefed on the allegations against him, determined that Harvard should no longer accept gifts from him. The Crimson, citing the report, places the decision between 1 July 2007 and November 2008. The review found that Harvard accepted no donations from Epstein after his 2008 conviction.',
    kind: 'response', state: 'verified',
    cites: [{ id: 'bacow-2020' }, { id: 'crimson-2020-report' }],
  },
  {
    date: 'After 2008', iso: '2009',
    title: 'Donors Epstein introduced give $7.5 million for Nowak’s work',
    body: 'The review found that after his conviction Epstein continued efforts to interest other donors in research at Harvard. The Crimson reported that donors he introduced gave $7.5 million to support Professor Nowak’s work and $2 million to support a Harvard Medical School professor’s. The Boston Globe’s account of the report places the gifts between 2010 and 2015. For one donor, the review established that Epstein or his associates helped to facilitate the gift transactions. Both donors told the review that the decisions and the money were their own, and the review found nothing to establish the contrary. It also found that development officers knew of Epstein’s continued involvement in encouraging others to donate and did not take steps to discourage it, and that no Harvard policy was violated because none existed.',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'bacow-2020' }, { id: 'crimson-2020-report' }, { id: 'globe-2020-seven-things' }],
  },
  {
    date: '2010 to 2018', iso: '2010',
    title: 'More than 40 visits; access cards, keypad code and an office key',
    body: 'The review could not determine a precise number but understood that Epstein visited the Program’s offices more than 40 times in this period. The Crimson reported, from the report, six visits in 2018, at least one in October. Harvard Magazine quotes the report: before 2017 Professor Nowak had authorised the Program to give Epstein and his assistants proximity cards, and the Program also gave them the keypad code; they also had a key to Office 610, which it called “Jeffrey’s Office”. Professor Nowak told the review the office was only nominally Epstein’s and was a visitor’s office. The report records that others who worked there believed it was reserved for Epstein’s use.',
    kind: 'access', state: 'verified',
    cites: [{ id: 'bacow-2020' }, { id: 'hm-2020-report' }, { id: 'crimson-2020-report' }],
  },
  {
    date: '2013', iso: '2013',
    title: 'Dean declines a faculty request to reconsider',
    body: 'Several faculty members asked Harvard to reconsider accepting donations from Epstein. Michael D. Smith, then Dean of the Faculty of Arts and Sciences, reached the same conclusion as President Faust and denied the request.',
    kind: 'response', state: 'verified',
    cites: [{ id: 'bacow-2020' }],
  },
  {
    date: '2014', iso: '2014',
    title: 'Program website carries a page about Epstein',
    body: 'The Crimson reported, from the report, that Epstein’s publicist asked the Program to post links to his foundations’ websites, and in 2014 asked for a full page about him, and that Professor Nowak approved both requests. The sources read do not date the links. In October 2014 sexual assault survivor advocates contacted the Program and President Faust’s office about the page, and the Program took it down. The Crimson reported that the investigators found no evidence that University or Faculty administrators knew about the postings.',
    kind: 'access', state: 'verified',
    cites: [{ id: 'crimson-2020-report' }, { id: 'hm-2020-report' }],
  },
  {
    date: '12 September 2019', iso: '2019-09-12',
    title: 'Harvard’s President asks for a review',
    body: 'President Lawrence Bacow issued a message to the Harvard community about Epstein’s relationship with the University and asked for a further review of his donations and of his appointment as a Visiting Fellow.',
    kind: 'response', state: 'verified',
    cites: [{ id: 'bacow-2020' }],
  },
  {
    date: '1 May 2020', iso: '2020-05-01',
    title: 'Report released; Nowak placed on paid leave',
    body: 'The General Counsel’s report was released. Dean Claudine Gay placed Professor Nowak on paid administrative leave pending a review of whether Faculty policies and standards of professional conduct were violated, and wrote that he would be afforded appropriate participation in that process. The President’s letter said a separate review had found $200,937 of Epstein’s gifts unspent, and that the money had been divided equally between two organisations that support victims of human trafficking and sexual assault. Professor Nowak did not respond to the Crimson’s request for comment.',
    kind: 'response', state: 'verified',
    cites: [{ id: 'bacow-2020' }, { id: 'hm-2020-report' }, { id: 'crimson-2020-report' }],
  },
  {
    date: '25 March 2021', iso: '2021-03-25',
    title: 'Sanctions announced; the Program is to be shut down',
    body: 'Dean Gay wrote that, after a Faculty review in which Professor Nowak had the opportunity to participate, his actions were found to have violated several Faculty and Harvard policies, including those on professional conduct, campus access and responding to requests for endorsements. The Program was to be shut down and his research moved into the Mathematics department. For two years he could not lead new grants or take on new advisees, after which the Dean would decide whether to restore those privileges. He kept his appointments in both departments and continued to teach. He did not respond to the Crimson’s request for comment. In a statement the next day, carried by the Boston Globe and Inside Higher Ed, he said: “I regret the connection I was part of fostering between Harvard and Jeffrey Epstein and the hurt that it has caused.” The Globe wrote that his lawyer “suggested Harvard unfairly blamed Nowak for the university’s ties to Epstein”.',
    kind: 'response', state: 'verified',
    cites: [{ id: 'hm-2021-nowak' }, { id: 'crimson-2021-nowak' }, { id: 'globe-2021-nowak-sanctions' }, { id: 'ihe-2021-nowak-punished' }],
  },
  {
    date: 'March 2023', iso: '2023-03',
    title: 'Restrictions lifted, according to a department chair',
    body: 'In May 2023 the Crimson reported that a department chair had confirmed that Professor Nowak’s advising and research privileges were restored in March. The chair said: “I don’t remember the details, but essentially all sanctions have been lifted”. Faculty and University spokespeople and Professor Nowak declined to comment. The Crimson later reported that the underlying findings were not overturned.',
    kind: 'response', state: 'activity',
    cites: [{ id: 'crimson-2023-nowak' }, { id: 'crimson-2026-nowak-academy' }],
  },
  {
    date: '18 November 2025', iso: '2025-11-18',
    title: 'Harvard opens a new review',
    body: 'After a House of Representatives committee released a batch of Epstein emails, Harvard said it was reviewing information about individuals at Harvard included in them “to evaluate what actions may be warranted”.',
    kind: 'response', state: 'activity',
    cites: [{ id: 'crimson-2025-review' }, { id: 'hm-2026-probe' }],
  },
  {
    date: '30 January to 11 February 2026', iso: '2026-01-30',
    title: 'Justice Department release; review widened',
    body: 'The Department of Justice released a further set of Epstein records on 30 January. On 11 February a Harvard spokesperson confirmed that the review would also cover donors and professors named in the new records. Inside Higher Ed reported that a search for Professor Nowak returns more than 4,000 documents in the Justice Department database. Harvard Magazine reported that his name appears more than 8,000 times in the files. The two outlets count different things, and neither gives a number of distinct messages.',
    kind: 'record', state: 'activity',
    cites: [{ id: 'hm-2026-probe' }, { id: 'crimson-2026-probe' }, { id: 'ihe-2026-names' }, { id: 'hm-2026-nowak' }],
  },
  {
    date: '25 February 2026', iso: '2026-02-25',
    title: 'Nowak placed on paid leave a second time',
    body: 'Dean Hopi Hoekstra wrote that the Faculty of Arts and Sciences would conduct a formal investigation into whether Professor Nowak violated Faculty or University policies or “standards of professional conduct”, after a panel of the Faculty Conduct Committee reviewed new information from the Justice Department documents and recommended one. The Crimson’s report of that day says that “Harvard placed” him on leave and does not say which office took that step; it attributes to the Committee’s panel the review of the material and the recommendation. It reported that such investigations involve notice of allegations, opportunities for response and a final determination by the Committee. A later Crimson article, of 17 April 2026, says he “was placed on paid administrative leave by the Faculty of Arts and Sciences’ Faculty Conduct Committee pending a formal investigation”, and describes the Committee as “a two-year pilot committee that reviews professional conduct concerns that do not fall under Non-Discrimination and Anti-Bullying procedures”. The two articles describe the Committee’s part differently, and we have not resolved the difference. Harvard Magazine reported that the Faculty had not disclosed its reasons and that he is not accused of committing any crimes. He did not immediately respond to the Crimson’s request for comment. In a statement to the Boston Globe the same day he wrote: “I had no knowledge of his crimes”.',
    kind: 'response', state: 'activity',
    cites: [{ id: 'crimson-2026-nowak-leave' }, { id: 'crimson-2026-cafh-investigations' }, { id: 'hm-2026-nowak' }, { id: 'globe-2026-spotlight' }],
  },
  {
    date: 'Late March 2026', iso: '2026-03-26',
    title: 'Resignation from the Austrian Academy of Sciences',
    body: 'The Crimson reported on 2 April that Professor Nowak had resigned from the Academy the previous week, ending a 25-year affiliation, and that the Academy had said its ethics committee was nearing the end of an investigation into his membership. He did not respond to the Crimson’s request for comment.',
    kind: 'response', state: 'activity',
    cites: [{ id: 'crimson-2026-nowak-academy' }],
  },
  {
    date: '17 June 2026', iso: '2026-06-17',
    title: 'Congressional letter requests records',
    body: 'The ranking member of the House Judiciary Committee wrote to Harvard’s President asking for records by 1 July, including records on Epstein’s relationship with Professor Nowak and the Program. The letter asserts that Harvard’s earlier investigations were incomplete. Its assertions are not findings. A Harvard spokesperson confirmed receipt and referred to the University’s ongoing review. This is the latest source read for this page. It reports no outcome of the Faculty’s investigation.',
    kind: 'record', state: 'activity',
    cites: [{ id: 'raskin-2026' }, { id: 'crimson-2026-raskin' }],
  },
];
