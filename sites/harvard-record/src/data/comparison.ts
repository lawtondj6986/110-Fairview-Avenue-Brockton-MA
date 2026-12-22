import type { Grade } from './grades';

interface Cell { text: string; cites: string[]; grade?: Grade }

/**
 * Each cell restates what a source text says. Harvard's 2020 report and MIT's
 * Goodwin Procter report were not read directly: cells cite the documents that
 * quote or summarise them. An uncited cell must say "None on record".
 */
export const comparison: { columns: string[]; rows: { element: string; cells: Cell[] }[] } = {
  columns: ['Harvard: Program for Evolutionary Dynamics', 'MIT: Media Lab and Professor Lloyd', 'Harvard Medical School: Church and Thakuria'],
  rows: [
    {
      element: 'Epstein’s gifts before the 2008 conviction',
      cells: [
        { text: '$6.5 million in 2003 to help create the Program, within $9,179,000 given to Harvard between 1998 and 2007.', cites: ['bacow-2020', 'hm-2020-report'], grade: 'A1' },
        { text: 'One gift of $100,000 in 2002, the earliest of ten gifts totalling $850,000.', cites: ['mit-2020-report', 'techreview-2020-mit'], grade: 'A1' },
        { text: 'A donation to Professor George Church’s lab from 2005 to 2007, which STAT described as unrestricted funding. The article gives no amount.', cites: ['stat-2019-church'], grade: 'A2' },
      ],
    },
    {
      element: 'Epstein’s own money after the conviction',
      cells: [
        { text: 'None. Harvard’s review found that the University accepted no gifts from him after the conviction.', cites: ['bacow-2020'], grade: 'A1' },
        { text: 'Nine gifts, including $525,000 to the Media Lab and $225,000 to Professor Seth Lloyd. The Media Lab turned down a further $25,000 in February 2019.', cites: ['mit-2020-report'], grade: 'A1' },
        { text: 'No gifts to Harvard, by the 2020 review. CNN reported a $2,000 cheque in June 2014 to a Massachusetts General Hospital physician for sequencing, which the physician confirmed; CNN wrote that the physician is not accused of any wrongdoing. STAT wrote in 2026 that released files show Professor Church “received funding from Epstein or through his associates” in the years after 2013; the detail is behind a paywall and was not read.', cites: ['bacow-2020', 'cnn-2026-thakuria', 'stat-2026-tissue'], grade: 'A2' },
      ],
    },
    {
      element: 'Gifts from other donors',
      cells: [
        { text: '$7.5 million to support Professor Martin Nowak’s work from donors Epstein introduced, as the Crimson reported from the review. The donors told the review the gifts were their own decisions and their own money.', cites: ['crimson-2020-report', 'bacow-2020'], grade: 'A2' },
        { text: 'Epstein claimed in 2014 to have arranged gifts of $2 million and $5 million. The 2020 review found no evidence that the money was his. In 2026 The Tech reported released emails that “appeared to confirm” his involvement in arranging one gift and “appear to contradict” a denial about the other.', cites: ['mit-2020-report', 'tech-2026-mit'], grade: 'A2' },
        { text: '$2 million to support Professor Church’s work from donors Epstein introduced, as the Crimson reported from the review. The donors told the review the gifts were their own decisions and their own money.', cites: ['crimson-2020-report', 'bacow-2020'], grade: 'A2' },
      ],
    },
    {
      element: 'Access',
      cells: [
        { text: 'Proximity cards, the keypad code and a key to an office, as Harvard Magazine quotes the report; more than 40 visits between 2010 and 2018, by the review’s estimate.', cites: ['hm-2020-report', 'bacow-2020'], grade: 'A2' },
        { text: 'Nine campus visits between 2013 and 2017, driven by the Media Lab’s director or by Professor Lloyd and unknown to MIT’s senior leadership.', cites: ['mit-2020-report'], grade: 'A1' },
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
        { text: 'Development officers knew of his continued involvement in encouraging others to donate and did not take steps to discourage it. The Crimson reported that the review found no evidence that University or Faculty administrators knew of the website postings about him.', cites: ['bacow-2020', 'crimson-2020-report'], grade: 'A2' },
        { text: 'Three vice presidents knew of his gifts to the Media Lab and of his conviction from 2013. The review concluded that MIT’s president was not aware.', cites: ['mit-2020-report'], grade: 'A1' },
        { text: 'STAT reported that a staff member’s discovery of whose sample was in the lab set off a dispute in summer 2013, and that internal pushback stopped any special treatment.', cites: ['stat-2026-tissue'], grade: 'A2' },
      ],
    },
    {
      element: 'Institutional finding',
      cells: [
        { text: 'No policy was violated over the introduced gifts, because there was none. Access to the Program’s offices and its website postings were referred for review; in March 2021 the Dean determined that Professor Nowak had violated several policies.', cites: ['bacow-2020', 'crimson-2021-nowak'], grade: 'A2' },
        { text: 'No senior team member violated any law or MIT policy or acted for personal gain; certain members made “significant mistakes of judgment”. These are the report’s words as MIT’s news release quotes them. The release says the report concluded that Professor Lloyd purposefully failed to inform MIT that Epstein was the source of the 2012 gifts. Professor Lloyd disputed that in January 2020: The Tech and Inside Higher Ed reported that he wrote that the accusation that he hid Epstein’s identity from MIT was “completely false”, and that MIT “knew that the donor was Epstein and fully approved the donation with this knowledge”. The lawyers who led the investigation replied that they were “fully confident the findings in the Report are consistent with the evidence and information that we collected”. In December 2020 a majority of a faculty panel found that he violated two policies over the 2012 gifts by failing to tell MIT that Epstein was a convicted sex offender; a minority could not conclude either way. The panel did not find that he tried to circumvent MIT’s vetting or sought to conceal the donor’s name.', cites: ['mit-2020-report', 'tech-2020-lloyd-denies', 'ihe-2020-lloyd', 'mit-2020-lloyd'], grade: 'A2' },
        { text: 'None on record in the sources read.', cites: [] },
      ],
    },
    {
      element: 'Institutional response',
      cells: [
        { text: 'Professor Nowak was placed on paid leave on 1 May 2020. Sanctions and the Program’s closure were announced in March 2021. A department chair said the sanctions were lifted in March 2023. He was placed on paid leave again in February 2026 pending a formal investigation. He did not respond to the Crimson’s requests for comment.', cites: ['hm-2020-report', 'crimson-2021-nowak', 'crimson-2023-nowak', 'crimson-2026-nowak-leave'], grade: 'A2' },
        { text: 'The Media Lab’s director resigned on 7 September 2019. Professor Lloyd was placed on paid leave in January 2020; in December 2020 he was given five years of restrictions and required to take professional-conduct training before resuming teaching. Both apologised to survivors. As of 11 February 2026, MIT’s president, Sally Kornbluth, told The Tech that the administration was not then running an internal investigation into the files released in 2026 and was “waiting and seeing”; she said it was “premature to say how we’re going to proceed”. The sources read report no later decision by MIT.', cites: ['mit-2020-report', 'mit-2020-lloyd', 'tech-2026-kornbluth'], grade: 'A2' },
        { text: 'Professor Church apologised publicly in 2019. CNN wrote in 2026 that he has not been accused of any wrongdoing related to Epstein and that he did not return its request for comment. STAT reported in February 2026, in an excerpt published by the Boston Globe, that he said he had not personally pushed for special treatment of Epstein’s sample in 2013 and that the staff who objected were right. In February 2026 Harvard widened its review to professors who corresponded with Epstein in the released files. It has not said who is included, and the sources read report no finding.', cites: ['stat-2019-church', 'cnn-2026-thakuria', 'globe-2026-church-tissue', 'crimson-2026-probe', 'hm-2026-probe'], grade: 'A2' },
      ],
    },
    {
      element: 'What this column rests on',
      cells: [
        { text: 'Harvard’s 2020 report, read through the President’s message, which reproduces the General Counsel’s cover letter, and through Harvard Magazine and the Crimson.', cites: ['bacow-2020', 'hm-2020-report', 'crimson-2020-report', 'harvard-2020-report'], grade: 'A1' },
        { text: 'Goodwin Procter’s 2020 report, read through MIT’s news release, and the Provost’s letter of December 2020. Professor Lloyd’s reply and the president’s 2026 remarks are read through The Tech and Inside Higher Ed; his own January 2020 post was not read.', cites: ['mit-2020-report', 'mit-2020-lloyd', 'tech-2020-lloyd-denies', 'ihe-2020-lloyd', 'tech-2026-kornbluth'], grade: 'A2' },
        { text: 'The Justice Department’s release, as reported by CNN, in the visible part of two paywalled STAT articles, and in the Boston Globe’s excerpt of one of them.', cites: ['cnn-2026-thakuria', 'stat-2026-tissue', 'stat-2026-mystery', 'globe-2026-church-tissue'], grade: 'A2' },
      ],
    },
  ],
};
