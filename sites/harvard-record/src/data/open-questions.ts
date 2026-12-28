/**
 * What the sources read leave open about Harvard and Jeffrey Epstein, printed on /open-questions/.
 *
 * A question belongs here only if a source itself says that something was not found, not stated or not decided, or if
 * a process that a source describes is still open. It is never a suspicion. The rules (tests/open-questions.test.ts
 * holds what a program can check):
 *   - every statement restates a ledger row already checked, and `rows` lists those rows;
 *   - `why` names the gap in the source, not a gap in what someone would like to know;
 *   - `settle` names a kind of record, and does not say that it exists or that anyone is holding it back;
 *   - a statement or refusal is given with what it was about: a statement about one matter is never an answer to another;
 *   - where a living person or a body is named, `reply` gives what they said, or the sentence says that none is recorded;
 *   - a statement of absence is limited to the sources read, or searched to the date given;
 *   - remove a question when a source answers it, and record that in the update log.
 */
export interface OpenQuestion {
  /** Anchor on the page. Never reuse or change one. */
  id: string;
  topic: 'Gifts' | 'Access and appointments' | 'Donors' | 'The reviews' | 'Names and groups';
  question: string;
  /** What the sources read do say. `sources` are cited after it. */
  say: string;
  /** The response of a person or body named, where there is one. */
  reply?: string;
  why: string;
  settle: string;
  rows: string[];
  /** Behind `say`. */
  sources: string[];
  /** Behind `reply`. Left out only where the reply says that none is recorded. */
  replySources?: string[];
  /** Behind `why`: the sources that state the gap, or that were read and do not close it. */
  whySources: string[];
}

