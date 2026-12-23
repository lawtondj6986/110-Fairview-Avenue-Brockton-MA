import type { Grade } from './grades';

interface Cell { text: string; cites: string[]; grade?: Grade }

/**
 * Each cell restates what a source text says. Harvard's 2020 report was read in
 * full on 22 December 2026 and is cited directly. MIT's Goodwin Procter report
 * was not read directly: MIT cells cite the documents that quote or summarise it. An uncited cell must say "None on record".
 */
export const comparison: { columns: string[]; rows: { element: string; cells: Cell[] }[] } = {
  columns: ['Harvard: Program for Evolutionary Dynamics', 'MIT: Media Lab and a faculty member', 'Harvard Medical School and the Personal Genome Project'],
  rows: [
    {
      element: 'Epstein’s gifts before the 2008 conviction',
      cells: [
        { text: '$6.5 million in 2003 to help create the Program, within $9,179,000 given to Harvard between 1998 and 2007 (report, pp. 3 and 5).', cites: ['harvard-2020-report', 'bacow-2020'], grade: 'A1' },
        { text: 'One gift of $100,000 in 2002, the earliest of ten gifts totalling $850,000.', cites: ['mit-2020-report', 'techreview-2020-mit'], grade: 'A1' },
        { text: 'A donation to Professor George Church’s lab from 2005 to 2007, which STAT described as unrestricted funding. STAT gives no amount. A footnote of Harvard’s 2020 report (p. 13) gives $686,000 as the total of Epstein’s earlier gifts to support Professor Church’s work, without dates.', cites: ['stat-2019-church', 'harvard-2020-report'], grade: 'A2' },
      ],
    },
    {
      element: 'Epstein’s own money after the conviction',
      cells: [
        { text: 'None. Harvard’s report found that the University accepted no gifts from him after the conviction (p. 3).', cites: ['harvard-2020-report', 'bacow-2020'], grade: 'A1' },
        { text: 'Nine gifts, including $525,000 to the Media Lab and $225,000 to support Professor Seth Lloyd’s work. The Media Lab turned down a further $25,000 in February 2019. The Media Lab’s director and Professor Lloyd both apologised; Professor Lloyd disputed the review’s finding about him (see the row “Institutional finding”).', cites: ['mit-2020-report'], grade: 'A1' },
        { text: 'No gifts to Harvard after the conviction, by the 2020 report (p. 3). CNN reported a $2,000 cheque in June 2014 to a Massachusetts General Hospital physician for sequencing, which the physician confirmed; CNN wrote that the physician is not accused of any wrongdoing.', cites: ['harvard-2020-report', 'bacow-2020', 'cnn-2026-thakuria'], grade: 'A2' },
      ],
    },
    {
      element: 'Gifts from other donors',
      cells: [
        { text: '$7.5 million between 2010 and 2015 to support Professor Martin Nowak’s work from donors Epstein introduced, in four gifts that the report lists (pp. 3 and 13). The donors denied that Epstein directed the donations, and the report says its review did not reveal anything to establish that the money came from him.', cites: ['harvard-2020-report', 'bacow-2020'], grade: 'A1' },
        { text: 'MIT’s news release says Epstein said in 2014 that he had arranged gifts of $2 million and $5 million. The release says the 2020 review found no evidence that the money was his. In 2026 The Tech reported released emails that, in its words, “appeared to confirm” his involvement in arranging one gift and “appear to contradict” a denial about the other. That is The Tech’s reading; the emails were not read for this site. The Tech’s article of 19 February 2026 records no new comment from either donor.', cites: ['mit-2020-report', 'tech-2026-mit'], grade: 'A2' },
        { text: '$2 million between 2010 and 2015 to support Professor Church’s work from donors Epstein introduced (report, p. 3). The donors denied that Epstein directed the donations, and the report says its review did not reveal anything to establish that the money came from him. Not yet checked: STAT wrote in 2026, in the part of a paywalled article that could be read, that released files show Professor Church “received funding from Epstein or through his associates” after 2013. No amount or detail was read, the part read does not say whether this is the $2 million from introduced donors that Harvard’s report records, and Harvard’s report found no gift from Epstein himself after 2008. The part read records no response from Professor Church on this point in particular.', cites: ['harvard-2020-report', 'bacow-2020', 'stat-2026-tissue', 'globe-2026-church-tissue'], grade: 'A2' },
      ],
    },
    {
      element: 'Access',
      cells: [
        { text: 'Proximity cards, the keypad code and a key to an office (report, pp. 19 and 20); likely more than 40 visits between 2010 and 2018, by the report’s estimate (pp. 4 and 18).', cites: ['harvard-2020-report', 'bacow-2020'], grade: 'A1' },
        { text: 'Nine campus visits between 2013 and 2017, driven by the Media Lab’s director or by Professor Lloyd and unknown to MIT’s senior leadership, by MIT’s news release. Both apologised; Professor Lloyd disputed the review’s finding about him (see the row “Institutional finding”).', cites: ['mit-2020-report'], grade: 'A1' },
        { text: 'Meetings, calls and email with Professor Church; enrolment in the Personal Genome Project, by the physician’s statement to CNN.', cites: ['stat-2019-church', 'cnn-2026-thakuria'], grade: 'A2' },
      ],
    },
    {
      element: 'DNA activity',
      cells: [
        { text: 'None on record in the sources read.', cites: [] },
        { text: 'None on record in the sources read.', cites: [] },
        { text: 'STAT reported that cell lines containing his DNA were created in 2013 as part of the Personal Genome Project. CNN reported a June 2014 invoice that included $2,000 for exome and fibroblast sequencing, paid by cheque, and further proposals for which CNN found no record of payment.', cites: ['stat-2026-mystery', 'cnn-2026-thakuria'], grade: 'A2' },
      ],
    },
    {
      element: 'Who inside the institution knew',
      cells: [
        { text: 'The report says development staff at the Medical School and the Faculty of Arts and Sciences knew that he played a role in arranging the introduced donations and “indeed, they encouraged his doing so” (p. 15). It says his visits after his conviction were known to at least a dozen faculty members (p. 19), and that it found no evidence that University or Faculty leadership knew of the website postings about him (p. 4).', cites: ['harvard-2020-report', 'bacow-2020'], grade: 'A1' },
        { text: 'Three vice presidents knew of his gifts to the Media Lab and of his conviction from 2013. MIT’s news release says the review concluded that MIT’s president was not aware that the Institute was accepting donations from a convicted sex offender and had no role in approving them. The president, L. Rafael Reif, had written on 12 September 2019 that investigators had found a standard acknowledgment letter thanking Epstein for a gift to Professor Lloyd: “I apparently signed this letter on August 16, 2012, about six weeks into my presidency. Although I do not recall it, it does bear my signature.” He also wrote that “Epstein gifts were discussed at at least one of MIT’s regular senior team meetings, and I was present”, that “we could and should have asked more questions about Jeffrey Epstein”, and: “I take responsibility for those errors.” MIT’s news release of January 2020 quotes the report on the 2012 letter: “There is no evidence that President Reif, or anyone else involved in sending the Presidential Acknowledgement letter in 2012, had any knowledge that Epstein had a criminal record or was controversial in any way”. In remarks prepared for the faculty meeting of 18 September 2019 he said of the 2012 letter: “I did not recognize the name, and I sign many standard thank-you letters every week.” Of the last of his letters to the community he said that readers had understood him “to be trying to distance myself from responsibility for the events and decisions involved”, and: “I especially regret that, since it is the opposite of what I intended.” MIT News, which is MIT’s own news office, wrote on 10 February 2022 that “an independent review of the matter concluded that Reif was not involved in approving MIT’s decision to accept the Epstein donations.”', cites: ['mit-2020-report', 'mit-2019-preliminary-0912', 'mit-2019-reif-remarks-0918', 'mit-2022-reif-steps-down'], grade: 'A1' },
        { text: 'STAT reported that a staff member’s discovery of whose sample was in the lab set off a dispute in summer 2013, and that internal pushback stopped any special treatment.', cites: ['stat-2026-tissue'], grade: 'A2' },
      ],
    },
    {
      element: 'Institutional finding',
      cells: [
        { text: 'No policy was violated over the introduced gifts, because there was none: the report says Harvard has no policy on whether a faculty member may ask a donor whose gifts it has decided not to accept to ask others to give (p. 15). Access to the Program’s offices and its website postings were referred for review; in March 2021 the Dean determined that Professor Nowak had violated several policies. He said the next day: “I regret the connection I was part of fostering between Harvard and Jeffrey Epstein and the hurt that it has caused.”', cites: ['harvard-2020-report', 'bacow-2020', 'crimson-2021-nowak', 'globe-2021-nowak-sanctions'], grade: 'A2' },
        { text: 'No senior team member violated any law or MIT policy or acted for personal gain; certain members made “significant mistakes of judgment”. These are the report’s words as MIT’s news release quotes them. The release says the report concluded that Professor Lloyd “purposefully failed to inform MIT” that Epstein, a convicted sex offender, was the source of the 2012 gifts. Professor Lloyd disputed that in January 2020: The Tech and Inside Higher Ed reported that he wrote that the accusation that he hid Epstein’s identity from MIT was “completely false”, and that MIT “knew that the donor was Epstein and fully approved the donation with this knowledge”. The lawyers who led the investigation replied that they were “fully confident the findings in the Report are consistent with the evidence and information that we collected”. In December 2020 a majority of a faculty panel found that he violated two policies over the 2012 gifts by failing to tell MIT that Epstein was a convicted sex offender; a minority could not conclude either way. The panel did not find that he tried to circumvent MIT’s vetting or sought to conceal the donor’s name.', cites: ['mit-2020-report', 'tech-2020-lloyd-denies', 'ihe-2020-lloyd', 'mit-2020-lloyd'], grade: 'A2' },
        { text: 'None on record in the sources read.', cites: [] },
      ],
    },
    {
      element: 'Institutional response',
      cells: [
        { text: 'Professor Nowak was placed on paid leave on 1 May 2020. Sanctions and the Program’s closure were announced in March 2021. A department chair said the sanctions were lifted in March 2023. He was placed on paid leave again in February 2026 pending a formal investigation; no outcome had been reported in the sources searched to 22 December 2026 (latest report: 9 October 2026). An investigation is not a finding. He did not immediately respond to the Crimson’s request for comment on 25 February 2026; in a statement to the Boston Globe the same day he wrote: “I had no knowledge of his crimes”. In a statement of March 2021 carried by the Boston Globe and Inside Higher Ed he said: “I regret the connection I was part of fostering between Harvard and Jeffrey Epstein and the hurt that it has caused.”', cites: ['hm-2020-report', 'crimson-2021-nowak', 'globe-2021-nowak-sanctions', 'ihe-2021-nowak-punished', 'crimson-2023-nowak', 'crimson-2026-nowak-leave', 'globe-2026-spotlight', 'crimson-2026-rally-against-sexual-violence'], grade: 'A2' },
        { text: 'Joi Ito, the Media Lab’s director, resigned on 7 September 2019 “as Director of the Media Lab and as a professor and employee of the Institute”, in President Reif’s words. President Reif wrote on 10 January 2020 that he had placed a senior faculty member, whom his letter does not name, on leave; MIT’s news release of that day names Professor Lloyd and calls it paid administrative leave. The Tech reported on 13 February 2020 that the head of the physics department had suspended Professor Lloyd’s secondary appointment in physics until a final decision, quoting an email of 4 February; the sources read do not say whether it was restored. In December 2020 he was given five years of restrictions and required to take professional-conduct training before resuming teaching. The Tech reported on 10 February 2026 that “he retains tenure and has continued to teach” and “has taught or co-taught classes every semester since spring 2022”; the same article dates his leave to “Fall 2019”, where MIT’s documents give 10 January 2020. That article records no comment from him. Mr Ito and Professor Lloyd both apologised to survivors. As of 11 February 2026, MIT’s president, Sally Kornbluth, told The Tech that the administration was not then running an internal investigation into the files released in 2026 and was “waiting and seeing”; she said it was “premature to say how we’re going to proceed”. The sources read report no later decision by MIT on a new review.', cites: ['mit-2019-media-lab-0907', 'mit-2020-reif-letter-0110', 'mit-2020-report', 'tech-2020-lloyd-physics', 'mit-2020-lloyd', 'tech-2026-02-10-lloyd-teaching', 'tech-2026-kornbluth'], grade: 'A2' },
        { text: 'Professor Church apologised publicly in 2019. CNN wrote in 2026 that he has not been accused of any wrongdoing related to Epstein and that he did not return its request for comment for its article of 6 February 2026. STAT reported later in February 2026, in an excerpt published by the Boston Globe, that he said he had not personally pushed for special treatment of Epstein’s sample in 2013 and that the staff who objected were right. In February 2026 Harvard widened its review to professors who corresponded with Epstein in the released files. It has not said who is included, and no finding had been reported in the sources searched to 22 December 2026 (latest report: 17 June 2026). An open review is not a finding.', cites: ['stat-2019-church', 'cnn-2026-thakuria', 'globe-2026-church-tissue', 'crimson-2026-probe', 'hm-2026-probe'], grade: 'A2' },
      ],
    },
    {
      element: 'What was done with the money',
      cells: [
        { text: 'In September 2006 a Harvard spokesman said: “The University is not considering returning this gift.” The President wrote in September 2019 that most of Epstein’s gifts were for current use and nearly all had been spent. A review found $200,937 unspent, and on 1 May 2020 the President wrote that it had been divided equally between two organisations that support victims of human trafficking and sexual assault. The figures are for Harvard as a whole, not for the Program alone.', cites: ['crimson-2006-keep-gift', 'harvard-2019-bacow', 'bacow-2020'], grade: 'A2' },
        { text: 'President Reif wrote on 22 August 2019: “we will commit an amount equal to the funds MIT received from any Epstein foundation to an appropriate charity that benefits his victims or other victims of sexual abuse.” He then put the total at approximately $800,000; the review found $850,000. On 27 January 2020 MIT announced that it had selected four nonprofits “to receive gifts totaling $850,000”. MIT’s review of the year, published on 22 December 2020, says: “MIT subsequently made donations totaling $850,000 to nonprofits supporting survivors of sexual abuse”.', cites: ['mit-2019-reif-letter-0822', 'mit-2020-faq', 'mit-2020-nonprofits', 'mit-2020-year-review'], grade: 'A1' },
        { text: 'None on record in the sources read that is specific to the Medical School. Harvard’s $200,937 is a University-wide figure.', cites: ['bacow-2020'], grade: 'A1' },
      ],
    },
    {
      element: 'Policy changes, and how far they were reported as carried out',
      cells: [
        { text: 'The 2020 report made four recommendations (pp. 24 to 27), among them clearer procedures for reviewing potentially controversial gifts and for communicating and carrying out a decision to refuse a donor. The President wrote that he had told his senior team to begin implementing them “as soon as possible”. The Crimson reported that Harvard released a gift policy guide in 2020. It reported that President Bacow told a faculty meeting on 4 May 2021 that fundraising deans across Harvard’s schools now report to the Vice President for Alumni Affairs and Development, so that decisions to reject a donor’s gifts can be “easily and directly communicated”, and that the Dean of the Graduate School said requested exceptions to the policy on visiting fellows must now be decided by that Dean personally. We found no announcement of a new University-wide gift policy after the 2025 and 2026 releases.', cites: ['bacow-2020', 'crimson-2020-gift-guide', 'crimson-2021-faculty-meeting'], grade: 'A2' },
        { text: 'President Reif wrote on 10 January 2020 that MIT had “instituted an additional process, overseen by the provost, vice president for research and vice president for finance, to make sure all relevant information is reviewed before any reasonably significant gift is accepted”, pending the recommendations of two ad hoc committees. His letter of 3 December 2020 said the committees’ draft reports were being revised and, of a separate set of recommendations on whistleblowing, that “implementation of all of these recommendations is now complete or well underway.” The Tech reported, from an email of 11 January 2021, that the committees had submitted final reports, that the report on gift processes “recommends instating a Gift Acceptance Committee”, and that the president had formed a group to advise on how to implement the recommendations. The Tech reported in February 2026 that President Kornbluth mentioned “vetting at multiple levels”, including a gift acceptance committee. MIT News wrote on 10 February 2022 that MIT had established two committees on its external engagements and on soliciting and accepting gifts, “the recommendations of which are now being implemented”; the article does not name the committee or say which recommendations had been carried out. We found no MIT announcement of that committee’s establishment in the sources read. A search on 23 December 2026 of the full text of 8,349 MIT News items dated 2019 to 2026 found no use of the committee’s name, and a search of The Tech’s articles of the same years found it only in the two articles cited here.', cites: ['mit-2020-reif-letter-0110', 'mit-2020-reif-commitments', 'tech-2021-committees', 'tech-2026-kornbluth', 'mit-2022-reif-steps-down'], grade: 'A2' },
        { text: 'None on record in the sources read.', cites: [] },
      ],
    },
    {
      element: 'What this column rests on',
      cells: [
        { text: 'Harvard’s 2020 report, read in full on 22 December 2026, and the President’s message, which reproduces the General Counsel’s cover letter. Later events are from Harvard Magazine and the Crimson.', cites: ['harvard-2020-report', 'bacow-2020', 'hm-2020-report', 'crimson-2020-report'], grade: 'A1' },
        { text: 'Goodwin Procter’s 2020 report, read through MIT’s news release and FAQ; President Reif’s letters of 2019 and 2020 and MIT’s announcements, as published by MIT News; and the Provost’s letter of December 2020. Professor Lloyd’s reply and the president’s 2026 remarks are read through The Tech and Inside Higher Ed; his own January 2020 post was not read.', cites: ['mit-2020-report', 'mit-2020-faq', 'mit-2019-preliminary-0912', 'mit-2020-reif-letter-0110', 'mit-2020-lloyd', 'tech-2020-lloyd-denies', 'ihe-2020-lloyd', 'tech-2026-kornbluth'], grade: 'A2' },
        { text: 'The Justice Department’s release, as reported by CNN, in the visible part of two paywalled STAT articles, and in the Boston Globe’s excerpt of one of them.', cites: ['cnn-2026-thakuria', 'stat-2026-tissue', 'stat-2026-mystery', 'globe-2026-church-tissue'], grade: 'A2' },
      ],
    },
  ],
};
