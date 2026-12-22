/**
 * Index of people and bodies named on the site.
 *
 * Purpose: fairness. For each name it states, in one place, why the name
 * appears, the strongest thing the cited record says, and what the record does
 * not say. Entries add nothing beyond the claim ledger; `claims` lists the
 * ledger rows each entry rests on.
 *
 * `role` describes why the name appears:
 *   subject      the person the record is about
 *   faculty      a faculty member or researcher whose conduct an institution reviewed or reported on
 *   donor        a donor named in an institutional report or established reporting
 *   staff        an employee or associate who appears as the author or handler of a document
 *   recipient    someone named only as the recipient of a gift or message
 *   source       someone whose account is relayed
 *   institution  an organisation
 */
export interface Named {
  name: string;
  sort: string;
  role: 'subject' | 'faculty' | 'donor' | 'staff' | 'recipient' | 'source' | 'institution';
  why: string;
  recordSays: string;
  recordDoesNotSay: string;
  response?: string;
  claims: string[];
  pages: string[];
}

export const roleLabels: Record<Named['role'], string> = {
  subject: 'Subject of the record',
  faculty: 'Faculty or researcher',
  donor: 'Donor',
  staff: 'Staff or associate',
  recipient: 'Named only as a recipient',
  source: 'Relayed account',
  institution: 'Institution',
};