export const openQuestions: OpenQuestion[] = [
  {
    id: 'gifts-1998-2006', topic: 'Gifts',
    question: 'What were the 22 gifts of 1998 to 2006, one by one?',
    say: 'Harvard’s 2020 report counts 22 gifts from Epstein in those years, totalling $8,443,000, and says that they went “nearly all to support the research aims of Harvard faculty”. The Crimson reported in 2026 that a $25,000 gift of 2004 for women’s athletics was not described individually in the report; a Harvard spokesperson confirmed that it was in the total. The Crimson reported in September 2025 that Howard Gardner, a professor at the Graduate School of Education, wrote that Epstein had funded some of his research in the 1990s and early 2000s; the article does not say how much, or whether the money was given through Harvard.',
    reply: 'Professor Gardner wrote in the same statement: “Once he had been arrested, I made it clear to him that I could no longer accept any funding”, and that “no one I knew (which included dozens of Harvard faculty) had any idea of the nature and extent of Epstein’s crimes”.',
    why: 'The report does not list the 22 gifts. Apart from three professors, it does not name the faculty members whose work the gifts supported.',
    settle: 'A list of the gifts behind the report’s total, with the date, amount and purpose of each.',
    rows: ['B-02', 'B-44', 'H-24', 'B-49'],
    sources: ['harvard-2020-report', 'crimson-2026-rugby', 'crimson-2025-bloomberg-emails'], replySources: ['crimson-2025-bloomberg-emails'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'gifts-2006-2007', topic: 'Gifts',
    question: 'Whose work did the four gifts of July 2006 to July 2007 support, and who accepted them?',
    say: 'The report says that Harvard accepted four further gifts from Epstein, totalling $736,000, after the Crimson had reported the criminal charges against him: two for work at the Medical School and two for the Faculty of Arts and Sciences. It says that it found no evidence that they were brought to the attention of Harvard’s Gift Policy Committee, and that Harvard sent Epstein a letter acknowledging two of them. Two other passages bear on the question and do not answer it: STAT reported that Epstein funded Professor George Church’s laboratory from 2005 to 2007, and a footnote of the report says that he had given $686,000 for Professor Church’s work, without dates.',
    reply: 'Of the donation of 2005 to 2007, Professor Church told STAT in 2019 that it went into “a general account used to get new projects going before we have enough preliminary data to warrant a formal grant application”, and that he understood vetting donors to be “the responsibility of the development office”. In the same interview he said, of meetings and calls with Epstein: “I certainly apologize for my poor awareness and judgment”.',
    why: 'The report does not name the faculty members supported, say who accepted the gifts, or give a date for each. No source read says that Professor Church’s work was supported by any of these four.',
    settle: 'The gift agreements and letters of acknowledgement for the four gifts.',
    rows: ['B-05', 'F-07', 'G-26', 'F-06', 'B-08'],
    sources: ['harvard-2020-report', 'stat-2019-church'], replySources: ['stat-2019-church'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'thirty-million', topic: 'Gifts',
    question: 'Was there a written pledge of $30 million, and did the review after which Epstein had agreed to consider giving more take place?',
    say: 'Crimson articles of 2003 and of July and August 2006 described $30 million as donated or given. On 13 September 2006 the Crimson reported a cheque of $6.5 million, and that Epstein had agreed to consider raising his total to $30 million after a review of the Program’s progress, which had “not yet taken place, according to the University.” Harvard’s 2020 report records the $6.5 million and says of the pledge: “We found no Harvard record of such a pledge.”',
    why: 'The accounts differ on whether there was a pledge. No source read says that the review of the Program took place, or shows the gift agreement.',
    settle: 'The gift agreement of 2003, and any review of the Program’s progress made for the donor.',
    rows: ['B-04', 'B-25', 'B-26'],
    sources: ['crimson-2003-magnate-30m', 'crimson-2006-donor-arrested', 'crimson-2006-donor-charged', 'crimson-2006-keep-gift', 'harvard-2020-report'], whySources: ['crimson-2006-keep-gift', 'harvard-2020-report'],
  },
  {
    id: 'decision-date', topic: 'Gifts',
    question: 'On what date did Harvard decide to accept no more gifts from Epstein, and was anyone formally told?',
    say: 'The report says that President Drew Faust made the decision after taking office on 1 July 2007 and no later than November 2008, and that Harvard declined the gift that had prompted the question. It says: “We could not determine whether this occurred before or after Epstein’s guilty plea, which took place on June 30, 2008.” It calls the decision “unequivocal” and says that no formal record was made of it. It says that the decision “became known to some faculty members and administrators”, and gives as an example an e-mail of November 2008 by Dr Stephen Kosslyn, then a divisional dean. It also says that the reviewers saw no documents indicating that Epstein or the faculty members he had supported were formally told. The General Counsel’s letter dates the decision to 2008.',
    reply: 'The sources read record no public comment from President Faust.',
    why: 'The report says that it could not fix the date and that no formal record was made, and it found no document showing that anyone was formally told.',
    settle: 'E-mails or notes of the period that mention the decision.',
    rows: ['B-20', 'B-21', 'F-03'],
    sources: ['harvard-2020-report', 'bacow-2020'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'church-gift-date', topic: 'Donors',
    question: 'On what date was the $2 million gift for Professor Church’s work made?',
    say: 'The report says that between 2010 and 2015 donors whom Epstein introduced gave $2 million to support Professor George Church’s work, and refers to it as Leon Black’s gift. It gives dates and amounts for the four gifts to Professor Martin Nowak’s work. For this one it gives two pointers. It quotes an e-mail of 17 December 2014 from a member of the Medical School’s development staff about “this gift”, without saying in terms which gift. It says that a flag in a database, dated 30 June 2015, came “months after” the gift.',
    reply: 'Mr Black’s representative told the review that the gifts were made by Mr Black, and wrote: “None of the funds were provided by Mr. Epstein”. Professor Church’s replies to other questions about Epstein are in the index of names.',
    why: 'The report does not give the date of the gift.',
    settle: 'The Medical School’s record of the gift.',
    rows: ['D-01', 'D-02', 'G-20', 'D-04'],
    sources: ['harvard-2020-report'], replySources: ['harvard-2020-report'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'trustee-dates', topic: 'Donors',
    question: 'Until when was Epstein a trustee of the Black family’s foundation?',
    say: 'A footnote of the report says: “We note that public filings indicate that Epstein was a trustee of the Black Foundation through 2012.” The report says that its review found no evidence that Epstein’s money was used for the gifts to Harvard.',
    reply: 'The report prints the reply of Mr Black’s representative: Epstein “resigned as a Trustee of the Foundation in July 2007, at the family’s request”, and “played no operational role at the Foundation and never managed or controlled any funds managed by Mr. Black”.',
    why: 'The report prints both statements and does not settle the difference.',
    settle: 'The foundation’s tax filings for 2007 to 2012 and its record of the resignation. Neither was read for this site.',
    rows: ['D-16', 'D-04'],
    sources: ['harvard-2020-report'], replySources: ['harvard-2020-report'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'new-gift', topic: 'Donors',
    question: 'What was the amount of the gift from Leon Black that Elisa New described, and which body received it?',
    say: 'The Crimson reported in November 2025, from e-mails released by the House of Representatives, that Professor New accepted an unspecified amount from Mr Black in a gift that she wrote Epstein helped broker. Two passages bear on which body received it. The Crimson quoted her e-mail of 2015, which says that the gift enabled her “to set down a solid Harvard base for my activities by giving the school something to point to.” The Boston Globe reported that in 2014, after a gift of $500,000 had been suggested, she wrote to Epstein that “your friend would like this to be a Harvard gift.” Harvard’s 2020 report mentions no gift from Mr Black for her work.',
    reply: 'The Boston Globe reported on 18 November 2025 that Professor New did not respond to its detailed questions, among them how much money Epstein had arranged for her to receive from Mr Black, and that a spokesperson for Mr Black declined to comment. She did make a statement about Epstein himself: she said that she was “deeply sorry for maintaining contact with him”.',
    why: 'The articles do not give the amount given, and do not say whether the gift went to Harvard or to the nonprofit that produces her series.',
    settle: 'The gift record of Harvard or of the nonprofit.',
    rows: ['D-13', 'H-50', 'N-16'],
    sources: ['crimson-2025-review', 'crimson-2025-poetry', 'globe-2025-report-omitted-gift', 'harvard-2020-report'], replySources: ['globe-2025-report-omitted-gift'], whySources: ['crimson-2025-review', 'crimson-2025-poetry', 'globe-2025-report-omitted-gift'],
  },
  {
    id: 'donor-rating', topic: 'Gifts',
    question: 'Why did Harvard Medical School’s records hold a donor rating for Epstein dated 2012?',
    say: 'The Crimson and Pablo Torre Finds Out reported, from Harvard’s development database, that the School generated a $75 million donor rating for Epstein in July 2012. A rating estimates what someone could give. It is not a gift or a pledge, and the article says that the records do not show that Harvard accepted any gift after 2008.',
    reply: 'A Harvard spokesperson declined to comment on the records, and pointed to the stated scope of the 2020 report.',
    why: 'The article says that the records do not explain why the rating was generated. The 2020 report does not mention it.',
    settle: 'The Medical School’s account of how its ratings were made, or the entry’s own history in the database.',
    rows: ['D-08', 'H-12', 'H-13'],
    sources: ['crimson-2026-hms-rating'], replySources: ['crimson-2026-hms-rating'], whySources: ['crimson-2026-hms-rating', 'harvard-2020-report'],
  },
  {
    id: 'visits', topic: 'Access and appointments',
    question: 'How often did Epstein visit the Program’s offices, and when?',
    say: 'The report says that it is likely he visited more than 40 times between 2010 and 2018, and gives a likely number for each of those years.',
    why: 'The report says that it could not identify visits between 2003 and 2009, and that “the records after that date are not precise.”',
    settle: 'Records that give the dates of visits, such as entry records or calendars. The report does not say which records of that kind it reviewed, and this site does not know whether others exist.',
    rows: ['A-01', 'A-16'],
    sources: ['harvard-2020-report'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'objections', topic: 'Access and appointments',
    question: 'When did researchers at the Program object to Epstein’s visits?',
    say: 'The report says that the visits ended after a number of the Program’s researchers told Professor Nowak that they objected to them and, more generally, to Epstein’s relationship with the Program. The last visits it counts are in 2018. It says that Professor Nowak did nothing to hide the meetings.',
    reply: 'The sources read record no comment from Professor Nowak on when the researchers complained. His statement to the Boston Globe of 25 February 2026, on other matters, is in the index of names.',
    why: 'The report does not say when the researchers complained.',
    settle: 'The researchers’ own dated account or messages.',
    rows: ['A-13', 'A-01'],
    sources: ['harvard-2020-report'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'fellow-2005', topic: 'Access and appointments',
    question: 'What was said before Epstein was admitted as a Visiting Fellow in 2005?',
    say: 'The report says that Epstein was admitted in 2005. An administrator recommended against admitting him, and recalls that the Graduate School’s Administrative Dean spoke to Dr Stephen Kosslyn, then chair of the Psychology Department, and concluded that he should be admitted. The report says that Epstein lacked the academic qualifications that Visiting Fellows typically have, and that a magazine profile which the administrator had printed “described no criminal conduct on Epstein’s part.”',
    reply: 'Dr Kosslyn told the review that he recommended Epstein because he believed that Epstein “could contribute to the intellectual life of the community”. The Administrative Dean said that such deans would typically defer to the wishes of the department chair.',
    why: 'The report says that neither the Administrative Dean nor Dr Kosslyn recalled the conversation.',
    settle: 'A note or e-mail of the time.',
    rows: ['B-11', 'B-12'],
    sources: ['harvard-2020-report'], replySources: ['harvard-2020-report'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'gift-committee-2006', topic: 'Access and appointments',
    question: 'What did Harvard’s Gift Policy Committee discuss about Epstein on 12 September 2006?',
    say: 'The report says that Epstein was discussed at the Committee’s meeting that day. An agenda kept by a vice president contains a prompt to discuss a possible gift from him, and some members’ notes indicate that the charges against him were discussed. Several members recalled a discussion of his access to an office and a telephone. None whom the reviewers spoke to recalled one about a possible gift.',
    why: 'The report says that the minutes do not describe the discussion or mention his name.',
    settle: 'The members’ notes themselves. The report describes them and does not print them.',
    rows: ['B-42'],
    sources: ['harvard-2020-report'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'interviewed', topic: 'The reviews',
    question: 'Who was interviewed for the 2020 review?',
    say: 'The report says that the reviewers interviewed more than 40 people. Its text gives, by name, what Dr Stephen Kosslyn, Professor Martin Nowak and Michael D. Smith, then Dean of the Faculty of Arts and Sciences, told the review, and what others told it who are described by their posts. The General Counsel’s letter refers to Dean Smith’s interview. A spokesperson for Lawrence Summers has said that he was interviewed. Steven Hyman, who was provost in 2003, told the Crimson that he was not.',
    reply: 'The Crimson reported that guests at a dinner with Epstein on 2 December 2003 included Dr Hyman. He told it that he could not recall the dinner and never personally interacted with Epstein, and of the review: “There were good records of my calendar as provost, and I imagine the committee had access to them.”',
    why: 'The report does not list the people interviewed. It says that it does not name administrative staff below the rank of vice president.',
    settle: 'A list of those interviewed, by name or by post.',
    rows: ['H-05', 'H-14', 'B-17', 'H-39', 'B-11', 'F-12', 'F-04', 'F-15'],
    sources: ['harvard-2020-report', 'bacow-2020', 'crimson-2026-hms-rating'], replySources: ['crimson-2026-hms-rating'], whySources: ['harvard-2020-report'],
  },
  {
    id: 'second-review', topic: 'The reviews',
    question: 'Who is conducting the review that Harvard opened in November 2025, and will its results be published?',
    say: 'Harvard said on 18 November 2025 that it was reviewing information about individuals at Harvard in the newly released documents “to evaluate what actions may be warranted.” The sources searched to 27 December 2026 report no published report, interim findings or completion date.',
    reply: 'The Boston Globe reported in February 2026 that Harvard had declined to answer questions about who is conducting the review, its timeline, or whether any report will be made public.',
    why: 'The review is open, and Harvard has not said.',
    settle: 'A statement by Harvard, or a published report.',
    rows: ['H-15', 'H-17', 'H-19'],
    sources: ['crimson-2025-review', 'hm-2026-probe', 'globe-2026-hasty-pudding-farkas-nyt'], replySources: ['globe-2026-spotlight'], whySources: ['globe-2026-spotlight', 'hm-2026-probe'],
  },
  {
    id: 'review-scope', topic: 'The reviews',
    question: 'Which donors does that review cover, and what is its written scope?',
    say: 'A spokesperson confirmed on 11 February 2026 that the review would widen to include major donors and further professors identified in the Justice Department’s records, and later that it would include more than 3 million of the Department’s documents. The Crimson wrote on 1 May 2026 that Harvard “has said its new probe will account for all affiliates whose names appear in the Justice Department’s latest publicly released Epstein records.”',
    reply: 'Harvard Magazine reported on 12 February 2026 that the spokesperson did not say which donors would be included, or give details of the other affiliates. The New York Times, in an article that the Boston Globe republished on 15 July 2026, reported that a spokesperson said that Harvard’s review included “some donors”.',
    why: 'No written scope was found in the sources read, and they do not name the donors covered. Being named in a newspaper’s report on the review is not a statement that Harvard is reviewing that person.',
    settle: 'A published statement of scope.',
    rows: ['H-16', 'H-55', 'P-01', 'H-13', 'H-19'],
    sources: ['crimson-2026-probe', 'hm-2026-probe', 'crimson-2026-hms-rating'], replySources: ['hm-2026-probe', 'globe-2026-hasty-pudding-farkas-nyt'], whySources: ['hm-2026-probe', 'globe-2026-hasty-pudding-farkas-nyt'],
  },
  {
    id: 'fas-investigation', topic: 'The reviews',
    question: 'What was the outcome of the investigation that the Faculty of Arts and Sciences opened in February 2026?',
    say: 'The Dean wrote on 25 February 2026 that the Faculty would conduct a formal investigation into whether Professor Martin Nowak had violated its policies or standards of professional conduct, and he was placed on paid leave. The Crimson described the leave as “pending an investigation” on 9 October 2026.',
    reply: 'In a statement to the Boston Globe on 25 February 2026 Professor Nowak wrote: “I had no knowledge of his crimes”, and: “I was urged to cultivate Mr. Epstein to continue his financial support of academic endeavors.” The Boston Globe reported that a Harvard spokesperson said that the investigation would follow established procedures, which allow professors to make a formal response to allegations.',
    why: 'The sources searched to 27 December 2026 report no outcome. An open investigation is not a finding.',
    settle: 'A statement by the Faculty or by Professor Nowak.',
    rows: ['R-06', 'R-11', 'H-27', 'R-15', 'H-18'],
    sources: ['crimson-2026-nowak-leave', 'crimson-2026-rally-against-sexual-violence'], replySources: ['globe-2026-spotlight', 'globe-2026-nowak-leave'], whySources: ['crimson-2026-rally-against-sexual-violence'],
  },
  {
    id: 'raskin-request', topic: 'The reviews',
    question: 'Did Harvard give records to the member of Congress who asked for them in June 2026?',
    say: 'Representative Jamie Raskin, the ranking Democrat on the House Judiciary Committee, wrote to Harvard on 17 June 2026 asking for seven categories of records by 1 July 2026. A letter from a member of the minority is a request and not a subpoena. The letter also dates Harvard’s earlier reviews to 2008 and 2019, which differs from Harvard’s own account.',
    reply: 'The Crimson reported that a spokesperson confirmed that Harvard had received the letter and referred back to its previous statements about its ongoing review. One of them, which the Crimson had already printed on 1 May 2026, says: “Jeffrey Epstein’s crimes were abhorrent and reprehensible, and the University is committed to reviewing the documents expeditiously to determine what actions may be warranted, in line with Harvard’s policies and standards of conduct.” The Boston Globe reported that the spokesperson also referred it to a statement on the 2020 report, which says that the report’s recommendations “were acted on”. None of these is reported as an answer on the records requested.',
    why: 'No report was found of whether Harvard provided records. The sources read do not explain the difference over 2008.',
    settle: 'Harvard’s written answer, or a statement by the Committee’s Democratic members.',
    rows: ['H-20', 'H-21'],
    sources: ['raskin-2026', 'crimson-2026-raskin'], replySources: ['crimson-2026-raskin', 'crimson-2026-hms-rating', 'globe-2026-raskin'], whySources: ['raskin-2026', 'crimson-2026-raskin'],
  },
  {
    id: 'wexner-building', topic: 'Names and groups',
    question: 'What are the legal obligations that Harvard says prevent it from removing the Wexner name from the Kennedy School building?',
    say: 'The School’s dean announced on 17 June 2026 that Harvard’s Office of the President had determined that “the University’s legal obligations prohibit such a denaming”. The Crimson reported that those who had asked for the change said they were given no further information. One, a professor, said that the contact from the President’s office “didn’t explain the reasoning, it just said that it had been determined that they can’t legally dename the building”. In November 2026 the dean named a working group to propose ways to put the relationship in context.',
    reply: 'Leslie Wexner told the Crimson that Harvard had not contacted him about the proposal and that he had “no idea” what the obligations were.',
    why: 'Harvard has not identified the obligations in the sources read. Its web page on such proposals says that an explanation is given to those who make the request; what they said they were told is above.',
    settle: 'The gift or naming agreement, or a statement by Harvard.',
    rows: ['P-06', 'P-26', 'P-28', 'P-07'],
    sources: ['crimson-2026-wexner-denaming-rejected', 'hks-2026-wexner-building-denaming-update', 'crimson-2026-wexner-working-group'], replySources: ['crimson-2026-wexner-reacts'], whySources: ['crimson-2026-wexner-100m', 'harvard-2025-denaming-proposals-page'],
  },
  {
    id: 'hasty-pudding', topic: 'Names and groups',
    question: 'Which of the Hasty Pudding Institute’s donations correspond to Epstein’s later gifts to it?',
    say: 'The Crimson reported that Epstein gave the Institute at least $375,000 between 2013 and 2019. The Institute announced in October 2019 that it had given $50,000 to Girls Educational and Mentoring Services. In November 2025 its chair supplied the Crimson with an undated list of its donations, worth more than $919,000 and mostly to arts and music organizations. Harvard’s 2020 report says that a gift to the Institute was not a gift to Harvard, and that the review did not examine it.',
    reply: 'Its chair, Andrew Farkas, wrote in November 2025 that the donations of 2018 and 2019 had also been redirected, that the list was not exhaustive but included “the redirection of contributions received” from Epstein, and: “The Pudding acted appropriately and properly at all times.” He declined to provide documentation or to identify the charities that received those funds. Its graduate board said in February 2026 that it “has donated well over the amount of the donations in question to worthy organizations”, and that such donations “are fungible and are not tied to specific programming or activity, and so it is difficult if not impossible to specifically track where funds went from an individual donor”.',
    why: 'The Crimson wrote that it was not clear whether any contribution on the list corresponded to the later gifts. It reported that the board did not identify specific nonprofits, amounts or dates beyond the $50,000 already made public.',
    settle: 'A dated list that matches donations to those gifts, if one can be made.',
    rows: ['P-11', 'P-37', 'P-31', 'H-39'],
    sources: ['crimson-2026-pudding', 'crimson-2019-hpt-donates', 'crimson-2025-pudding-gratitude', 'harvard-2020-report'], replySources: ['crimson-2025-pudding-gratitude', 'crimson-2026-pudding'], whySources: ['crimson-2025-pudding-gratitude', 'crimson-2026-pudding'],
  },
];
