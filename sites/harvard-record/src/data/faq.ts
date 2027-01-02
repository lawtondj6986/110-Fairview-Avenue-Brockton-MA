/** Frequently asked questions. `a` is HTML: keep it to paragraphs and links. */
import { claims } from './claims.ts';
import { site, aiDisclosureApproved } from '../config.ts';

/**
 * `id` is the anchor of the question on /faq/ (/faq/#q-after-2008) and its address in the structured data. It is
 * written by hand and never changed once published, so that a link to one answer keeps working when the question
 * is reworded. Lower-case letters, digits and hyphens, starting "q-" (tests/data.test.ts).
 */
export interface Faq { id: string; q: string; a: string }

/** Ledger rows that rest only on a second-hand account, counted from the ledger. */
const b2Rows = claims.filter((c) => c.grade === 'B2').length;

export const faq: { section: string; items: Faq[] }[] = [
  {
    section: 'About the site',
    items: [
      {
        id: 'q-official-site',
        q: 'Is this an official Harvard website?',
        a: '<p>No. This is an independent project. It is not affiliated with, endorsed by, or sponsored by Harvard University, the Harvard Alumni Association, or any Harvard school or office. Harvard’s own alumni site is at alumni.harvard.edu. The <a href="/about/#disclaimer">full disclaimer</a> is on the About page.</p>',
      },
      {
        id: 'q-who-for',
        q: 'Who is this site for?',
        a: '<p>Prospective students and their families, current students, alumni, and researchers. The summary pages are written for a general reader. The <a href="/ledger/">claim ledger</a> and <a href="/sources/">source register</a> are there for people who want to check the work.</p>',
      },
      {
        id: 'q-people-named',
        q: 'What is the site’s position on the people it names?',
        a: '<p>It does not have one. The site reports what cited records say and marks how strong each record is. Appearing in a document, or on this site, is not evidence of wrongdoing. Where an institution has made a finding about a person, the finding is attributed to that institution. Where a denial was found in the sources read, it is included.</p>',
      },
      {
        id: 'q-harvard-name',
        q: 'Why does the site use Harvard’s name?',
        a: '<p>Only to identify the institution being discussed. The site does not use Harvard’s shield, seal, colors or typefaces, and every page carries a notice that it is independent.</p>',
      },
      {
        id: 'q-donations',
        q: 'Does the site accept donations or advertising?',
        a: '<p>No. It carries no advertising, sells nothing, and does not ask for donations or personal information.</p>',
      },
      {
        id: 'q-private-material',
        q: 'Does the site contain private or leaked material?',
        a: '<p>The site holds no private or leaked documents. It relies on public sources: institutional reports, court filings, government releases, statutes, and published reporting. Some of the published reporting it cites describes documents that the outlet obtained and that were not officially released, such as records from Harvard’s development database; where that is so, the sentence names the outlet. The <a href="/methodology/#rules">editorial rules</a> set this out.</p>',
      },
    ],
  },
  {
    section: 'Reading the evidence',
    items: [
      {
        id: 'q-grades',
        q: 'What do the grades A1, A2, B1 and B2 mean?',
        a: '<p>They describe the kind of source. A1 is a primary official record, such as an institutional report, a court filing or a statute. A2 is established reporting that quotes or closely follows such records. B1 is secondary analysis with clear sourcing. B2 is thin or unverified material, always flagged. The full definitions are in the <a href="/methodology/#grades">methodology</a>.</p>',
      },
      {
        id: 'q-grade-and-truth',
        q: 'Does a high grade mean a claim is true?',
        a: '<p>Not by itself. A grade tells you how reliable the source is as a record of what it says. A court complaint is an A1 record of what a party alleged. It is not proof that the allegation is correct. That is why each claim also carries an evidence state.</p>',
      },
      {
        id: 'q-evidence-states',
        q: 'What are the three evidence states?',
        a: '<p><strong>Stated intent</strong> means something was proposed or said. <strong>Documented activity</strong> means a record shows something was done. <strong>Official finding</strong> means an official finding, read for this site, confirms the activity; where the finding is an institution’s about itself, it is that institution’s own account. A fourth label, <strong>nothing on record</strong>, marks a statement that no record was found.</p>',
      },
      {
        id: 'q-proposal-and-act',
        q: 'Why keep a proposal separate from an act?',
        a: '<p>Because the record contains priced proposals and stated plans for which no record of payment or performance was found. Presenting them alongside things that did happen, without marking the difference, would mislead. The <a href="/dna-genetics/">DNA and genetics page</a> shows the method applied item by item.</p>',
      },
      {
        id: 'q-pending-check',
        q: 'What does “pending check” mean?',
        a: `<p>It means the entry carries no check date: either the statements that cite it have not yet been compared with the text of the source in a separate pass${aiDisclosureApproved ? ', made with <a href="/transparency/#ai">AI tools</a>' : ''}, or the source could not be opened. A source that could be read only in part may carry a check date for the part that was read. The <a href="/status/">status page</a> lists each of these. Entries lose the label when a check date is recorded. Until then, treat the detail as provisional.</p>`,
      },
      {
        id: 'q-no-record-found',
        q: 'What does “no record found” mean?',
        a: '<p>Exactly that: the sources reviewed do not contain it. It is not a finding that something did not happen. The site states absences this way on purpose.</p>',
      },
      {
        id: 'q-figures-differ',
        q: 'Why do some figures differ from what I have read elsewhere?',
        a: '<p>Outlets round differently, count different periods, or count different things. Where the site found a discrepancy, the page says so and explains which figure it uses. One example: Harvard’s President wrote that Epstein gave $9.1 million between 1998 and 2008, while the General Counsel’s letter in the same message counts $9,179,000 in gifts made between 1998 and 2007. Another is the 2003 gift to the Program for Evolutionary Dynamics: Crimson articles of 2003 and of July and August 2006 described $30 million as given or donated, while Harvard’s 2020 report records $6.5 million and says it found no Harvard record of a $30 million pledge (p. 5). The page on the period <a href="/before-2008/#gift-2003">before 2008</a> sets out both.</p>',
      },
      {
        id: 'q-unofficial-archives',
        q: 'Why are unofficial document archives and wikis not cited?',
        a: '<p>They can be useful for finding a document, but they are not a reliable record of it. Text can be mis-transcribed, summarized inaccurately, or mixed with commentary. The site cites established reporting until the original document can be linked directly.</p>',
      },
    ],
  },
  {
    section: 'The record itself',
    items: [
            {
        id: 'q-report-2020',
        q: 'Where can I read Harvard’s 2020 report?',
        a: '<p>The <a href="/sources/harvard-2020-report/">source record for the report</a> gives Harvard’s own address for it and the address of the copy read for this site, which the Boston Globe posted. The report is 27 pages long. Page numbers on this site are the report’s own.</p>',
      },
      {
        id: 'q-after-2008',
        q: 'Did Harvard take money from Jeffrey Epstein after his 2008 conviction?',
        a: '<p>Harvard’s 2020 report found that it did not (p. 3). The report counted $9,179,000 in gifts, made between 1998 and 2007; the President’s letter gives the total as $9.1 million between 1998 and 2008. Four of those gifts, totalling $736,000, were accepted after the charges against him became public in 2006 and before 1 July 2007 (p. 10). The report also found that Epstein likely visited one research program’s offices more than 40 times between 2010 and 2018, and that between 2010 and 2015 donors he introduced gave money to support two professors’ work (pp. 3 and 4). See the <a href="/program-for-evolutionary-dynamics/">Program for Evolutionary Dynamics</a> and <a href="/donor-pathways/">donor pathways</a> pages.</p>',
      },
            {
        id: 'q-money-returned',
        q: 'Did Harvard give Epstein’s money back?',
        a: '<p>The sources read do not report that Harvard returned any gift to him. Harvard’s 2020 report says that Harvard refunded his tuition for 2006–07 on 15 September 2006, after he withdrew as a Visiting Fellow (p. 9). In September 2006, after his arrest, a Harvard spokesman told the Crimson that the 2003 gift was funding important research and that the University “is not considering returning this gift.” On 1 May 2020 President Bacow wrote that a separate review had found $200,937 of Epstein’s gifts unspent, and that the money had been divided equally between My Life My Choice and Girls Educational &amp; Mentoring Services, organizations that he wrote support victims of human trafficking and sexual assault. See <a href="/before-2008/#kept">what Harvard said in 2006</a> and <a href="/harvard-reviews/#2020-after">what it did after the 2020 report</a>.</p>',
      },
      {
        id: 'q-study-or-post',
        q: 'Did Epstein study at Harvard or hold a post there?',
        a: '<p>Harvard’s 2020 report says he was admitted as a Visiting Fellow in the Psychology Department for 2005–06 and again for 2006–07, and that he withdrew in September 2006 when asked to, after his arrest (p. 3). It says Visiting Fellows “are not degree candidates and do not take courses for academic credit” (p. 5), that he “had no undergraduate degree” (p. 6), and that he lacked the academic qualifications Visiting Fellows typically possess (p. 3). It says he had no Harvard affiliation after he withdrew, yet had a designated office space at the Program for Evolutionary Dynamics until 2018 (p. 26). The Crimson described him in May 2003 as a member of a committee of Harvard’s Mind/Brain/Behavior program, and reported in December 2018 that a professor wrote that he had served on an advisory board around 1998; we have seen no record of either body. See <a href="/before-2008/#fellow">the Visiting Fellow appointment</a> and <a href="/before-2008/#mbb-committee">the committee role</a>.</p>',
      },
      {
        id: 'q-introduced-donor',
        q: 'What is an “introduced donor”?',
        a: '<p>A donor who was introduced to a faculty member or program by a third person. Harvard’s 2020 report found that between 2010 and 2015 donors Epstein introduced gave $7.5 million to support one professor’s work and $2 million to support another’s (p. 3). It says the donors denied that Epstein directed their donations, and that its review did not reveal anything to establish that the money came from Epstein. It also says that Epstein’s accountant and other staff played a role in facilitating one donor’s gifts, and that development staff knew of Epstein’s role and “indeed, they encouraged his doing so” (p. 15). See <a href="/donor-pathways/">donor pathways</a>.</p>',
      },
            {
        id: 'q-who-knew',
        q: 'Who at Harvard knew about Epstein’s visits and his role with donors?',
        a: '<p>Harvard’s 2020 report says his visits after his conviction “were known to at least a dozen Harvard faculty members” (p. 19) and that “many Harvard faculty and administrators knew of his visits” (p. 26). It does not name the faculty members it counts. It says development staff at the Medical School and the Faculty of Arts and Sciences knew that he played a role in arranging donations to two professors, and “indeed, they encouraged his doing so” (p. 15). It says the donors denied that Epstein directed their donations (p. 3). It also says Harvard had no policy on whether a faculty member may ask such a donor to bring in gifts from others (p. 15). It found no evidence that University or Faculty leadership knew about the items concerning him on the Program’s website (p. 4).</p><p>The report does not say that anyone at Harvard knew of his crimes before the allegations became public. That is an absence in the report, not a finding that no one knew. See <a href="/program-for-evolutionary-dynamics/#access">access to the Program</a> and <a href="/donor-pathways/#who-knew">who knew about the introduced donors</a>.</p>',
      },
      {
        id: 'q-genetics',
        q: 'Does the record show a genetics program?',
        a: '<p>No source read for this site shows one. CNN reported a $2,000 cheque in June 2014 for sequencing part of Epstein’s genome, and an invoice listing further proposals for which it found no record of payment. The physician who sent that invoice said in a statement to CNN that Epstein was also enrolled in the Personal Genome Project, which CNN describes as a “public global database of genetic information from volunteers”. None of the sources read reports a separate database, a research output or an operating program that joins the genetics-related items. Each item is set out separately, with its source, on the <a href="/dna-genetics/">DNA and genetics record</a>.</p>',
      },
      {
        id: 'q-dna-kits',
        q: 'Were people who received a DNA test kit involved in anything?',
        a: '<p>No source read for this site says so. SFGate reported, from released emails, that an assistant ordered consumer test kits with a note that they were for Epstein “to give as gifts”, and that it is unclear who received those kits and what they were used for. Receiving a kit implies nothing about the recipient.</p>',
      },
            {
        id: 'q-review-2020-who',
        q: 'Who carried out Harvard’s 2020 review, and was independent counsel engaged?',
        a: '<p>The report names three authors: Harvard’s General Counsel, another Harvard University attorney, and a lawyer of the outside firm Foley Hoag (p. 1). The General Counsel wrote that she had engaged the outside counsel to work with her and one of her attorneys. She also wrote: “It was not necessary for the Harvard Corporation to engage independent counsel for this review because none of the officers or other relevant senior officials currently in office made any decisions regarding accepting gifts from Epstein, given the 2008 decision not to accept gifts from him.” That is her explanation; this site takes no view on it. See <a href="/harvard-reviews/#2020-who">who conducted the review</a>.</p>',
      },
      {
        id: 'q-since-2020',
        q: 'What has Harvard done since its 2020 report?',
        a: '<p>The Crimson reported that Harvard released a gift policy guide in 2020. It also reported that, at a faculty meeting on 4 May 2021, the Dean of the Graduate School of Arts and Sciences said exceptions to the Visiting Fellow policy must now be decided by the Dean personally, and President Bacow said fundraising deans across the schools now all report to one vice president. This site has not seen the written Visiting Fellow policy, and found no later account of how these changes have worked. The Boston Globe on 17 June 2026 quoted the University as having said that the 2020 review “offered key recommendations that were acted on, including updates to the University’s gift policy.” That is Harvard’s own account, and the Globe does not date it.</p><p>In March 2021 the Faculty of Arts and Sciences announced that Professor Martin Nowak had been found to have violated several policies, limited his research and advising for two years, and said his program would close. He said he regretted “the connection I was part of fostering between Harvard and Jeffrey Epstein and the hurt that it has caused.” The Crimson reported, from a department chair, that his privileges were restored in March 2023. In February 2026 the Faculty placed him on leave again and opened a formal investigation, which is not a finding; he wrote to the Boston Globe: “I had no knowledge of his crimes.” The sources searched to 27 December 2026 report no outcome. The second University-wide review is described in the next answer. See <a href="/harvard-reviews/#2020-after">Harvard’s reviews</a>.</p>',
      },
      {
        id: 'q-review-finished',
        q: 'Is Harvard’s review finished?',
        a: '<p>The 2020 review is complete and was published on 1 May 2020. A second review opened in November 2025, after a House committee released a batch of Epstein’s emails, and was widened in February 2026 to include donors, after the Justice Department’s release of 30 January 2026. The sources read do not report that Harvard has given a full list of the donors or affiliates it covers. No report, interim findings or completion date had been published in the sources searched to 27 December 2026. The Crimson described the review as ongoing on 11 and 17 June 2026, and the New York Times, in an article the Boston Globe republished on 15 July 2026, wrote that a University spokesperson said Harvard was reviewing its ties to Epstein, including “some donors.” An open review is not a finding about any person. Each record page shows its own “last reviewed” date.</p>',
      },
      {
        id: 'q-harvard-mit',
        q: 'How does Harvard compare with MIT?',
        a: '<p>The records differ. MIT’s news release says its 2020 review found that MIT accepted nine gifts from Epstein after his conviction, that three vice presidents knew of his gifts and his conviction from 2013, and that MIT’s president was not aware that the Institute was accepting donations from a convicted sex offender and had no role in approving them. It found that no senior team member violated any law or MIT policy, and that some made “significant mistakes of judgment”. Harvard’s report found that Harvard accepted no gifts from him after the conviction, that he continued to visit one program’s offices, and that development staff knew he played a role in arranging donations from others and encouraged it (pp. 3, 4 and 15). The <a href="/comparison/">comparison table</a> sets the records side by side.</p>',
      },
      {
        id: 'q-still-unknown',
        q: 'What is still unknown, as far as this site could find?',
        a: '<p>An unanswered question is not a finding about anyone. The sources searched to 27 December 2026 do not say who is conducting the review Harvard opened in November 2025, what its terms are, when it will end, or whether a report will be published (<a href="/harvard-reviews/#limits">Harvard’s reviews</a>). They report no outcome of the Faculty investigation opened in February 2026, and Harvard’s 2020 report gives likely, not exact, numbers of visits (<a href="/program-for-evolutionary-dynamics/#limits">Program for Evolutionary Dynamics</a>). They do not give a full list of the gifts made between 1998 and 2007, and the 2020 report does not say who approved the last four (<a href="/before-2008/#limits">before 2008</a>). Most record pages have a section of this kind, setting out what their sources do not show. The page <a href="/open-questions/">What is still not known</a> sets out more of these questions, with what the sources do say about each.</p>',
      },

    ],
  },
  {
    section: 'Campus safety',
    items: [
      {
        id: 'q-crime-numbers',
        q: 'Where can I find current campus crime numbers?',
        a: '<p>In the Annual Security Report that every U.S. college or university taking part in federal student aid programs must prepare, publish and distribute every year; the Department of Education’s regulations require it to be distributed to enrolled students and current employees by October 1 of each year. The <a href="/campus-safety/#where">campus safety page</a> links to Harvard’s, and the guide to <a href="/guides/read-a-campus-security-report/">reading a campus security report</a> explains what the tables do and do not count. The figures each institution submits are also published by the U.S. Department of Education on its Campus Safety and Security data site, which says the Department has not verified them; the <a href="/campus-safety/#clery">campus safety page</a> sets out what that data shows for Harvard as a whole for 2022 to 2024 and for its Cambridge Campus for 2005 to 2024.</p>',
      },
      {
        id: 'q-reported-numbers',
        q: 'Do higher reported numbers mean a campus is less safe?',
        a: '<p>Not necessarily. Reported incidents depend heavily on whether people feel able to report. A campus with strong reporting channels can show higher numbers than one where incidents go unreported. Survey prevalence and reported incidents measure different things and should be read together.</p>',
      },
      {
        id: 'q-faculty-named',
        q: 'Why does the site name some faculty members in the campus safety section?',
        a: '<p>Only where the University itself announced a finding or sanction, or a court record exists. Each summary is attributed, and each includes the person’s response where the sources record one.</p>',
      },
      {
        id: 'q-donors-and-safety',
        q: 'Is there a documented link between the donor material and campus safety complaints?',
        a: '<p>We found none. Harvard’s 2020 report says it found no evidence that Epstein engaged with Harvard students as a Visiting Fellow, and no evidence that he engaged with undergraduates or graduate students when he visited the program’s offices (pp. 3 and 18). It records that he attended part of one undergraduate mathematics class (p. 18), and that Professor Stephen Kosslyn, then chair of the Psychology Department, recalled him sitting in the back of one session of another class at which undergraduates were present (p. 8). No source read for this site documents a complaint of assault or harassment arising from his visits. The two subjects are presented separately for that reason.</p>',
      },
      {
        id: 'q-help-now',
        q: 'I need help now. Can this site advise me?',
        a: '<p>No. This is a research reference. In the United States, the National Sexual Assault Hotline is 800-656-4673. Students and staff can find confidential resources on their own university’s website.</p>',
      },
    ],
  },
  {
    section: 'Corrections and use',
    items: [
      {
        id: 'q-report-error',
        q: 'How do I report an error?',
        a: `<p>${site.correctionsEmail ? 'Write to the address on the <a href="/about/#corrections">About page</a> with the page, the sentence, and a public source that can be checked.' : 'The address to write to will be published on the <a href="/about/#corrections">About page</a>; it is not there yet. A report should give the page, the sentence, and a public source that can be checked.'} Confirmed errors are corrected on the page and recorded in the <a href="/updates/">update log</a>.</p>`,
      },
      {
        id: 'q-respond',
        q: 'I am named on the site. Can I respond?',
        a: `<p>${site.correctionsEmail ? 'Yes. A response can be added beside the passage it answers, and requests from people named on the site are handled first. The address to write to is on the <a href="/about/#corrections">About page</a>.' : 'Not directly yet: this site has no contact address. One will be published on the <a href="/about/#corrections">About page</a>. Once it is, a response can be added beside the passage it answers, and requests from people named on the site will be handled first.'} The entry for each name is under <a href="/named/">People and bodies named</a>, and the published replies found so far are listed under <a href="/responses/">Who has responded</a>. Material that cannot be supported by any public source is removed. A ledger row found to rest only on a second-hand account is graded B2 and labelled second-hand in the sentence (${b2Rows} ${b2Rows === 1 ? 'row is' : 'rows are'} so graded at present).</p>`,
      },
      {
        id: 'q-how-often',
        q: 'How often is the site updated?',
        a: '<p>When a new public document appears or an error is found. Each record page carries a “last reviewed” date, and every change is listed in the <a href="/updates/">update log</a>, which is also available as a feed.</p>',
      },
      {
        id: 'q-cite-reuse',
        q: 'Can I cite or reuse this material?',
        a: '<p>You may link to and quote from the site with attribution. For anything you intend to publish, cite the original source rather than this site: each <a href="/sources/">source record</a> links to it, or says why no link is given. The register can be downloaded in several formats.</p>',
      },
      {
        id: 'q-get-data',
        q: 'Can I get the data?',
        a: '<p>Yes. The source register is available as JSON, CSV and BibTeX, and the claim ledger as JSON and CSV. Links are on the <a href="/sources/">sources</a> and <a href="/ledger/">ledger</a> pages.</p>',
      },
    ],
  },
];
