/**
 * Statements in which ONE source names both Harvard and MIT in the same matter, printed on /harvard-and-mit/.
 *
 * The rule for this file: an item may be added only where a single source itself names both institutions (or a
 * joint Harvard–MIT body). A Harvard fact from one source and an MIT fact from another are never an item, however
 * alike they look. `passage` holds the source's exact words; tests/data.test.ts checks that the passages of every
 * item name both institutions. A person’s title at one of the two (a professor “at MIT” who attends a meeting at
 * Harvard) does not make an item: the source must name both institutions in the matter itself. `context` is set where the document, or the item of it that is cited, is itself
 * about one of the two and the quoted words do not repeat that name.
 *
 * The page's own words never say that the two institutions, or people at them, were linked, tied or connected, and
 * never use network, web, nexus or pipeline. Those words may appear only inside a source's quoted words.
 *
 * The researcher of footnote 14 of Harvard's report is not named anywhere on this site. Where the report prints
 * his surname inside a quoted sentence, the quotation carries "[the researcher’s]" in square brackets.
 */
export interface BothItem {
  /** Ledger row. A J- row was written for this page; any other id is a row that was already in the ledger. */
  row: string;
  group: 'people' | 'money' | 'timing' | 'general';
  heading: string;
  /** What the source says, attributed. Plain text or simple HTML. */
  statement: string;
  cites: { id: string; loc?: string }[];
  /** The source's exact words that name both. Each string is one unbroken quotation; where one runs across a page or line break of the source, `limit` says so. */
  passage: string[];
  context?: 'Harvard' | 'MIT';
  /** The response of each person or body named, or a statement that the source records none. */
  responses: string;
  /** What the source does not say. */
  limit: string;
}

