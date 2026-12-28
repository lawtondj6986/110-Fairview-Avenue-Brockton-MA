import type { TimelineEvent } from '../timelines.ts';

/**
 * Program for Evolutionary Dynamics: funding, access and institutional response.
 *
 * Harvard's 2020 report (harvard-2020-report) was read in full on 22 December 2026 and
 * is cited directly, with page numbers. The President's message with the General
 * Counsel's cover letter (bacow-2020) is cited for the letters' own wording, and
 * Harvard Magazine and the Crimson for what they add.
 */
export const ped: TimelineEvent[] = [
  {
    date: '1998 to 2007', iso: '1998',
    title: 'Gifts to Harvard total $9,179,000',
    body: 'Harvard’s 2020 report found that between 1998 and 2007 Epstein made $9,179,000 in gifts to Harvard to support faculty members and programs. The President’s letter gives the same total as “$9.1 million” between 1998 and 2008. This is the figure for all of Harvard, not for the Program alone. The report counts 22 gifts between 1998 and 2006, totalling $8,443,000, and four more, totalling $736,000, accepted between July 2006 and 1 July 2007.',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 3, 5, 10' }, { id: 'bacow-2020' }],
  },
  {
    date: '2003', iso: '2003',
    title: 'A $6.5 million gift helps create the Program',
    body: 'The report says Epstein made a $6.5 million gift in 2003 “to help create” the Program for Evolutionary Dynamics, led by Professor Martin Nowak, whom Harvard recruited from the Institute for Advanced Study in Princeton. It places the Program’s offices in a private office building at One Brattle Square in Harvard Square.',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 3, 5, 19' }, { id: 'bacow-2020' }],
  },
  {
    date: '2005 to 2006', iso: '2005',
    title: 'Visiting Fellow in the Department of Psychology',
    body: 'Epstein was admitted as a Visiting Fellow for 2005–06 on a department chair’s recommendation. The report concluded that he lacked the academic qualifications Visiting Fellows typically possess. He was admitted again for 2006–07 and, the report understood, was asked in September 2006 to withdraw as a result of his arrest, and did so.',
    kind: 'access', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 3, 5–9' }, { id: 'bacow-2020' }],
  },
  {
    date: '2007 to 2008', iso: '2008',
    title: 'President Faust decides Harvard should take no more gifts',
    body: 'The report says that after taking office on 1 July 2007 President Drew Faust learned that Epstein planned another donation and, after being briefed about him, concluded that Harvard should no longer accept gifts from him. It could not determine the date, but records indicate it was no later than November 2008. The cover letter dates the decision to 2008. The report found that Harvard accepted no gifts from Epstein after his 2008 conviction.',
    kind: 'response', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 3, 10' }, { id: 'bacow-2020' }],
  },
  {
    date: '2010 to 2015', iso: '2010',
    title: 'Donors Epstein introduced give $7.5 million for Nowak’s work',
    body: 'The report found that between 2010 and 2015 donors whom Epstein introduced to Professor Nowak provided $7.5 million to support his work: $500,000 from a foundation in September 2010, and $2 million in November 2011, $4 million in December 2014 and $1 million in October 2015 from Leon and Debra Black or the Black Family Foundation. Donors he introduced gave a further $2 million to support a Harvard Medical School professor’s work. The report says Epstein’s accountant and other staff played a role in facilitating the Black donations. Both donors’ representatives told the review the money was the donors’ own, and the report says its review did not reveal anything to establish that it came from Epstein. It says development staff at the Medical School and the Faculty of Arts and Sciences knew that Epstein played a role in arranging the donations and “indeed, they encouraged his doing so.”',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 3, 13–15' }, { id: 'bacow-2020' }],
  },
  {
    date: '2010 to 2018', iso: '2010',
    title: 'Likely more than 40 visits; access cards, keypad code and an office key',
    body: 'The report could not determine a precise number but says it is likely that Epstein visited the Program’s offices more than 40 times in this period, including visits as recently as October 2018; its table gives six likely visits in 2018. Before 2017 Professor Nowak had authorised the Program to give Epstein and his assistants proximity cards, and the Program also gave them the keypad code; they also had a key to Office 610, which the Program informally called “Jeffrey’s Office”. In 2017, when Harvard installed a card reader system, the Program’s Chief Administrative Officer sent two visitor access cards to an assistant of Epstein. Professor Nowak told the review the office was only nominally Epstein’s and was a visitor’s office. The report records that others who worked there believed it was reserved for Epstein’s use. Professor Nowak did not respond to the Crimson’s request for comment on the day of the report.',
    kind: 'access', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 4, 17–20' }, { id: 'bacow-2020' }, { id: 'crimson-2020-report' }],
  },
  {
    date: '2013', iso: '2013',
    title: 'Dean declines a faculty request to reconsider',
    body: 'The report says “a few faculty members” asked Harvard to reconsider the decision not to accept contributions from Epstein. In its detailed account, the chair of the Mathematics Department approached the development office about soliciting Epstein for further support for Professor Nowak’s work. Michael D. Smith, then Dean of the Faculty of Arts and Sciences, independently concluded that, “given the nature of Epstein’s conviction and Harvard’s commitment to victims of sexual assault”, the Faculty should not seek or accept gifts from him, and declined to bring the request to the Gift Policy Committee.',
    kind: 'response', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 3, 11–12' }, { id: 'bacow-2020' }],
  },
  {
    date: '2013 to 2014', iso: '2013',
    title: 'Program website carries a page about Epstein',
    body: 'The report found that in 2013 Epstein’s publicist asked the Program to post links to his foundations’ websites on its Harvard website, and in 2014 asked Professor Nowak to feature Epstein in a full page, and that Professor Nowak approved each request. It says one of the linked sites falsely stated that Epstein’s foundation had given Harvard $35 million. In October 2014 sexual assault survivor advocates contacted the Program and President Faust’s office about the page, and the Program took it down. The report found no evidence that University or Faculty leadership knew about the postings. Professor Nowak did not respond to the Crimson’s request for comment on the day of the report.',
    kind: 'access', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 4, 21–23' }, { id: 'crimson-2020-report' }],
  },
  {
    date: 'March 2015', iso: '2015-03',
    title: 'A meeting at the Program’s office, as reported in 2023',
    body: 'The Crimson reported on 3 May 2023 that, according to the Wall Street Journal, Epstein met Professor Nowak and other academics in March 2015. That part is second-hand: the Journal’s report was not read, and the Crimson wrote: “The Journal could not verify whether all scheduled meetings actually occurred.” The Crimson also reported that one participant, a scholar at other universities, confirmed to it that the meeting took place at Professor Nowak’s Harvard office at 1 Brattle Square. The article reports no gift, payment or wrongdoing by that participant; he is named, with his response, in <a href="/program-for-evolutionary-dynamics/#access-march-2015">the account of that meeting on the page about the Program for Evolutionary Dynamics</a>. Professor Nowak did not respond to the Crimson’s request for comment for that article. A University spokesperson declined to comment and referred the Crimson to the 2020 report.',
    kind: 'access', state: 'activity',
    cites: [{ id: 'crimson-2023-nowak-chomsky' }],
  },
  {
    date: '12 September 2019', iso: '2019-09-12',
    title: 'Harvard’s President asks for a review',
    body: 'President Lawrence Bacow issued a message to the Harvard community about Epstein’s relationship with the University. He wrote that he had asked two weeks earlier for a review of Epstein’s donations, that it was continuing, and that Harvard was seeking to learn more about Epstein’s appointment as a Visiting Fellow. The General Counsel’s letter of May 2020 describes the message as asking for a further review of the donations and a review of the circumstances of that appointment. The President’s own letter of May 2020 says he requested the full review “in September following a partial review of his donations to Harvard”.',
    kind: 'response', state: 'activity',
    cites: [{ id: 'harvard-2019-bacow' }, { id: 'bacow-2020' }],
  },
  {
    date: '1 May 2020', iso: '2020-05-01',
    title: 'Report released; Nowak placed on paid leave',
    body: 'The General Counsel’s report was released. Dean Claudine Gay placed Professor Nowak on paid administrative leave pending a review of whether Faculty policies and standards of professional conduct were violated, and wrote that he would be afforded appropriate participation in that process. The President’s letter said a separate review had found $200,937 of Epstein’s gifts unspent, and that the money had been divided equally between two organisations that support victims of human trafficking and sexual assault. Professor Nowak did not respond to the Crimson’s request for comment.',
    kind: 'response', state: 'activity',
    cites: [{ id: 'bacow-2020' }, { id: 'hm-2020-report' }, { id: 'crimson-2020-report' }],
  },
  {
    date: '25 March 2021', iso: '2021-03-25',
    title: 'Sanctions announced; the Program is to be shut down',
    body: 'Dean Gay wrote that, after a Faculty review in which Professor Nowak had the opportunity to participate, his actions were found to have violated several Faculty and Harvard policies, including those on professional conduct, campus access and responding to requests for endorsements. The Program was to be shut down and his research moved into the Mathematics department. For two years he could not lead new grants or take on new advisees, after which the Dean would decide whether to restore those privileges. He kept his appointments in both departments and continued to teach. He did not respond to the Crimson’s request for comment. In a statement the next day, carried by the Boston Globe and Inside Higher Ed, he said: “I regret the connection I was part of fostering between Harvard and Jeffrey Epstein and the hurt that it has caused.” The Globe wrote that his lawyer “suggested Harvard unfairly blamed Nowak for the university’s ties to Epstein”.',
    kind: 'response', state: 'activity',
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
    body: 'Dean Hopi Hoekstra wrote that the Faculty of Arts and Sciences would conduct a formal investigation into whether Professor Nowak violated Faculty or University policies or “standards of professional conduct”, after a panel of the Faculty Conduct Committee reviewed new information from the Justice Department documents and recommended one. The Crimson’s report of that day says that “Harvard placed” him on leave and does not say which office took that step; it attributes to the Committee’s panel the review of the material and the recommendation. It reported that such investigations involve notice of allegations, opportunities for response and a final determination by the Committee. A later Crimson article, of 17 April 2026, says he “was placed on paid administrative leave by the Faculty of Arts and Sciences’ Faculty Conduct Committee pending a formal investigation”, and describes the Committee as “a two-year pilot committee that reviews professional conduct concerns that do not fall under Non-Discrimination and Anti-Bullying procedures”. The two articles describe the Committee’s part differently, and we have not resolved the difference. Harvard Magazine reported that the Faculty had not disclosed its reasons and that he is not accused of committing any crimes. He did not immediately respond to the Crimson’s request for comment. In a statement to the Boston Globe the same day he wrote: “I had no knowledge of his crimes”. No outcome had been reported in the sources searched to 27 December 2026 (latest report: 9 October 2026). An investigation is not a finding.',
    kind: 'response', state: 'activity',
    cites: [{ id: 'crimson-2026-nowak-leave' }, { id: 'crimson-2026-cafh-investigations' }, { id: 'hm-2026-nowak' }, { id: 'globe-2026-spotlight' }, { id: 'crimson-2026-rally-against-sexual-violence' }],
  },
  {
    date: 'Late March 2026', iso: '2026-03-26',
    title: 'Resignation from the Austrian Academy of Sciences',
    body: 'The Crimson reported on 2 April that Professor Nowak had resigned from the Academy the previous week, ending a 25-year affiliation, and that the Academy had said its ethics committee was nearing the end of an investigation into his membership. The Crimson wrote that by resigning he avoided “a formal recommendation on his status”; it reports no finding by the Academy. He did not respond to the Crimson’s request for comment for that article. The same article reported that Alexandru Ioan Cuza University in Iași, Romania, said it was reviewing its 2010 decision to award him an honorary doctorate; a review is not a finding. This is the position as of 2 April 2026, the date of the article.',
    kind: 'response', state: 'activity',
    cites: [{ id: 'crimson-2026-nowak-academy' }],
  },
  {
    date: '17 June 2026', iso: '2026-06-17',
    title: 'Congressional letter requests records',
    body: 'The ranking member of the House Judiciary Committee wrote to Harvard’s President asking for records by 1 July, including records on Epstein’s relationship with Professor Nowak and the Program. The letter asserts that Harvard’s earlier investigations were incomplete. Its assertions are not findings. A Harvard spokesperson confirmed receipt and referred to the University’s ongoing review. It reports no outcome of the Faculty’s investigation.',
    kind: 'record', state: 'activity',
    cites: [{ id: 'raskin-2026' }, { id: 'crimson-2026-raskin' }],
  },
];
