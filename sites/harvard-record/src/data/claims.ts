import type { EvidenceState, Grade } from './grades';

/**
 * The claim ledger: one row per factual claim the site makes.
 *
 * This is the working record behind the prose. Before launch, and whenever a
 * source changes, a maintainer checks each row against its sources and sets
 * `checked`. A claim with no `checked` date is shown as "pending check".
 *
 * `grade` is the grade of the strongest source that directly supports the claim.
 * `caveat` records limits that must travel with the claim wherever it is repeated.
 */
export interface Claim {
  id: string;
  page: string; // path of the page that makes the claim
  topic: 'Funding' | 'Access' | 'Institutional response' | 'Harvard reviews' | 'Before 2008' | 'Document releases' | 'Introduced donors' | 'Genetics' | 'U.S. Virgin Islands' | 'MIT' | 'Campus safety' | 'Law';
  claim: string;
  state: EvidenceState;
  grade: Grade;
  sources: string[];
  caveat?: string;
  checked?: string;
}

export const claims: Claim[] = [
  // ------------------------------------------------------------ Funding
  {
    id: 'B-01', page: '/before-2008/', topic: 'Funding',
    claim: 'Harvard’s review determined that, before his 2008 conviction, Epstein donated $9,179,000 to support Harvard faculty and programs, in gifts made between 1998 and 2007 that typically ranged from $10,000 to $200,000; the President’s letter gives the total as $9.1 million between 1998 and 2008.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'hm-2020-report'],
    caveat: 'Read in the General Counsel’s cover letter, not in the report itself. Duplicates F-01 on the Program page; the editor may merge.',
  },
  {
    id: 'B-02', page: '/before-2008/', topic: 'Funding',
    claim: 'The sources differ on the number and span of the gifts: the Crimson’s 2020 account of the report refers to 22 gifts, a 2026 Crimson article says the report acknowledged 26 gifts between 1997 and 2008, and the General Counsel’s letter dates the gifts 1998 to 2007.',
    state: 'activity', grade: 'A2', sources: ['crimson-2020-report', 'crimson-2026-rugby', 'bacow-2020'],
    caveat: 'Unresolved. The report itself was not read, so the site does not choose between 22 and 26.',
  },
  {
    id: 'B-03', page: '/before-2008/', topic: 'Funding',
    claim: 'The largest gift, $6.5 million in 2003, helped to create the Program for Evolutionary Dynamics.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report'],
  },
  {
    id: 'B-04', page: '/before-2008/', topic: 'Funding',
    claim: 'Two Crimson articles mention $30 million: one (2019) as donations “pledged” to individual researchers, one (2025) as “a $30 million gift in 2003”. Harvard’s review records $6.5 million received in 2003.',
    state: 'activity', grade: 'A2', sources: ['crimson-2019-pudding-new', 'crimson-2025-faculty-reax', 'bacow-2020'],
    caveat: 'A pledge is not a gift. No source read records $30 million as received.',
  },
  {
    id: 'B-05', page: '/before-2008/', topic: 'Funding',
    claim: 'The Crimson reported, from the review’s report, that Epstein’s gifts include a $736,000 donation made after his 2006 arrest and before the 2008 conviction.',
    state: 'activity', grade: 'A2', sources: ['crimson-2020-report'],
    caveat: 'The sources read do not name the recipient or who approved it. The General Counsel’s letter says only that “the vast majority” of donations came before the arrest.',
  },
  {
    id: 'B-06', page: '/before-2008/', topic: 'Funding',
    claim: 'The review found that Epstein donated $200,000 between 1998 and 2002 to support the work of Dr Stephen Kosslyn.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
  },
  {
    id: 'B-07', page: '/before-2008/', topic: 'Funding',
    claim: 'The Crimson reported, from documents it obtained, that in June 2004 Harvard established a $25,000 “Jeffrey E. Epstein Fund for Women’s Athletics” with a preference for women’s rugby, and that President Lawrence Summers wrote to thank Epstein a month later; a Harvard spokesperson confirmed the gift is included in the review’s total.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-rugby', 'crimson-2026-hms-rating'],
    caveat: 'Mr Summers’s spokesperson said his fundraising was conducted “with the full involvement of the development office and the university’s legal, financial and due diligence functions.”',
  },
  {
    id: 'B-08', page: '/before-2008/', topic: 'Funding',
    claim: 'STAT reported that Epstein contributed unrestricted funding to Professor George Church’s laboratory from 2005 to 2007; Professor Church apologised for his “poor awareness and judgment”.',
    state: 'activity', grade: 'A2', sources: ['stat-2019-church'],
    caveat: 'The source gives no amount. CNN reported in 2026 that Professor Church has not been accused of wrongdoing in relation to Epstein’s crimes.',
  },
  {
    id: 'B-10', page: '/before-2008/', topic: 'Funding',
    claim: 'In September 2019 Harvard’s interim count was the $6.5 million gift plus about $2.4 million in other gifts, with $186,000 unspent; on 1 May 2020 the President reported $200,937 unspent, divided equally between My Life My Choice and Girls Educational & Mentoring Services.',
    state: 'verified', grade: 'A1', sources: ['harvard-2019-bacow', 'bacow-2020'],
    caveat: 'The 2019 figures were interim and were superseded by the 2020 figures.',
  },
  {
    id: 'B-18', page: '/before-2008/', topic: 'Funding',
    claim: 'The Crimson reported that in August 2004 members of the Mind, Brain, and Behavior advisory committee solicited Epstein for a brain imaging facility, and that in October 2005 Dr Kosslyn wrote that he saw Epstein “as a prospect for lots of things.”',
    state: 'intent', grade: 'A2', sources: ['crimson-2026-hms-rating'],
    caveat: 'A solicitation, not a gift: the article does not say any gift resulted. Both pre-date the arrest. Dr Kosslyn did not respond to the Crimson’s requests for comment.',
  },
  {
    id: 'F-01', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'Harvard’s review determined that Epstein donated $9,179,000 to support Harvard faculty and programs, in gifts made between 1998 and 2007; the President’s letter gives the total as “$9.1 million” between 1998 and 2008.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report'],
    caveat: 'University-wide total, not the Program’s. Both wordings are Harvard’s own; the site uses the reviewers’ figure. Read in the General Counsel’s cover letter, not in the report itself.',
  },
  {
    id: 'F-02', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'Epstein made a gift of $6.5 million in 2003 to help create the Program for Evolutionary Dynamics, directed by Professor Martin Nowak.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'hm-2020-report'],
  },
  {
    id: 'F-03', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'Harvard’s review found that the University did not accept donations from Epstein after his 2008 conviction. In 2008 President Drew Faust had determined that Harvard should no longer accept gifts from him.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report', 'hm-2026-nowak'],
    caveat: 'The cover letter dates the decision to 2008, after a briefing on the allegations, not to the conviction; the Crimson gives a window from 1 July 2007 to November 2008. The finding concerns gifts to Harvard from Epstein himself. The report said no formal record of the decision was made.',
  },
  {
    id: 'F-04', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'In 2013 several faculty members asked Harvard to reconsider accepting donations from Epstein, and Michael D. Smith, then Dean of the Faculty of Arts and Sciences, denied the request.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'hm-2026-nowak'],
    caveat: 'The cover letter does not name the faculty members. Harvard Magazine’s 2026 account of the report says Professor Nowak was among them.',
  },
  {
    id: 'F-05', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'The President’s letter of 1 May 2020 said a separate review had found $200,937 of Epstein’s gifts unspent, and that the money had been divided equally between My Life My Choice and Girls Educational & Mentoring Services.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
    caveat: 'The figure comes from a separate review described in the President’s letter, not from the General Counsel’s report.',
  },
  {
    id: 'F-06', page: '/harvard-medical-school/', topic: 'Funding',
    claim: 'STAT reported that Epstein made a donation of unrestricted funding to George Church’s laboratory from 2005 to 2007.',
    state: 'activity', grade: 'A2', sources: ['stat-2019-church'],
    caveat: 'No source read gives the amount. The first edition’s figure of $686,000 is withdrawn.',
  },
  {
    id: 'F-07', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'The Crimson reported, from the report, that Epstein made 22 gifts to Harvard and that $736,000 was given after his 2006 arrest and before his 2008 conviction.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-report', 'bacow-2020'],
    caveat: 'The count and the $736,000 are the Crimson’s account of the report; the cover letter says only that the vast majority came before the 2006 arrest.',
  },
  {
    id: 'F-08', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'The review found that development officers at Harvard knew of Epstein’s continued involvement in encouraging others to donate and did not take steps to discourage it, and that no Harvard policy was violated because none existed.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'hm-2020-report'],
    caveat: 'For one of two donors the review established that Epstein or his associates helped to facilitate the gift transactions. Both donors said the decisions and money were their own, and the review found nothing to the contrary.',
  },
  {
    id: 'F-09', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'The Crimson reported that the 2020 report cites an incident in which Professor Nowak falsely informed a grant-making foundation that matching funds for a Program grant came from a foundation run by Epstein; the cover letter refers to “interactions concerning one grant application” as implicating Harvard policies.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-report', 'bacow-2020'],
    caveat: 'The word “falsely” is the Crimson’s summary of the report, not a quotation from it. Professor Nowak did not respond to the Crimson’s request for comment.',
  },
  {
    id: 'F-10', page: '/program-for-evolutionary-dynamics/', topic: 'Funding',
    claim: 'The Crimson reported that, according to the 2020 report, Epstein played an “indirect but significant role” in facilitating a 2015 grant from the John Templeton Foundation to the Program.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-nowak-leave'],
    caveat: 'Single account of the report. The sources read do not say whether this is the grant application referred to in the cover letter.',
    checked: '2026-12-18',
  },
  {
    id: 'G-20', page: '/harvard-medical-school/', topic: 'Funding',
    claim: 'The Crimson reported that, according to Harvard’s 2020 review, donors Epstein had introduced gave $2 million to support George Church’s work and that the review did not find evidence that Epstein “directed” those donations.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-report', 'bacow-2020', 'harvard-2020-report'],
    caveat: 'The cover letter does not name the faculty member. The Globe describes the gift as “brokered” by Epstein in 2014; the page uses the Crimson’s wording.',
  },

  // ------------------------------------------------------------ Access
  {
    id: 'A-01', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'Harvard’s review understood that Epstein visited the Program’s offices in Harvard Square more than 40 times between 2010 and 2018.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report'],
    caveat: 'An estimate: the review could not determine a precise number and, per the Crimson, lacked records for 2003 to 2009.',
  },
  {
    id: 'A-02', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'The report states that before 2017 Professor Nowak had authorised the Program to give Epstein and his assistants proximity cards, and that the Program also gave them the keypad code; Epstein and his assistants also had a key to an individual office. It said this appeared to circumvent rules limiting access to Harvard space.',
    state: 'verified', grade: 'A2', sources: ['hm-2020-report', 'crimson-2020-report'],
    caveat: 'Quoted from the report by Harvard Magazine. The report framed this as an apparent circumvention for the Faculty to assess; the Faculty’s 2021 finding is R-03.',
  },
  {
    id: 'A-03', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'The Program referred to Office 610 as “Jeffrey’s Office”. Professor Nowak told the review it was only nominally Epstein’s and was a visitor’s office; the report records that others who worked at the Program believed it was reserved for Epstein’s use.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-report', 'hm-2020-report'],
    caveat: 'Both accounts must travel together. The report adds that the Program kept a Harvard telephone line in the office identified as Epstein’s until 2017.',
  },
  {
    id: 'A-04', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'The Crimson reported, from the report, that at the request of Epstein’s publicist the Program posted links to his foundations’ websites and in 2014 added a page about him, both approved by Professor Nowak; the page was taken down after sexual assault survivor advocates contacted the Program and President Faust’s office in October 2014.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-report', 'hm-2020-report'],
    caveat: 'The sources read do not give the year the links were posted. The Crimson reported that investigators found no evidence that University or Faculty administrators knew of the postings.',
  },
  {
    id: 'A-05', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'Epstein was appointed a Visiting Fellow in Harvard’s Department of Psychology in 2005; the review concluded that he lacked the academic qualifications Visiting Fellows typically possess. He was readmitted for 2006–07 and withdrew following his arrest.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report'],
  },
  {
    id: 'A-06', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'The review did not find evidence that Epstein engaged with undergraduate students during his visits to the Program or during his time as a Visiting Fellow.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-nowak-leave'],
    caveat: 'Limited to undergraduates and to what the review could find. One Crimson article says the report records that he attended one of Professor Nowak’s undergraduate mathematics classes; it gives no date.',
  },
  {
    id: 'A-07', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'Inside Higher Ed reported that a search for Martin Nowak returns more than 4,000 documents in the Justice Department database; Harvard Magazine reported that his name appears more than 8,000 times in the released files.',
    state: 'activity', grade: 'A2', sources: ['ihe-2026-names', 'hm-2026-nowak'],
    caveat: 'Two outlets, two units (documents; appearances). Neither count says how many distinct messages there are, and the counts themselves say nothing about content. Professor Nowak did not respond to Inside Higher Ed’s request for comment.',
  },
  {
    id: 'A-08', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'Harvard Magazine’s account of the report places the Program’s offices at One Brattle Square; the General Counsel’s cover letter describes them as the offices of the Program in Harvard Square.',
    state: 'verified', grade: 'A2', sources: ['hm-2020-report', 'bacow-2020'],
    caveat: 'The sources read do not describe the building as private; that wording has been removed. The report refers to the offices as Harvard space.',
  },
  {
    id: 'A-09', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'The Crimson quotes the 2020 report as saying Epstein “was routinely accompanied on these visits by young women, described as being in their 20s, who acted as his assistants”.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-report', 'crimson-2023-nowak'],
    caveat: 'One sentence of the report, as quoted by the Crimson. The sources read quote nothing further on the point; do not paraphrase or extend it.',
  },
  {
    id: 'A-10', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'The General Counsel’s cover letter states that relationships some members of the Harvard community continued with Epstein after his conviction did not in themselves violate Harvard policies, and that inviting him to campus did not violate any Harvard policy, while his access to the Program’s offices, his treatment on its website and interactions concerning one grant application implicated Harvard policies.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
  },
  {
    id: 'A-11', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'The Crimson reported, from the released Justice Department records, that Professor Nowak made contact with Epstein at least 150 times after the conviction, that a record of Epstein’s schedule shows the two met in Boston as late as May 2019, and that he visited Epstein’s properties including his private island and his ranch in Santa Fe.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-nowak-leave'],
    caveat: 'Newspaper reporting from released records, not a finding. Professor Nowak did not immediately respond to the Crimson’s request for comment. He is not accused of a crime.',
    checked: '2026-12-18',
  },
  {
    id: 'A-12', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'CNN reported that a will dated 8 August 2019 left Professor Nowak $5 million; the Boston Globe reported that he said the bequest came as a surprise and that he has received no payment.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-donations', 'globe-2026-spotlight'],
    caveat: 'A bequest is not a payment. CNN states that Professor Nowak has not been accused of any wrongdoing in relation to Epstein’s crimes.',
  },
  {
    id: 'B-11', page: '/before-2008/', topic: 'Access',
    claim: 'The review found that Epstein was admitted as a Visiting Fellow in 2005 on the recommendation of the Psychology Department’s chair, Dr Stephen Kosslyn; that Epstein’s earlier donations were not disclosed in the paperwork; and that Epstein lacked the academic qualifications Visiting Fellows typically possess.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report'],
    caveat: 'The letter notes that the application process did not ask about conflicts of interest and does not say Dr Kosslyn broke a rule. He has said he was unaware of Epstein’s sex trafficking and “would have had nothing to do with him” if he had known.',
  },
  {
    id: 'B-12', page: '/before-2008/', topic: 'Access',
    claim: 'The Crimson reported that, according to the report, an administrator in the Graduate School of Arts and Sciences had recommended against admitting Epstein as a Visiting Fellow.',
    state: 'activity', grade: 'A2', sources: ['crimson-2020-nowak-leave'],
    checked: '2026-12-18',
  },
  {
    id: 'B-13', page: '/before-2008/', topic: 'Access',
    claim: 'Epstein was readmitted as a Visiting Fellow for 2006–07 and withdrew after his arrest, before the academic year began; the Crimson reports that the University asked him to withdraw.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report'],
  },
  {
    id: 'B-14', page: '/before-2008/', topic: 'Access',
    claim: 'The Crimson reported, from Harvard’s development database, that President Neil Rudenstine met Epstein in October 1992 and at least three more times in 1993, including a March 1993 dinner with Henry Rosovsky at which a cultivation strategy for the donor Leslie Wexner was discussed.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hms-rating'],
    caveat: 'These meetings pre-date the 2006 arrest by 13 to 14 years. The records were not seen by this site and Harvard declined to comment on them. The article records no response from Mr Rudenstine or Mr Wexner on this point; Mr Rosovsky died in 2022.',
  },
  {
    id: 'B-15', page: '/before-2008/', topic: 'Access',
    claim: 'The Crimson reported, from contact reports in Harvard’s development database, a lunch, two dinners at the president’s residence, a flight on Epstein’s jet and other contacts between Lawrence Summers and Epstein from September 2003 to November 2005, during Mr Summers’s presidency.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hms-rating'],
    caveat: 'All pre-date the 2006 arrest. Mr Summers’s spokesperson said “all fundraising by Larry Summers involving Epstein took place during Summers’ presidency, which ended prior to Epstein’s 2006 arrest.” Mr Summers has called the association “a major error of judgement.”',
  },
  {
    id: 'B-16', page: '/before-2008/', topic: 'Access',
    claim: 'The Crimson reported, from flight logs, that Mr Summers took three flights on Epstein’s aircraft during his presidency and one in 1998; his spokesperson confirmed a visit of less than a day to Epstein’s island in December 2005.',
    state: 'activity', grade: 'A2', sources: ['crimson-2025-summers-island'],
    caveat: 'The spokesperson said the trip “was long before Mr. Epstein was arrested for the first time.” The Crimson notes that police inquiries had begun in March 2005 and that the case first received widespread public attention in July 2006.',
    checked: '2026-12-18',
  },
  {
    id: 'B-17', page: '/before-2008/', topic: 'Access',
    claim: 'The Crimson reported that guests at a 2 December 2003 dinner with Epstein at the president’s residence included then-Provost Steven Hyman, who said he could not recall the dinner and never personally interacted with Epstein.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hms-rating'],
    caveat: 'Attendance at a dinner is all that is reported. Dr Hyman said he was not interviewed for the 2020 report.',
  },
  {
    id: 'B-23', page: '/before-2008/', topic: 'Access',
    claim: 'The Crimson reported that Epstein rented a house on Follen Street, near Harvard Square, in the early 1990s until July 1995.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-cambridge-house'],
    caveat: 'The Crimson says it is unclear when the rental began. The owner is not named on this site.',
    checked: '2026-12-18',
  },
  {
    id: 'B-24', page: '/before-2008/', topic: 'Access',
    claim: 'No source read for this page says that anyone at Harvard knew of Epstein’s crimes before the allegations became public.',
    state: 'none', grade: 'A1', sources: ['bacow-2020'],
    caveat: 'An absence in the sources read, not a finding that no one knew. The 2020 report itself was not read.',
  },

  // ------------------------------------------------------------ Institutional response
  {
    id: 'B-20', page: '/before-2008/', topic: 'Institutional response',
    claim: 'The General Counsel’s letter says that in 2008, shortly after taking office, President Drew Faust was asked to consider a new gift from Epstein and determined that Harvard should no longer accept gifts from him; the Crimson places the decision between 1 July 2007 and November 2008.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report'],
    caveat: 'The letter does not say whether the decision came before or after the June 2008 guilty plea.',
  },
  {
    id: 'B-21', page: '/before-2008/', topic: 'Institutional response',
    claim: 'Harvard Magazine quotes the 2020 report as saying that no formal record was made of President Faust’s decision, that no documents show Epstein or the faculty he had supported were formally informed, and that the development office “sent mixed signals on the subject.”',
    state: 'verified', grade: 'A2', sources: ['hm-2026-nowak'],
    caveat: 'Quoted from Harvard Magazine’s quotation of the report, not from the report.',
    checked: '2026-12-18',
  },
  {
    id: 'B-22', page: '/before-2008/', topic: 'Institutional response',
    claim: 'The Crimson reported in 2019 that when allegations against Epstein arose in 2006, Harvard declined to return the $6.5 million gift, citing “important research” it funded.',
    state: 'activity', grade: 'A2', sources: ['crimson-2019-bacow-announce'],
    checked: '2026-12-18',
  },
  {
    id: 'D-11', page: '/donor-pathways/', topic: 'Institutional response',
    claim: 'Harvard’s review found that development officers knew about Epstein’s continued involvement in encouraging others to donate and did not take steps to discourage it, and that no Harvard policy was violated because none existed.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'hm-2020-report'],
    caveat: 'No development officer is named. The review recommended that the absence of a policy be rectified.',
  },
  {
    id: 'G-22', page: '/harvard-medical-school/', topic: 'Institutional response',
    claim: 'The Crimson reported that a Harvard spokesperson confirmed the University’s review would cover professors shown in the released files to have corresponded with Epstein, and that the files include correspondence with George Church; CNN reported Harvard did not respond when asked whether the review includes him.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-probe', 'cnn-2026-donations'],
    caveat: 'No finding by Harvard about Church or Thakuria is reported in the sources read.',
  },
  {
    id: 'H-01', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'On 12 September 2019 President Lawrence Bacow told the Harvard community that he had asked two weeks earlier for a review of Epstein’s donations and that the review was continuing.',
    state: 'verified', grade: 'A1', sources: ['harvard-2019-bacow', 'crimson-2019-bacow-announce'],
    checked: '2026-12-18',
  },
  {
    id: 'H-02', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The September 2019 message reported a $6.5 million gift in 2003, other gifts of approximately $2.4 million, no gift found after Epstein’s June 2008 guilty plea, a gift rejected after his conviction, and an unspent balance of $186,000 to be redirected to organizations supporting victims.',
    state: 'verified', grade: 'A1', sources: ['harvard-2019-bacow'],
    caveat: 'These were interim figures “based on current information.” The 2020 review gave a total of $9,179,000.',
    checked: '2026-12-18',
  },
  {
    id: 'H-03', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The 2020 review was conducted by Harvard’s General Counsel with one attorney from her office and outside counsel, which the Crimson and the Dean of the Faculty of Arts and Sciences identified as Foley Hoag.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report', 'hm-2020-report'],
  },
  {
    id: 'H-04', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The General Counsel’s cover letter says it was not necessary for the Harvard Corporation to engage independent counsel, because no senior official then in office had made decisions about accepting gifts from Epstein.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
    caveat: 'This is the review’s own explanation of why it was not independent.',
  },
  {
    id: 'H-05', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The 2020 review had three areas of focus (donations, the Visiting Fellow appointment, the Program for Evolutionary Dynamics) and drew on interviews with more than 40 individuals and more than 250,000 pages of documents.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
  },
  {
    id: 'H-06', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The 2020 review found that Epstein gave $9,179,000 to Harvard between 1998 and 2007 and that Harvard accepted no donations from him after his 2008 conviction, as a result of deliberate decisions by senior officials.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report'],
  },
  {
    id: 'H-07', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The 2020 review found that development officers knew Epstein was encouraging others to donate and did not discourage it, and that no policy was violated because none existed.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
  },
  {
    id: 'H-08', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The 2020 review found that Dr. Stephen Kosslyn, then chair of the Psychology Department, recommended Epstein’s admission as a Visiting Fellow in 2005, that Epstein had given $200,000 to support his work, that the donations were not disclosed in the application paperwork, and that Epstein lacked the usual academic qualifications.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report', 'crimson-2026-hms-rating'],
    caveat: 'The letter notes the application process did not ask about conflicts of interest. Dr. Kosslyn did not respond to the Crimson in May 2020; he has said he was unaware of Epstein’s sex trafficking.',
  },
  {
    id: 'H-09', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The cover letter says that continued relationships with Epstein and inviting him to campus did not in themselves violate Harvard policies, while aspects of his relationship with the Program for Evolutionary Dynamics “do implicate Harvard policies.”',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
  },
  {
    id: 'H-10', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The 2020 review made four recommendations: on communicating decisions to refuse gifts, on the Gift Policy Committee’s remit, on Visiting Fellow appointments, and on referring the Program’s conduct to the Faculty of Arts and Sciences.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
  },
  {
    id: 'H-11', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'Harvard released a gift policy guide in mid-2020; seven student groups criticized it on 13 July 2020 and the Provost and Vice President replied on 7 August 2020 that the Gift Policy Committee’s membership must remain confidential.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-gift-guide', 'crimson-2020-gift-letter'],
    caveat: 'The two Crimson articles differ on the release date (30 June 2020 against late May 2020).',
  },
  {
    id: 'H-12', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The Crimson and Pablo Torre Finds Out reported, from Harvard’s development database, that the 2020 report did not mention a July 2012 Harvard Medical School donor rating for Epstein or annual endowment mailings to him from 2009 to 2018, and did not explicitly discuss 47 contact reports dated 1992 to 2018.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hms-rating'],
    caveat: 'Single-outlet reporting. A capacity rating is not a gift. The same article says the records do not show any gift accepted after 2008 and that the 2020 report acknowledged some donor communications after 2008. Harvard declined to comment on the records and pointed to the report’s stated scope.',
  },
  {
    id: 'H-13', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'A Harvard spokesperson declined to comment on those records or to explain why the 2020 report did not discuss them, pointed to the report’s stated scope, and said the current review would include more than 3 million Department of Justice documents.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-hms-rating'],
  },
  {
    id: 'H-14', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The Crimson reported that the 2020 report names Lawrence Summers once and that the contact reports log meetings between him and Epstein in 2003 and 2004; a spokesperson said he was interviewed for the 2020 review and that all his fundraising involving Epstein took place during his presidency, before Epstein’s 2006 arrest.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hms-rating'],
    caveat: 'Single-outlet reporting on records logged by development staff. The meetings predate Epstein’s 2006 arrest. Mr. Summers has called his association with Epstein “a major error of judgement.”',
  },
  {
    id: 'H-15', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'On 18 November 2025 Harvard said it was reviewing information concerning individuals at Harvard included in newly released Epstein documents “to evaluate what actions may be warranted.”',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-review', 'hm-2026-probe'],
    caveat: 'The statement does not allege misconduct by anyone.',
  },
  {
    id: 'H-16', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'On 11 February 2026 a Harvard spokesperson confirmed that the review would expand to include major donors and further professors identified in Department of Justice records released on 30 January 2026, without saying which donors or giving a timeline.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-probe', 'hm-2026-probe'],
  },
  {
    id: 'H-17', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The Boston Globe reported in February 2026 that Harvard had declined to say who is conducting the current review, what its timeline is, or whether any report will be made public.',
    state: 'verified', grade: 'A2', sources: ['globe-2026-spotlight'],
  },
  {
    id: 'H-18', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'On 25 February 2026 Harvard said that, in connection with the ongoing review, Lawrence Summers’s resignation as co-director of a Kennedy School center had been accepted and that he would retire at the end of the academic year; the same week the Faculty of Arts and Sciences placed Professor Martin Nowak on paid leave and opened a formal investigation.',
    state: 'verified', grade: 'A2', sources: ['hm-2026-summers', 'crimson-2026-nowak-leave'],
    caveat: 'Neither is a published finding. The investigation of Professor Nowak is open; he did not immediately respond to the Crimson. Mr. Summers called his decision “difficult” and had said he was “deeply ashamed.”',
  },
  {
    id: 'H-19', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'No source found through 15 December 2026 reports a published report, interim findings or a completion date for the review Harvard opened in November 2025; the most recent news reports of its status found, dated 12 and 17 June 2026, describe it as ongoing.',
    state: 'none', grade: 'A2', sources: ['crimson-2026-house-testimony', 'crimson-2026-raskin'],
    caveat: 'An absence in the sources searched (Crimson and Harvard Magazine coverage through 8 December 2026), not proof that nothing exists. An open review is not a finding about any person.',
    checked: '2026-12-18',
  },
  {
    id: 'H-20', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'In a letter of 17 June 2026 the ranking Democrat on the House Judiciary Committee asserted that Harvard’s earlier investigations were incomplete and asked Harvard for seven categories of records, including any review reports, by 1 July 2026.',
    state: 'activity', grade: 'A1', sources: ['raskin-2026', 'crimson-2026-raskin', 'hjd-2026-universities'],
    caveat: 'Assertions by the letter’s author, a minority member; not findings and not a subpoena. The letter dates Harvard’s reviews to 2008 and 2019, which differs from Harvard’s account. No report found of whether Harvard provided records.',
  },
  {
    id: 'H-21', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'Harvard confirmed receipt of the letter and said it “is committed to reviewing the documents expeditiously to determine what actions may be warranted, in line with Harvard’s policies and standards of conduct.”',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-raskin'],
    checked: '2026-12-18',
  },
  {
    id: 'H-22', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'In June 2026 the ranking Democrat on the House Oversight Committee said he wanted Lawrence Summers to testify, and the committee’s chair said he planned to interview Alan Dershowitz; in July 2026 Professor Dershowitz said his attorneys had told him he could not legally testify at a scheduled interview.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-house-testimony', 'crimson-2026-dershowitz-testimony'],
    caveat: 'A request to testify is not an accusation. Professor Dershowitz said he remained eager to testify. No report found that either man has testified. The Oversight inquiry is not a review of Harvard.',
  },
  {
    id: 'H-23', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'In July 2026 an open letter from 156 Harvard affiliates called for an independent investigation of Harvard’s Epstein connections, and five professors replied that its proposed consequences for faculty were “deeply misguided.”',
    state: 'activity', grade: 'B1', sources: ['crimson-2026-open-letter', 'crimson-2026-cafh-letter'],
    caveat: 'Both are opinion pieces stating their writers’ views.',
  },
  {
    id: 'H-24', page: '/harvard-reviews/', topic: 'Institutional response',
    claim: 'The Crimson reported that a $25,000 gift from Epstein in 2004 for women’s athletics was not described individually in the 2020 report; a Harvard spokesperson confirmed it was included in the report’s total.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-rugby'],
  },
  {
    id: 'N-21', page: '/document-releases/', topic: 'Institutional response',
    claim: 'Harvard said on 18 November 2025 that it was reviewing information about individuals at Harvard included in the released documents, and confirmed on 11 February 2026 that the review would extend to donors and to professors shown in the Justice Department files to have corresponded with Epstein; the Crimson described the review as ongoing on 12 June 2026.',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-review', 'crimson-2026-probe', 'crimson-2026-house-testimony'],
    caveat: 'No findings from the review appear in the sources checked.',
  },
  {
    id: 'P-01', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'On 11 February 2026 a Harvard spokesperson confirmed that the University’s Epstein review would expand to include major donors identified in the Justice Department records; Harvard did not say which donors are covered.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-probe', 'hm-2026-probe'],
    caveat: 'The Crimson and Harvard Magazine, not Harvard, name Andrew Farkas, Leslie Wexner and Gerald Chan. Being named is not a statement that Harvard is reviewing that person. No findings published.',
  },
  {
    id: 'P-02', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'Harvard said Leslie Wexner and his wife had committed more than $42 million to Harvard Kennedy School by 2012; the Crimson reported from internal Harvard records that the giving database lists $142,426,095 in gifts from him between December 1989 and September 2024.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-wexner-100m'],
    caveat: 'The larger figure comes from internal records obtained by the Crimson; Harvard and a Wexner spokesperson declined to comment.',
  },
  {
    id: 'P-03', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'The Crimson reported on 11 February 2026 that an internal FBI document from August 2019 lists Leslie Wexner as a “co-conspirator” of Epstein, and that another internal FBI email of the same day cited “limited evidence” of his involvement; he has not been charged and denies wrongdoing.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-wexner-coconspirator', 'crimson-2026-wexner-100m', 'crimson-2026-wexner-reacts'],
    caveat: 'The label is wording in an internal government document as reported by the Crimson, not a charge or finding. Crimson articles date and describe the document differently (August 2019; April 2019; “potential co-conspirator”; two lists). The site has not seen the document. Must always travel with his denial and the “limited evidence” email.',
  },
  {
    id: 'P-04', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'Wexner has said he ended his relationship with Epstein in 2007, that Epstein misappropriated funds from him, that he knew nothing of Epstein’s criminal activity and that he was a “victim” of Epstein’s deception.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-wexner-denaming-rejected', 'crimson-2026-wexner-reacts'],
    caveat: 'His own statements. The Crimson reports that lawmakers said after his February 2026 deposition that they remained sceptical.',
    checked: '2026-12-18',
  },
  {
    id: 'P-05', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'On 13 March 2026 a group including two Kennedy School professors and several student leaders filed a formal proposal under Harvard’s denaming policy to remove Wexner’s name from the school’s building; earlier that week the Harvard Graduate Council passed a resolution calling for a transparent, time-bound review.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-wexner-denaming-filed'],
    caveat: 'The Graduate Council resolution did not call directly for removal. Dates derived from the article’s weekdays (published Monday 16 March 2026).',
    checked: '2026-12-18',
  },
  {
    id: 'P-06', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'On 17 June 2026 the Kennedy School’s dean announced that Harvard’s Office of the President had determined that “the University’s legal obligations prohibit such a denaming”; the proposal was turned down at the first stage and was not examined by a school committee.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-wexner-denaming-rejected', 'crimson-2026-wexner-100m'],
    caveat: 'Harvard has not identified the legal obligations. Wexner said Harvard did not contact him and that he had “no idea” what they were.',
  },
  {
    id: 'P-07', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'On 9 November 2026 the Kennedy School’s dean announced a working group to propose ways to contextualise Wexner’s relationship with the school and his past ties to Epstein; the name remained on the building.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-wexner-working-group'],
    caveat: 'A working group proposes options; no decision on them is recorded. The request for an endowed chair had not been addressed.',
    checked: '2026-12-18',
  },
  {
    id: 'P-08', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'Andrew Farkas has chaired the Hasty Pudding Institute since 2012, and a theatre was renamed Farkas Hall in 2011 in recognition of his financial support.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-probe', 'crimson-2025-pudding-gratitude'],
    caveat: 'None.',
  },
  {
    id: 'P-09', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'The Crimson reported, from Justice Department records, that Farkas and Epstein exchanged nearly 2,000 emails over more than a decade, had a business partnership in a Virgin Islands marina and visited each other’s properties; Farkas said his connections to Epstein were “professional, not personal” and that there has never been any allegation or evidence of wrongdoing by him.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hpt-resignation', 'crimson-2026-pudding'],
    caveat: 'Newspaper reporting of released records. Other Crimson articles say “thousands” of emails. He is not accused of a crime. He also wrote: “I regret my association with Mr. Epstein and condemn his crimes.”',
  },
  {
    id: 'P-10', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'In February 2026 Hasty Pudding Theatricals undergraduates petitioned the Institute’s graduate council for Farkas to resign as chair, and separate alumni and department petitions asked Harvard to rename Farkas Hall.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-farkas-petition'],
    caveat: 'Petitions, not formal denaming requests. No decision on the name and no change of chair is recorded in the sources checked. Farkas and the graduate council did not respond to the Crimson.',
  },
  {
    id: 'P-11', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'The Crimson reported, from Justice Department records, that Epstein gave the Hasty Pudding Institute at least $375,000 between 2013 and 2019, against $150,000 previously acknowledged.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-pudding', 'crimson-2025-pudding-gratitude'],
    caveat: 'The Institute’s graduate board says it has given more than that amount to “worthy organizations” but has not named recipients, amounts or dates beyond one $50,000 donation.',
  },
  {
    id: 'P-12', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'The Crimson reported, from Justice Department emails, that in November 2016 a Harvard mathematics professor introduced Gerald Chan to Epstein about a proposed Boston-area branch of Tsinghua University and that the two arranged a lunch for December 2016; the plans never materialised.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-chan-tsinghua', 'crimson-2026-probe'],
    caveat: 'The reporting shows a meeting was arranged, not that it took place, and reports no gift or transaction between them. Chan did not immediately respond to the Crimson; no later statement was found.',
    checked: '2026-12-18',
  },
  {
    id: 'P-13', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'The Crimson reported, from Justice Department emails, that former leaders of Harvard Hillel solicited donations from Epstein in 2010 and 2011; Hillel’s executive director said it regretted the contact and had since revised its ethics standards.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hillel'],
    caveat: 'The article does not report that any gift resulted. Those involved are no longer affiliated with Hillel. Crimson accounts of the 1990s building gift differ ($2 million in 1991; $3.6 million in 1994).',
    checked: '2026-12-18',
  },
  {
    id: 'P-14', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'The Crimson reported that in June 2004 Harvard established a $25,000 “Jeffrey E. Epstein Fund for Women’s Athletics” with a preference for women’s rugby; Harvard confirmed the gift was counted in its 2020 report and that the unspent balance was donated in 2020.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-rugby'],
    caveat: 'The gift predates Epstein’s 2008 conviction. That players were not told the source rests on the accounts of former players, including the team’s then president. A spokesperson for Lawrence Summers said his fundraising had the full involvement of the development office and due-diligence functions.',
  },
  {
    id: 'P-15', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'On 23 July 2026 the Crimson published an open letter from 156 Harvard affiliates asking the governing boards for an independent investigation, release of records, accountability with due process, the renaming of the Wexner Building and stronger donor vetting.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-open-letter'],
    caveat: 'Verified only as to what the letter asks. Its characterisations of individuals and of the 2020 report are its authors’ assertions, not findings. No reply from the governing boards was found.',
    checked: '2026-12-18',
  },
  {
    id: 'P-16', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'On 30 July 2026 five professors, co-presidents of the Council on Academic Freedom at Harvard writing in their own names, replied that sanctioning people for “legitimizing” Epstein would threaten freedom of speech and association.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-cafh-letter'],
    caveat: 'The letter states that it represents the writers’ own views and not necessarily those of the Council.',
  },
  {
    id: 'P-17', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'Harvard released a gift policy guide in 2020 after its Epstein report recommended clearer procedures; the guide says naming recognition may be revoked where a donor’s conduct makes continued use of the name damaging to the University, with norms ordinarily assessed at the time of the gift.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-gift-guide', 'crimson-2020-gift-letter'],
    caveat: 'Quoted from the Crimson’s reports of the guide, not the guide itself. The two Crimson articles date its release differently (30 June and late May 2020).',
  },
  {
    id: 'P-18', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'Seven student groups wrote to Harvard on 13 July 2020 asking for donor vetting and student seats on the Gift Policy Committee; the provost and the vice president for alumni affairs replied on 7 August 2020 that the committee’s membership must remain confidential.',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-gift-letter'],
    caveat: 'None.',
  },
  {
    id: 'P-19', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'We found no announcement by Harvard, after the 2025 and 2026 document releases, of a new University-wide policy on gift acceptance, donor vetting or naming.',
    state: 'none', grade: 'A2', sources: ['crimson-2026-wexner-working-group'],
    caveat: 'An absence in the sources checked (Crimson and Harvard Magazine coverage to November 2026), not proof that no change was made. A 2026–27 College handbook rule on student-group donations exists but the Crimson does not connect it to Epstein and it is not used here.',
    checked: '2026-12-18',
  },
  {
    id: 'P-20', page: '/donors-and-community/', topic: 'Institutional response',
    claim: 'In March 2020 the Crimson reported that Wexner’s name no longer appeared on the advisory council of the Kennedy School’s Center for Public Leadership; a Center spokesperson said members “often rotate out after a period of time.”',
    state: 'verified', grade: 'A2', sources: ['crimson-2020-hks-council'],
    caveat: 'The Center gave rotation as the reason; no other reason is established. Wexner’s spokespeople did not respond.',
  },
  {
    id: 'R-01', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'On 12 September 2019 Harvard’s President issued a message about Epstein’s relationship with the University and asked for a further review of his donations and of his appointment as a Visiting Fellow.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020'],
  },
  {
    id: 'R-02', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'On 1 May 2020 the General Counsel’s report was released and Dean Claudine Gay placed Professor Martin Nowak on paid administrative leave pending a review of whether Faculty policies and standards of professional conduct were violated.',
    state: 'verified', grade: 'A2', sources: ['hm-2020-report', 'crimson-2020-report', 'bacow-2020'],
    caveat: 'The leave was pending a review, not a finding. Professor Nowak did not respond to the Crimson’s request for comment.',
  },
  {
    id: 'R-03', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'On 25 March 2021 Dean Claudine Gay announced that Professor Nowak’s actions had been found to violate several Faculty and Harvard policies, including on professional conduct, campus access and requests for endorsements; she imposed two-year restrictions on his research and advising and said the Program would be shut down.',
    state: 'verified', grade: 'A2', sources: ['hm-2021-nowak', 'crimson-2021-nowak'],
    caveat: 'He had the opportunity to participate in the review, kept his appointments in both departments and continued to teach. The Dean was to decide at two years whether to restore privileges. He did not respond to the Crimson’s request for comment.',
    checked: '2026-12-18',
  },
  {
    id: 'R-04', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'The Crimson reported in May 2023 that a department chair had confirmed that Professor Nowak’s advising and research privileges were restored in March 2023; the Crimson later reported that the underlying findings were not overturned.',
    state: 'activity', grade: 'A2', sources: ['crimson-2023-nowak', 'crimson-2026-nowak-academy', 'hm-2026-nowak'],
    caveat: 'Rests on a department chair’s recollection; no University announcement was found. Harvard Magazine says the sanctions “were lifted by the FAS in 2023”. Harvard and Professor Nowak declined to comment.',
    checked: '2026-12-18',
  },
  {
    id: 'R-05', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'Harvard said on 18 November 2025 that it was reviewing information about individuals at Harvard included in newly released Epstein documents, and confirmed on 11 February 2026 that the review would extend to donors and professors named in the Justice Department records released on 30 January 2026.',
    state: 'activity', grade: 'A2', sources: ['crimson-2025-review', 'crimson-2026-probe', 'hm-2026-probe'],
    caveat: 'No findings of this review are reported in the sources read.',
  },
  {
    id: 'R-06', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'On 25 February 2026 Professor Nowak was placed on paid administrative leave a second time, and Dean Hopi Hoekstra wrote that the Faculty of Arts and Sciences would conduct a formal investigation into whether he violated Faculty or University policies or standards of professional conduct.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-nowak-leave', 'hm-2026-nowak', 'globe-2026-spotlight'],
    caveat: 'An investigation, not a finding; he is not accused of a crime and the reasons are undisclosed. The congressional letter places the leave a day after the Summers announcement. No outcome appears in the sources read (latest dated 17 June 2026) or in the coverage search to 15 December 2026.',
  },
  {
    id: 'R-07', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'The Crimson reported on 2 April 2026 that Professor Nowak had resigned from the Austrian Academy of Sciences the previous week, while the Academy’s ethics committee was nearing the end of an investigation into his membership.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-nowak-academy'],
    caveat: 'The Academy made no finding. Professor Nowak did not respond to the Crimson’s request for comment.',
    checked: '2026-12-18',
  },
  {
    id: 'R-08', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'On 17 June 2026 the ranking member of the House Judiciary Committee wrote to Harvard’s President requesting records, including records on Epstein’s relationship with Professor Nowak and the Program; Harvard confirmed receipt and referred to its ongoing review.',
    state: 'activity', grade: 'A1', sources: ['raskin-2026', 'crimson-2026-raskin'],
    caveat: 'The fact of the letter and its requests is A1. Its characterisations are assertions by its author, not findings, and it carries no response from anyone it names.',
  },
  {
    id: 'R-09', page: '/harvard-medical-school/', topic: 'Institutional response',
    claim: 'George Church told STAT in August 2019: “I certainly apologize for my poor awareness and judgment”, about meetings and phone calls with Epstein after the 2008 conviction.',
    state: 'activity', grade: 'A2', sources: ['stat-2019-church'],
    caveat: 'Article date is taken from its URL.',
  },
  {
    id: 'R-10', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'CNN reported that Professor Nowak expressed regret for helping develop the relationship between Harvard and Epstein; in a statement to the Boston Globe on 25 February 2026 he wrote that he had no knowledge of Epstein’s crimes and had been urged to cultivate Epstein to continue his financial support of academic endeavours.',
    state: 'verified', grade: 'A2', sources: ['cnn-2026-donations', 'globe-2026-spotlight'],
    caveat: 'Verified only as to what he said. CNN does not date or quote the expression of regret. The Globe statement answered that newspaper’s questions about material in the released files. He did not reply to CNN, the Crimson or Inside Higher Ed.',
  },
  {
    id: 'R-11', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'No outcome of the Faculty of Arts and Sciences investigation opened in February 2026 is reported in the sources read for this page.',
    state: 'none', grade: 'A2', sources: ['crimson-2026-raskin', 'raskin-2026', 'crimson-2026-nowak-academy'],
    caveat: 'An absence in the sources read, the latest dated 17 June 2026; the coverage search found nothing later about him through 15 December 2026. It is not evidence that no outcome exists.',
  },

  // ------------------------------------------------------------ Harvard reviews


  // ------------------------------------------------------------ Before 2008


  // ------------------------------------------------------------ Document releases
  {
    id: 'N-01', page: '/document-releases/', topic: 'Document releases',
    claim: 'On 12 November 2025 the House Oversight Committee released documents received from Epstein’s estate; CNN describes the release as an additional 20,000 pages and the Crimson as more than 20,000 documents in one article and 23,000 documents in another.',
    state: 'verified', grade: 'A2', sources: ['cnn-2025-11-13-estate-documents', 'crimson-2025-summers-emails', 'crimson-2025-summers-steps-back'],
    caveat: 'The sources differ on the count and the unit (pages or documents). The page does not choose between them.',
    checked: '2026-12-18',
  },
  {
    id: 'N-02', page: '/document-releases/', topic: 'Document releases',
    claim: 'Harvard Magazine dates a Justice Department release of Epstein files to 30 January 2026 and says the Department’s most recent release includes millions of pages; the Boston Globe puts the Department’s release at 3.5 million documents.',
    state: 'verified', grade: 'A2', sources: ['hm-2026-probe', 'globe-2026-spotlight'],
    caveat: 'Pages and documents are different units. Earlier Justice Department postings were made on 19 and 22 December 2025 according to the Crimson.',
  },
  {
    id: 'N-03', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Boston Globe reported in February 2026 that authorities have not accused any Harvard employees of wrongdoing in relation to Epstein’s crimes; Inside Higher Ed and CNN made similar statements about the academics they named.',
    state: 'none', grade: 'A2', sources: ['globe-2026-spotlight', 'ihe-2026-names', 'cnn-2026-donations'],
    caveat: 'These are the outlets’ statements as of February 2026. They are statements of absence, not findings of innocence or guilt by any authority, and later developments may not be reflected.',
  },
  {
    id: 'N-04', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Crimson reported, from the House release, that it reviewed hundreds of messages between Lawrence Summers and Epstein spanning 2013 to 2019, continuing until 5 July 2019, and that Summers does not appear to reference Epstein’s sex crimes in any of the messages it reviewed.',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-summers-emails', 'crimson-2025-summers-steps-back'],
    caveat: 'This is the Crimson’s description of documents this site has not itself examined. Harvard Magazine reported commentary that the emails did not suggest the commission of a crime.',
    checked: '2026-12-18',
  },
  {
    id: 'N-05', page: '/document-releases/', topic: 'Document releases',
    claim: 'Summers said on 12 November 2025 that his association with Epstein was “a major error of judgement” and on 17 November 2025 that he was “deeply ashamed” and took “full responsibility for my misguided decision to continue communicating with Mr. Epstein.”',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-summers-emails', 'cnn-2025-11-17-summers-ashamed', 'hm-2025-summers'],
    checked: '2026-12-18',
  },
  {
    id: 'N-06', page: '/document-releases/', topic: 'Document releases',
    claim: 'On 19 November 2025 a spokesperson for Summers said he would not finish the semester’s teaching and would go on leave as director of the Mossavar-Rahmani Center while Harvard undertook its review; a Harvard spokesperson confirmed he had communicated the decision.',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-summers-teaching', 'cnn-2025-11-19-harvard-review-summers'],
    checked: '2026-12-18',
  },
  {
    id: 'N-07', page: '/document-releases/', topic: 'Document releases',
    claim: 'In the days after the November 2025 release Summers left or was dropped from outside roles including the OpenAI board, the Center for American Progress, the Yale Budget Lab, Bloomberg News and the New York Times, as reported by the Crimson and by Harvard Magazine citing the New York Times.',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-summers-steps-back', 'hm-2025-summers', 'cnn-2025-11-19-harvard-review-summers'],
    caveat: 'Harvard Magazine’s list is second-hand from the New York Times. The Crimson says he “stepped down” from the Yale Budget Lab and resigned from the Center for American Progress; the sources do not say for every role whether he resigned or was removed.',
    checked: '2026-12-18',
  },
  {
    id: 'N-08', page: '/document-releases/', topic: 'Document releases',
    claim: 'On 2 December 2025 the American Economic Association accepted Summers’s voluntary resignation and banned him from membership for life, citing conduct reflected in publicly reported communications; the Crimson reported that he did not immediately respond to a request for comment.',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-aea'],
    caveat: 'The Association said it would not comment further on its rationale or process.',
    checked: '2026-12-18',
  },
  {
    id: 'N-09', page: '/document-releases/', topic: 'Document releases',
    claim: 'On 25 February 2026 Harvard announced that Summers had resigned as co-director of the Mossavar-Rahmani Center and would leave his academic and faculty appointments at the end of the academic year, remaining on leave until then; Harvard and Harvard Magazine say “retire”, the Crimson says “resign”.',
    state: 'verified', grade: 'A2', sources: ['hm-2026-summers', 'crimson-2026-summers-resigns'],
    caveat: 'Harvard described the step as made in connection with its ongoing review. It is not a finding. No source checked confirms that the retirement took effect.',
  },
  {
    id: 'N-10', page: '/document-releases/', topic: 'Document releases',
    claim: 'On 9 March 2026 the president of the National Bureau of Economic Research confirmed that Summers was no longer affiliated with it; on 30 April 2026 the Kennedy School named Jason Furman to direct the Mossavar-Rahmani Center.',
    state: 'verified', grade: 'A2', sources: ['crimson-2026-nber', 'crimson-2026-furman'],
    caveat: 'The Crimson reported that Summers did not immediately respond to a request for comment on the Bureau’s decision.',
    checked: '2026-12-18',
  },
  {
    id: 'N-11', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Crimson reported on 22 December 2025 that a will Epstein signed in November 2014, which appeared briefly on the Justice Department’s website, named Summers as a successor executor; his spokesperson said he had no knowledge of it and no involvement in Epstein’s financial matters or estate.',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-summers-will'],
    caveat: 'The Crimson reported that court filings indicate Summers was later removed from Epstein’s estate planning documents. The Justice Department had not confirmed the circumstances in which the document was posted or removed.',
    checked: '2026-12-18',
  },
  {
    id: 'N-12', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Boston Globe reported, from the Justice Department files, that starting in 2013 Epstein arranged two international consulting projects for Summers and that one of Epstein’s foundations paid a $14,000 airfare for a 2014 trip; Summers declined to answer the Globe’s questions.',
    state: 'activity', grade: 'A2', sources: ['globe-2026-spotlight'],
    caveat: 'The Globe wrote that it is unclear how much Summers stood to make. This rests on one outlet’s reading of documents this site has not examined.',
  },
  {
    id: 'N-13', page: '/document-releases/', topic: 'Document releases',
    claim: 'On 14 November 2025 the Justice Department asked a federal prosecutor to investigate ties between Epstein and several prominent figures including Summers, after the President publicly urged it.',
    state: 'activity', grade: 'A2', sources: ['crimson-2025-trump-doj'],
    caveat: 'A request to investigate is not a finding. The sources checked record no outcome. The Crimson noted that Summers had been a frequent critic of the President’s economic policies.',
    checked: '2026-12-18',
  },
  {
    id: 'N-14', page: '/document-releases/', topic: 'Document releases',
    claim: 'Bill Clinton testified to the House Oversight Committee on 27 February 2026 that Summers described Epstein to him in a call in 2001 or 2002; the Crimson reported that Summers did not immediately respond to a request for comment.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-clinton-summers'],
    caveat: 'This is one person’s account of a conversation about another, given in testimony. It is not corroborated in the sources checked.',
    checked: '2026-12-18',
  },
  {
    id: 'N-15', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Crimson reported, from the House release, that in a 2014 thread Elisa New and Epstein discussed a potential $500,000 contribution to her “Poetry in America” project and that she wrote it would “absolutely be a Harvard gift”.',
    state: 'intent', grade: 'A2', sources: ['crimson-2025-summers-emails'],
    caveat: 'The sources checked do not say the $500,000 contribution was made. The documented gift from an Epstein foundation to her nonprofit is $110,000 in 2016, which Harvard’s 2020 report said was not a gift to Harvard.',
    checked: '2026-12-18',
  },
  {
    id: 'N-16', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Crimson reported that New told the Boston Globe she was unaware of Harvard’s bar on Epstein gifts when she accepted the 2016 donation and that she did not respond to the Crimson’s requests for comment; a spokesperson said in 2023 that her nonprofit regrets accepting the funding and later gave more than the amount received to a group working against sex trafficking.',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-poetry', 'crimson-2023-summers-wsj'],
    caveat: 'Her statement to the Globe is relayed by the Crimson; the Globe article in which it appeared was not read for this page.',
  },
  {
    id: 'N-17', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Crimson reported on 12 December 2025 that PBS had stopped airing “Poetry in America”, according to a PBS spokesperson; GBH said it severed ties with New in 2023, and her spokesperson said she chose in 2022 to move the show to Arizona PBS.',
    state: 'verified', grade: 'A2', sources: ['crimson-2025-poetry'],
    caveat: 'The accounts of GBH and of New’s spokesperson differ. The page gives both.',
    checked: '2026-12-18',
  },
  {
    id: 'N-18', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Crimson reported on 1 February 2026, from the Justice Department release, that Professor Lisa Randall’s contact with Epstein spanned nearly a decade and continued after 2008, and that documents indicate a brief visit to his island and a flight on his aircraft on 30 November 2014; she said she deeply regrets maintaining contact.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-randall'],
    caveat: 'The Crimson noted that her statement did not address the 2014 flight. No source checked records any finding or action by Harvard concerning her, or any accusation of wrongdoing.',
    checked: '2026-12-18',
  },
  {
    id: 'N-19', page: '/document-releases/', topic: 'Document releases',
    claim: 'The Crimson reported on 13 November 2025, from the House release, that Alan Dershowitz, Epstein’s former lawyer, exchanged messages with Epstein as late as spring 2019, largely forwarded articles; Dershowitz said their personal relationship ended after the 2007 plea agreement.',
    state: 'activity', grade: 'A2', sources: ['crimson-2025-dershowitz-emails'],
    caveat: 'He appears on the page only in his capacity as Epstein’s former lawyer. The Crimson has reported that he was never charged with wrongdoing related to Epstein. No source checked records any action by Harvard concerning him.',
    checked: '2026-12-18',
  },
  {
    id: 'N-20', page: '/document-releases/', topic: 'Document releases',
    claim: 'On 12 June 2026 the chair of the House Oversight Committee asked Dershowitz to sit for a transcribed interview; he said he was happy to appear, and on 18 July 2026 the Crimson reported that he said his attorneys had told him he could not legally testify and that the committee was seeking to reschedule.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-dershowitz-comer', 'crimson-2026-dershowitz-testimony'],
    caveat: 'The Crimson wrote that it was unclear what legal obligations stood in the way. The sources checked do not report that an interview has taken place.',
  },
  {
    id: 'N-22', page: '/document-releases/', topic: 'Document releases',
    claim: 'No source checked for the document-releases page reports that any authority has accused a current or former Harvard employee of wrongdoing in relation to Epstein’s crimes, or that Harvard has published findings from its 2025–26 review.',
    state: 'none', grade: 'A2', sources: ['globe-2026-spotlight', 'crimson-2026-house-testimony'],
    caveat: 'An absence in the sources checked, the latest of which are dated 12 June and 18 July 2026. It is not a statement that nothing exists.',
  },

  // ------------------------------------------------------------ Introduced donors
  {
    id: 'B-09', page: '/before-2008/', topic: 'Introduced donors',
    claim: 'The Crimson reported that in 1991 Epstein arranged a $2 million donation from Leslie Wexner for the construction of Harvard Hillel’s building, that Epstein did not contribute to that donation, and that he later separately donated $50,000 at a fundraising dinner.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hillel', 'crimson-2019-bacow-announce'],
    caveat: 'The $50,000 is undated, and the sources do not say whether it is counted in the review’s total.',
    checked: '2026-12-18',
  },
  {
    id: 'D-01', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'The Crimson reported, from Harvard’s 2020 report, that donors Epstein had introduced gave $7.5 million to support Martin Nowak’s work.',
    state: 'activity', grade: 'A2', sources: ['crimson-2020-report', 'bacow-2020', 'harvard-2020-report'],
    caveat: 'The figure is not in the General Counsel’s cover letter, which names neither the faculty member nor the donors. The Crimson gives no dates beyond saying the introductions came after 2008. Both donors told the review the gifts were their own decisions and their own money.',
  },
  {
    id: 'D-02', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'The Crimson reported, from Harvard’s 2020 report, that donors Epstein had introduced gave $2 million to support George Church’s work.',
    state: 'activity', grade: 'A2', sources: ['crimson-2020-report', 'bacow-2020', 'harvard-2020-report'],
    caveat: 'The figure is not in the General Counsel’s cover letter. No dates are given. This figure and the $7.5 million are stated separately in the source and are not added together on this site.',
  },
  {
    id: 'D-03', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'Both introduced donors told Harvard’s review that their gifts were their own independent decisions and were made with their own money, and the review did not find information to the contrary.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'hm-2020-report'],
    caveat: 'The cover letter does not name the donors.',
  },
  {
    id: 'D-04', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'Harvard Magazine reported that Harvard’s 2020 report details Epstein’s involvement in securing significant support from Leon and Debra Black.',
    state: 'activity', grade: 'A2', sources: ['hm-2020-report'],
    caveat: 'Harvard Magazine gives no amount and does not say which faculty member the support went to. The $7 million figure previously attributed here rested on a report that could not be read; it now appears only as an assertion of the congressional letter (D-07). The documents read contain no statement by Mr Black about gifts to Harvard.',
  },
  {
    id: 'D-06', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'Harvard Kennedy School’s announcement of the Debra and Leon Black Family Foundation’s 2018 gift of $7.5 million for military and veteran fellowships does not mention Epstein.',
    state: 'none', grade: 'A1', sources: ['hks-2018-black'],
    caveat: 'A statement of absence, and all that the announcement shows. This site found no source connecting the fellowship gift to Epstein. It is a different $7.5 million from the sum in D-01.',
    checked: '2026-12-18',
  },
  {
    id: 'D-07', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'A letter of 17 June 2026 from the ranking member of the House Judiciary Committee asserts that Epstein facilitated $7 million in donations from Leon Black between 2011 and 2015 and that Harvard’s development staff had full knowledge of his involvement and encouraged it.',
    state: 'intent', grade: 'A1', sources: ['raskin-2026'],
    caveat: 'An assertion, not a finding. The letter cites Harvard’s 2020 report; the figure and dates could not be checked against it. The General Counsel’s cover letter says development officers knew of Epstein’s continued involvement and “did not take steps to discourage these efforts”; “encouraged” is the letter’s word. A Harvard spokesperson referred to the University’s continuing review.',
  },
  {
    id: 'D-08', page: '/harvard-medical-school/', topic: 'Introduced donors',
    claim: 'A joint review of Harvard’s internal development database by the Crimson and Pablo Torre Finds Out reported that Harvard Medical School generated a $75 million “active” donor rating for Epstein in July 2012, placing his giving capacity between $50 million and $99.9 million.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hms-rating'],
    caveat: 'A capacity rating, not a gift or pledge. The records do not explain why it was generated and do not show any new gift accepted. One joint investigation. A Harvard spokesperson declined to comment on the records but gave a statement on the 2020 report’s scope.',
  },
  {
    id: 'D-09', page: '/harvard-medical-school/', topic: 'Introduced donors',
    claim: 'CNN reported, from released emails and public records, that in 2014 Epstein and George Church exchanged emails about an investment company that Epstein named “Georgarage” and that Epstein’s lawyer registered in Delaware; the Boston Globe wrote that the two “formed a biotech investment firm together in 2014”.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-donations', 'globe-2026-spotlight'],
    caveat: 'Church did not reply to CNN or respond to the Globe. CNN states he has not been accused of any wrongdoing in relation to Epstein’s crimes. Must travel with G-18. Moved from /donor-pathways/ to this page.',
  },
  {
    id: 'D-10', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'For one of the two introduced donors, Harvard’s review established that Epstein or his associates helped to facilitate the gift transactions.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'hm-2020-report'],
    caveat: 'The cover letter does not name the donor. It records that this donor told the review the gifts were an independent decision and made with the donor’s own money, and that the review found nothing to the contrary.',
  },
  {
    id: 'D-12', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'CNN reported that Harvard’s 2020 report concluded development staff were aware that Epstein was indirectly orchestrating millions of dollars in donations between 2010 and 2015 and continued to invite him to campus events.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-donations'],
    caveat: 'CNN’s description of the report. The dates 2010 to 2015 are not in the cover letter. CNN states that neither Martin Nowak nor George Church has been accused of any wrongdoing in relation to Epstein’s crimes.',
  },
  {
    id: 'D-13', page: '/donor-pathways/', topic: 'Introduced donors',
    claim: 'The Crimson reported, from emails released by the U.S. House of Representatives, that Elisa New accepted an unspecified amount of money from Leon Black in a gift that she wrote Epstein helped broker.',
    state: 'activity', grade: 'A2', sources: ['crimson-2025-review', 'crimson-2025-poetry'],
    caveat: 'The articles do not say whether the gift went to Harvard or to the nonprofit that produces her series. Professor New did not respond to the Crimson’s requests for comment, and neither did a University spokesperson.',
  },
  {
    id: 'G-18', page: '/harvard-medical-school/', topic: 'Introduced donors',
    claim: 'CNN found no evidence in the released files that Epstein ultimately invested in any of the three companies discussed for the investment company.',
    state: 'none', grade: 'A2', sources: ['cnn-2026-donations'],
    caveat: 'CNN’s statement about the released files. eGenesis said it received no funding from Georgarage or Epstein. Androcyte’s founder said he rejected Epstein’s proposal.',
  },
  {
    id: 'G-19', page: '/harvard-medical-school/', topic: 'Introduced donors',
    claim: 'The Crimson reported, from Harvard’s development database, that Harvard mailed Epstein annual endowment updates from December 2009 to November 2018, sent him campaign invitations in early 2013 and a campaign document in September 2014, and that the records do not show any new gift accepted from him.',
    state: 'activity', grade: 'A2', sources: ['crimson-2026-hms-rating'],
    caveat: 'One joint investigation.',
  },

  // ------------------------------------------------------------ Genetics
  {
    id: 'G-01', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'STAT reported, from interviews with lab members and emails it obtained, that in summer 2013 a push to prioritise Epstein’s Personal Genome Project sample set off a crisis in the Church lab and that internal pushback stopped any special treatment.',
    state: 'activity', grade: 'A2', sources: ['stat-2026-tissue'],
    caveat: 'Article read only in part. The visible text does not say who asked for priority and carries no response from George Church.',
  },
  {
    id: 'G-02', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'STAT reported that documents in the Justice Department release showed that cell lines containing Epstein’s DNA were created in 2013 as part of the Personal Genome Project; a STAT subheading says the whereabouts of the cells are a mystery.',
    state: 'activity', grade: 'A2', sources: ['stat-2026-mystery', 'stat-2026-tissue'],
    caveat: 'Both articles read only in part. One outlet.',
  },
  {
    id: 'G-03', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'A June 2014 invoice from Joseph Thakuria included an initial $2,000, $1,000 to sequence the exome and $1,000 to sequence fibroblasts, and Epstein’s staff sent a $2,000 cheque the same day.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-thakuria'],
    caveat: 'CNN reports the cheque in its own voice and Dr Thakuria confirmed it. CNN does not say whether results were delivered. CNN states he is not accused of any wrongdoing.',
  },
  {
    id: 'G-04', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'CNN reported that the full breadth of the projects on the invoice would have cost $193,400, including a $160,000 item called “The Venus Project”; CNN did not find a record of Epstein paying for them.',
    state: 'intent', grade: 'A2', sources: ['cnn-2026-thakuria'],
    caveat: 'CNN’s statement is about payment, not performance. Dr Thakuria said the Venus project had no funding and no research.',
  },
  {
    id: 'G-05', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'CNN reported that Joseph Thakuria was in 2014 a senior doctor at Massachusetts General Hospital, affiliated with a genomic studies project at Harvard Medical School, and a Harvard representative said he was not directly employed by Harvard or the Wyss Institute.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-thakuria'],
    caveat: 'CNN reports MGH has no record of approving him for the studies described; a spokesperson said he left in 2022. Not accused of any wrongdoing.',
  },
  {
    id: 'G-08', page: '/dna-genetics/', topic: 'Genetics',
    claim: 'SFGate reported that around summer 2017 Epstein’s former executive assistant attempted to order 30 23andMe kits, just over $6,000, for Sultan Ahmed bin Sulayem, that the company asked about the order, and that it cancelled the order around July 2017.',
    state: 'activity', grade: 'A2', sources: ['sfgate-2026-kits'],
    caveat: 'Stated purpose was ancestry gifts for co-workers. SFGate also reports the kits were flown to Dubai and does not reconcile that with the cancellation. Being sent or offered a kit implies nothing about the recipient. No comment from him is recorded.',
    checked: '2026-12-18',
  },
  {
    id: 'G-09', page: '/dna-genetics/', topic: 'Genetics',
    claim: 'STAT describes a New York Times report that Epstein hoped multiple women would be inseminated with his sperm; CNN wrote, without naming a source, that he “reportedly had discussions with scientists where he mulled using his own genes to seed a new human race”.',
    state: 'intent', grade: 'B2', sources: ['stat-2019-church', 'cnn-2026-thakuria'],
    caveat: 'Second-hand: the Times article has not yet been checked against the original. George Church told STAT he never heard anything about it. Neither source reports that anything was done.',
  },
  {
    id: 'G-10', page: '/dna-genetics/', topic: 'Genetics',
    claim: 'None of the sources read for the page reports a shared genetic database, a research output or an operating programme relating these items.',
    state: 'none', grade: 'A2', sources: ['cnn-2026-thakuria', 'sfgate-2026-kits'],
    caveat: 'A statement of absence across the sources read; the sources do not themselves address the question.',
  },
  {
    id: 'G-12', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'Joseph Thakuria told CNN that Epstein was enrolled in the Personal Genome Project as a research subject, and STAT reported that the released documents showed he had been a participant.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-thakuria', 'stat-2026-mystery'],
  },
  {
    id: 'G-13', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'CNN reported that in February 2014 Joseph Thakuria sent Epstein a proposal asking him to fund a private project to sequence his patients’ genomes.',
    state: 'intent', grade: 'A2', sources: ['cnn-2026-thakuria'],
    caveat: 'Dr Thakuria said early discussions about funding research “never materialized”.',
  },
  {
    id: 'G-14', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'CNN reported that emails between Thakuria, Epstein and his assistants continued until at least 2015 and that the assistants sought to follow up on the initial work.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-thakuria'],
    caveat: 'CNN does not say whether results were delivered.',
  },
  {
    id: 'G-15', page: '/dna-genetics/', topic: 'Genetics',
    claim: 'SFGate reported that in March 2017 Epstein’s former executive assistant ordered several 23andMe kits from Amazon with a note that they were “for Jeffrey to give as gifts”, and that it is unclear who received them.',
    state: 'activity', grade: 'A2', sources: ['sfgate-2026-kits'],
    caveat: 'No recipient is named in any source read.',
    checked: '2026-12-18',
  },
  {
    id: 'G-16', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'STAT reported that somebody appears to have altered the Personal Genome Project profile page believed to belong to Epstein to indicate that he gave consent on 31 January 2026.',
    state: 'activity', grade: 'A2', sources: ['stat-2026-mystery'],
    caveat: 'Both hedges are STAT’s. Article read only in part. One outlet.',
  },
  {
    id: 'G-17', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'Joseph Thakuria said in a statement to CNN that George Church introduced him to Epstein as a potential research subject for the Personal Genome Project.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-thakuria'],
    caveat: 'Dr Thakuria’s account. Church did not return CNN’s request for comment. CNN states Church has not been accused of any wrongdoing related to Epstein.',
  },
  {
    id: 'G-21', page: '/harvard-medical-school/', topic: 'Genetics',
    claim: 'STAT stated that Justice Department files show George Church received funding from Epstein or through his associates in the years immediately following 2013.',
    state: 'activity', grade: 'A2', sources: ['stat-2026-tissue', 'globe-2026-spotlight'],
    caveat: 'Must travel with what is known of his response: the article’s remainder, including any reply, could not be read; the Globe quotes his statement of regret to STAT; he did not respond to the Globe or CNN. No amounts are visible.',
  },

  // ------------------------------------------------------------ U.S. Virgin Islands
  {
    id: 'V-03', page: '/dna-genetics/', topic: 'U.S. Virgin Islands',
    claim: 'The Government of the Virgin Islands alleged that Southern Trust Company made fraudulent misrepresentations to the Economic Development Authority about its qualifications for tax benefits.',
    state: 'intent', grade: 'A1', sources: ['usvi-2022-settlement'],
    caveat: 'An allegation in a settled case, taken from the Government’s press release. No court ruled on it. The complaint itself has not been read.',
    checked: '2026-12-18',
  },
  {
    id: 'V-04', page: '/dna-genetics/', topic: 'U.S. Virgin Islands',
    claim: 'The settlement announced on 30 November 2022 provides for $105 million in cash plus half the proceeds of the sale of Little St. James, and the release says it will also return more than $80 million in tax benefits.',
    state: 'verified', grade: 'A1', sources: ['usvi-2022-settlement'],
    caveat: 'The release does not itemise the $80 million separately from the $105 million. It records no admission of liability and no statement from the defendants.',
    checked: '2026-12-18',
  },

  // ------------------------------------------------------------ MIT
  {
    id: 'M-01', page: '/donor-pathways/', topic: 'MIT',
    claim: 'MIT’s 2020 review found that Epstein made ten gifts to MIT totalling $850,000 between 2002 and 2017, the earliest being $100,000 in 2002.',
    state: 'verified', grade: 'A1', sources: ['mit-2020-report', 'techreview-2020-mit'],
    caveat: 'Read from MIT’s news release about the Goodwin Procter report, not from the report itself.',
  },
  {
    id: 'M-02', page: '/donor-pathways/', topic: 'MIT',
    claim: 'Nine of the ten gifts were made after the 2008 conviction; they included $525,000 to the Media Lab and $225,000 to Seth Lloyd.',
    state: 'verified', grade: 'A1', sources: ['mit-2020-report'],
  },
  {
    id: 'M-03', page: '/donor-pathways/', topic: 'MIT',
    claim: 'Three MIT vice presidents learned in 2013 of Epstein’s donations to the Media Lab and of his status as a convicted sex offender, and approved later gifts under an informal framework that kept them relatively small and unpublicized.',
    state: 'verified', grade: 'A1', sources: ['mit-2020-report', 'techreview-2020-mit'],
    caveat: 'The review found the three acted in good faith and that MIT then had no policy on controversial gifts (see M-07).',
  },
  {
    id: 'M-04', page: '/donor-pathways/', topic: 'MIT',
    claim: 'Epstein visited MIT nine times between 2013 and 2017; the review found the visits were unknown to MIT’s senior leadership and were driven by the Media Lab’s director or by Seth Lloyd.',
    state: 'verified', grade: 'A1', sources: ['mit-2020-report', 'techreview-2020-mit'],
  },
  {
    id: 'M-05', page: '/donor-pathways/', topic: 'MIT',
    claim: 'Joi Ito resigned as director of the Media Lab on 7 September 2019; Seth Lloyd was placed on paid administrative leave in January 2020 and in December 2020 was given five years of disciplinary restrictions and required to undergo professional-conduct training before resuming teaching.',
    state: 'verified', grade: 'A1', sources: ['mit-2020-report', 'mit-2020-lloyd'],
    caveat: 'Mr Ito, Professor Lloyd and MIT’s president apologised to survivors and pledged matching donations. The Provost wrote that Professor Lloyd understands and accepts that the outcome should be shared openly.',
  },
  {
    id: 'M-06', page: '/donor-pathways/', topic: 'MIT',
    claim: 'In February 2026 MIT’s student newspaper reported that released emails “appear to contradict” a 2020 statement that Bill Gates’s giving to MIT was independent of Epstein and “appeared to confirm” Epstein’s involvement in a $5 million gift from Leon Black’s family foundation, a question the 2020 review had left unresolved.',
    state: 'activity', grade: 'A2', sources: ['tech-2026-mit'],
    caveat: 'The Tech’s hedges are kept. It records no new comment from Mr Gates, Mr Black or MIT. It relays a 2020 statement by Mr Black’s spokesperson that no one from the investigation contacted him. It does not report that the money was Epstein’s.',
    checked: '2026-12-18',
  },
  {
    id: 'M-07', page: '/donor-pathways/', topic: 'MIT',
    claim: 'MIT’s 2020 review found that no senior team member violated any law, breached any MIT policy or acted for personal gain in connection with Epstein’s donations, and that certain senior team members made significant mistakes of judgment in accepting them.',
    state: 'verified', grade: 'A1', sources: ['mit-2020-report', 'techreview-2020-mit'],
    caveat: 'The review also concluded that MIT’s president was not aware of the donations and had no role in approving them.',
  },
  {
    id: 'M-08', page: '/donor-pathways/', topic: 'MIT',
    claim: 'MIT’s 2020 review found no evidence that gifts to the Media Lab from Bill Gates or Leon Black were Epstein’s money.',
    state: 'none', grade: 'A1', sources: ['mit-2020-report', 'techreview-2020-mit'],
    caveat: 'A finding of no evidence, made in 2020. Epstein had claimed in 2014 to have arranged the gifts. 2026 reporting concerns who helped arrange them, not whose money it was (see M-06).',
  },
  {
    id: 'M-09', page: '/donor-pathways/', topic: 'MIT',
    claim: 'A majority of an MIT faculty panel found that Seth Lloyd violated MIT’s conflict of interest and faculty misconduct policies in connection with Epstein’s 2012 donations; a minority could not conclude either way, and the full panel found no violation over the 2005–2006 gift or the 2017 donation.',
    state: 'verified', grade: 'A1', sources: ['mit-2020-lloyd'],
    caveat: 'The panel did not find that he tried to circumvent MIT’s vetting process or sought to conceal the donor’s name.',
    checked: '2026-12-18',
  },

  // ------------------------------------------------------------ Campus safety
  {
    id: 'S-01', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'In December 2014 the federal Office for Civil Rights found Harvard Law School in violation of Title IX, and a resolution agreement was reached.',
    state: 'verified', grade: 'A2', sources: ['crimson-2014-ocr', 'ocr-2014-letter', 'ocr-2014-agreement'],
    caveat: 'Checked against the Crimson’s report. The findings letter and agreement themselves could not be opened.',
  },
  {
    id: 'S-02', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'In February 2018 the Crimson reported three open federal Title IX inquiries into Harvard, the earliest begun in 2014.',
    state: 'activity', grade: 'A2', sources: ['crimson-2018-college-ocr'],
    caveat: 'Investigations of allegations, not findings. No public record of their resolution was located.',
    checked: '2026-12-18',
  },
  {
    id: 'S-03', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'In the 2015 survey, 16 percent of female seniors in Harvard College reported nonconsensual completed or attempted penetration, and 31.2 percent when nonconsensual touching is included.',
    state: 'verified', grade: 'A2', sources: ['hm-2015-aau'],
    caveat: 'Female seniors only; contact involving physical force or incapacitation. Not comparable like-for-like with 2019.',
  },
  {
    id: 'S-04', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'In the 2019 survey, roughly 33 percent of all undergraduate women surveyed reported some form of nonconsensual sexual contact.',
    state: 'verified', grade: 'A2', sources: ['crimson-2019-aau'],
    caveat: 'Overall response rate 36.1 percent.',
    checked: '2026-12-18',
  },
  {
    id: 'S-05', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'Harvard reported a statistically significant decline in its 2024 survey and described prevalence as still “alarmingly high.”',
    state: 'verified', grade: 'A1', sources: ['harvard-2024-hesma'],
  },
  {
    id: 'S-06', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'On 9 May 2019 Harvard announced a finding that Jorge Domínguez “engaged in unwelcome sexual conduct toward several individuals, on multiple occasions over a period spanning nearly four decades,” and removed his emeritus status.',
    state: 'verified', grade: 'A2', sources: ['hm-2019-dominguez'],
    caveat: 'The sources checked record no response from him.',
    checked: '2026-12-18',
  },
  {
    id: 'S-07', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'Releasing the External Review Committee’s report in February 2021, Harvard’s president accepted its recommendations and apologised for the University’s failure to enforce a 1983 sanction; the Crimson reported that the review found a “permissive culture regarding sexual harassment.”',
    state: 'verified', grade: 'A2', sources: ['erc-2021', 'crimson-2022-recs'],
    caveat: 'The committee’s report itself has not been checked; this rests on the president’s letter and the Crimson’s account.',
  },
  {
    id: 'S-08', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'In March 2022 the Crimson reported that three of the committee’s recommendations had not been fulfilled.',
    state: 'activity', grade: 'A2', sources: ['crimson-2022-recs'],
    caveat: 'The Crimson’s assessment. The provost said Harvard was working on all of them.',
    checked: '2026-12-18',
  },
  {
    id: 'S-09', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'On 10 July 2019 the Dean of the Faculty of Arts and Sciences wrote that Harvard’s Office for Dispute Resolution had concluded that Roland Fryer “engaged in unwelcome sexual conduct toward several individuals, resulting in the creation of a hostile work environment”; he was placed on administrative leave for two years and his lab was closed.',
    state: 'verified', grade: 'A1', sources: ['gay-2019-fryer', 'hm-2019-fryer'],
    caveat: 'An institutional finding. In 2021 he apologised for “insensitive and inappropriate comments.”',
    checked: '2026-12-18',
  },
  {
    id: 'S-10', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'Roland Fryer returned to teaching and research in July 2021, barred from advisory or supervisory roles for two years.',
    state: 'verified', grade: 'A2', sources: ['crimson-2021-fryer'],
    checked: '2026-12-18',
  },
  {
    id: 'S-11', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'On 20 January 2022 Harvard sanctioned John Comaroff, including unpaid leave for the spring semester, after reviews found verbal conduct violating its policies. He said: “I categorically deny all the accusations against me”.',
    state: 'verified', grade: 'A1', sources: ['harvard-2022-statement', 'crimson-2022-comaroff'],
    caveat: 'The finding concerned verbal conduct; the allegations made were broader.',
  },
  {
    id: 'S-12', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'In August 2024 three graduate students who had sued the University over its handling of the allegations settled, and the case was dismissed with prejudice by agreement.',
    state: 'verified', grade: 'A2', sources: ['crimson-2024-comaroff-suit', 'harvard-2022-statement'],
    caveat: 'Settlement terms undisclosed. John Comaroff was not a party. The suit’s claims were allegations, which Harvard said in 2022 it disputed. The Crimson reported that Harvard did not immediately respond to its request for comment and that Comaroff’s attorney declined to comment.',
  },
  {
    id: 'S-13', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'John Comaroff retired on 30 June 2024 without emeritus status.',
    state: 'verified', grade: 'A2', sources: ['crimson-2024-comaroff-retires'],
    caveat: 'He said the allegations had no bearing on his decision to retire.',
  },
  {
    id: 'S-14', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'No source reviewed documents an assault or harassment complaint at Harvard arising from Epstein’s campus visits.',
    state: 'none', grade: 'A1', sources: ['harvard-2020-report'],
    caveat: 'A statement of absence across the sources reviewed.',
  },

  // ------------------------------------------------------------ Law
  {
    id: 'B-19', page: '/before-2008/', topic: 'Law',
    claim: 'Epstein was arrested in 2006 and convicted in 2008; the Crimson’s account of the report gives the charges as one count of solicitation of prostitution and one count of solicitation of prostitution with a minor under 18, and Harvard’s president dated the guilty plea to June 2008.',
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'crimson-2020-report', 'harvard-2019-bacow'],
    caveat: 'Taken from Harvard’s and the Crimson’s descriptions; the Florida court record was not checked. The Crimson dates the arrest to September 2006.',
  },
  {
    id: 'L-01', page: '/dna-genetics/', topic: 'Law',
    claim: 'Title II of GINA makes it an unlawful employment practice for an employer to discriminate against an employee because of genetic information, or to request, require or purchase genetic information about an employee or family member, subject to listed exceptions.',
    state: 'verified', grade: 'A1', sources: ['gina-statute'],
    caveat: 'The copy read omits Title I (health insurance) and defines “employer” by reference to Title VII; the fifteen-employee figure is not in it.',
    checked: '2026-12-18',
  },
  {
    id: 'L-02', page: '/dna-genetics/', topic: 'Law',
    claim: 'The statute text read does not mention life, disability or long-term-care insurance.',
    state: 'none', grade: 'A1', sources: ['gina-statute'],
    caveat: 'A statement of absence from a copy that omits Title I. The earlier claim that the Act “does not reach” those kinds of insurance rested on a fact sheet not yet checked and is marked as not yet checked on the page.',
    checked: '2026-12-18',
  },
  {
    id: 'L-03', page: '/dna-genetics/', topic: 'Law',
    claim: 'None of the sources read for the page alleges a violation of GINA in connection with this material.',
    state: 'none', grade: 'A2', sources: ['cnn-2026-thakuria', 'sfgate-2026-kits'],
    caveat: 'A statement of absence across the sources read; no source addresses GINA.',
  },
];
