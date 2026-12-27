/**
 * Index of people and bodies named on the site.
 *
 * Purpose: fairness. For each name it states, in one place, why the name
 * appears, what the cited record says, the person's response, and what the
 * record does not say. It lists people, and organisations whose own conduct
 * the site describes; a body named only in passing has no entry. Entries add nothing beyond the claim ledger; `claims` lists the
 * ledger rows each entry rests on.
 *
 * `role` describes why the name appears:
 *   subject      Jeffrey Epstein only
 *   convicted    a person convicted in connection with Epstein
 *   faculty      a current or former member of Harvard's faculty
 *   campus       a current or former member of Harvard's faculty named only on /campus-safety/, whom no source
 *                read connects with Epstein
 *   other        a person at another institution
 *   donor        a donor named in an institutional report or established reporting
 *   staff        a Harvard officer or member of staff
 *   source       an official or commentator who is quoted
 *   institution  an organisation, or a person named only as its officer
 *
 * The labels are headings on /named/. A heading must not characterise anyone:
 * being listed is not a finding.
 */
export interface Named {
  name: string;
  sort: string;
  role: 'subject' | 'convicted' | 'faculty' | 'campus' | 'other' | 'donor' | 'staff' | 'source' | 'institution';
  why: string;
  recordSays: string;
  /** The rest of a long record. The page shows `recordSays` and folds this beneath it; nothing in it is hidden in print. */
  recordMore?: string;
  recordDoesNotSay: string;
  response?: string;
  /**
   * What Ghislaine Maxwell said about the person in the 2025 interview. Printed after the response, in its own
   * labelled block, and never under "What the cited record says": it is an untested account, not the record.
   */
  account?: string;
  /**
   * "In brief", printed under the name of a long entry. Each part is made of whole sentences copied word for word
   * from the entry's own fields (tests/data.test.ts checks this): `status` from what the record says or does not
   * say, `response` from the response. No part may stop in the middle of a sentence, and the status must not be
   * rosier than the entry: where the record holds a finding or an open investigation, the status states it first.
   * It adds nothing.
   */
  brief?: { status: string; response?: string };
  claims: string[];
  pages: string[];
}

export const roleLabels: Record<Named['role'], string> = {
  subject: 'Jeffrey Epstein',
  convicted: 'Convicted in connection with Epstein',
  faculty: 'Current and former Harvard faculty',
  other: 'People at other institutions',
  donor: 'Donors',
  staff: 'Harvard officers and staff',
  source: 'Named as sources or for an official role',
  institution: 'Institutions',
  campus: 'Named only on the campus-safety page; no source connects them with Jeffrey Epstein',
};

