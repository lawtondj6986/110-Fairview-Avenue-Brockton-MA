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
  },
  {
    id: 'G-20', page: '/harvard-medical-school/', topic: 'Funding',
    claim: 'The Crimson reported that, according to Harvard’s 2020 review, a donor Epstein had introduced gave $2 million to support George Church’s work and that the review did not find evidence that Epstein “directed” the donation.',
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
    claim: 'The report states that before 2017 Professor Nowak had authorised the Program to give Epstein and his assistants proximity cards, and that the Program also gave them the keypad code and a key to an individual office; it said this appeared to circumvent rules limiting access to Harvard space.',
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
    caveat: 'Two outlets, two units (documents; appearances). Neither gives a number of distinct messages or describes content. Professor Nowak did not respond to Inside Higher Ed’s request for comment.',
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
  },
  {
    id: 'A-12', page: '/program-for-evolutionary-dynamics/', topic: 'Access',
    claim: 'CNN reported that a will dated 8 August 2019 left Professor Nowak $5 million; the Boston Globe reported that he said the bequest came as a surprise and that he has received no payment.',
    state: 'activity', grade: 'A2', sources: ['cnn-2026-donations', 'globe-2026-spotlight'],
    caveat: 'A bequest is not a payment. CNN states that Professor Nowak has not been accused of any wrongdoing in relation to Epstein’s crimes.',
  },

  // ------------------------------------------------------------ Institutional response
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
  },
  {
    id: 'R-04', page: '/program-for-evolutionary-dynamics/', topic: 'Institutional response',
    claim: 'The Crimson reported in May 2023 that a department chair had confirmed that Professor Nowak’s advising and research privileges were restored in March 2023; the Crimson later reported that the underlying findings were not overturned.',
    state: 'activity', grade: 'A2', sources: ['crimson-2023-nowak', 'crimson-2026-nowak-academy', 'hm-2026-nowak'],
    caveat: 'Rests on a department chair’s recollection; no University announcement was found, and the sources do not say who made the decision. Harvard and Professor Nowak declined to comment.',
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


  // ------------------------------------------------------------ Introduced donors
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
    state: 'verified', grade: 'A1', sources: ['bacow-2020', 'hm-2020-report', 'crimson-2020-report'],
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
    caveat: 'Church did not reply to CNN or respond to the Globe. CNN states he has not been accused of wrongdoing. Must travel with G-18. Moved from /donor-pathways/ to this page.',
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
    claim: 'The same invoice priced further projects to a total of $193,400, including a $160,000 item called “The Venus Project”; CNN did not find a record of Epstein paying for them.',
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
  },
  {
    id: 'G-09', page: '/dna-genetics/', topic: 'Genetics',
    claim: 'STAT and CNN describe a 2019 New York Times report that Epstein hoped multiple women would be inseminated with his sperm.',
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
  },
  {
    id: 'V-04', page: '/dna-genetics/', topic: 'U.S. Virgin Islands',
    claim: 'The settlement announced on 30 November 2022 provides for $105 million in cash plus half the proceeds of the sale of Little St. James, and the release says it will also return more than $80 million in tax benefits.',
    state: 'verified', grade: 'A1', sources: ['usvi-2022-settlement'],
    caveat: 'The release does not itemise the $80 million separately from the $105 million. It records no admission of liability and no statement from the defendants.',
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
  },
  {
    id: 'S-09', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'On 10 July 2019 the Dean of the Faculty of Arts and Sciences wrote that Harvard’s Office for Dispute Resolution had concluded that Roland Fryer “engaged in unwelcome sexual conduct toward several individuals, resulting in the creation of a hostile work environment”; he was placed on administrative leave for two years and his lab was closed.',
    state: 'verified', grade: 'A1', sources: ['gay-2019-fryer', 'hm-2019-fryer'],
    caveat: 'An institutional finding. In 2021 he apologised for “insensitive and inappropriate comments.”',
  },
  {
    id: 'S-10', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'Roland Fryer returned to teaching and research in July 2021, barred from advisory or supervisory roles for two years.',
    state: 'verified', grade: 'A2', sources: ['crimson-2021-fryer'],
  },
  {
    id: 'S-11', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'On 20 January 2022 Harvard sanctioned John Comaroff, including unpaid leave for the spring semester, after reviews found verbal conduct violating its policies. He said: “I categorically deny all the accusations against me.”',
    state: 'verified', grade: 'A1', sources: ['harvard-2022-statement', 'crimson-2022-comaroff'],
    caveat: 'The finding concerned verbal conduct; the allegations made were broader.',
  },
  {
    id: 'S-12', page: '/campus-safety/', topic: 'Campus safety',
    claim: 'In August 2024 three graduate students who had sued the University over its handling of the allegations settled, and the case was dismissed with prejudice by agreement.',
    state: 'verified', grade: 'A2', sources: ['crimson-2024-comaroff-suit'],
    caveat: 'Settlement terms undisclosed. John Comaroff was not a party. The suit’s claims were allegations; Harvard disputed them.',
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
    id: 'L-01', page: '/dna-genetics/', topic: 'Law',
    claim: 'Title II of GINA makes it an unlawful employment practice for an employer to discriminate against an employee because of genetic information, or to request, require or purchase genetic information about an employee or family member, subject to listed exceptions.',
    state: 'verified', grade: 'A1', sources: ['gina-statute'],
    caveat: 'The copy read omits Title I (health insurance) and defines “employer” by reference to Title VII; the fifteen-employee figure is not in it.',
  },
  {
    id: 'L-02', page: '/dna-genetics/', topic: 'Law',
    claim: 'The statute text read does not mention life, disability or long-term-care insurance.',
    state: 'none', grade: 'A1', sources: ['gina-statute'],
    caveat: 'A statement of absence from a copy that omits Title I. The earlier claim that the Act “does not reach” those kinds of insurance rested on a fact sheet not yet checked and is marked as not yet checked on the page.',
  },
  {
    id: 'L-03', page: '/dna-genetics/', topic: 'Law',
    claim: 'None of the sources read for the page alleges a violation of GINA in connection with this material.',
    state: 'none', grade: 'A2', sources: ['cnn-2026-thakuria', 'sfgate-2026-kits'],
    caveat: 'A statement of absence across the sources read; no source addresses GINA.',
  },
];
