/** Frequently asked questions. `a` is HTML: keep it to paragraphs and links. */
import { claims } from './claims.ts';

export interface Faq { q: string; a: string }

/** Ledger rows that rest only on a second-hand account, counted from the ledger. */
const b2Rows = claims.filter((c) => c.grade === 'B2').length;

export const faq: { section: string; items: Faq[] }[] = [
  {
    section: 'About the site',
    items: [
      {
        q: 'Is this an official Harvard website?',
        a: '<p>No. This is an independent project. It is not affiliated with, endorsed by, or sponsored by Harvard University, the Harvard Alumni Association, or any Harvard school or office. Harvard’s own alumni site is at alumni.harvard.edu. The <a href="/about/#disclaimer">full disclaimer</a> is on the About page.</p>',
      },
      {
        q: 'Who is this site for?',
        a: '<p>Prospective students and their families, current students, alumni, and researchers. The summary pages are written for a general reader. The <a href="/ledger/">claim ledger</a> and <a href="/sources/">source register</a> are there for people who want to check the work.</p>',
      },
      {
        q: 'What is the site’s position on the people it names?',
        a: '<p>It does not have one. The site reports what cited records say and marks how strong each record is. Appearing in a document, or on this site, is not evidence of wrongdoing. Where an institution has made a finding about a person, the finding is attributed to that institution. Where a denial was found in the sources read, it is included.</p>',
      },
      {
        q: 'Why does the site use Harvard’s name?',
        a: '<p>Only to identify the institution being discussed. The site does not use Harvard’s shield, seal, colors or typefaces, and every page carries a notice that it is independent.</p>',
      },
      {
        q: 'Does the site accept donations or advertising?',
        a: '<p>No. It carries no advertising, sells nothing, and does not ask for donations or personal information.</p>',
      },
      {
        q: 'Does the site contain private or leaked material?',
        a: '<p>No. The site itself holds and publishes nothing private or leaked. Everything comes from public sources: institutional reports, court filings, government releases, statutes, and published reporting. Some of the published reporting it cites is based on documents the outlet obtained; where that is so, the sentence says so. The <a href="/methodology/#rules">editorial rules</a> set this out.</p>',
      },
    ],
  },
  {
    section: 'Reading the evidence',
    items: [
      {
        q: 'What do the grades A1, A2, B1 and B2 mean?',
        a: '<p>They describe the kind of source. A1 is a primary official record, such as an institutional report, a court filing or a statute. A2 is established reporting that quotes or closely follows such records. B1 is secondary analysis with clear sourcing. B2 is thin or unverified material, always flagged. The full definitions are in the <a href="/methodology/#grades">methodology</a>.</p>',
      },
      {
        q: 'Does a high grade mean a claim is true?',
        a: '<p>Not by itself. A grade tells you how reliable the source is as a record of what it says. A court complaint is an A1 record of what a party alleged. It is not proof that the allegation is correct. That is why each claim also carries an evidence state.</p>',
      },
      {
        q: 'What are the three evidence states?',
        a: '<p><strong>Stated intent</strong> means something was proposed or said. <strong>Documented activity</strong> means a record shows something was done. <strong>Official finding</strong> means an official finding, read for this site, confirms the activity; where the finding is an institution’s about itself, it is that institution’s own account. A fourth label, <strong>nothing on record</strong>, marks a statement that no record was found.</p>',
      },
      {
        q: 'Why keep a proposal separate from an act?',
        a: '<p>Because the record contains priced proposals and stated plans for which no record of payment or performance was found. Presenting them alongside things that did happen, without marking the difference, would mislead. The <a href="/dna-genetics/">DNA and genetics page</a> shows the method applied item by item.</p>',
      },
      {
        q: 'What does “pending check” mean?',
        a: '<p>It means the entry carries no check date: either the statements that cite it have not yet been compared with the text of the source in a separate pass, made with <a href="/transparency/#ai">AI tools</a>, or the source could not be opened or could be read only in part. The <a href="/status/">status page</a> lists which. Entries lose the label when a check date is recorded. Until then, treat the detail as provisional.</p>',
      },
      {
        q: 'What does “no record found” mean?',
        a: '<p>Exactly that: the sources reviewed do not contain it. It is not a finding that something did not happen. The site states absences this way on purpose.</p>',
      },
      {
        q: 'Why do some figures differ from what I have read elsewhere?',
        a: '<p>Outlets round differently, count different periods, or count different things. Where the site found a discrepancy, the page says so and explains which figure it uses. One example: Harvard’s President wrote that Epstein gave $9.1 million between 1998 and 2008, while the General Counsel’s letter in the same message counts $9,179,000 in gifts made between 1998 and 2007. Another is a university-wide gift total being quoted as if it were the amount given to one program.</p>',
      },
      {
        q: 'Why are unofficial document archives and wikis not cited?',
        a: '<p>They can be useful for finding a document, but they are not a reliable record of it. Text can be mis-transcribed, summarized inaccurately, or mixed with commentary. The site cites established reporting until the original document can be linked directly.</p>',
      },
    ],
  },
  {
    section: 'The record itself',
    items: [
      {
        q: 'Did Harvard take money from Jeffrey Epstein after his 2008 conviction?',
        a: '<p>Harvard’s 2020 report found that it did not (p. 3). The report counted $9,179,000 in gifts, made between 1998 and 2007; the President’s letter gives the total as $9.1 million between 1998 and 2008. Four of those gifts, totalling $736,000, were accepted after the charges against him became public in 2006 and before 1 July 2007 (p. 10). The report also found that Epstein likely visited one research program’s offices more than 40 times between 2010 and 2018, and that between 2010 and 2015 donors he introduced gave money to support two professors’ work (pp. 3 and 4). See the <a href="/program-for-evolutionary-dynamics/">Program for Evolutionary Dynamics</a> and <a href="/donor-pathways/">donor pathways</a> pages.</p>',
      },
      {
        q: 'What is an “introduced donor”?',
        a: '<p>A donor who was introduced to a faculty member or program by a third person. Harvard’s 2020 report found that between 2010 and 2015 donors Epstein introduced gave $7.5 million to support one professor’s work and $2 million to support another’s (p. 3). It says the donors denied that Epstein directed their donations, and that its review did not reveal anything to establish that the money came from Epstein. It also says that Epstein’s accountant and other staff played a role in facilitating one donor’s gifts, and that development staff knew of Epstein’s role and “indeed, they encouraged his doing so” (p. 15). See <a href="/donor-pathways/">donor pathways</a>.</p>',
      },
      {
        q: 'Does the record show a genetics program?',
        a: '<p>No source read for this site shows one. CNN reported a $2,000 cheque in June 2014 for sequencing part of Epstein’s genome, and an invoice listing further proposals for which it found no record of payment. None of the sources read reports a shared genetic database, a research output or an operating program relating the genetics-related items; those sources do not themselves address the question. Each item is set out separately, with its source, on the <a href="/dna-genetics/">DNA and genetics record</a>.</p>',
      },
      {
        q: 'Were people who received a DNA test kit involved in anything?',
        a: '<p>No source read for this site says so. SFGate reported, from released emails, that an assistant ordered consumer test kits with a note that they were for Epstein “to give as gifts”, and that it is unclear who received those kits and what they were used for. Receiving a kit implies nothing about the recipient.</p>',
      },
      {
        q: 'Is Harvard’s review finished?',
        a: '<p>The 2020 review is complete and was published on 1 May 2020. A second review opened in November 2025, after a House committee released a batch of Epstein’s emails, and was widened in February 2026 to include donors, after the Justice Department’s release of 30 January 2026. The sources read do not report that Harvard has given a full list of the donors or affiliates it covers. No report, interim findings or completion date had been published in the sources searched to 27 December 2026. The Crimson described the review as ongoing on 11 and 17 June 2026, and the New York Times, in an article the Boston Globe republished on 15 July 2026, wrote that a University spokesperson said Harvard was reviewing its ties to Epstein, including “some donors.” An open review is not a finding about any person. Each record page shows its own “last reviewed” date.</p>',
      },
      {
        q: 'How does Harvard compare with MIT?',
        a: '<p>The records differ. MIT’s news release says its 2020 review found that MIT accepted nine gifts from Epstein after his conviction, that three vice presidents knew of his gifts and his conviction from 2013, and that MIT’s president was not aware that the Institute was accepting donations from a convicted sex offender and had no role in approving them. It found that no senior team member violated any law or MIT policy, and that some made “significant mistakes of judgment”. Harvard’s report found that Harvard accepted no gifts from him after the conviction, that he continued to visit one program’s offices, and that development staff knew he played a role in arranging donations from others and encouraged it (pp. 3, 4 and 15). The <a href="/comparison/">comparison table</a> sets the records side by side.</p>',
      },
    ],
  },
  {
    section: 'Campus safety',
    items: [
      {
        q: 'Where can I find current campus crime numbers?',
        a: '<p>In the Annual Security Report that every U.S. college or university taking part in federal student aid programs must prepare, publish and distribute every year; the Department of Education’s regulations require it to be distributed to enrolled students and current employees by October 1 of each year. The <a href="/campus-safety/#where">campus safety page</a> links to Harvard’s, and the guide to <a href="/guides/read-a-campus-security-report/">reading a campus security report</a> explains what the tables do and do not count. The figures each institution submits are also published by the U.S. Department of Education on its Campus Safety and Security data site, which says the Department has not verified them; the <a href="/campus-safety/#clery">campus safety page</a> sets out what that data shows for Harvard as a whole for 2022 to 2024 and for its Cambridge Campus for 2005 to 2024.</p>',
      },
      {
        q: 'Do higher reported numbers mean a campus is less safe?',
        a: '<p>Not necessarily. Reported incidents depend heavily on whether people feel able to report. A campus with strong reporting channels can show higher numbers than one where incidents go unreported. Survey prevalence and reported incidents measure different things and should be read together.</p>',
      },
      {
        q: 'Why does the site name some faculty members in the campus safety section?',
        a: '<p>Only where the University itself announced a finding or sanction, or a court record exists. Each summary is attributed, and each includes the person’s response where the sources record one.</p>',
      },
      {
        q: 'Is there a documented link between the donor material and campus safety complaints?',
        a: '<p>We found none. Harvard’s 2020 report says it found no evidence that Epstein engaged with Harvard students as a Visiting Fellow, and no evidence that he engaged with undergraduates or graduate students when he visited the program’s offices (pp. 3 and 18). It records that he attended part of one undergraduate mathematics class, and that Dr Kosslyn recalled him sitting in the back of one session of another class at which undergraduates were present. No source read for this site documents a complaint of assault or harassment arising from his visits. The two subjects are presented separately for that reason.</p>',
      },
      {
        q: 'I need help now. Can this site advise me?',
        a: '<p>No. This is a research reference. In the United States, the National Sexual Assault Hotline is 800-656-4673. Students and staff can find confidential resources on their own university’s website.</p>',
      },
    ],
  },
  {
    section: 'Corrections and use',
    items: [
      {
        q: 'How do I report an error?',
        a: '<p>Write to the address on the <a href="/about/#corrections">About page</a> with the page, the sentence, and a public source that can be checked. Confirmed errors are corrected on the page and recorded in the <a href="/updates/">update log</a>.</p>',
      },
      {
        q: 'I am named on the site. Can I respond?',
        a: `<p>Yes. Requests from people named on the site are handled first. A response can be added alongside the relevant passage, a ledger row found to rest only on a second-hand account is graded B2 and labelled second-hand in the sentence (${b2Rows} ${b2Rows === 1 ? 'row is' : 'rows are'} at present), and material that cannot be supported by any public source is removed.</p>`,
      },
      {
        q: 'How often is the site updated?',
        a: '<p>When a new public document appears or an error is found. Each record page carries a “last reviewed” date, and every change is listed in the <a href="/updates/">update log</a>, which is also available as a feed.</p>',
      },
      {
        q: 'Can I cite or reuse this material?',
        a: '<p>You may link to and quote from the site with attribution. For anything you intend to publish, cite the original source rather than this site: each <a href="/sources/">source record</a> links to it, or says why no link is given. The register can be downloaded in several formats.</p>',
      },
      {
        q: 'Can I get the data?',
        a: '<p>Yes. The source register is available as JSON, CSV and BibTeX, and the claim ledger as JSON and CSV. Links are on the <a href="/sources/">sources</a> and <a href="/ledger/">ledger</a> pages.</p>',
      },
    ],
  },
];