export const named: Named[] = [
  {
    name: 'Jeffrey Epstein', sort: 'Epstein', role: 'subject',
    why: 'The donor whose gifts, introductions and campus access are the subject of the institutional reviews summarised here.',
    recordSays: 'Convicted in Florida in 2008. Harvard’s review counted $9,179,000 in gifts from him, made between 1998 and 2007, and found that he kept access to one research program’s offices until 2018. Died in August 2019.',
    recordDoesNotSay: 'The site makes no claim about his conduct beyond what the cited institutional reports, filings and reporting state.',
    claims: ['F-01', 'F-02', 'F-03', 'A-01', 'A-02'], pages: ['/program-for-evolutionary-dynamics/', '/donor-pathways/', '/dna-genetics/', '/before-2008/', '/harvard-reviews/'],
  },
  {
    name: 'Martin A. Nowak', sort: 'Nowak', role: 'subject',
    why: 'Director of the Program for Evolutionary Dynamics; subject of the 2020 review’s referral and of a 2026 investigation (pointer only on this page).',
    recordSays: 'In March 2021 the Faculty of Arts and Sciences found that his actions violated several Faculty and Harvard policies, including on professional conduct, campus access and requests for endorsements, and imposed two-year restrictions. The Crimson reported that these were lifted in March 2023 and that the findings were not overturned. He was placed on paid leave again on 25 February 2026 pending a formal investigation; a Crimson article of 9 October 2026 described the leave as “pending an investigation into his Epstein ties” and reported no outcome. The Crimson reported in September 2025 that he was listed in the table of contents of a 2003 birthday album for Epstein released by the House Oversight Committee.',
    recordDoesNotSay: 'Harvard Magazine states that he is not accused of committing any crimes; CNN states that he has not been accused of any wrongdoing in relation to Epstein’s crimes. The 2026 investigation is into whether policies were violated; no outcome is reported in the sources read. We found no published finding on research misconduct. Contributing to a birthday album in 2003 is not evidence of wrongdoing; the site does not describe the entry.',
    response: 'Did not respond to the Crimson’s requests for comment in May 2020, March 2021, September 2025, February 2026 and April 2026; declined to comment in May 2023; did not reply to CNN or Inside Higher Ed. In a statement to the Boston Globe on 25 February 2026 he wrote: “I had no knowledge of his crimes. I was urged to cultivate Mr. Epstein to continue his financial support of academic endeavors.” The Globe reported that he said a $5 million bequest came as a surprise and that he has received no payment. CNN reported that he expressed regret for helping develop the relationship between Harvard and Epstein.',
    claims: ['F-02', 'F-04', 'F-09', 'A-02', 'A-03', 'A-04', 'A-07', 'A-11', 'A-12', 'R-02', 'R-03', 'R-04', 'R-06', 'R-07', 'R-08', 'R-10', 'R-11', 'H-18', 'H-27', 'N-23', 'B-03'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/', '/before-2008/', '/document-releases/'],
  },
  {
    name: 'George M. Church', sort: 'Church', role: 'faculty',
    why: 'Professor at Harvard Medical School who leads the Personal Genome Project; outlets report his own documented dealings with Epstein.',
    recordSays: 'STAT reports a 2005 to 2007 donation to his lab and his 2019 apology. The Crimson reports that Harvard’s review recorded $2 million for his work from donors Epstein introduced, with no evidence Epstein directed the donations. CNN reports 2014 emails about an investment company and found no evidence of any investment. STAT reports a 2013 dispute over Epstein’s sample in his lab. The Crimson, relaying Bloomberg News, reports that an itemised budget found in Epstein’s email, described alongside a 2006 email about funding the project, showed plans to spend $1 million on the Personal Genome Project.',
    recordDoesNotSay: 'CNN states he has not been accused of any wrongdoing related to Epstein. The sources read report no finding by Harvard about him, do not say who asked for the 2013 sample to be prioritised, and do not give the amount of the 2005 to 2007 donation. No source read reports that the $1 million in that budget was paid.',
    response: 'In 2019 he told STAT: “I certainly apologize for my poor awareness and judgment.” The Globe quotes him telling STAT in 2026: “I felt he had served his time, and that was bad judgment.” STAT reported in February 2026, in an excerpt published by the Globe, that he verified the details of the 2013 incident and “clarified that he had not personally pushed for Epstein to receive any special treatment within his study”. Of the staff who objected he said: “I made a decision that was contrary to their particular points of view. And in retrospect they were right.” He also said: “Multiple people were telling me various things that were mildly contradictory and I made the wrong call”. He did not return CNN’s requests for comment or respond to the Globe’s questions, and the Crimson wrote in September 2025 that he did not respond to its requests for comment. Anything further in the two 2026 STAT articles is in the part that could not be read.',
    claims: ['F-06', 'R-09', 'D-09', 'G-01', 'G-02', 'G-17', 'G-18', 'G-20', 'G-21', 'G-22', 'G-23', 'G-24', 'G-25', 'B-08'], pages: ['/harvard-medical-school/', '/dna-genetics/', '/harvard-reviews/', '/before-2008/'],
  },
  {
    name: 'Joseph Thakuria', sort: 'Thakuria', role: 'faculty',
    why: 'Physician who sent Epstein the February 2014 proposal and June 2014 invoice reported by CNN.',
    recordSays: 'CNN reports he was a senior doctor at Massachusetts General Hospital affiliated with a genomic studies project at Harvard Medical School, sent an invoice with an initial $2,000 for sequencing that Epstein’s staff paid, and that the full breadth of the projects on the invoice would have cost $193,400; CNN found no record of payment beyond the $2,000.',
    recordDoesNotSay: 'CNN states he is not accused of any wrongdoing. A Harvard representative said he was not directly employed by Harvard or the Wyss Institute. CNN does not say whether results were delivered or further work was done.',
    response: 'He told CNN: “I was a physician-researcher and he [Epstein] was a research subject.” He added: “We also had early discussions about his potentially funding research, but that never materialized.” And: “I feel terrible about what his victims went through, and I regret at that time not knowing more about his background and the extent of his crimes.” Of the Venus project: “There was no funding, and no research.”',
    claims: ['G-03', 'G-04', 'G-05', 'G-12', 'G-13', 'G-14', 'G-17'], pages: ['/harvard-medical-school/', '/dna-genetics/'],
  },
  {
    name: 'Leon Black', sort: 'Black', role: 'donor',
    why: 'Co-founder of Apollo Global Management, named in Harvard Magazine’s account of Harvard’s 2020 report and in MIT’s 2020 news release.',
    recordSays: 'Harvard Magazine reported that Harvard’s report details Epstein’s involvement in securing significant support from Leon and Debra Black. A congressional letter asserts that Epstein facilitated $7 million in donations from him between 2011 and 2015. The Crimson reported a gift to Elisa New that she wrote Epstein helped broker. The Tech reported emails that “appeared to confirm” Epstein’s involvement in a $5 million gift to MIT. A Crimson article of 1 December 2025 states in its own words that a gift from him brokered by Epstein funded Professor New’s work. CNN and the Associated Press reported that the House of Representatives held him in contempt of Congress on 16 September 2026 for not complying with House Oversight Committee subpoenas, and that he is suing the committee. The Crimson reported in September 2026 that Harvard’s tax filings show an investment with Apollo.',
    recordDoesNotSay: 'No document read says any of the money was Epstein’s. Harvard’s review found nothing contrary to the donors’ account that the gifts were their own decisions and their own money, and MIT’s review found no evidence that his gift was Epstein’s money. The Kennedy School’s announcement of his family foundation’s 2018 fellowship gift does not mention Epstein. The $7 million figure is an assertion in a letter and could not be checked against Harvard’s report. The contempt action concerns compliance with subpoenas; it is not a finding about his dealings with Epstein or with Harvard, and the articles that report it do not mention Harvard. No decision by the Justice Department is recorded.',
    response: 'The documents read contain no statement by Mr Black about gifts to Harvard. The General Counsel’s letter, which does not name the donors, records that both told the review their gifts were independent decisions made with their own money. The Tech relays a 2020 statement by his spokesperson that “no one from the investigation” at MIT contacted him and that suggestions he did not cooperate were “categorically false.” On the contempt action, his lawyers said in September 2026: “This an outrageous action that ignores the facts and the truth about Mr. Black,” and that he “had no knowledge of any of Epstein’s heinous conduct”; the passage of their statement that concerns him is quoted on the document releases page.',
    claims: ['D-04', 'D-06', 'D-07', 'D-13', 'D-14', 'M-06', 'M-08', 'N-27'], pages: ['/donor-pathways/', '/comparison/', '/document-releases/'],
  },
  {
    name: 'Lesley Groff', sort: 'Groff', role: 'staff',
    why: 'Assistant who placed a bulk order for consumer DNA test kits in summer 2017.',
    recordSays: 'Reporting describes her correspondence with the company’s customer support about the order.',
    recordDoesNotSay: 'The correspondence concerns purchasing and shipping. It does not describe any use of the kits.',
    claims: ['G-08'], pages: ['/dna-genetics/'],
  },
  {
    name: 'Sultan Ahmed bin Sulayem', sort: 'bin Sulayem', role: 'recipient',
    why: 'The person for whom a 2017 order of consumer test kits was attempted, as SFGate reports.',
    recordSays: 'SFGate reports that Epstein’s assistant attempted to order 30 23andMe kits for him, that the stated purpose was ancestry gifts for his co-workers, and that 23andMe cancelled the order around July 2017.',
    recordDoesNotSay: 'He appears only as the person for whom the order was placed. Being sent or offered a consumer test kit implies nothing about the recipient. No research purpose is described.',
    response: 'The sources checked record no response from him; SFGate does not say whether he was asked.',
    claims: ['G-08'], pages: ['/dna-genetics/'],
  },
  {
    name: 'Jaron Lanier', sort: 'Lanier', role: 'source',
    why: 'Author whose account of a conversation is relayed in a 2019 newspaper report.',
    recordSays: 'He described what a third person told him at a dinner.',
    recordDoesNotSay: 'He did not hear the account from Epstein, and the newspaper reported no evidence that the idea was acted on. He appears only as a source.',
    claims: ['G-09'], pages: ['/dna-genetics/'],
  },
  {
    name: 'Joi Ito', sort: 'Ito', role: 'faculty',
    why: 'Director of the MIT Media Lab during the period covered by MIT’s 2020 review.',
    recordSays: 'MIT’s news release says the review found that Epstein’s nine campus visits and all his gifts after the conviction were driven by Mr Ito or by Seth Lloyd, and that the Media Lab received $525,000. He resigned as director on 7 September 2019.',
    recordDoesNotSay: 'The review found that, because MIT had no policy on controversial donors, accepting the gifts could not be judged a policy violation.',
    response: 'MIT’s release records that he apologised to the survivors of Epstein’s abuse and pledged to donate an amount matching his Epstein funding.',
    claims: ['M-02', 'M-04', 'M-05'], pages: ['/donor-pathways/', '/comparison/'],
  },
  {
    name: 'Seth Lloyd', sort: 'Lloyd', role: 'faculty',
    why: 'MIT professor of mechanical engineering who received gifts from Epstein.',
    recordSays: 'MIT’s review recorded $225,000 in gifts after the conviction and concluded that he purposefully did not alert MIT to Epstein’s criminal record in 2012. A majority of a faculty panel found two policy violations over the 2012 gifts. In December 2020 the Provost imposed five years of restrictions and required professional-conduct training before he resumed teaching.',
    recordDoesNotSay: 'A minority of the panel could not conclude either way. The full panel found no violation over the 2005–2006 gift or the 2017 donation, and did not find that he tried to circumvent vetting or conceal the donor’s name.',
    response: 'MIT’s release records that he apologised to the survivors of Epstein’s abuse and pledged to donate an amount matching his Epstein funding. The Provost wrote that he “understands and accepts that the outcome of this disciplinary process should be shared openly.” He disputed the Goodwin Procter report’s finding in a post of 16 January 2020, as The Tech and Inside Higher Ed reported it: the accusation that he hid Epstein’s identity from MIT was “completely false”, and “I never hid the identity of Epstein as the donor prior to the donation being accepted.” He wrote that the accusation that he accepted money from Epstein “is true and I stand by my previous apology for this lapse of judgment”. The investigating lawyers replied that they were “fully confident” in the report’s findings.',
    claims: ['M-02', 'M-04', 'M-05', 'M-09', 'M-10'], pages: ['/donor-pathways/', '/comparison/'],
  },
  {
    name: 'Jorge Domínguez', sort: 'Domínguez', role: 'faculty',
    why: 'Former Harvard government professor whose case led to an external review of how the University handles sexual harassment.',
    recordSays: 'On 9 May 2019 Harvard announced a finding that he “engaged in unwelcome sexual conduct toward several individuals, on multiple occasions over a period spanning nearly four decades.” His emeritus status was removed and he was disinvited from the campus.',
    recordDoesNotSay: 'The sources checked for this site record no response from him. One will be added if found.',
    claims: ['S-06', 'S-07'], pages: ['/campus-safety/'],
  },
  {
    name: 'Roland Fryer', sort: 'Fryer', role: 'faculty',
    why: 'Harvard economics professor sanctioned in 2019.',
    recordSays: 'In July 2019 the Dean wrote that Harvard’s Office for Dispute Resolution had concluded that he engaged in unwelcome sexual conduct toward several individuals, creating a hostile work environment. He was placed on administrative leave for two years and his lab was closed. He returned in July 2021 under conditions.',
    recordDoesNotSay: 'The Dean’s letter does not say whether the leave was paid. A separate complaint to a state commission was withdrawn.',
    response: 'In 2021 he wrote: “I apologize for the insensitive and inappropriate comments that led to my suspension, which I regret deeply.”',
    claims: ['S-09', 'S-10'], pages: ['/campus-safety/'],
  },
  {
    name: 'John Comaroff', sort: 'Comaroff', role: 'faculty',
    why: 'Former Harvard professor placed on unpaid leave in 2022.',
    recordSays: 'Harvard said reviews found that he engaged in verbal conduct violating its sexual harassment and professional conduct policies, and sanctioned him in January 2022. He retired on 30 June 2024 without emeritus status.',
    recordDoesNotSay: 'He was not a party to the lawsuit brought against the University by three graduate students, which was settled in August 2024. The finding concerned verbal conduct; the allegations made were broader.',
    response: 'He said: “I categorically deny all the accusations against me and object strongly to the University’s failure to accord me a fair process.”',
    claims: ['S-11', 'S-12', 'S-13'], pages: ['/campus-safety/'],
  },
  {
    name: 'Harvard University', sort: 'Harvard', role: 'institution',
    why: 'The institution whose public record this site reviews.',
    recordSays: 'Published a review of Epstein’s connections in 2020, sanctioned a faculty member and closed a program in 2021, and opened a second review in 2025 that it widened in 2026.',
    recordDoesNotSay: 'No findings from the second review had been published when the pages were last reviewed.',
    claims: ['F-03', 'R-02', 'R-03', 'R-05'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-medical-school/', '/donor-pathways/', '/campus-safety/'],
  },
  {
    name: 'Massachusetts Institute of Technology', sort: 'Massachusetts Institute of Technology', role: 'institution',
    why: 'Compared with Harvard on the donor pathways and comparison pages.',
    recordSays: 'Its 2020 review found ten gifts from Epstein totalling $850,000, nine after his conviction, and nine campus visits. The Tech reported that its president said on 11 February 2026 that the administration was not then running an internal investigation into the files released in 2026.',
    recordDoesNotSay: 'The review found that no senior team member violated any law or MIT policy, and that MIT’s president was not aware of the donations. The sources read report no decision by MIT, after February 2026, on whether to open a new review.',
    response: 'An MIT spokesperson told The Tech in February 2026 that the Prajnopaya Institute, which received a $50,000 donation from an Epstein-funded nonprofit in 2017, is not an “MIT entity”.',
    claims: ['M-01', 'M-02', 'M-03', 'M-04', 'M-07', 'M-11', 'M-12', 'M-13'], pages: ['/donor-pathways/', '/comparison/'],
  },
  {
    name: 'Sally Kornbluth', sort: 'Kornbluth', role: 'institution',
    why: 'President of MIT in 2026, quoted on the comparison page on whether MIT had opened a new review.',
    recordSays: 'The Tech reported that she said on 11 February 2026 that the administration was not then running an internal investigation into the newly released files and that it was “premature to say how we’re going to proceed”.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person. Her statement describes one date; no later decision is reported in the sources read.',
    claims: ['M-11'], pages: ['/comparison/'],
  },
  {
    name: 'Massachusetts General Hospital', sort: 'Massachusetts General Hospital', role: 'institution',
    why: 'Dr Thakuria’s employer in 2014.',
    recordSays: 'CNN reports the hospital has no record of approving Dr Thakuria for the studies described in the emails; a spokesperson said he left in 2022.',
    recordDoesNotSay: 'No finding by the hospital is reported.',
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
    name: 'Drew G. Faust', sort: 'Faust', role: 'institution',
    why: 'President of Harvard from 1 July 2007; made the decision to accept no further gifts.',
    recordSays: 'The cover letter says that in 2008 she was asked to consider a new gift from Epstein and, after being briefed on the allegations against him, determined that Harvard should no longer accept gifts from him.',
    recordDoesNotSay: 'The review describes this as a deliberate decision by a senior official. The Crimson reported that investigators found no evidence that University administrators knew of the Program’s web postings. The sources read record no comment from her.',
    claims: ['F-03', 'A-04', 'H-06', 'B-20', 'B-21'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/', '/before-2008/'],
  },
  {
    name: 'Michael D. Smith', sort: 'Smith', role: 'institution',
    why: 'Dean of the Faculty of Arts and Sciences in 2013.',
    recordSays: 'He denied a 2013 request from several faculty members to reconsider accepting donations from Epstein.',
    recordDoesNotSay: 'No adverse finding. The sources read record no comment from him beyond his interview with the review.',
    claims: ['F-04', 'H-06'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/'],
  },
  {
    name: 'Lawrence S. Bacow', sort: 'Bacow', role: 'institution',
    why: 'Harvard’s president in 2019 and 2020; announced and released the first review.',
    recordSays: 'He asked for the review, published the report on 1 May 2020 and wrote that he profoundly regretted Harvard’s past association with Epstein.',
    recordDoesNotSay: 'The General Counsel’s letter notes that no senior official in office in 2020 had made decisions about accepting gifts from Epstein.',
    claims: ['R-01', 'R-02', 'F-05', 'H-01', 'H-02'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/'],
  },
  {
    name: 'Diane E. Lopez', sort: 'Lopez', role: 'institution',
    why: 'Vice President and General Counsel; led the 2020 review with outside counsel.',
    recordSays: 'She conducted the review with one attorney from her office and outside counsel, and wrote the cover letter.',
    recordDoesNotSay: 'Her letter says she was a line attorney from 1994 to 2011 with no particular responsibility for advising on gift acceptance.',
    claims: ['F-01', 'A-01', 'A-10', 'H-03', 'H-04'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/'],
  },
  {
    name: 'Claudine Gay', sort: 'Gay', role: 'institution',
    why: 'Dean of the Faculty of Arts and Sciences in 2020 and 2021 (referred to on the page by office).',
    recordSays: 'She placed Professor Nowak on paid leave on 1 May 2020 and announced the findings and sanctions on 25 March 2021.',
    recordDoesNotSay: 'The sources read do not say who decided to lift the restrictions in 2023.',
    claims: ['R-02', 'R-03'], pages: ['/program-for-evolutionary-dynamics/', '/harvard-reviews/'],
  },
  {
    name: 'Hopi E. Hoekstra', sort: 'Hoekstra', role: 'institution',
    why: 'Dean of the Faculty of Arts and Sciences in 2026.',
    recordSays: 'She wrote in February 2026 that the Faculty would conduct a formal investigation and placed Professor Nowak on paid leave.',
    recordDoesNotSay: 'No outcome is reported.',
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
    recordDoesNotSay: 'The announcement does not mention Epstein, and this site found no source connecting the gift to him.',
    claims: ['D-06'], pages: ['/donor-pathways/'],
  },
  {
    name: 'Elisa F. New', sort: 'New', role: 'faculty',
    why: 'Professor emerita whose correspondence with Epstein about funding for her “Poetry in America” project was in the November 2025 House release.',
    recordSays: 'An Epstein foundation gave $110,000 to her nonprofit in 2016, which Harvard’s 2020 report said was not a gift to Harvard. The Crimson reported a 2014 discussion with Epstein of a potential $500,000 contribution. PBS stopped airing the programme in December 2025.',
    recordDoesNotSay: 'The sources checked do not say the $500,000 contribution was made. They record no finding or action by Harvard concerning her and no accusation of wrongdoing by any authority.',
    response: 'The Crimson reported that she told the Boston Globe she was unaware of Harvard’s bar on Epstein gifts when she accepted the 2016 donation, and that she did not respond to the Crimson’s requests. A spokesperson said in 2023 that her nonprofit regrets accepting the funding and later gave more than the amount received to a group working against sex trafficking.',
    claims: ['D-13', 'N-15', 'N-16', 'N-17'], pages: ['/donor-pathways/', '/document-releases/'],
  },
  {
    name: 'Bill Gates', sort: 'Gates', role: 'donor',
    why: 'Named in MIT’s 2020 news release and in The Tech’s 2026 report as the donor of a gift to the MIT Media Lab that Epstein claimed to have arranged.',
    recordSays: 'Epstein claimed in 2014 to have arranged an anonymous $2 million gift from him. MIT’s review found no evidence that the money was Epstein’s. The Tech reported in 2026 that released emails “appear to contradict” his representatives’ 2020 statement.',
    recordDoesNotSay: 'No document read says the money was Epstein’s. The Tech’s wording is hedged and it records no new comment from him.',
    response: 'His representatives told MIT’s investigators that his support for MIT had “always been completely independent of Mr. Epstein.”',
    claims: ['M-06', 'M-08'], pages: ['/donor-pathways/'],
  },
  {
    name: 'Foley Hoag', sort: 'Foley Hoag', role: 'institution',
    why: 'Outside law firm that worked on the 2020 review.',
    recordSays: 'The Crimson and the FAS Dean’s letter identify it as the outside counsel.',
    recordDoesNotSay: 'Nothing about its individual lawyers is stated on this page.',
    claims: ['H-03'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Alan M. Garber', sort: 'Garber', role: 'institution',
    why: 'Provost in 2020 and chair of the Gift Policy Committee; president in 2026 and addressee of the congressional letter.',
    recordSays: 'He led the gift policy work after the 2020 report and described the guide as a living document.',
    recordDoesNotSay: 'The congressional letter is addressed to him as president; it makes no assertion about his conduct.',
    claims: ['H-11', 'H-20'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Brian K. Lee', sort: 'Lee', role: 'institution',
    why: 'Vice President for Alumni Affairs and Development in 2020.',
    recordSays: 'He was asked to carry the new gift procedures into development practice and co-signed the reply to student groups.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person.',
    claims: ['H-11'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Stephen M. Kosslyn', sort: 'Kosslyn', role: 'faculty',
    why: 'Chair of the Department of Psychology in 2005; Harvard’s review made findings about his recommendation of Epstein as a Visiting Fellow.',
    recordSays: 'The review found he recommended Epstein’s admission, that Epstein had donated $200,000 to support his work between 1998 and 2002, and that the donations were not disclosed in the paperwork. The Crimson reports later emails and a 2003 dinner. The Crimson reported in September 2025 that he was listed in the table of contents of a 2003 birthday album for Epstein released by the House Oversight Committee.',
    recordDoesNotSay: 'The review’s letter does not say he broke a Harvard rule; it notes the process did not ask about conflicts. No source says he knew of Epstein’s crimes. Contributing to a birthday album in 2003 is not evidence of wrongdoing; the site does not describe the entry.',
    response: 'He did not respond to the Crimson’s request for comment on 1 May 2020, or to its request in September 2025 about the birthday album. The Crimson reported in 2026 that he had previously said he was unaware of Epstein’s sex trafficking and “would have had nothing to do with him” if he had known.',
    claims: ['H-08', 'B-06', 'B-11', 'B-18', 'N-23'], pages: ['/harvard-reviews/', '/before-2008/', '/document-releases/'],
  },
  {
    name: 'Lawrence H. Summers', sort: 'Summers', role: 'faculty',
    why: 'Former Harvard president and University Professor whose correspondence with Epstein was in the November 2025 House release, and whose position Harvard addressed in connection with its 2025–26 review.',
    recordSays: 'The Crimson reported hundreds of messages between 2013 and 5 July 2019. He went on leave from teaching and from a Kennedy School directorship on 19 November 2025, and on 25 February 2026 Harvard announced his resignation from that directorship and his retirement from his appointments at the end of the academic year. Several outside bodies ended their association with him. The Crimson reported on 9 April 2026 that a Harvard spokesperson confirmed he would not hold the emeritus title after his retirement.',
    recordDoesNotSay: 'No authority has accused him of wrongdoing in relation to Epstein’s crimes in the sources checked. The Crimson reported that he does not appear to reference Epstein’s sex crimes in the messages it reviewed. Harvard has published no finding about him. No source checked confirms the retirement took effect. The Crimson’s article on his emeritus status gives no reason for the decision, does not say it was made in connection with the review, and records no response from him.',
    response: 'A spokesperson said he was interviewed for the 2020 review and that “all fundraising by Larry Summers involving Epstein took place during Summers’ presidency, which ended prior to Epstein’s 2006 arrest.” He has called the association “a major error of judgement,” said he was “deeply ashamed,” and called his decision to retire “difficult.” He declined through a spokesperson to comment on whether he had been asked to testify.',
    claims: ['H-14', 'H-18', 'H-22', 'B-07', 'B-15', 'B-16', 'N-04', 'N-05', 'N-06', 'N-07', 'N-08', 'N-09', 'N-10', 'N-11', 'N-12', 'N-13', 'N-14', 'P-14', 'H-26', 'H-28', 'N-28'], pages: ['/harvard-reviews/', '/before-2008/', '/document-releases/', '/donors-and-community/'],
  },
  {
    name: 'Alan M. Dershowitz', sort: 'Dershowitz', role: 'faculty',
    why: 'Harvard Law School professor emeritus who was Epstein’s lawyer; named only for what the Crimson reported from the released emails and for a congressional request for his testimony in that capacity.',
    recordSays: 'The Crimson reported messages with Epstein as late as spring 2019, largely forwarded articles. The House Oversight Committee asked him in June 2026 to sit for an interview; in July 2026 he said his attorneys had told him he could not legally testify. The Crimson reported in September 2025 that he was listed in the table of contents of a 2003 birthday album for Epstein released by that committee.',
    recordDoesNotSay: 'The Crimson has reported that he was never charged with wrongdoing related to Epstein. The sources checked record no finding or action by Harvard concerning him, and do not report that an interview has taken place. Contributing to a birthday album in 2003 is not evidence of wrongdoing; the site does not describe the entry.',
    response: 'He said his personal relationship with Epstein ended after the 2007 plea agreement: “Epstein and I did not get along personally after I represented him and helped get the deal.” He said he was “happy to appear” before the committee and remained eager to testify. He told the Boston Globe in June 2026: “I’m looking forward to testifying about everything I know. I did no wrong and have nothing to hide.” Of the birthday album, the Crimson reported that he had said he “very possibly” sent Epstein a card but had “no recollection of it”, and that he did not respond to its request for comment in September 2025.',
    claims: ['H-22', 'H-25', 'N-19', 'N-20', 'N-23'], pages: ['/harvard-reviews/', '/document-releases/'],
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
    why: 'Ranking Democrat on the House Oversight Committee.',
    recordSays: 'He said he wanted Lawrence Summers to testify. CNN reported in November 2026 that, reacting to the committee chair’s report, he criticised the Republicans’ work as “incomplete”, and that he will soon lead the committee.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person.',
    claims: ['H-22', 'N-26'], pages: ['/harvard-reviews/', '/document-releases/'],
  },
  {
    name: 'James Comer', sort: 'Comer', role: 'source',
    why: 'Chair of the House Oversight Committee.',
    recordSays: 'He said he planned to interview Alan Dershowitz. CNN reported that he issued a 137-page report on the committee’s investigation in November 2026, and that he said of Leon Black’s lawsuit that it was “a shame Leon Black is hiding behind litigation”.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person.',
    claims: ['H-22', 'H-25', 'N-26', 'N-27'], pages: ['/harvard-reviews/', '/document-releases/'],
  },
  {
    name: 'Pablo Torre Finds Out', sort: 'Pablo Torre Finds Out', role: 'source',
    why: 'Podcast that carried out the May 2026 database review with the Crimson.',
    recordSays: 'Co-reported the records not discussed in the 2020 report.',
    recordDoesNotSay: 'Named for an official role only. No finding or allegation on this site concerns this person.',
    claims: ['H-12'], pages: ['/harvard-reviews/'],
  },
  {
    name: 'Neil L. Rudenstine', sort: 'Rudenstine', role: 'staff',
    why: 'President of Harvard in 1992–93, named in the Crimson’s account of development contact reports.',
    recordSays: 'The Crimson reports that he met Epstein in October 1992 and at least three more times in 1993, in connection with seeking gifts from another donor and a capital campaign.',
    recordDoesNotSay: 'Nothing beyond those meetings. They pre-date the arrest by 13 to 14 years. The 2020 report, as the Crimson describes it, does not name him.',
    response: 'The article records no response from him and does not say whether he was asked.',
    claims: ['B-14'], pages: ['/before-2008/'],
  },
  {
    name: 'Henry A. Rosovsky', sort: 'Rosovsky', role: 'staff',
    why: 'Former dean of the Faculty of Arts and Sciences (died 2022), named in the Crimson’s account of development contact reports.',
    recordSays: 'The Crimson reports that he met Epstein in October 1992, attended the March 1993 dinner, and appears in entries of 1993 and 1999.',
    recordDoesNotSay: 'This page records only those development-record entries.',
    claims: ['B-14'], pages: ['/before-2008/'],
  },
  {
    name: 'Leslie H. Wexner', sort: 'Wexner', role: 'donor',
    why: 'A major donor to Harvard Kennedy School whose name is on one of its buildings, named by the Crimson and Harvard Magazine among donors appearing in the 2026 Justice Department release.',
    recordSays: 'Epstein was his financial adviser until 2007. The Crimson reports that an internal FBI document from 2019 lists him as a “co-conspirator” and that another FBI email of the same day cited “limited evidence”. CNN reports that a 2019 FBI document listed him among eight “co-conspirators” without saying why, and that another lists him as a “secondary” co-conspirator with the note “There is limited evidence regarding his involvement.” Harvard declined in June 2026 to remove his name from the building, citing legal obligations. Inside Higher Ed reported in August 2026 that he had stepped down as chair of the Ohio State University Wexner Medical Center board, remaining as chair emeritus, and reported in November 2026 that Ohio State’s interim provost had declined to move forward on a review of his ties to Epstein.',
    recordDoesNotSay: 'He has not been charged with any crime. The FBI wording is not a charge or a finding and this site does not adopt it. Harvard has not said he is within its review and has published no finding about him.',
    response: 'He has repeatedly denied wrongdoing. He told the Crimson he was “never a co-conspirator”, knew nothing of Epstein’s criminal activity and was a “victim” of Epstein’s deception, and that “the only thing that I was guilty of is being stupid.” A spokesperson told CNN in February 2026 that he cooperated with law enforcement and was told in 2019 that he “was neither a co-conspirator nor target in any respect.” Ohio State’s interim provost wrote in November 2026 that he “has denied these allegations, including under oath”.',
    claims: ['B-09', 'B-14', 'P-01', 'P-02', 'P-03', 'P-04', 'P-05', 'P-06', 'P-07', 'P-20', 'P-21', 'P-22', 'P-26', 'P-27', 'P-28'], pages: ['/before-2008/', '/donors-and-community/'],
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
    recordSays: 'The Crimson reports the $2 million came from Leslie Wexner and that Epstein later separately gave $50,000 at a fundraising dinner.',
    recordDoesNotSay: 'The reporting does not say a gift resulted. Those involved are no longer affiliated with Hillel.',
    response: '“We regret that anyone associated with our organization contacted Mr. Epstein during the years in question, and in the intervening years Harvard Hillel has revised our ethics standards to prohibit interactions of this nature.”',
    claims: ['B-09', 'P-13'], pages: ['/before-2008/', '/donors-and-community/'],
  },
  {
    name: 'Lisa J. Randall', sort: 'Randall', role: 'faculty',
    why: 'Professor of physics whose contact with Epstein the Crimson reported from the January 2026 Justice Department release.',
    recordSays: 'The Crimson reported emails, calls and meetings over nearly a decade, continuing after 2008, and that documents indicate a brief visit to Epstein’s island and a flight on his aircraft on 30 November 2014.',
    recordDoesNotSay: 'The sources checked record no accusation of wrongdoing, and no finding or action by Harvard concerning her.',
    response: '“I am appalled by the full extent of allegations against him and deeply regret maintaining contact.” The Crimson noted that her statement did not address the 2014 flight.',
    claims: ['N-18', 'N-21'], pages: ['/document-releases/'],
  },
  {
    name: 'Andrew Farkas', sort: 'Farkas', role: 'donor',
    why: 'Chair of the Hasty Pudding Institute and the donor for whom Farkas Hall is named, named by the Crimson and Harvard Magazine among donors appearing in the 2026 release.',
    recordSays: 'The Crimson reports a business partnership with Epstein from 2007, nearly 2,000 emails, and that he coordinated Epstein’s donations to the Institute. Petitions in February 2026 asked him to resign as chair and asked Harvard to rename the hall; the New York Times reported in July 2026 that at least 175 people had signed them. The Times also reported that he has overseen investments worth tens of millions of dollars for Harvard, and that documents show several investment entities that he created and manages and the University owns. The Boston Globe reported that Epstein named him as an alternate executor of a will two years before 2014. The Crimson reported in September 2026, from Harvard’s tax filings, that Harvard owned all of one vehicle, with roughly $1.4 million in assets, for which a 2014 securities filing identifies him as an executive officer and promoter.',
    recordDoesNotSay: 'He is not accused of a crime. No formal denaming request, decision on the hall or change of chair is recorded; Harvard said in July 2026 that it had received no official request. Harvard has not said he is within its review. Neither the Times nor the Crimson reports that Epstein had any part in the investments. The Crimson wrote in September 2026 that he “has not been accused of participating in Epstein’s crimes.” The Globe does not say that he knew he had been named in the will or ever acted as executor.',
    response: 'He wrote that his connections to Epstein were “professional, not personal”, that “there has never been any allegations nor evidence of any wrong doing by myself, the Pudding, nor anyone else in our sphere”, and: “I regret my association with Mr. Epstein and condemn his crimes.” He told the New York Times in July 2026: “Naming Farkas Hall after my late father is and always will be one of my proudest moments.” On the investments, he said through a representative that his company fully complied with all disclosure requirements and does not discuss client investments. The Globe’s article about the will records no comment from him, and the Crimson’s article about the endowment filings records none.',
    claims: ['P-01', 'P-08', 'P-09', 'P-10', 'P-11', 'P-23', 'P-24', 'P-25', 'P-29'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Gerald Chan', sort: 'Chan', role: 'donor',
    why: 'A donor to Harvard’s school of public health, named by the Crimson and Harvard Magazine among donors appearing in the 2026 release.',
    recordSays: 'The Crimson reports that a Harvard professor introduced him to Epstein in November 2016 about a proposed Tsinghua University branch in Boston and that a lunch was arranged for December 2016. The plans never materialised.',
    recordDoesNotSay: 'The record does not show that the lunch took place, or any gift, payment or business between him and Epstein. He is not accused of wrongdoing. Harvard has not said he is within its review.',
    response: 'He did not immediately respond to the Crimson’s request for comment. The sources checked record no later statement.',
    claims: ['P-01', 'P-12'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Hasty Pudding Institute of 1770', sort: 'Hasty Pudding', role: 'institution',
    why: 'A Harvard-affiliated student and alumni organisation that received gifts from Epstein’s charities.',
    recordSays: 'The Crimson reports at least $375,000 from Epstein’s charities between 2013 and 2019. The Institute says it has given more than that amount to other organisations.',
    recordDoesNotSay: 'The recipients, amounts and dates of those redirected donations, beyond one $50,000 gift, have not been published.',
    response: 'Its graduate board said donations “are fungible” and that the Institute “has donated well over the amount of the donations in question to worthy organizations.” The New York Times reported in July 2026 that its governing board did not reply to requests for comment, and that a Harvard spokesperson said the University played “no role in its management or governance.”',
    claims: ['P-09', 'P-10', 'P-11', 'P-25'], pages: ['/donors-and-community/'],
  },
  {
    name: 'Harvard Kennedy School', sort: 'Kennedy School', role: 'institution',
    why: 'The Harvard school whose main building carries Leslie Wexner’s name.',
    recordSays: 'Its dean announced Harvard’s June 2026 decision not to remove the name, a set of programmes, and in November 2026 a working group on contextualisation.',
    recordDoesNotSay: 'The denaming decision was the University’s, made before any school-level review. No outcome of the working group is recorded.',
    claims: ['P-05', 'P-06', 'P-07', 'P-20', 'P-26'], pages: ['/donors-and-community/'],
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
];