export const bothItems: BothItem[] = [
  // ------------------------------------------------------------------ people
  {
    row: 'J-01', group: 'people',
    heading: 'One researcher: Harvard’s report cites MIT’s report',
    statement: 'Harvard’s 2020 report says, in a footnote, that Professor Martin Nowak permitted a researcher to have access to the offices of the Program for Evolutionary Dynamics from 2014 to 2019, and that Epstein introduced the two in 2014. It says the researcher’s primary affiliation from 2014 to 2016 was with MIT’s Media Lab, that Harvard never paid him, and that no funds donated to Harvard supported his work. It says the Program’s website listed him as a research scientist from 2014 until 2019, that Professor Nowak continued to give him access to office space at the Program, “which he used intermittently”, that he “often met with Epstein at PED when Epstein visited”, and that the Program has no record of his executing a Visitor Participation Agreement. For the support his work received at MIT, the footnote cites page 10 of MIT’s 2020 report.',
    cites: [{ id: 'harvard-2020-report', loc: 'p. 20, footnote 14' }],
    passage: [
      'We understand that in 2014 and 2015, [the researcher’s] work at MIT received financial support from Epstein.',
      'See Report Concerning Jeffrey Epstein’s Interactions with the Massachusetts Institute of Technology, January 10, 2020, at 10',
    ],
    context: 'Harvard',
    responses: 'The footnote says the researcher “did not respond to our voice mail or email asking to speak with him”. The report states no conclusion about him. News reports about the researcher later than the report were not read for this site, so any statement he has since made is not recorded here. Two articles in The Tech of February 2026 that were read mention him and record no statement by him; nothing about him is taken from them. The Crimson and the Boston Globe each reported in May 2020 that Professor Nowak did not respond to requests for comment on the report. On 26 March 2021 he said: “While I have always been grateful to anyone who would support my research, I regret the connection I was part of fostering between Harvard and Jeffrey Epstein and the hurt that it has caused.” (row R-13). His other statements are on <a href="/program-for-evolutionary-dynamics/">the page about the Program</a>.',
    limit: 'This footnote is the only place where Harvard’s report mentions MIT. “We understand” are the report’s words: it reports an understanding and cites MIT’s report for it. MIT’s report was not read for this site, so what its page 10 says is known here only through this footnote. Harvard’s reviewers wrote that they “were unable to determine whether Epstein provided financial support” to the researcher after he left MIT. The report prints his surname; this site does not, and the square brackets mark where it stands.',
  },
  {
    row: 'M-23', group: 'people',
    heading: 'The Media Lab’s director and a visiting professorship at Harvard',
    statement: 'The Crimson reported in January and April 2020 that Joi Ito, who had resigned as head of the MIT Media Lab, also left a visiting professorship at Harvard.',
    cites: [{ id: 'crimson-2020-lessig-nyt-suit' }, { id: 'crimson-2020-lessig-suit' }],
    passage: ['resigned as head of the MIT Media Lab and stepped down as a visiting professor at Harvard'],
    responses: 'Neither article records a comment from Mr Ito. MIT’s news release records that he apologised to the survivors of Epstein’s abuse; his other statements are in his entry in the index of people named.',
    limit: 'The words quoted are those of the article of April 2020. Neither article says which Harvard school the appointment was in or when it ended. No source read reports any dealing between Epstein and Harvard that involved the appointment. Both articles are chiefly about a lawsuit that this site does not cover.',
  },
  // ------------------------------------------------------------------ money
  {
    row: 'J-03', group: 'money',
    heading: 'The Globe in September 2019 on other donors',
    statement: 'In its article of 12 September 2019 on the Harvard President’s message, the Boston Globe wrote that revelations at MIT that week had raised new questions about Epstein’s involvement at Harvard, and that at MIT Epstein had talked to other wealthy people about giving to the Media Lab.',
    cites: [{ id: 'globe-2019-harvard-epstein-gifts' }],
    passage: ['But revelations this past week at MIT have raised new questions about his involvement at Harvard. At MIT, Epstein not only gave money himself but also talked to other wealthy people about donating to that university’s Media Lab.'],
    responses: 'The Globe’s second sentence is about MIT. MIT’s news release of January 2020 says its review “did not find evidence to support the claim that Epstein arranged for donations to MIT from other wealthy individuals” (row M-08). About Harvard, the same article reports that its President announced that “the university would expand an ongoing probe of its Epstein ties to determine whether aside from giving money directly to Harvard, Epstein also served as a conduit for other donors.” What Harvard’s review reported in 2020 is on <a href="/harvard-reviews/">the page about Harvard’s reviews</a>.',
    limit: 'The Globe’s own sentences, written before either institution’s review was finished. They name no donor, report no gift to Harvard, and do not say that any donor gave to both institutions.',
  },
  {
    row: 'J-09', group: 'money',
    heading: 'A list in two congressional letters',
    statement: 'Letters of 14 January 2026 from Representative Jamie Raskin, the ranking Democrat on the House Judiciary Committee, to the heads of New York University and Columbia University each assert that Epstein donated millions of dollars to dozens of colleges, and name Harvard and MIT first in the list.',
    cites: [{ id: 'raskin-2026-01-14-nyu' }, { id: 'raskin-2026-01-14-columbia' }],
    passage: ['dozens of colleges such as Harvard University, Massachusetts Institute of Technology (MIT)'],
    responses: 'The letters were addressed to other universities. No response by Harvard or MIT to them was found in the sources read. Mr Raskin’s separate letter of 17 June 2026 to Harvard is at row H-20, and what the Crimson reported a Harvard spokesperson said when asked about it is at row H-21.',
    limit: 'An assertion in a minority member’s letters, not a finding of the committee. Each letter names each institution once, in that list, with no figure, no date and no allegation specific to either. The list continues with other colleges. Mr Raskin’s letter of 17 June 2026 to Harvard does not name MIT.',
  },
  {
    row: 'J-10', group: 'money',
    heading: 'Epstein’s own words in 2008',
    statement: 'The Boston Globe reported on 23 December 2025, from Justice Department files, that while negotiating his plea agreement in Florida in 2008 Epstein mentioned funding grants at Harvard and listed what he said his Florida Science Foundation had supported.',
    cites: [{ id: 'globe-2025-doj-files-harvard-summers' }],
    passage: [
      'While negotiating his plea deal in Florida in 2008, Epstein mentioned funding grants at Harvard.',
      '“There is a full program of Evolutionary Dynamics, Neuro Science Institute of California, the Physics Institute, MIT,” Epstein said.',
    ],
    responses: 'The passage records no comment by Harvard or MIT on this statement.',
    limit: 'Epstein’s own statement about his own giving, made while negotiating a plea, as the Globe reports it from a document not read for this site. The Globe does not test it. It gives no amounts and is not a record of any gift. Each institution’s own figures are on the comparison page.',
  },
  // ------------------------------------------------------------------ timing
  {
    row: 'J-04', group: 'timing',
    heading: 'The Crimson, September 2019',
    statement: 'Two Crimson articles on Harvard’s review, of 12 and 20 September 2019, each carry a paragraph on MIT (the last paragraph of the second article): its president’s letter about a 2012 letter of thanks to Epstein, and the resignation of the Media Lab’s director.',
    cites: [{ id: 'crimson-2019-bacow-announce' }, { id: 'crimson-2019-ogc-review' }],
    passage: [
      'Just up the river from Harvard, MIT has also been grappling with their ties to Epstein.',
      'MIT has also faced criticism over their connections to Epstein.',
    ],
    context: 'Harvard',
    responses: 'The words of MIT’s president about the 2012 letter, and his letter on the resignation of the Media Lab’s director, are on the comparison page (rows M-16 and M-17).',
    limit: 'Statements of what was happening at each institution in the same weeks. “Grappling” and “faced criticism” are the Crimson’s words. Neither article says that the two institutions were in contact.',
  },
  {
    row: 'J-05', group: 'timing',
    heading: 'CNN, 13 September 2019',
    statement: 'CNN’s report of 13 September 2019 on the Harvard President’s message said that it came during an investigation at MIT by an outside law firm.',
    cites: [{ id: 'cnn-2019-harvard-rejected-donations' }],
    passage: ['Bacow’s message comes amid an ongoing investigation at MIT, by an outside law firm hired by the university, related to Epstein donations.'],
    context: 'Harvard',
    responses: 'None is called for: the sentence states when the President’s message came in relation to MIT’s investigation.',
    limit: 'A statement of timing. “Bacow” is Lawrence Bacow, then Harvard’s President. The clause about an outside law firm describes MIT’s investigation; CNN does not compare it with Harvard’s review. How each review was carried out is in the comparison table, from each institution’s own documents.',
  },
  {
    row: 'J-06', group: 'timing',
    heading: 'Harvard Magazine, February 2020',
    statement: 'In a brief on Harvard’s review of its gift policy, posted on 7 February 2020, Harvard Magazine wrote that Harvard’s vice president for alumni affairs and development “is consulting with his counterparts elsewhere”, and gave MIT’s report as one of two recent outside investigations at other universities.',
    cites: [{ id: 'hm-2020-giving-guidelines' }],
    passage: [
      'Comparable concerns have arisen at peer institutions, where such conversations are also under way',
      'on the handling of gifts from Epstein, after his conviction as a sex offender, principally to MIT’s Media Lab.',
      'The MIT report, released in January, documented policy loopholes, efforts to conceal the source of gifts, and errors of execution in accepting the monies.',
    ],
    context: 'Harvard',
    responses: 'MIT’s news release says its review found that no member of the senior team violated any law or breached any MIT policy; its wording is at row M-07 and on the comparison page.',
    limit: 'The magazine’s words. The words “his counterparts elsewhere” name no institution: the brief does not say that Harvard consulted MIT. The last sentence quoted is the magazine’s one-line summary of MIT’s report, which was not read for this site.',
  },
  {
    row: 'J-07', group: 'timing',
    heading: 'The Boston Globe, 1 May 2020',
    statement: 'The Boston Globe’s report of 1 May 2020 on Harvard’s report gave its date in relation to MIT’s.',
    cites: [{ id: 'globe-2020-report' }],
    passage: ['Harvard’s review of its Epstein’s ties comes four months after MIT released its investigation of the financier’s ties to that institution.'],
    responses: 'None is called for: the sentence reports the dates of two published reports.',
    limit: 'A statement of sequence. The Globe goes on to summarise MIT’s findings in its own words and figures; this site takes MIT’s figures from MIT’s documents. The Globe does not compare how the two reviews were done or what they concluded.',
  },
  {
    row: 'J-08', group: 'timing',
    heading: 'The Tech, 19 February 2026',
    statement: 'The Tech’s report of its interview with MIT’s president, Sally Kornbluth, said in the newspaper’s own words that the files released in 2026 were being felt at other universities, and named Harvard’s widened review.',
    cites: [{ id: 'tech-2026-kornbluth' }],
    passage: [
      'the law firm Goodwin Procter was hired to investigate the ties between the convicted sex offender and MIT, culminating in a 61-page report.',
      'Meanwhile, the ramifications of the new trove of files are already being felt at peer institutions.',
      'Down Massachusetts Avenue, Harvard has recently expanded its Epstein probe',
    ],
    responses: 'President Kornbluth’s own statements in the interview are at row M-11. What Harvard said on 11 February 2026 about widening its review is at row P-01.',
    limit: 'The sentences about Harvard are The Tech’s, not President Kornbluth’s. The article reports her as calling MIT’s 2020 report “thorough”; that word was about MIT’s report only, and she is not reported as saying anything about Harvard. The last sentence quoted continues with matters concerning a named person and another university, which are not used here.',
  },
  // ------------------------------------------------------------------ general
  {
    row: 'J-11', group: 'general',
    heading: 'Two general sentences',
    statement: 'Harvard Magazine wrote on 27 February 2026, of the years in which Epstein visited the Program’s offices, that he attended dinners with professors of both institutions. The Crimson wrote on 10 September 2025, in the words quoted below, of his dealings with scientists of both and his gifts to their programs.',
    cites: [{ id: 'hm-2026-nowak' }, { id: 'crimson-2025-epstein-birthday-album' }],
    passage: [
      'During that time, he cultivated friendships and attended dinners with Harvard and MIT professors and others.',
      'frequently associated with Harvard and MIT scientists and made major donations to their programs.',
    ],
    responses: 'Neither sentence names a person, so there is no one whose response belongs beside it.',
    limit: 'Each is one sentence of background in an article about something else. Neither names a person, a dinner, a date or a gift, and neither gives its basis. The Crimson’s words are the second half of a longer sentence. Neither says anything about a relation between the two institutions.',
  },
  {
    row: 'X-11', group: 'general',
    heading: 'A question in the Justice Department’s interview of Ghislaine Maxwell',
    statement: 'In the Justice Department’s published transcript of its interview of Ghislaine Maxwell on 25 July 2025, the Deputy Attorney General asked her twice, in different words, about Epstein and the two institutions together.',
    cites: [{ id: 'doj-2025-maxwell-interview-day2', loc: 'pp. 277–278 and 280–281' }],
    passage: [
      'what’s the reason behind him having -- developing those ties with Harvard, with MIT',
      'he had the relationship or wanted to have the relationships that he had with Harvard and with -- and with MIT?',
    ],
    responses: 'Her answer to the first question (pp. 277 to 278) was about Epstein’s interest in science; it is on <a href="/ghislaine-maxwell/">the page about the interview</a>. Her answer to the second (pp. 280 to 281) is at row X-11, with what is recorded of the person she named in it.',
    limit: 'The words quoted are the questioner’s. The second quotation runs across the break between pages 280 and 281. Her answers are the untested account of a person convicted in the case, given in a proffer interview. Her only words about MIT by name were: “Official (indiscernible) MIT too, yeah.”',
  },
];