export const named: Named[] = [
  {
    name: 'Jeffrey Epstein', sort: 'Epstein', role: 'subject',
    why: 'The donor whose gifts, introductions and campus access are the subject of the institutional reviews summarised here.',
    recordSays: 'Convicted in Florida in 2008. Harvard’s 2020 report counted $9,179,000 in gifts from him, made between 1998 and 2007 (pp. 3 and 10), and says that he “regularly visited, had card key access to, and was provided a designated office space within PED until 2018” (p. 26). Died in August 2019.',
    recordDoesNotSay: 'The site makes no claim about his conduct beyond what the cited institutional reports, filings and reporting state.',
    claims: ['F-01', 'F-02', 'F-03', 'A-01', 'A-02'], pages: ['/program-for-evolutionary-dynamics/', '/donor-pathways/', '/dna-genetics/', '/before-2008/', '/harvard-reviews/'],
  },
  {
    name: 'Ghislaine Maxwell', sort: 'Maxwell', role: 'convicted',
    why: 'Convicted in 2021 of federal crimes committed with Epstein. She is named here because the Justice Department published the transcript of a July 2025 interview in which she was asked about Harvard, MIT and people named on this site, and because two Crimson reports mention her in connection with people or places at Harvard.',
    recordSays: 'CNN reported that a jury found her guilty on five of six counts on 29 December 2021, including sex trafficking of a minor, and that she was sentenced to 20 years in prison on 28 June 2022. It reported that the Supreme Court declined to hear her appeal on 6 October 2025, and that she filed a habeas petition in December 2025. The Associated Press described her as someone “who denies abusing anyone”.',
    recordMore: 'The Deputy Attorney General interviewed her on 24 and 25 July 2025 in what the transcript calls “a proffer”; he told her “you have what’s called immunity”, with exceptions, and warned her that a false statement could be prosecuted; the transcript records no oath. In it she said: “He had a group of scientists that he was very, very friendly with, all centered around Harvard.” The sentence follows directly on the name of a person who has died, whom this site omits, and the transcript does not make clear whether “He” is that person or Epstein. Second-hand, as relayed by the Crimson: a former housekeeper said she “visited the house two or three times, never alone” at a house Epstein rented in Cambridge in the early 1990s.',
    recordDoesNotSay: 'Her statements in the interview are relayed as her account and are not findings of this site: they are untested, were made by a person convicted in the case, and pull in different directions on some points. No source read records a Harvard degree, appointment, fellowship or gift connected with her, or correspondence between her and an officer of Harvard, and Harvard’s 2020 report does not mention her. This site does not use anything she said about sexual conduct, about accusers or about people who have died, whether it accuses or clears anyone. The Justice Department’s press releases and the court record were not read; no source read reports the outcome of her December 2025 petition.',
    response: 'The Associated Press reported in June 2022 that she denies abusing anyone. After the Supreme Court declined to hear her appeal, her lawyer said: “But this fight isn’t over.”',
    brief: { status: 'CNN reported that a jury found her guilty on five of six counts on 29 December 2021, including sex trafficking of a minor, and that she was sentenced to 20 years in prison on 28 June 2022. Her statements in the interview are relayed as her account and are not findings of this site: they are untested, were made by a person convicted in the case, and pull in different directions on some points.', response: 'The Associated Press reported in June 2022 that she denies abusing anyone.' },
    claims: ['X-01', 'X-02', 'X-03', 'X-04', 'X-05', 'X-06', 'X-07', 'X-08', 'X-09', 'X-10', 'X-11', 'X-12', 'X-14', 'X-15', 'X-16', 'X-17', 'X-19', 'X-20', 'X-21', 'X-22', 'X-23', 'X-24', 'X-25', 'N-29', 'N-30'], pages: ['/ghislaine-maxwell/', '/document-releases/', '/harvard-reviews/'],
  },
  {
    name: 'Martin A. Nowak', sort: 'Nowak', role: 'faculty',
    why: 'Director of the Program for Evolutionary Dynamics; the 2020 review referred matters concerning him to the Faculty, which found policy violations in 2021, and a 2026 investigation is open; an investigation is not a finding.',
    recordSays: 'Harvard’s 2020 report, read in full, says that before 2017 he had authorised the Program to give Epstein and his assistants proximity cards (p. 19); that he approved the requests of Epstein’s publicist to post links and a page about Epstein on the Program’s website (pp. 4 and 21 to 23); that he “was aware of Epstein’s status as a registered sex offender” (p. 26); and that he and the Program’s Chief Administrative Officer “provided false information to the Templeton Foundation about the actual source of the ‘additional funding’ the foundation required” (p. 17). The report referred these matters to the Faculty of Arts and Sciences to decide whether further action should be taken (pp. 26 to 27).',
    recordMore: 'In March 2021 the Faculty of Arts and Sciences found that his actions violated several Faculty and Harvard policies, including on professional conduct, campus access and requests for endorsements, and imposed two-year restrictions. The Crimson reported that these were lifted in March 2023 and that the findings were not overturned. He was placed on paid leave again on 25 February 2026 pending a formal investigation. A Crimson article of 9 October 2026 described the leave as “pending an investigation into his Epstein ties”. No outcome had been reported in the sources searched to 27 December 2026 (latest report: 9 October 2026). An investigation is not a finding. The Crimson reported on 25 February 2026, from the released records, that he “made contact with Epstein at least 150 times after his conviction”, that a record of Epstein’s schedule shows the two met in Boston as late as May 2019, and that he visited Epstein’s properties; he did not immediately respond to its request for comment. CNN reported that a will dated 8 August 2019 left him $5 million; his statement on the bequest is under his response. The Crimson reported in September 2025 that he was listed in the table of contents of a 2003 birthday album for Epstein released by the House Oversight Committee. The Crimson reported in February 2003 that he “was granted tenure by Harvard in August 2002” and “takes his post at Harvard on July 1.” In 2003 he told the Crimson there were “not any disadvantages to associating with him”. The Crimson reported in 2003 a figure of $500,000 in earlier funding from Epstein, attributed in February to New York Magazine and in May to him. The Crimson reported on 3 May 2023 that, according to the Wall Street Journal, Epstein met him and other academics in March 2015; the Journal’s report was not read, and the Crimson wrote that a participant confirmed to it that the meeting took place at his Harvard office (row A-20). The Crimson wrote on 7 February 2003, in an article about Epstein’s gift, that Epstein “introduced Nowak to President Bill Clinton” (row C-10).',
    recordDoesNotSay: 'The 2020 report says that “Professor Nowak took no steps to conceal Epstein’s visits to PED” (p. 19), that “no Harvard rule would have forbidden Professor Nowak from inviting Epstein to visit PED as Nowak’s guest” (p. 20), and that he and Professor Church “did nothing to hide Epstein’s facilitation role in the Blacks’ gifts” (p. 15). On the grant, it says it is not clear whether the precise source of the funds was of significance to the foundation (p. 17). It records his view that Office 610 was only nominally Epstein’s (p. 20). The report’s recommendations ask the Faculty to assess his conduct; they are not themselves a finding that he violated a policy. His 2003 remarks were made three years before the 2006 charges; the $500,000 figure is not described as a gift to Harvard. Harvard Magazine states that he is not accused of committing any crimes; CNN states that he has not been accused of any wrongdoing in relation to Epstein’s crimes. The 2026 investigation is into whether policies were violated; no outcome is reported in the sources searched to 27 December 2026 (latest report: 9 October 2026). The Crimson reported on 2 April 2026 that he had resigned from the Austrian Academy of Sciences before its ethics committee made any recommendation; it reports no finding by the Academy. Contributing to a birthday album in 2003 is not evidence of wrongdoing; the site does not describe the entry. Maxwell’s statement is her account in a proffer interview, untested, by a person convicted of sex trafficking; she was not asked about him and said nothing else about him. It is not a finding of this site. No response from him to the interview is recorded in the sources read; the Crimson’s article records none and does not say whether he was asked. The Crimson’s 2003 sentence about an introduction to President Bill Clinton gives no date, place or purpose and does not say how the Crimson knew of it; it was written three years before the 2006 charges, no other source read repeats it, and the sources read record no response from him or from Mr Clinton on the point.',
    response: 'In a statement to the Boston Globe on 25 February 2026 he wrote: “I had no knowledge of his crimes,” and “I was urged to cultivate Mr. Epstein to continue his financial support of academic endeavors.” The Globe reported that he said a $5 million bequest came as a surprise and that he has received no payment. CNN reported that he expressed regret for helping develop the relationship between Harvard and Epstein. On 26 March 2021, the day after the sanctions were announced, he made a statement which the Globe and Inside Higher Ed carried: “While I have always been grateful to anyone who would support my research, I regret the connection I was part of fostering between Harvard and Jeffrey Epstein and the hurt that it has caused.” The Globe reported that he said the events of the past year had “caused great and productive reflection on my part,”. The Globe reported that his lawyer “suggested Harvard unfairly blamed Nowak for the university’s ties to Epstein” and said: “It is a tired truth of organizational dynamics that individuals, and not institutions, are too often left alone to take responsibility when things go wrong,”. On other occasions he did not respond or declined. The Crimson reported that he could not be reached for comment on 31 July 2006 and did not respond in December 2018. He did not respond to the Crimson’s requests for comment in May 2020, March 2021, September 2025 and April 2026, or for its article of 3 May 2023; did not immediately respond to it in February 2026; and did not respond to the Boston Globe’s requests in July 2019 and on 1 May 2020. He declined to comment in May 2023, and did not reply to Inside Higher Ed’s request for comment for its article of 5 February 2026 or to CNN’s for its article of 19 February 2026.',
    brief: { status: 'In March 2021 the Faculty of Arts and Sciences found that his actions violated several Faculty and Harvard policies, including on professional conduct, campus access and requests for endorsements, and imposed two-year restrictions. He was placed on paid leave again on 25 February 2026 pending a formal investigation. An investigation is not a finding. Harvard Magazine states that he is not accused of committing any crimes; CNN states that he has not been accused of any wrongdoing in relation to Epstein’s crimes.', response: 'In a statement to the Boston Globe on 25 February 2026 he wrote: “I had no knowledge of his crimes,” and “I was urged to cultivate Mr. Epstein to continue his financial support of academic endeavors.”' },
    account: 'In a July 2025 proffer interview with the Justice Department, Ghislaine Maxwell, who was convicted in the case, mentioned him once, in a list: “Martin Nowak, who’s a mathematician.” (transcript, p. 277); the Crimson cautioned that her credibility “remains in question”.',
    claims: ['F-02', 'F-04', 'F-09', 'A-02', 'A-03', 'A-04', 'A-07', 'A-11', 'A-12', 'R-02', 'R-03', 'R-04', 'R-06', 'R-07', 'R-08', 'R-10', 'R-11', 'H-18', 'H-27', 'N-23', 'B-03', 'B-25', 'B-29', 'B-31', 'B-35', 'A-13', 'A-14', 'F-11', 'R-13', 'R-14', 'N-30', 'A-01', 'A-06', 'A-17', 'A-18', 'A-19', 'F-10', 'F-12', 'F-13', 'D-01', 'D-15', 'H-40', 'X-10', 'X-14', 'A-20', 'F-08', 'D-11', 'D-04', 'D-06', 'D-10', 'D-12', 'R-12', 'C-10'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/', '/before-2008/', '/document-releases/', '/ghislaine-maxwell/', '/clintons-and-harvard/'],
  },
  {
    name: 'George M. Church', sort: 'Church', role: 'faculty',
    why: 'Professor at Harvard Medical School who leads the Personal Genome Project; outlets report his own documented dealings with Epstein.',
    recordSays: 'STAT reports a 2005 to 2007 donation to his lab and his 2019 apology. He told STAT in 2019 that he met Epstein in 2006, confirmed six phone calls and meetings with him in 2014, and said he met him “several times” in each year after that. Harvard’s 2020 report says in a footnote that Epstein “had previously provided gifts totaling $686,000 to support Professor Church’s work” (p. 13).',
    recordMore: 'It found that between 2010 and 2015 donors whom Epstein introduced to him provided $2 million to support his work, and says the donors denied that Epstein directed their donations (p. 3). It says Epstein’s accountant, rather than the donor, notified Medical School development staff of the intended gift (p. 15). CNN reports 2014 emails about an investment company and found no evidence of any investment. STAT reports a 2013 dispute over Epstein’s sample in his lab. In the excerpt of STAT’s 2026 article that the Globe published, STAT reported that he said he had been made aware of Epstein’s crimes at the time of the 2008 conviction and had been influenced by colleagues who downplayed their severity; STAT wrote that its interviews and emails “suggest Church learned more details about Epstein’s activities at that time than he has previously acknowledged”, and that files “show Church received funding from Epstein or through his associates in the years immediately following”. The wording and the hedges are STAT’s. On the funding, the article could be read only in part and the point is not yet checked: no amount or detail was read, the part read does not say whether this is the $2 million from introduced donors that Harvard’s report records, Harvard’s report found no gift from Epstein himself after 2008, and the excerpt records no response from him on the funding point in particular. Second-hand, as relayed by the Crimson from Bloomberg News: an itemised budget found in Epstein’s email, described alongside a 2006 email about funding the project, showed plans to spend $1 million on the Personal Genome Project; neither the email nor Bloomberg’s article was read.',
    recordDoesNotSay: 'CNN states he has not been accused of any wrongdoing related to Epstein. Harvard’s 2020 report makes no adverse finding about him and makes no recommendation concerning him; it says that he and Professor Nowak “did nothing to hide Epstein’s facilitation role in the Blacks’ gifts” (p. 15), and that its review did not reveal anything to establish that the introduced donors’ money came from Epstein (p. 3). The report does not date the gifts totalling $686,000. The sources read do not say who asked for the 2013 sample to be prioritised. No source read reports that the $1 million in that budget was paid, or says that he knew of the budget. What STAT wrote in 2026 is given only as far as the part of its two articles that could be read shows.',
    response: 'In 2019 he told STAT: “I certainly apologize for my poor awareness and judgment.” He said he understood the vetting of donors to be “the responsibility of the development office”. The Globe quotes him telling STAT in 2026: “I felt he had served his time, and that was bad judgment.” STAT reported in February 2026, in an excerpt published by the Globe, that he verified the details of the 2013 incident and “clarified that he had not personally pushed for Epstein to receive any special treatment within his study”. Of the staff who objected he said: “I made a decision that was contrary to their particular points of view. And in retrospect they were right.” He also said: “Multiple people were telling me various things that were mildly contradictory and I made the wrong call”. He did not return CNN’s requests for comment for its articles of 6 and 19 February 2026 or respond to the Globe’s questions for its article of 25 February 2026, and the Crimson wrote on 30 September 2025 that he did not respond to its requests for comment; he did not respond to the Boston Globe’s request for comment in July 2019; he spoke to STAT in February 2026, as quoted above. Anything further in the two 2026 STAT articles is in the part that could not be read.',
    brief: { status: 'CNN states he has not been accused of any wrongdoing related to Epstein.', response: 'In 2019 he told STAT: “I certainly apologize for my poor awareness and judgment.”' },
    claims: ['F-06', 'R-09', 'D-09', 'G-01', 'G-02', 'G-17', 'G-18', 'G-20', 'G-21', 'G-22', 'G-23', 'G-24', 'G-25', 'B-08', 'D-02', 'D-15', 'G-26', 'F-08', 'D-11', 'D-04', 'D-10', 'D-12', 'F-11'], pages: ['/harvard-medical-school/', '/dna-genetics/', '/harvard-reviews/', '/before-2008/'],
  },
  {
    name: 'Joseph Thakuria', sort: 'Thakuria', role: 'other',
    why: 'Physician who sent Epstein the February 2014 proposal and June 2014 invoice reported by CNN.',
    recordSays: 'CNN reports he was a senior doctor at Massachusetts General Hospital affiliated with a genomic studies project at Harvard Medical School, sent an invoice with an initial $2,000 for sequencing that Epstein’s staff paid, and that the full breadth of the projects on the invoice would have cost $193,400; CNN found no record of payment beyond the $2,000. CNN reports that the hospital “has no record of approving” him for studies described in the emails.',
    recordDoesNotSay: 'CNN states that he “has not been publicly linked to Epstein before and is not accused of any wrongdoing”. A Harvard representative said he was not directly employed by Harvard or the Wyss Institute. CNN does not say whether results were delivered or further work was done. CNN does not say that the hospital’s approval was required.',
    response: 'He told CNN: “I was a physician-researcher and he [Epstein] was a research subject.” He added: “We also had early discussions about his potentially funding research, but that never materialized.” And: “I feel terrible about what his victims went through, and I regret at that time not knowing more about his background and the extent of his crimes.” Of the Venus project: “There was no funding, and no research.”',
    claims: ['G-03', 'G-04', 'G-05', 'G-12', 'G-13', 'G-14', 'G-17'], pages: ['/harvard-medical-school/', '/dna-genetics/'],
  },
  {
    name: 'Leon Black', sort: 'Black', role: 'donor',
    why: 'Co-founder of Apollo Global Management, named in Harvard’s 2020 report and in MIT’s 2020 news release.',
    recordSays: 'Harvard’s 2020 report lists three gifts from Leon and Debra Black or the Black Family Foundation to support Professor Nowak’s work, of $2 million in November 2011, $4 million in December 2014 and $1 million in October 2015 (p. 13), and refers to his $2 million gift to support Professor Church’s work (p. 15). It says Epstein introduced him to the two professors, and that Epstein’s accountant and other staff “played a role in facilitating the Black donations” (pp. 13 to 15).',
    recordMore: 'In a footnote it notes that “public filings indicate that Epstein was a trustee of the Black Foundation through 2012” (p. 15). A congressional letter asserts that Epstein facilitated $7 million in donations from him between 2011 and 2015. The Crimson reported a gift to Elisa New that she wrote Epstein helped broker. The Tech reported in February 2026 emails that, in its reading, “appeared to confirm” Epstein’s involvement in a $5 million gift to MIT; the emails were not read for this site. CNN and the Associated Press reported that the House of Representatives held him in contempt of Congress on 16 September 2026 for not complying with House Oversight Committee subpoenas, and that he is suing the committee; contempt of Congress here concerns non-compliance with a subpoena and is not a finding about his dealings with Epstein.',
    recordDoesNotSay: 'No document read says any of the money was Epstein’s. Harvard’s 2020 report says its review “did not reveal any evidence showing that the Blacks used Epstein’s money to make these donations”, and that records included a contemporaneous email from Epstein’s accountant corroborating that the Blacks and their foundation, not Epstein, funded one of the gifts (pp. 14 to 15). MIT’s review found no evidence that his gift was Epstein’s money. The Kennedy School’s announcement of his family foundation’s 2018 fellowship gift does not mention Epstein. The letter’s $7 million figure matches the three gifts for Professor Nowak’s work listed in Harvard’s report; the letter’s other wording is its own. The contempt action concerns compliance with subpoenas; it is not a finding about his dealings with Epstein or with Harvard, and the articles that report it do not mention Harvard. The sources read record no decision by the Justice Department and no ruling in the lawsuit (latest report: 16 September 2026). Maxwell’s statements are her account in a proffer interview, untested, and give no detail of any work; they are not findings of this site. No response from him to the interview is recorded in the sources read.',
    response: 'Harvard’s 2020 report prints a statement by his representative: “The gifts made in support of Professor Church’s and Professor Nowak’s research were made by Mr. Black. None of the funds were provided by Mr. Epstein and no attempt was made to conceal the source of these gifts.” (p. 14). On the trusteeship the representative said that Epstein “resigned as a Trustee of the Foundation in July 2007, at the family’s request”, and that he “played no operational role at the Foundation and never managed or controlled any funds managed by Mr. Black” (p. 15, footnote 9). The General Counsel’s letter, which does not name the donors, records that both told the review their gifts were independent decisions made with their own money. The Tech relays a 2020 statement by his spokesperson that “no one from the investigation” at MIT contacted him and that suggestions he did not cooperate were “categorically false.” On the contempt action, his lawyers in September 2026 called it “an outrageous action that ignores the facts and the truth about Mr. Black” and said he “feels terrible for Epstein’s victims”, “regrets ever doing business with Epstein” and “had no knowledge of any of Epstein’s heinous conduct”.',
    brief: { status: 'No document read says any of the money was Epstein’s.', response: 'Harvard’s 2020 report prints a statement by his representative: “The gifts made in support of Professor Church’s and Professor Nowak’s research were made by Mr. Black. None of the funds were provided by Mr. Epstein and no attempt was made to conceal the source of these gifts.” (p. 14).' },
    account: 'In a July 2025 proffer interview with the Justice Department, Ghislaine Maxwell, who was convicted in the case, said “Oh, I did meet Leon. I do know Leon.” and said she was not sure how he and Epstein became friends (transcript, pp. 63 to 64).',
    claims: ['D-04', 'D-06', 'D-07', 'D-13', 'M-06', 'M-08', 'N-27', 'D-01', 'D-02', 'D-03', 'D-10', 'D-15', 'D-16', 'X-16', 'G-20', 'H-50'], pages: ['/donor-pathways/', '/comparison/', '/document-releases/', '/ghislaine-maxwell/', '/harvard-reviews/'],
  },
  {
    name: 'Joi Ito', sort: 'Ito', role: 'other',
    why: 'Director of the MIT Media Lab during the period covered by MIT’s 2020 review.',
    recordSays: 'MIT’s news release says the review found that Epstein’s nine campus visits and all his gifts after the conviction were driven by Mr Ito or by Seth Lloyd, and that the Media Lab received $525,000. MIT’s president wrote on 7 September 2019 that he had resigned “as Director of the Media Lab and as a professor and employee of the Institute.” The Crimson reported in January 2020 that he “also left his role at Harvard as a visiting professor”, and in April 2020 that he “stepped down as a visiting professor at Harvard”. The Tech reported on 19 February 2026, from what it calls “Epstein Library documents”, that he and MIT’s Buddhist chaplain corresponded with Epstein from 2015 to 2017 about donations to a Buddhist nonprofit the chaplain founded (row M-12).',
    recordDoesNotSay: 'The review found that, because MIT had no policy on controversial donors, accepting the gifts could not be judged a policy violation. The two Crimson articles do not say which Harvard school his visiting appointment was in or when it ended.',
    response: 'MIT’s release records that he apologised to the survivors of Epstein’s abuse and pledged to donate an amount matching his Epstein funding. The Tech reported in September 2019 that, according to The New York Times, he said the New Yorker article that preceded his resignation was “full of factual errors.” The Tech reported that he wrote in an apology of 15 August 2019: “In all of my interactions with Epstein, I was never involved in, never heard him talk about, and never saw any evidence of the horrific acts that he was accused of. That said, I take full responsibility for my error in judgment.” The Tech also reported that Epstein had invested in several of his technology startup investment funds, and wrote: “Epstein’s investments in Ito’s funds will be returned, Ito wrote.” The sources read do not say whether they were returned. The Tech’s article of 19 February 2026 records no response from him and does not say whether he was asked.',
    claims: ['M-02', 'M-04', 'M-05', 'M-16', 'M-23', 'M-29', 'M-12'], pages: ['/donor-pathways/', '/comparison/'],
  },
  {
    name: 'Seth Lloyd', sort: 'Lloyd', role: 'other',
    why: 'MIT professor of mechanical engineering who received gifts from Epstein.',
    recordSays: 'MIT’s review recorded $225,000 in gifts after the conviction and concluded, in the report’s words as MIT’s news release quotes them, that he “purposefully decided not to alert the Institute to Epstein’s criminal record” in 2012; he disputed the finding, as set out under his response. MIT’s release says the review also found that he received a personal gift of $60,000 from Epstein in 2005 or 2006, which he acknowledged was deposited into a personal bank account and not reported to MIT; the faculty panel found no violation over it.',
    recordMore: 'A majority of a faculty panel found two policy violations over the 2012 gifts. In December 2020 the Provost imposed five years of restrictions and required professional-conduct training before he resumed teaching. He was placed on leave on 10 January 2020, and The Tech reported in February 2020 that the head of the physics department had suspended his secondary appointment in physics. The Tech reported on 10 February 2026 that “he retains tenure and has continued to teach” and “has taught or co-taught classes every semester since spring 2022.”',
    recordDoesNotSay: 'The sources read do not say whether his physics appointment was restored or whether the five years of restrictions have ended. The Tech’s 2026 article dates his leave to “Fall 2019”, where MIT’s documents give 10 January 2020. A minority of the panel could not conclude either way. The full panel found no violation over the 2005–2006 gift or the 2017 donation, and did not find that he tried to circumvent vetting or conceal the donor’s name.',
    response: 'MIT’s release records that he apologised to the survivors of Epstein’s abuse and pledged to donate an amount matching his Epstein funding. The Provost wrote that he “understands and accepts that the outcome of this disciplinary process should be shared openly.” He disputed the Goodwin Procter report’s finding in a post of 16 January 2020, as The Tech and Inside Higher Ed reported it: the accusation that he hid Epstein’s identity from MIT was “completely false”, and “I never hid the identity of Epstein as the donor prior to the donation being accepted.” He wrote that the accusation that he accepted money from Epstein “is true and I stand by my previous apology for this lapse of judgment”. Goodwin Procter replied, in a statement MIT released, that while he “disagrees with the report, we are fully confident the findings in the report are consistent with the evidence and information that we collected, including from Professor Lloyd.” Earlier, The Tech reported on 29 August 2019 that in a public statement he described his acceptance of grants from Epstein as “professional as well as moral failings.” He declined The Tech’s request for comment for that article.',
    brief: { status: 'A majority of a faculty panel found two policy violations over the 2012 gifts. In December 2020 the Provost imposed five years of restrictions and required professional-conduct training before he resumed teaching. The full panel found no violation over the 2005–2006 gift or the 2017 donation, and did not find that he tried to circumvent vetting or conceal the donor’s name.', response: 'He disputed the Goodwin Procter report’s finding in a post of 16 January 2020, as The Tech and Inside Higher Ed reported it: the accusation that he hid Epstein’s identity from MIT was “completely false”, and “I never hid the identity of Epstein as the donor prior to the donation being accepted.”' },
    claims: ['M-02', 'M-04', 'M-05', 'M-09', 'M-10', 'M-18', 'M-28', 'M-17'], pages: ['/donor-pathways/', '/comparison/'],
  },
  {
    name: 'Noam Chomsky', sort: 'Chomsky', role: 'other',
    why: 'Named once, on the page about the Program for Evolutionary Dynamics, as the person who confirmed to the Crimson that a meeting reported by the Wall Street Journal took place. The Crimson described him in 2023 as a professor at the University of Arizona and an emeritus professor at MIT.',
    recordSays: 'The Crimson reported on 3 May 2023 that, according to the Wall Street Journal, Epstein met him, Professor Martin Nowak and “other unidentified academics” in March 2015; the Journal’s report was not read. The Crimson wrote: “The meeting took place at Nowak’s Harvard office at 1 Brattle Square, Chomsky confirmed Tuesday.” It reported that he wrote that the group discussed neuroscience and computer science.',
    recordDoesNotSay: 'He is named only as a source for the fact of one meeting, which is not a finding about him. The article reports no gift, payment or wrongdoing by him, and this site draws none. The Crimson does not describe him as a member of Harvard’s faculty; it notes that he “served as a member of the Society of Fellows at Harvard University in the 1950s.” Harvard’s 2020 report does not name him. What the article relays from the Journal about other meetings is not used on this site; the Crimson wrote: “The Journal could not verify whether all scheduled meetings actually occurred.” He declined to name the other Harvard faculty present, writing that “it would be improper to subject others to slanderous attacks.”',
    response: 'He told the Crimson that he and his wife “knew him and met with him a number of times.” He wrote: “Like all of those in Cambridge who met and knew him, we knew that he had been convicted and served his time, which means that he re-enters society under prevailing norms”; his sentence continues, and he added: “I’ve had no pause about close friends who spent many years in prison, and were released. That\'s quite normal in free societies.” Asked whether he regretted the association, he wrote: “I’ve met [all] sorts of people, including major war criminals. I don’t regret having met any of them.” The square brackets are the Crimson’s.',
    claims: ['A-20'], pages: ['/program-for-evolutionary-dynamics/'],
  },
  {
    name: 'Jorge Domínguez', sort: 'Domínguez', role: 'campus',
    why: 'No source read connects him with Jeffrey Epstein; he is named only on the campus-safety page. Former Harvard government professor whose case led to an external review of how the University handles sexual harassment.',
    recordSays: 'On 9 May 2019 Harvard announced a finding that he “engaged in unwelcome sexual conduct toward several individuals, on multiple occasions over a period spanning nearly four decades.” His emeritus status was removed and he was disinvited from the campus. Harvard Magazine reported that he had announced his retirement in March 2018, after the Chronicle of Higher Education published accusations against him.',
    recordDoesNotSay: 'No source read connects him to Jeffrey Epstein; he is on the campus-safety page because his case led to the external review described there.',
    response: 'Harvard Magazine’s article of 9 May 2019 records no response from him. The Chronicle’s articles could not be opened, and any response he gave there is not recorded here.',
    claims: ['S-06', 'S-07'], pages: ['/campus-safety/'],
  },
  {
    name: 'Roland Fryer', sort: 'Fryer', role: 'campus',
    why: 'No source read connects him with Jeffrey Epstein; he is named only on the campus-safety page. Harvard economics professor sanctioned in 2019.',
    recordSays: 'In July 2019 the Dean wrote that Harvard’s Office for Dispute Resolution had concluded that he engaged in unwelcome sexual conduct toward several individuals, creating a hostile work environment. He was placed on administrative leave for two years and his lab was closed. The Crimson reported that he returned to teaching and research in July 2021, barred from advisory or supervisory roles for two further years; that is his status as of the latest source read, of 2021.',
    recordDoesNotSay: 'No source read connects him to Jeffrey Epstein. The Dean’s letter does not say whether the leave was paid.',
    response: 'In 2021 he wrote: “I apologize for the insensitive and inappropriate comments that led to my suspension, which I regret deeply”.',
    claims: ['S-09', 'S-10'], pages: ['/campus-safety/'],
  },
  {
    name: 'John Comaroff', sort: 'Comaroff', role: 'campus',
    why: 'No source read connects him with Jeffrey Epstein; he is named only on the campus-safety page. Former Harvard professor placed on unpaid leave in 2022.',
    recordSays: 'Harvard said reviews found that he engaged in verbal conduct violating its sexual harassment and professional conduct policies, and sanctioned him in January 2022. The Crimson reported that he retired on 30 June 2024 and had not been granted emeritus status; a Faculty spokesperson declined to comment on the status.',
    recordDoesNotSay: 'He was not a party to the lawsuit brought against the University by three graduate students, which was settled in August 2024. Harvard’s announced finding concerned verbal conduct; the sources read report no other finding by Harvard against him. No source read connects him to Jeffrey Epstein.',
    response: 'He said: “I categorically deny all the accusations against me and object strongly to the University’s failure to accord me a fair process”. On his retirement, he wrote in a post on his website that the allegations and their aftermath had “no bearing on my decision to retire.” His lawyer told the Crimson in 2024 that the “understanding is that his emeritus status has not been determined”.',
    claims: ['S-11', 'S-12', 'S-13'], pages: ['/campus-safety/'],
  },
  {
    name: 'Harvard University', sort: 'Harvard', role: 'institution',
    why: 'The institution whose public record this site reviews.',
    recordSays: 'Published a review of Epstein’s connections in 2020, sanctioned a faculty member in 2021 and said then that a program would be shut down, and opened a second review in 2025 that it widened in 2026.',
    recordDoesNotSay: 'No findings from the second review had been published in the sources read as of 17 June 2026, the date of the latest report on it. An open review is not a finding.',
    claims: ['F-03', 'R-02', 'R-03', 'R-05'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-medical-school/', '/donor-pathways/', '/campus-safety/'],
  },
  {
    name: 'Massachusetts Institute of Technology', sort: 'Massachusetts Institute of Technology', role: 'institution',
    why: 'Compared with Harvard on the donor pathways and comparison pages.',
    recordSays: 'MIT’s news release says its 2020 review found ten gifts from Epstein totalling $850,000, nine after his conviction, and nine campus visits. Its president pledged in August 2019 to give an equal amount to charity; MIT announced four recipient nonprofits in January 2020 and said in December 2020 that donations totalling $850,000 had been made.',
    recordMore: 'Its president wrote in September 2019 that he had apparently signed a 2012 letter thanking Epstein for a gift, which he did not recall, and had been present at a senior team meeting where Epstein gifts were discussed; he wrote that “we could and should have asked more questions about Jeffrey Epstein”, and: “I take responsibility for those errors.” The Tech reported that its president said on 11 February 2026 that the administration was not then running an internal investigation into the files released in 2026.',
    recordDoesNotSay: 'MIT’s news release says the review found that no senior team member violated any law or MIT policy, and that MIT’s president was not aware that the Institute was accepting donations from a convicted sex offender and had no role in approving them. The sources read report no decision by MIT, after February 2026, on whether to open a new review. MIT’s FAQ says the review found that Epstein was never coded as “disqualified” in its donor database, which conflicts with The New Yorker as The Tech quoted it; neither was read in the original. We found no MIT announcement that the Gift Acceptance Committee recommended in January 2021 was established; MIT News wrote in February 2022 that the recommendations of its two committees “are now being implemented”, without naming that committee. The Tech reported in February 2026 that a trust of 2014 named MIT as a contingent beneficiary; that is The Tech’s reading of a document not read for this site, being so named is not a gift, and no source read reports that MIT received anything under the trust or commented on it.',
    response: 'An MIT spokesperson told The Tech in February 2026 that the Prajnopaya Institute, which received a $50,000 donation from an Epstein-funded nonprofit in 2017, is not an “MIT entity”.',
    claims: ['M-01', 'M-02', 'M-03', 'M-04', 'M-07', 'M-11', 'M-12', 'M-13', 'M-14', 'M-15', 'M-17', 'M-19', 'M-20', 'M-21', 'M-22', 'M-24', 'M-25', 'M-30', 'M-05', 'M-06', 'M-08', 'M-09', 'M-10', 'M-16', 'M-18', 'M-26', 'M-28', 'M-29'], pages: ['/donor-pathways/', '/comparison/'],
  },
  {
    name: 'Sally Kornbluth', sort: 'Kornbluth', role: 'source',
    why: 'President of MIT in 2026, quoted on the comparison page on whether MIT had opened a new review.',
    recordSays: 'The Tech reported that she said on 11 February 2026 that the administration was not then running an internal investigation into the newly released files and that it was “premature to say how we’re going to proceed”.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person. Her statement describes one date; no later decision is reported in the sources read.',
    claims: ['M-11'], pages: ['/comparison/'],
  },
  {
    name: 'Massachusetts General Hospital', sort: 'Massachusetts General Hospital', role: 'institution',
    why: 'The employer in 2014 of the physician who sent the June 2014 invoice.',
    recordSays: 'CNN reports that the hospital “has no record of approving” him for studies described in the emails.',
    recordDoesNotSay: 'CNN does not say that approval was required. No finding by the hospital is reported. He told CNN: “I was a physician-researcher and he [Epstein] was a research subject”, and CNN states that he “is not accused of any wrongdoing”.',
    claims: ['G-05'], pages: ['/harvard-medical-school/'],
  },
  {
    name: 'Southern Trust Company', sort: 'Southern Trust', role: 'institution',
    why: 'Epstein’s U.S. Virgin Islands company, described to a tax-incentive commission as an informatics consultancy.',
    recordSays: 'The territory’s Attorney General alleged that it made fraudulent misrepresentations to obtain tax benefits. The case settled in 2022.',
    recordDoesNotSay: 'No court ruled on the allegations. No public output shows that the company did genetic work.',
    claims: ['V-03', 'V-04'], pages: ['/dna-genetics/'],
  },
  {
    name: '23andMe', sort: '23andMe', role: 'institution',
    why: 'Maker of the test kits ordered in 2017.',
    recordSays: 'SFGate reports that it queried a 30-kit order and cancelled it under its terms of service.',
    recordDoesNotSay: 'Nothing adverse is reported.',
    response: 'A representative told SFGate that compliance review of large orders is standard protocol meant to prevent unauthorised reselling.',
    claims: ['G-08', 'G-15'], pages: ['/dna-genetics/'],
  },
  {
    name: 'Drew G. Faust', sort: 'Faust', role: 'staff',
    why: 'President of Harvard from 1 July 2007; made the decision to accept no further gifts.',
    recordSays: 'Harvard’s 2020 report says that after she took office, and no later than November 2008, she learned that Epstein planned another donation and, after being briefed about him, concluded that Harvard should no longer accept gifts from him; it says: “President Faust’s decision was unequivocal” (p. 10). The cover letter dates the decision to 2008.',
    recordDoesNotSay: 'The report says no formal record of the decision was made, and that there is no evidence she ever suggested the decision might be revisited (pp. 10 and 11). It found no evidence that University or Faculty leadership knew of the Program’s web postings (p. 4); it says advocates contacted her office about the page in October 2014 (p. 23), and that in March 2014 an anti-human trafficking organization wrote to her about Epstein’s press releases; it records that the Vice President for Alumni Affairs and Development wrote to the chair of the Mathematics Department: “I do hope that no one is advancing conversation about another gift” (p. 22).',
    response: 'The sources read record no public comment from her.',
    claims: ['F-03', 'A-04', 'H-06', 'B-20', 'B-21', 'F-12'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/', '/before-2008/'],
  },
  {
    name: 'Michael D. Smith', sort: 'Smith', role: 'staff',
    why: 'Dean of the Faculty of Arts and Sciences in 2013.',
    recordSays: 'Harvard’s 2020 report says he rejected a 2013 request to reconsider the decision not to accept contributions from Epstein (p. 3). Its detailed account says that he had not heard of Epstein and did not know of President Faust’s earlier decision, and that on the material provided he independently concluded that the Faculty “should not seek or accept gifts from him”, and declined to bring the request before the Gift Policy Committee (p. 12).',
    recordDoesNotSay: 'The record read makes no adverse finding about him.',
    response: 'The sources read record no comment from him beyond what he told the review.',
    claims: ['F-04', 'H-06'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/'],
  },
  {
    name: 'Lawrence S. Bacow', sort: 'Bacow', role: 'staff',
    why: 'Harvard’s president in 2019 and 2020; announced and released the first review.',
    recordSays: 'He asked for the review in a message of 12 September 2019 (report, p. 2), published the report on 1 May 2020 and wrote that he profoundly regretted Harvard’s past association with Epstein.',
    recordMore: 'The Crimson reported that in an interview on 7 October 2019 he said an outside law firm, which it identified as Foley Hoag, was assisting the review, and that he declined to commit to releasing its results, and that on 4 May 2021 he told a faculty meeting that fundraising deans across the schools now report to the Vice President for Alumni Affairs and Development. Harvard Magazine reported that in a conversation in December 2019 he described a review of the gifts policy whose result “is intended by the end of the academic year to be a written policy for the entire community, made public”.',
    recordDoesNotSay: 'The General Counsel’s letter notes that no senior official in office in 2020 had made decisions about accepting gifts from Epstein.',
    response: 'Of the earlier gift-review policies he told the faculty in May 2021, as the Crimson reported: “they failed us here”.',
    claims: ['R-01', 'R-02', 'F-05', 'H-01', 'H-02', 'H-31', 'H-36', 'H-51', 'H-42'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/'],
  },
  {
    name: 'Diane E. Lopez', sort: 'Lopez', role: 'staff',
    why: 'Vice President and General Counsel; led the 2020 review with outside counsel.',
    recordSays: 'She conducted the review with one attorney from her office and outside counsel, wrote the cover letter, and is the first of the three authors named on the report’s title page. The Crimson and Harvard Magazine report that she e-mailed Harvard affiliates on 20 September 2019 to say her office would conduct the review, and that information could be given through the University’s anonymous reporting hotline.',
    recordDoesNotSay: 'Her letter says she was a line attorney from 1994 to 2011 with no particular responsibility for advising on gift acceptance.',
    claims: ['F-01', 'A-01', 'A-10', 'H-03', 'H-04', 'H-30', 'H-34'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/'],
  },
  {
    name: 'Claudine Gay', sort: 'Gay', role: 'staff',
    why: 'Dean of the Faculty of Arts and Sciences in 2020 and 2021 (referred to on the page by office).',
    recordSays: 'She placed Professor Nowak on paid leave on 1 May 2020 and announced the findings and sanctions on 25 March 2021.',
    recordDoesNotSay: 'The sources read do not say who decided to lift the restrictions in 2023.',
    claims: ['R-02', 'R-03'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/'],
  },
  {
    name: 'Hopi E. Hoekstra', sort: 'Hoekstra', role: 'staff',
    why: 'Dean of the Faculty of Arts and Sciences in 2026.',
    recordSays: 'She wrote in February 2026 that the Faculty would conduct a formal investigation and placed Professor Nowak on paid leave.',
    recordDoesNotSay: 'No outcome had been reported in the sources read as of 9 October 2026. An investigation is not a finding.',
    claims: ['R-06'], pages: ['/program-for-evolutionary-dynamics/'],
  },
  {
    name: 'Lawrence Lessig', sort: 'Lessig', role: 'source',
    why: 'Harvard Law School professor quoted by the Crimson in May 2023.',
    recordSays: 'He told the Crimson he felt Professor Nowak had been “scapegoated” by the 2020 report.',
    recordDoesNotSay: 'He appears only as a source of comment. The remainder of his remarks, about another person, is not carried on this site.',
    claims: ['R-04'], pages: ['/program-for-evolutionary-dynamics/'],
  },
  {
    name: 'eGenesis', sort: 'eGenesis', role: 'institution',
    why: 'One of three companies discussed in the 2014 investment-company emails.',
    recordSays: 'CNN reports emails discussing a possible investment through Georgarage.',
    recordDoesNotSay: 'CNN found no evidence Epstein invested.',
    response: 'A spokesperson told CNN the company did not receive any funding from Georgarage or from Epstein and is not aware of Georgarage appearing in its investment materials.',
    claims: ['D-09', 'G-18'], pages: ['/harvard-medical-school/'],
  },
  {
    name: 'Debra and Leon Black Family Foundation', sort: 'Debra and Leon Black Family Foundation', role: 'donor',
    why: 'Donor of a 2018 gift announced by Harvard Kennedy School.',
    recordSays: 'On 18 October 2018 Harvard Kennedy School announced a $7.5 million gift from the foundation for fellowships for U.S. veterans and active duty military members.',
    recordDoesNotSay: 'The announcement does not mention Epstein, and this site found no source connecting the gift to him. Harvard’s 2020 report lists the foundation as the donor of $1 million in October 2015 to support Professor Nowak’s work, and prints a representative’s statement that none of the funds were provided by Epstein (pp. 13 to 14); the trusteeship footnote and the reply to it are at D-16.',
    claims: ['D-06', 'D-01', 'D-16', 'D-04', 'D-07', 'D-10'], pages: ['/donor-pathways/'],
  },
  {
    name: 'Elisa F. New', sort: 'New', role: 'faculty',
    why: 'Professor emerita whose correspondence with Epstein about funding for her “Poetry in America” project was in the November 2025 House release.',
    recordSays: 'An Epstein foundation gave $110,000 to her nonprofit in 2016. Harvard’s 2020 report names her once, in a footnote that records that gift and says it was not a gift to Harvard and that the review did not examine its circumstances (p. 10, footnote 6). The Crimson reported a 2014 discussion with Epstein of a potential $500,000 contribution, and that the proposal said the planned funding “would underwrite interviews with prominent figures — including Bill Clinton” (row C-12). The Crimson reported on 11 December 2025 that PBS had stopped airing the programme; her spokesperson’s reply is under her response.',
    recordDoesNotSay: 'The sources checked do not say the $500,000 contribution was made. The Crimson’s article does not say that Mr Clinton was interviewed, that he knew of the proposal or that he knew who was to pay for it. The sources checked record no finding or action by Harvard concerning her and no accusation of wrongdoing by any authority. Harvard Magazine wrote in December 2025 that Harvard’s 2020 report did not mention “the donation Epstein apparently helped secure for” her; that is the magazine’s characterisation, “apparently” is its word, and its brief records no response from her or from Harvard on the point.',
    response: 'The Crimson reported that she told the Boston Globe she was unaware of Harvard’s bar on Epstein gifts when she accepted the 2016 donation, and that she did not respond to the Crimson’s requests for its article of 11 December 2025. In that article her spokesperson disputed a Boston station’s account that it had severed ties with her in 2023, and said she had decided in 2022 to move the programme to Arizona PBS. In 2023, as the Crimson relayed it, a spokesperson for Lawrence Summers told the Wall Street Journal that her nonprofit “regrets accepting funding from Epstein” and later made a contribution “exceeding the amount received, to a group working against sex trafficking.” The Crimson reported in April 2019 that she declined to comment on the 2016 donation. The Boston Globe reported in July 2019 that she told WBUR she was “profoundly troubled” by the latest allegations against Epstein and that the funds had already been spent. The Boston Globe reported on 18 November 2025 that she did not respond to its detailed questions, and that she said she regretted accepting a gift directly from Epstein and was “deeply sorry for maintaining contact with him.” The Globe reported that she said she made a personal donation in 2019, exceeding the amount Epstein gave her, to an organization that fights sex trafficking.',
    claims: ['D-13', 'N-15', 'N-16', 'N-17', 'P-32', 'H-39', 'H-50', 'C-12'], pages: ['/donor-pathways/', '/document-releases/', '/donors-and-community/', '/harvard-reviews/', '/clintons-and-harvard/'],
  },
  {
    name: 'Bill Gates', sort: 'Gates', role: 'donor',
    why: 'Named in MIT’s 2020 news release and in The Tech’s 2026 report as the donor of a gift to the MIT Media Lab that Epstein said he had arranged.',
    recordSays: 'MIT’s news release says Epstein said in 2014 that he had arranged an anonymous $2 million gift from him. It says the review found no evidence that the money was Epstein’s. The Tech reported on 19 February 2026 that released emails “appear to contradict” his representatives’ 2020 statement. That is The Tech’s reading; the emails were not read for this site.',
    recordDoesNotSay: 'No document read says the money was Epstein’s. The Tech’s wording is hedged and it records no new comment from him; the sources read record no later response.',
    response: 'His representatives told MIT’s investigators that his support for MIT had “always been completely independent of Mr. Epstein.”',
    claims: ['M-06', 'M-08'], pages: ['/donor-pathways/'],
  },
  {
    name: 'Foley Hoag', sort: 'Foley Hoag', role: 'institution',
    why: 'Outside law firm that worked on the 2020 review.',
    recordSays: 'The report’s title page lists a lawyer of the firm as one of its three authors, and the Crimson and the FAS Dean’s letter identify it as the outside counsel. The Crimson reported after its interview with President Bacow on 7 October 2019 that the University had hired the firm to help with the review, and quoted him as calling it “one of the more prominent firms in Boston”.',
    recordDoesNotSay: 'Nothing about its individual lawyers is stated on this page.',
    claims: ['H-03', 'H-31', 'H-34'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Alan M. Garber', sort: 'Garber', role: 'staff',
    why: 'Provost in 2020 and chair of the Gift Policy Committee; president in 2026 and addressee of the congressional letter.',
    recordSays: 'He led the gift policy work after the 2020 report and described the guide as a living document. In an interview on 24 October 2019, as chair of the Gift Policy Committee, he told the Crimson there “may well” be occasions when a gift should be returned. The Crimson reported in May 2021 that he reminded the faculty of the gift policy guide.',
    recordDoesNotSay: 'The congressional letter is addressed to him as president; it makes no assertion about his conduct.',
    claims: ['H-11', 'H-20', 'H-32', 'H-28'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Brian K. Lee', sort: 'Lee', role: 'staff',
    why: 'Vice President for Alumni Affairs and Development in 2020.',
    recordSays: 'He was asked to carry the new gift procedures into development practice and co-signed the reply to student groups. Harvard Magazine quoted him in 2020 on the new gift policy’s rule about donors with a family member applying for admission. President Bacow said in May 2021 that fundraising deans across the schools now report to the holder of his office. Harvard’s 2020 report says President Bacow had already directed the leaders of the development staff of most Harvard schools to have a reporting relationship to him (p. 24).',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person.',
    claims: ['H-11', 'H-36', 'H-38', 'H-40'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Stephen M. Kosslyn', sort: 'Kosslyn', role: 'faculty',
    why: 'Chair of the Department of Psychology in 2005; Harvard’s review made findings about his recommendation of Epstein as a Visiting Fellow.',
    recordSays: 'Harvard’s 2020 report found that he recommended Epstein’s admission as a Visiting Fellow, that Epstein had given $200,000 to support his work in two gifts of 1998 and 2002, and that the application form did not require him to disclose that (pp. 3, 5 and 26). It says he acknowledged that Epstein was not qualified to conduct aspects of the research his proposal outlined (p. 6), and that the Graduate School of Arts and Sciences approved a second year; the file does not state whether he provided a recommendation for it (p. 8).',
    recordMore: 'It quotes an email of November 2008 in which he, then Divisional Dean for Social Sciences, relayed that President Faust was opposed to taking Epstein’s money (p. 10). The Crimson reports later emails and a 2003 dinner. The Crimson reported in February 2003 that he “has also received research money from Epstein” and quoted him as writing that Epstein was “one of the most intellectual people I’ve ever met”. The Crimson reported in September 2025 that he was listed in the table of contents of a 2003 birthday album for Epstein released by the House Oversight Committee. The report says he recalled that Epstein “was barely ever around” during the fellowship (p. 8). Harvard Magazine wrote that he left Harvard’s faculty in 2011.',
    recordDoesNotSay: 'Neither the report nor the cover letter says he broke a Harvard rule; the report says the application form did not require the disclosure, and records that he told the review he recommended Epstein “because he believed Epstein could contribute to the intellectual life of the community” (pp. 7 and 26). The report makes no recommendation concerning him personally. No source says he knew of Epstein’s crimes. His 2003 remarks were made three years before the 2006 charges. Contributing to a birthday album in 2003 is not evidence of wrongdoing; the site does not describe the entry.',
    response: 'The Crimson reported in 2026 that he had previously said he was unaware of Epstein’s sex trafficking and “would have had nothing to do with him” if he had known. He did not respond to the Crimson’s request for comment on 1 May 2020, or to its request in September 2025 about the birthday album, and the Boston Globe also reported that he did not respond to its request for comment on 1 May 2020. The Crimson reported that he could not be reached for comment in December 2018, and that he did not respond to its requests in 2026 about the December 2003 dinner and his involvement in the 2020 review.',
    brief: { status: 'Harvard’s 2020 report found that he recommended Epstein’s admission as a Visiting Fellow, that Epstein had given $200,000 to support his work in two gifts of 1998 and 2002, and that the application form did not require him to disclose that (pp. 3, 5 and 26). Neither the report nor the cover letter says he broke a Harvard rule; the report says the application form did not require the disclosure, and records that he told the review he recommended Epstein “because he believed Epstein could contribute to the intellectual life of the community” (pp. 7 and 26).', response: 'The Crimson reported in 2026 that he had previously said he was unaware of Epstein’s sex trafficking and “would have had nothing to do with him” if he had known.' },
    claims: ['H-08', 'B-06', 'B-11', 'B-18', 'N-23', 'B-31', 'B-38', 'B-39', 'B-12', 'B-21', 'B-43', 'B-37'], pages: ['/harvard-reviews/', '/before-2008/', '/document-releases/'],
  },
  {
    name: 'Lawrence H. Summers', sort: 'Summers', role: 'faculty',
    why: 'Former Harvard president and University Professor whose correspondence with Epstein was in the November 2025 House release, and whose position Harvard addressed in connection with its 2025–26 review.',
    recordSays: 'The Crimson reported hundreds of messages between 2013 and 5 July 2019. He went on leave from teaching and from a Kennedy School directorship on 19 November 2025, and on 25 February 2026 Harvard announced his resignation from that directorship and his retirement from his appointments at the end of the academic year.',
    recordMore: 'The Crimson reported that several outside bodies ended their association with him (ledger rows N-10 and following). The Crimson reported on 8 April 2026 that a Harvard spokesperson confirmed he would not hold the emeritus title after his retirement. The Crimson reported in February 2003 that Epstein pledged the 2003 gift at a meeting with him two weeks before, and in May 2003 that the two served together on the Trilateral Commission and the Council on Foreign Relations; an unnamed source told the Crimson that he had told Epstein a public donation would be in the best interest of the program. The Crimson reported in 2026, from Harvard contact reports, entries for his presidency that include a lunch with Epstein in September 2003, two dinners at the president’s residence in December 2003 and November 2004, and a flight from New York to Boston on Epstein’s private jet on 15 April 2004. It reported in November 2025, from publicly available flight logs, three flights on Epstein’s aircraft during his presidency and one in September 1998, and his spokesperson confirmed a visit to Epstein’s island during his honeymoon in December 2005; the spokesperson’s words are under his response. The Boston Globe reported in February 2026 that from 2013 Epstein arranged two international consulting projects for him and that one of Epstein’s foundations paid a $14,000 airfare; the Globe wrote that it was “unclear how much Summers stood to make”. The Crimson reported in December 2025 that a will Epstein signed in November 2014 named him as a successor executor, and that court filings indicate he was later removed. On 14 November 2025 the Justice Department asked a federal prosecutor to investigate ties between Epstein and several prominent figures, him among them; no outcome is reported in the sources read. On 2 December 2025 the American Economic Association accepted his resignation and banned him from membership for life. CNN and the Crimson reported that Senator Elizabeth Warren urged Harvard on 17 November 2025 to cut ties with him. The Crimson reported on 2 March 2026 that former President Bill Clinton testified to the House Oversight Committee that, in a call in 2001 or 2002, Mr Summers described Epstein to him as an “information hungry person” who had contributed “several million dollars” to brain research (row N-14). The Crimson reported in July 1999 that he had been confirmed as Treasury Secretary, and in November 2001 described him as the University President “who served as Clinton’s secretary of the treasury” (row C-22).',
    recordDoesNotSay: 'Harvard’s 2020 report names him once, in a passage it quotes from the Program’s website saying the Program was established in 2003 by him as president (p. 21); it makes no finding about him. No authority has accused him of wrongdoing in relation to Epstein’s crimes in the sources checked. The Crimson reported that he does not appear to reference Epstein’s sex crimes in the messages it reviewed. Harvard has published no finding about him. No source searched to 27 December 2026 confirms that the retirement took effect (latest report: 9 October 2026). The Crimson’s article on his emeritus status gives no reason for the decision, does not say it was made in connection with the review, and records no response from him. The 2003 articles were written three years before the 2006 charges, rest in part on unnamed sources and on Epstein’s friends, and record no comment from him. Maxwell’s statements are her account in a proffer interview, untested, by a person convicted of sex trafficking, and concern only what she recalled; they are not findings of this site. Senator Warren’s statement is an opinion, not a finding. A request to investigate is not a finding. The flights and the island visit pre-date the 2008 conviction. Mr Clinton’s testimony is one person’s account of a call made about 25 years earlier; no source read corroborates it, the Crimson’s report does not say that the research was at Harvard or that the call concerned Epstein’s gifts to Harvard, and the committee’s own transcript was not read.',
    response: 'A spokesperson said he was interviewed for the 2020 review and that “all fundraising by Larry Summers involving Epstein took place during Summers’ presidency, which ended prior to Epstein’s 2006 arrest.” He has called the association “a major error of judgement,” said he was “deeply ashamed,” and called his decision to retire “difficult.” He declined through a spokesperson to comment on whether he had been asked to testify, and the Crimson wrote on 19 June 2026, after saying that the House Oversight Committee’s ranking Democrat had “called for” him “to also appear before the committee”, that he “declined to comment through a spokesperson on the letter”; the sources checked do not otherwise describe a letter. The Crimson reported that he did not respond to a request for comment for its September 2025 article on the Maxwell interview; his statement of 17 November 2025, in which he said he was “deeply ashamed”, did not address the interview. The Crimson reported on 17 November 2025 that his spokespeople did not immediately respond to its request about Senator Warren’s remarks, which were made the day he gave that statement, and on 2 March 2026 that he did not immediately respond to its request about former President Bill Clinton’s testimony; the sources read record no later response on either point. In 2023 the Crimson reported a spokesperson as saying that he did not solicit donations for the University from Epstein following his conviction and that he “deeply regrets being in contact with Epstein after his conviction.” Of the December 2005 visit to Epstein’s island, his spokesperson said he and his wife “made a brief visit of less than a day to Mr. Epstein’s island” during their honeymoon, “which was long before Mr. Epstein was arrested for the first time.” Of the 2014 will, a spokesperson said he “had absolutely no knowledge that he was included in an early version of Epstein’s will and had no involvement in his financial matters or the administration of his estate.” Of the 2004 athletics fund, a spokesperson said his fundraising was conducted “with the full involvement of the development office and the university’s legal, financial and due diligence functions.” The Boston Globe reported in February 2026 that he declined to answer its questions about his financial and personal relationship with Epstein. The Crimson reported that he did not immediately respond to a request for comment on the American Economic Association’s decision.',
    brief: { status: 'No authority has accused him of wrongdoing in relation to Epstein’s crimes in the sources checked.', response: 'He has called the association “a major error of judgement,” said he was “deeply ashamed,” and called his decision to retire “difficult.”' },
    account: 'In a July 2025 proffer interview with the Justice Department, Ghislaine Maxwell, who was convicted in the case, said “I met Mr. Summers through Mr. Epstein.” and “I think he spoke to Mr. Epstein about business a lot, but I think they were friends. They were friendly.”; asked whether he travelled on Epstein’s planes, she said “He may have, but I don’t think, if he did, I was on any of the flights.” (transcript, pp. 271 to 272). The Crimson cautioned that her credibility “remains in question”.',
    claims: ['H-14', 'H-18', 'H-22', 'B-07', 'B-15', 'B-16', 'N-04', 'N-05', 'N-06', 'N-07', 'N-08', 'N-09', 'N-10', 'N-11', 'N-12', 'N-13', 'N-14', 'P-14', 'H-26', 'H-28', 'N-28', 'B-25', 'B-30', 'B-31', 'N-29', 'N-30', 'N-31', 'N-32', 'N-33', 'X-12', 'N-16', 'P-24', 'C-13', 'C-22'], pages: ['/harvard-reviews/', '/before-2008/', '/document-releases/', '/donors-and-community/', '/ghislaine-maxwell/', '/clintons-and-harvard/'],
  },
  {
    name: 'Alan M. Dershowitz', sort: 'Dershowitz', role: 'faculty',
    why: 'Harvard Law School professor emeritus who was Epstein’s lawyer; named only for what the Crimson reported from the released emails, for a congressional request for his testimony in that capacity, and for what he told the Crimson in 2003 and 2018, and the Boston Globe in 2019, about Epstein and Harvard.',
    recordSays: 'The Crimson reported messages with Epstein as late as spring 2019, largely forwarded articles. The House Oversight Committee asked him in June 2026 to sit for an interview; in July 2026 he said his attorneys had told him he could not legally testify.',
    recordMore: 'The Crimson reported in September 2025 that he was listed in the table of contents of a 2003 birthday album for Epstein released by that committee. The Crimson described him in 2003 as Epstein’s friend, reported that Epstein had introduced him to Stephen Kosslyn, with whom he then taught a course, and quoted him as saying of the 2003 gift, which he said Epstein had been “very anxious” to make anonymously, that “the school put some pressure on him to do it”; the article presents this as pressure to make the gift public. The Crimson reported in July 2025 that he said he “very possibly” sent Epstein a birthday card in 2003 but had “no recollection of it.”',
    recordDoesNotSay: 'His 2003 remarks were made three years before the 2006 charges. The Crimson has reported that he was never charged with wrongdoing related to Epstein. The sources checked record no finding or action by Harvard concerning him. The sources searched to 27 December 2026 do not report that an interview has taken place (latest report: 18 July 2026). The latest sources read about the committee, dated 10 November and 25 December 2026, do not report one. Contributing to a birthday album in 2003 is not evidence of wrongdoing; the site does not describe the entry. Maxwell’s statement about how he met Epstein is her account in a proffer interview, untested, and is not a finding of this site; nothing else she said about him is used. No response from him to the interview is recorded in the sources read.',
    response: 'He told the Crimson in December 2018: “None of us ever, ever suspected that he had any connection with anybody underage.” In an interview for the Crimson’s article of November 2025 on the released emails he said his personal relationship with Epstein ended after the 2007 plea agreement: “Epstein and I did not get along personally after I represented him and helped get the deal.” He told the Crimson in June 2026 that he was “happy to appear” before the committee, though scheduled to be away on the date proposed, and remained eager to testify. He told the Boston Globe in June 2026: “I’m looking forward to testifying about everything I know. I did no wrong and have nothing to hide.” Of the birthday album, the Crimson reported that he had said he “very possibly” sent Epstein a card but had “no recollection of it”, and that he did not respond to its request for comment in September 2025. On the seminars and his professional relationship, he told the Boston Globe in July 2019 that the seminars at One Brattle Square were “very intellectual, very academic”, and: “Once the charges were made, certainly my relationship with him became entirely lawyer-client,” and “We never had another seminar again, or never had any connection with the Harvard people.”',
    brief: { status: 'The Crimson has reported that he was never charged with wrongdoing related to Epstein. The sources checked record no finding or action by Harvard concerning him.', response: 'He told the Boston Globe in June 2026: “I’m looking forward to testifying about everything I know. I did no wrong and have nothing to hide.”' },
    account: 'In a July 2025 proffer interview with the Justice Department, Ghislaine Maxwell, who was convicted in the case, was asked whether he knew Epstein and said: “I know that he was Epstein’s lawyer. I don’t know if they had any relationship prior to that. I don’t remember. Oh, I do actually.”; she then said she thought they met through a mutual acquaintance (transcript, pp. 155 to 156).',
    claims: ['H-22', 'H-25', 'N-19', 'N-20', 'N-23', 'B-30', 'B-31', 'B-40', 'X-17', 'X-21'], pages: ['/harvard-reviews/', '/document-releases/', '/before-2008/', '/ghislaine-maxwell/'],
  },
  {
    name: 'Jamie Raskin', sort: 'Raskin', role: 'source',
    why: 'Ranking Democrat on the House Judiciary Committee; author of the 17 June 2026 letter.',
    recordSays: 'He asserted that Harvard’s earlier reviews were incomplete and requested records by 1 July 2026.',
    recordDoesNotSay: 'He appears only as a source: the author of a congressional letter. The letter’s assertions are his and are not findings; the site records what the letter says and asks for, and Harvard’s response.',
    claims: ['H-20'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Robert Garcia', sort: 'Garcia', role: 'source',
    why: 'Ranking Democrat on the House Oversight Committee; CNN described him in December 2026 as its incoming chair.',
    recordSays: 'He said he wanted Lawrence Summers to testify. CNN reported in November 2026 that, reacting to the committee chair’s report, he criticised the Republicans’ work as “incomplete”, and that he will soon lead the committee. CNN reported on 25 December 2026 that the Justice Department declined to deliver, by 24 December, records about Epstein that he had requested, and that the Department’s reply argued that the new law requires only that members of Congress have un-redacted access to the records, not that the records be delivered to them.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person. The letters exchanged in December 2026 were not read; CNN’s article about them does not mention Harvard.',
    claims: ['H-22', 'N-26', 'N-35'], pages: ['/harvard-reviews/', '/document-releases/'],
  },
  {
    name: 'James Comer', sort: 'Comer', role: 'source',
    why: 'Chair of the House Oversight Committee.',
    recordSays: 'He said he planned to interview Alan Dershowitz. CNN reported that he issued a 137-page report on the committee’s investigation in November 2026, and that he criticised Leon Black’s lawsuit against the committee.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person.',
    claims: ['H-22', 'H-25', 'N-26', 'N-27'], pages: ['/harvard-reviews/', '/document-releases/'],
  },
  {
    name: 'Pablo Torre Finds Out', sort: 'Pablo Torre Finds Out', role: 'source',
    why: 'Podcast that carried out the May 2026 database review with the Crimson.',
    recordSays: 'Co-reported the records not discussed in the 2020 report.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this programme.',
    claims: ['H-12', 'D-08'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Neil L. Rudenstine', sort: 'Rudenstine', role: 'staff',
    why: 'President of Harvard in 1992–93, named in the Crimson’s account of development contact reports.',
    recordSays: 'The Crimson reports that he met Epstein in October 1992 and at least three more times in 1993, in connection with seeking gifts from another donor and a capital campaign.',
    recordDoesNotSay: 'Nothing beyond those meetings. They pre-date the arrest by 13 to 14 years. The 2020 report does not name him.',
    response: 'The article records no response from him and does not say whether he was asked.',
    claims: ['B-14'], pages: ['/before-2008/'],
  },
  {
    name: 'Henry A. Rosovsky', sort: 'Rosovsky', role: 'staff',
    why: 'Former dean of the Faculty of Arts and Sciences (died 2022), named in the Crimson’s account of development contact reports.',
    recordSays: 'The Crimson reports that he met Epstein in October 1992, attended the March 1993 dinner, and appears in entries of 1993 and 1999. In 2003 he told the Crimson that Leslie Wexner had introduced them twelve years earlier, that discussions about the 2003 gift began the previous spring, and that he hoped Epstein would “become one of the leading supporters of science at Harvard”. The Crimson reported then that he said Epstein had supported his research.',
    recordDoesNotSay: 'His 2003 statements were made three years before the 2006 charges. No gift for his work is itemised in the sources read. No source read says he knew of Epstein’s crimes. The 2020 report does not name him.',
    response: 'The Crimson reported in September 2019 that he did not respond to its requests for comment on the funding and dedication of the Hillel building that bears his name. Mr Rosovsky died in 2022.',
    claims: ['B-14', 'B-29', 'B-31', 'B-41'], pages: ['/before-2008/'],
  },
  {
    name: 'Leslie H. Wexner', sort: 'Wexner', role: 'donor',
    why: 'A major donor to Harvard Kennedy School whose name is on one of its buildings, named by the Crimson and Harvard Magazine among donors appearing in the 2026 Justice Department release.',
    recordSays: 'Epstein was his financial adviser until 2007. The Crimson and CNN report that internal FBI documents of 2019 list him as a “co-conspirator” (in one, by CNN’s account, a “secondary” one) and that one notes “There is limited evidence regarding his involvement.”; he has not been charged with any crime, and a spokesperson told CNN he was told in 2019 that he “was neither a co-conspirator nor target in any respect”. An internal FBI label is not a charge or a finding.',
    recordMore: 'Harvard declined in June 2026 to remove his name from the building, citing legal obligations. Inside Higher Ed reported in August 2026 that he had stepped down as chair of the Ohio State University Wexner Medical Center board, remaining as chair emeritus, and reported on 9 November 2026 that Ohio State’s interim provost had declined to open a fuller review, which a university committee had recommended, of matters raised in requests to remove his name, writing that he “has denied these allegations, including under oath”; that was the position as of that date. Harvard Hillel’s executive director said in September 2019, as the Crimson reported, that the leading gift for Hillel’s building was donated by him and his wife and that Epstein facilitated it.',
    recordDoesNotSay: 'He has not been charged with any crime. The FBI wording is not a charge or a finding and this site does not adopt it. Harvard has not said he is within its review and has published no finding about him. Harvard’s 2020 report does not name him. Maxwell’s statements are her account in a proffer interview, untested, by a person convicted of sex trafficking, and are hedged throughout; they are not findings of this site. No response from him to the interview is recorded in the sources read; the Crimson’s article records none and does not say whether he was asked.',
    response: 'He has repeatedly denied wrongdoing. He told the Crimson he was “never a co-conspirator”, knew nothing of Epstein’s criminal activity and was a “victim” of Epstein’s deception, and that “the only thing that I was guilty of is being stupid.” Of his February 2026 deposition he told the Crimson in June 2026: “I didn’t know anything, I wasn’t guilty,” and “I didn’t do anything wrong”. A spokesperson told CNN in February 2026 that he cooperated with law enforcement and was told in 2019 that he “was neither a co-conspirator nor target in any respect.” Ohio State’s interim provost wrote in November 2026 that he “has denied these allegations, including under oath”. The Crimson reported that he did not respond to its request for comment in September 2019 on the Hillel building. In May 2020 a spokesperson wrote to the Crimson that he “has condemned Jeffrey Epstein’s abhorrent behavior in the strongest possible terms and severed all ties with him more than a decade ago,”. The Crimson reported in July 2025 that he had previously said he “severed all ties with Epstein in 2007 and never spoke with him again.” Spokespeople for him did not respond to the Crimson’s requests for comment for an article of March 2020 on a Kennedy School advisory council, and a spokesperson declined to comment for its article of July 2026 on his giving.',
    brief: { status: 'He has not been charged with any crime. The FBI wording is not a charge or a finding and this site does not adopt it.', response: 'He has repeatedly denied wrongdoing.' },
    account: 'In a July 2025 proffer interview with the Justice Department, Ghislaine Maxwell, who was convicted in the case, was asked why Epstein had his relationships with Harvard and MIT and said: “So I think that that may have come with Wexner. I’m not sure, but that’s something that I think that Wexner maybe had a relationship with Harvard”, ending “or I don’t know.” (transcript, p. 281). She also described him as “a very important client” of Epstein’s and said of their falling out: “I only know what Les has said in the press.” The Crimson cautioned that her credibility “remains in question”.',
    claims: ['B-09', 'B-14', 'P-01', 'P-02', 'P-03', 'P-04', 'P-05', 'P-06', 'P-07', 'P-20', 'P-21', 'P-22', 'P-26', 'P-27', 'P-28', 'B-31', 'B-32', 'B-41', 'P-30', 'P-33', 'N-29', 'N-30', 'P-34', 'X-11', 'X-15', 'X-21', 'X-16', 'P-15', 'P-13'], pages: ['/before-2008/', '/donors-and-community/', '/document-releases/', '/ghislaine-maxwell/', '/harvard-reviews/'],
  },
  {
    name: 'Derek C. Bok', sort: 'Bok', role: 'staff',
    why: 'Interim president of Harvard in 2006, named for what the Crimson reported of Harvard’s response when Epstein was charged.',
    recordSays: 'The Crimson reported on 13 September 2006 that he wrote that he was unfamiliar with the specific details of Epstein’s donation and stood by his 1979 open letter on accepting controversial gifts. It had reported that he could not be reached on 31 July 2006 and did not respond to requests for comment that week. Harvard’s 2020 report repeats the Crimson’s account of his email (p. 9).',
    recordDoesNotSay: 'Nothing beyond those statements. The sources read do not say that he took part in accepting the 2003 gift, which was made before his interim presidency, and they record no request that Harvard return it.',
    response: 'His e-mail to the Crimson, as reported on 13 September 2006, is his recorded response.',
    claims: ['B-27'], pages: ['/before-2008/'],
  },
  {
    name: 'David R. Gergen', sort: 'Gergen', role: 'source',
    why: 'Harvard Kennedy School professor whose account of an approach by Epstein the Crimson reported in December 2018.',
    recordSays: 'He told the Crimson that Epstein approached him about a donation to the School around 2004 or 2005, that a due-diligence report “said that there were some questions about his past but that the University saw no reason not to receive the potential gift”, and that the conversations were slowed and eventually ended.',
    recordDoesNotSay: 'He appears only as a source, describing his own part in a fundraising conversation. No gift to the Kennedy School is itemised in the sources read, and no source read says he knew of Epstein’s crimes at the time.',
    response: 'His account to the Crimson in December 2018 is his recorded statement.',
    claims: ['B-33'], pages: ['/before-2008/'],
  },
  {
    name: 'Steven E. Hyman', sort: 'Hyman', role: 'staff',
    why: 'Provost in 2003; reported as a guest at a dinner Epstein attended.',
    recordSays: 'The Crimson reports he was a faculty guest at the 2 December 2003 dinner at the president’s residence.',
    recordDoesNotSay: 'Nothing beyond attendance at one dinner.',
    response: 'He said he could not recall the dinner, that he “occasionally saw Epstein at donor receptions but never personally interacted with him,” and that he was not interviewed for the 2020 report.',
    claims: ['B-17'], pages: ['/before-2008/'],
  },
  {
    name: 'Harvard Hillel', sort: 'Hillel', role: 'institution',
    why: 'An independent Jewish student centre at Harvard whose former leaders approached Epstein for donations.',
    recordSays: 'The Crimson reported in 2026 that a $2 million donation for its building came from Leslie Wexner and that Epstein separately gave $50,000 at a fundraising dinner. In September 2019 the Crimson reported its executive director’s statement, made from Hillel’s records, that the leading gift for the building “was donated by the Wexners”, that Epstein “facilitated” it, that Epstein’s only recorded contribution was $50,000 at a fundraising dinner in 1991, and that the plaque bearing his name had been replaced. Crimson articles of 2003 and 2018 had described Epstein as one of the building’s funders.',
    recordDoesNotSay: 'Hillel’s records and the plaque were not seen. Of the 2010 and 2011 solicitations, the reporting does not say a gift resulted. Those involved are no longer affiliated with Hillel.',
    response: '“We regret that anyone associated with our organization contacted Mr. Epstein during the years in question, and in the intervening years Harvard Hillel has revised our ethics standards to prohibit interactions of this nature.” Of the building, its executive director wrote in 2019 that the $50,000 was given “long before his criminal activities became known,”. The Crimson reported that he did not respond to questions about whether Hillel planned to return or review the donations.',
    claims: ['B-09', 'P-13', 'B-32', 'B-41', 'P-33'], pages: ['/before-2008/', '/donors-and-community/'],
  },
  {
    name: 'Lisa J. Randall', sort: 'Randall', role: 'faculty',
    why: 'Professor of physics whose contact with Epstein the Crimson reported from the January 2026 Justice Department release.',
    recordSays: 'The Crimson reported emails, calls and meetings over nearly a decade, continuing after 2008, and that documents indicate a brief visit to Epstein’s island and a flight on his aircraft on 30 November 2014. The Crimson noted that her statement did not address the 2014 flight.',
    recordDoesNotSay: 'The sources checked record no accusation of wrongdoing, and no finding or action by Harvard concerning her.',
    response: '“I am appalled by the full extent of allegations against him and deeply regret maintaining contact.” She wrote that she was introduced to him in 2004 at a dinner hosted by her then literary agent.',
    claims: ['N-18', 'N-21'], pages: ['/document-releases/'],
  },
  {
    name: 'Andrew Farkas', sort: 'Farkas', role: 'donor',
    why: 'Chair of the Hasty Pudding Institute and the donor for whom Farkas Hall is named, named by the Crimson and Harvard Magazine among donors appearing in the 2026 release.',
    recordSays: 'The Crimson reports a business partnership with Epstein in a Virgin Islands marina, nearly 2,000 emails (ledger row P-09), and that they visited each other’s properties and had meetings scheduled as late as April 2019. Petitions in February 2026 asked him to resign as chair and asked Harvard to rename the hall; the New York Times reported in July 2026 that at least 175 people had signed them.',
    recordMore: 'The Boston Globe reported that Epstein named him as an alternate executor of a will two years before 2014.',
    recordDoesNotSay: 'He is not accused of a crime. No formal denaming request, decision on the hall or change of chair is recorded; Harvard said in July 2026 that it had received no official request. Harvard has not said he is within its review. The New York Times and the Crimson have also reported on investments he oversees for Harvard, which petitions cited; neither outlet reports that Epstein had any part in those investments, and they are not set out in this entry. The Crimson wrote in September 2026 that he “has not been accused of participating in Epstein’s crimes.” The Globe does not say that he knew he had been named in the will or ever acted as executor.',
    response: 'He wrote that his connections to Epstein were “professional, not personal”, wrote of Epstein “He has zero ties to The Pudding other than as a contributor.”, that “there has never been any allegations nor evidence of any wrong doing by myself, the Pudding, nor anyone else in our sphere”, and: “I regret my association with Mr. Epstein and condemn his crimes.” He told the New York Times in July 2026: “Naming Farkas Hall after my late father is and always will be one of my proudest moments.” On the investments, he said through a representative that his company fully complied with all disclosure requirements and does not discuss client investments. The Globe’s article about the will records no comment from him, and the Crimson’s article about the endowment filings records none. The Crimson reported that he did not respond to its later requests for comment on the petitions and on a board member’s resignation.',
    brief: { status: 'He is not accused of a crime.', response: 'He wrote that his connections to Epstein were “professional, not personal”, wrote of Epstein “He has zero ties to The Pudding other than as a contributor.”, that “there has never been any allegations nor evidence of any wrong doing by myself, the Pudding, nor anyone else in our sphere”, and: “I regret my association with Mr. Epstein and condemn his crimes.”' },
    claims: ['P-01', 'P-08', 'P-09', 'P-10', 'P-11', 'P-23', 'P-24', 'P-25', 'P-29'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Gerald Chan', sort: 'Chan', role: 'donor',
    why: 'A donor to Harvard’s school of public health, named by the Crimson and Harvard Magazine among donors appearing in the 2026 release.',
    recordSays: 'The Crimson reports that a Harvard professor introduced him to Epstein in November 2016 about a proposed Tsinghua University branch in Boston and that a lunch was arranged for December 2016. The plans never materialised.',
    recordDoesNotSay: 'One outlet. The record does not show that the lunch took place, or any gift, payment or business between him and Epstein. He is not accused of wrongdoing. Harvard has not said he is within its review.',
    response: 'He did not immediately respond to the Crimson’s request for comment on 30 January 2026. The sources checked record no later statement.',
    claims: ['P-01', 'P-12'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Hasty Pudding Institute of 1770', sort: 'Hasty Pudding', role: 'institution',
    why: 'A Harvard-affiliated student and alumni organisation that received gifts from Epstein’s charities.',
    recordSays: 'The Crimson reports at least $375,000 from Epstein’s charities between 2013 and 2019. The Institute says it has given more than that amount to other organisations. The Crimson reported that on 7 October 2019, after a petition by undergraduates, it announced a $50,000 donation to Girls Educational and Mentoring Services.',
    recordDoesNotSay: 'Harvard’s 2020 report mentions it once, in a footnote recording a $50,000 gift in 2016 from an Epstein foundation and saying that this was not a gift to Harvard and that the review did not examine it (p. 10, footnote 6). The recipients, amounts and dates of those redirected donations have not been published, beyond one $50,000 donation to Girls Educational and Mentoring Services announced on 7 October 2019.',
    response: 'Its graduate board said donations “are fungible” and that the Institute “has donated well over the amount of the donations in question to worthy organizations.” The New York Times reported in July 2026 that its governing board did not reply to requests for comment, and that a Harvard spokesperson said the University played “no role in its management or governance.” The Crimson reported in October 2019 that its spokesperson did not respond to requests for comment on whether criticism had prompted that announcement, and the Boston Globe reported in July 2019 that it did not respond to requests for comment.',
    claims: ['P-09', 'P-10', 'P-11', 'P-25', 'P-31', 'H-39', 'P-08'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Harvard Kennedy School', sort: 'Kennedy School', role: 'institution',
    why: 'The Harvard school whose main building carries Leslie Wexner’s name.',
    recordSays: 'Its dean announced Harvard’s June 2026 decision not to remove the name, a set of programmes, and in November 2026 a working group on contextualisation.',
    recordDoesNotSay: 'The denaming decision was the University’s, made before any school-level review. No outcome of the working group is recorded as of 16 November 2026, the date of the latest report on it read.',
    response: 'A spokesperson wrote to the Crimson in May 2020 that donors’ gifts “have enabled Harvard Kennedy School to provide hundreds of student scholarships, hire additional faculty, and transform the physical campus for 21st century learning,”. The spokesperson also noted, the Crimson reported, that the School’s dean and the Center’s director had taken part in discussions with Kennedy School affiliates, including students, about the donations. The Crimson wrote then that the Center for Public Leadership and the School “have not publicly acknowledged their donors’ ties to Epstein or students’ concerns.”',
    claims: ['P-05', 'P-06', 'P-07', 'P-20', 'P-26', 'P-30', 'A-08', 'P-02', 'N-10', 'B-33', 'H-18', 'D-06'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Harvard Graduate Council', sort: 'Graduate Council', role: 'institution',
    why: 'The University-wide graduate student body that passed a resolution on the Wexner Building in March 2026.',
    recordSays: 'It called for a transparent, time-bound review under Harvard’s denaming policy.',
    recordDoesNotSay: 'The resolution did not call directly for the name to be removed.',
    claims: ['P-05'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Council on Academic Freedom at Harvard', sort: 'Council on Academic Freedom', role: 'institution',
    why: 'Five of its co-presidents replied to the July 2026 open letter. A working group within it was reported in April 2026 to be pressing for changes to how Harvard investigates professors.',
    recordSays: 'They argued that sanctioning people for “legitimizing” Epstein would threaten freedom of speech and association. The Crimson reported on 17 April 2026 that the working group was gathering information, and a co-president said: “It is not a formal Harvard process.”',
    recordDoesNotSay: 'The letter says it represents the writers’ own views and not necessarily the Council’s. The statements the Crimson quoted in April 2026 name no particular investigation.',
    claims: ['P-16', 'H-29'], pages: ['/donors-and-community/', '/harvard-reviews/'],
  },
  {
    name: 'Wexner Foundation', sort: 'Wexner Foundation', role: 'institution',
    why: 'Leslie Wexner’s foundation, which funded fellowships at Harvard Kennedy School.',
    recordSays: 'It announced in October 2023 that it was ending its 34-year relationship with Harvard over the University’s response to the 7 October 2023 attack on Israel.',
    recordDoesNotSay: 'That decision is not reported as related to Epstein.',
    claims: ['P-02'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Elizabeth Warren', sort: 'Warren', role: 'source',
    why: 'United States senator from Massachusetts and a former Harvard Law School professor, whose public statement about Lawrence Summers is reported on the document releases page.',
    recordSays: 'CNN and the Crimson reported that on 17 November 2025 she urged Harvard to cut ties with Lawrence Summers.',
    recordDoesNotSay: 'She appears only as a source: the author of a public statement made in her official role. The statement is her opinion and is not a finding.',
    claims: ['N-31'], pages: ['/document-releases/'],
  },
  {
    name: 'Todd Blanche', sort: 'Blanche', role: 'source',
    why: 'Deputy Attorney General of the United States in July 2025, when he conducted the interview of Ghislaine Maxwell whose published transcript is quoted on this site. CNN described him in December 2026 as Attorney General.',
    recordSays: 'The transcripts record that he interviewed her on 24 and 25 July 2025, told her “you have what’s called immunity”, with exceptions, and warned her that a false statement could be prosecuted.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person. The written proffer agreement was not seen.',
    claims: ['X-04', 'N-29', 'X-05', 'X-06'], pages: ['/ghislaine-maxwell/'],
  },
  {
    name: 'Emma Dench', sort: 'Dench', role: 'source',
    why: 'Dean of the Graduate School of Arts and Sciences in 2021, quoted on the reviews page on the revised procedure for Visiting Fellow appointments.',
    recordSays: 'The Crimson reported that she told a faculty meeting on 4 May 2021: “Those safeguards are now in place, so any requested exceptions to the written policy must be personally reviewed and decided by the GSAS Dean”.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person. The written policy was not read.',
    claims: ['H-37'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'L. Rafael Reif', sort: 'Reif', role: 'other',
    why: 'President of MIT in 2019 and 2020, whose letters to the MIT community are quoted on the comparison page.',
    recordSays: 'He wrote on 12 September 2019 that he “apparently signed” a 2012 letter thanking Epstein for a gift, which he did not recall, that Epstein gifts were discussed at a senior team meeting at which he was present, and: “I take responsibility for those errors.” In remarks prepared for the faculty meeting of 18 September 2019 he said of the 2012 letter: “I did not recognize the name, and I sign many standard thank-you letters every week.” He said that readers of the last of his letters had understood him “to be trying to distance myself from responsibility for the events and decisions involved”, and: “I especially regret that, since it is the opposite of what I intended.”',
    recordDoesNotSay: 'MIT’s news release says the 2020 review concluded that he was not aware that the Institute was accepting donations from a convicted sex offender and had no role in approving them, and that no senior team member violated any law or MIT policy. MIT News, which is MIT’s own news office, wrote on 10 February 2022 that “an independent review of the matter concluded that Reif was not involved in approving MIT’s decision to accept the Epstein donations.”',
    claims: ['M-17', 'M-07', 'M-25', 'M-26', 'M-14', 'M-16', 'M-20'], pages: ['/comparison/', '/donor-pathways/'],
  },
  {
    name: 'Goodwin Procter', sort: 'Goodwin Procter', role: 'institution',
    why: 'The law firm MIT retained in September 2019 to investigate Epstein’s interactions with MIT; its report is the basis of MIT’s 2020 news release.',
    recordSays: 'MIT’s president wrote on 9 September 2019 that MIT had retained the firm “to perform a thorough investigation of the facts surrounding Jeffrey Epstein’s interactions with MIT.” This site read MIT’s news release about the firm’s report, not the report itself.',
    recordDoesNotSay: 'Nothing about its individual lawyers is stated on this site. The Tech reported in February 2026 that the report does not mention a 2017 donation to the Prajnopaya Institute (row M-12); that is The Tech’s statement about the report, which was not read.',
    response: 'Of Professor Lloyd’s dispute of its finding, the firm said in a statement MIT released that while he “disagrees with the report, we are fully confident the findings in the report are consistent with the evidence and information that we collected, including from Professor Lloyd.”',
    claims: ['M-01', 'M-10', 'M-12', 'M-25'], pages: ['/donor-pathways/', '/comparison/'],
  },
  {
    name: 'Prajnopaya Institute', sort: 'Prajnopaya Institute', role: 'institution',
    why: 'A Buddhist nonprofit, founded by MIT’s Buddhist chaplain, that The Tech reported received a donation from a nonprofit funded primarily by Epstein.',
    recordSays: 'The Tech reported on 19 February 2026 that in 2017 Education Advance donated $50,000 to the institute, and that the institute’s 2017 tax form gave MIT’s address.',
    recordDoesNotSay: 'One outlet. An MIT spokesperson said the institute is not an “MIT entity”. It is not a gift to MIT on MIT’s account. The documents The Tech describes were not read for this site.',
    response: 'A second MIT Buddhist chaplain, in a statement to The Tech, denied that the first “solicited any funding from Epstein”, and said the institute returned the $50,000 in 2019 “in its entirety” after learning that Education Advance’s funds came from Epstein. The Tech wrote that the denial of solicitation is contradicted by emails in the Epstein Library. The institute’s founder had not responded to The Tech’s request for comment when it published.',
    claims: ['M-12'], pages: ['/comparison/'],
  },
  {
    name: 'John Templeton Foundation', sort: 'Templeton Foundation', role: 'institution',
    why: 'The foundation that made a $1.5 million grant to the Program for Evolutionary Dynamics in 2015, named in Harvard’s 2020 report.',
    recordSays: 'Harvard’s 2020 report says the foundation required a letter attesting that matching funds had been secured, and concluded that Professor Nowak and the Program’s Chief Administrative Officer “provided false information to the Templeton Foundation about the actual source of the ‘additional funding’ the foundation required” (p. 17).',
    recordDoesNotSay: 'The foundation is not accused of anything: the report’s finding is about information given to it. The report says it is not clear whether the precise source of the funds was of significance to the foundation (p. 17), and says of a statement made to it in 2018: “We understand that the Templeton Foundation has no record of this statement in its files.” The sources read record no statement by the foundation.',
    claims: ['F-09', 'F-10', 'F-13'], pages: ['/program-for-evolutionary-dynamics/'],
  },
  {
    name: 'Androcyte', sort: 'Androcyte', role: 'institution',
    why: 'One of three companies discussed in the 2014 investment-company emails.',
    recordSays: 'CNN reports emails discussing possible investments through Georgarage in three businesses, of which this was one.',
    recordDoesNotSay: 'CNN found no evidence Epstein invested.',
    response: 'Its founder told CNN that on a conference call Epstein proposed becoming chairman of the company’s board, and said: “I did not like anything about Mr Epstein’s proposal and immediately afterwards … told that to George and that was the end of it.”',
    claims: ['G-18'], pages: ['/harvard-medical-school/'],
  },
  {
    name: 'Bill Clinton', sort: 'Clinton, Bill', role: 'other',
    why: 'Former President of the United States; he testified to the House Oversight Committee in February 2026 about a call from Lawrence Summers, and three other statements set out on the page about the Clintons and Harvard concern him and a person or matter at Harvard. No source read reports that he had any part in Epstein’s dealings with Harvard.',
    recordSays: 'The Crimson reported on 2 March 2026 that he testified to the House Oversight Committee on 27 February 2026 that Lawrence Summers, in a call in 2001 or 2002, described Epstein as an “information hungry person” who had contributed “several million dollars” to brain research, and that he then took trips on Epstein’s aircraft (row N-14). CNN wrote on 15 December 2025: “Bill Clinton has never been accused by law enforcement of any wrongdoing related to Epstein, and a spokesperson has repeatedly said he cut ties with Epstein before his arrest on federal charges in 2019 and didn’t know about his crimes.”',
    recordMore: 'The Crimson wrote on 7 February 2003, in an article about Epstein’s gift to Harvard, that Epstein “introduced Nowak to President Bill Clinton” (row C-10). Harvard’s 2020 report mentions him once: it says that a 2002 magazine profile of Epstein, which two members of Harvard’s staff printed, “quoted former President Clinton”, among others (p. 7; row C-11). The Crimson reported in November 2025 that a proposal for a $500,000 contribution by Epstein to a Harvard professor’s television project said the planned funding “would underwrite interviews with prominent figures — including Bill Clinton” (row C-12). The Crimson reported that he spoke at Harvard on 19 November 2001 and at Class Day in June 2007, where he “was made an honorary member of the class of 2007”, that the Harvard School of Public Health honoured him as one of three recipients of its Centennial Medals on 24 October 2013, and that he spoke at a Harvard Kennedy School lecture held online on 7 April 2021 (rows C-13 to C-16). The Crimson reported that the 2013 medals “do not come with a monetary prize”.',
    recordDoesNotSay: 'No source read for this site reports that he had any part in, or knowledge of, Epstein’s gifts to Harvard, his appointment as a Visiting Fellow or his office at the Program for Evolutionary Dynamics. His testimony is his own account of a call made about 25 years earlier; no source read corroborates it, the Crimson’s report does not say that the research was at Harvard, and the committee’s own transcript was not read. The Crimson’s 2003 sentence gives no date, place or purpose for the introduction and does not say how the Crimson knew of it. The passage in Harvard’s report describes what a magazine article contained and is not a finding about him. The Crimson’s article on the proposal does not say that he was interviewed, that he knew of the proposal or that he knew who was to pay for it. No source read connects any of his appearances at Harvard with Epstein. No source read reports an honorary degree, a Harvard appointment or a speaking fee; the Crimson quoted him in October 2013 as saying “we don’t have degrees from Harvard.” No source read reports a finding about him in connection with Harvard by the House Oversight Committee, the Justice Department or Harvard. Sources read also report on him and Epstein in matters that do not concern Harvard; those are outside this site’s subject and are not set out on it.',
    response: 'The Crimson reported of his testimony: “He said he was unaware of Epstein’s crimes at the time.” It quoted him: “Honestly, I never saw anything that I knew was illegal.” It reported that he said he was most interested in Epstein’s offer to fly him, his staff and his Secret Service detail, which it described as “travel he believed would accelerate his effort to expand global access to AIDS medication.” CNN reported in December 2025 that a spokesperson has repeatedly said he cut ties with Epstein before his arrest on federal charges in 2019 and did not know about his crimes. The sources read record no comment from him on the Crimson’s 2003 sentence or on the 2014 proposal.',
    brief: { status: 'CNN wrote on 15 December 2025: “Bill Clinton has never been accused by law enforcement of any wrongdoing related to Epstein, and a spokesperson has repeatedly said he cut ties with Epstein before his arrest on federal charges in 2019 and didn’t know about his crimes.” No source read for this site reports that he had any part in, or knowledge of, Epstein’s gifts to Harvard, his appointment as a Visiting Fellow or his office at the Program for Evolutionary Dynamics.', response: 'The Crimson reported of his testimony: “He said he was unaware of Epstein’s crimes at the time.” It quoted him: “Honestly, I never saw anything that I knew was illegal.”' },
    claims: ['N-14', 'C-05', 'C-06', 'C-07', 'C-08', 'C-09', 'C-10', 'C-11', 'C-12', 'C-13', 'C-14', 'C-15', 'C-16'], pages: ['/clintons-and-harvard/', '/document-releases/'],
  },
  {
    name: 'Hillary Clinton', sort: 'Clinton, Hillary', role: 'other',
    why: 'Former First Lady, senator and Secretary of State; named on the page about the Clintons and Harvard for her appearances and honours at Harvard. No source read reports that she had any part in Epstein’s dealings with Harvard.',
    recordSays: 'The Crimson reported that she spoke at the Kennedy School in October 1996 and in Sanders Theatre in March 2002, that she was interviewed at Harvard on 3 March 2017 for the American Secretaries of State Project, and that the Radcliffe Institute for Advanced Study presented her with the Radcliffe Medal on 25 May 2018 (rows C-17, C-19 and C-20). The Crimson reported in August 2013 that the Kennedy School had invited her “to consider engaging with the university”; no source read reports what came of the invitation (row C-18).',
    recordMore: 'The Boston Globe wrote on 17 October 2015, of a health-training programme in Rwanda that the State Department funded while she was Secretary of State: “there is no evidence that Hillary Clinton herself intervened in any way for her husband’s plan.” It listed Harvard Medical School among the participating institutions (row C-27). The article does not mention Epstein.',
    recordDoesNotSay: 'No source read for this site reports that she had any part in Epstein’s dealings with Harvard. Harvard’s 2020 report does not mention her. No source read connects any of her appearances at Harvard with Epstein. No source read reports an honorary degree, a Harvard appointment or a speaking fee, or that she accepted the 2013 invitation. The money the Globe describes is government money, not money of the Clinton Foundation; the article gives no sum for Harvard Medical School and does not mention Epstein. No source read reports a finding about her in connection with Harvard by the House Oversight Committee, the Justice Department or Harvard. Sources read also report on her and Epstein in matters that do not concern Harvard; those are outside this site’s subject and are not set out on it.',
    response: 'The Crimson recorded in August 2013: “Clinton spokespeople did not respond to a request for comment for this article.” In the same article it relayed a report by Politico, which was not read, that a Clinton spokesperson said of approaches by universities: “A number of academic institutions have reached out with ideas. We’re following up with each to discuss them”. The Boston Globe recorded in October 2015: “Hillary Clinton’s presidential campaign also declined to comment.” The sources read record no other comment from her on the matters set out on this site.',
    brief: { status: 'No source read for this site reports that she had any part in Epstein’s dealings with Harvard. Harvard’s 2020 report does not mention her.', response: 'The Crimson recorded in August 2013: “Clinton spokespeople did not respond to a request for comment for this article.”' },
    claims: ['C-04', 'C-06', 'C-07', 'C-08', 'C-09', 'C-17', 'C-18', 'C-19', 'C-20', 'C-27'], pages: ['/clintons-and-harvard/'],
  },
];