/**
 * Kinds of statement for which no source was found. Each is limited to the sources read for this site and begins
 * “We found no” (docs/STYLE.md). None of them says that the thing did not happen. A line never describes a person
 * or a gathering by what was not found of them, and never says which statement is “nearest” to a thing not found.
 */
export const bothNotFound: string[] = [
  'We found no source that says Harvard and MIT coordinated, consulted each other or shared information about Epstein, his gifts or their reviews. Harvard Magazine’s phrase “consulting with his counterparts elsewhere” names no institution (J-06).',
  'We found no statement by either institution about the other in connection with Epstein, apart from the one footnote in Harvard’s report that cites MIT’s (J-01). MIT’s news release of January 2020, its FAQ and its president’s letters of 2019 and 2020 about Epstein, as read for this site, do not mention Harvard.',
  'We found no source that reports a single gift, or one arrangement, under which Epstein’s money went to both institutions. Epstein’s own list of 2008 gives no amounts and is not a record of any gift (J-10). The footnote of Harvard’s report says that Harvard never paid the researcher and that no funds donated to Harvard supported his work (J-01).',
  'We found no single source that reports another donor as giving to both institutions in connection with Epstein.',
  'We found no source that reports Epstein’s money, visits or correspondence at a body run jointly by Harvard and MIT.',
  'We found no news report that compares the two reviews of 2020 as reviews: who carried them out, how many people were interviewed, or how many documents were read. CNN’s clause that MIT’s investigation was “by an outside law firm” (J-05) and The Tech’s sentence that a law firm was hired (J-08) describe MIT’s review only; neither sets it against Harvard’s. The comparison on this site’s comparison page is this site’s own, made from each institution’s documents.',
  'We found no news report that compares who was disciplined at each institution.',
  'We found no news report that compares the sums each institution gave away or the changes each made to its gift policy.',
  'We found no source that compares what the two reviews recorded about donors other than Epstein.',
  'We found no report of a congressional committee or of the Justice Department that names both institutions. What was found is a transcript of an interview (X-11) and letters from a minority member (J-09).',
];
