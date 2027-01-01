/**
 * The index printed on /epstein-emails/: emails to or from Jeffrey Epstein that mention Harvard, or that a source
 * reports in its account of a Harvard matter, and that are public because an official body released them or
 * quoted them.
 *
 * The rules for this file (tests/data.test.ts holds the ones a test can hold):
 *  1. An email is recorded only as a named source gives it. The House committee's released documents are on
 *     Google Drive and Dropbox and the Justice Department's are in its own library; none of them was read for
 *     this site. The one file of released emails that was read, three pages on the site of the committee's
 *     Democratic members, does not mention Harvard and is not used. So every entry from those releases is a
 *     news report's account, and says so. A date, sender or recipient that the source does not give is
 *     "not given"; none is guessed.
 *  2. Every correspondent and every person mentioned is Epstein or a person with an entry in src/data/named.ts.
 *     `people` lists them by the name used there. An email that involves anyone else is not recorded here and its
 *     existence is not described.
 *  3. Nothing sexual, nothing about victims, nothing about health or family. SENSITIVE below is searched for in
 *     every field of every entry.
 *  4. Each entry has `limit` (an email shows what someone wrote, not that it was true or acted on) and `responses`
 *     (the published response of each living person in it, from the site's rows or the same source, or a
 *     statement that none is on record).
 *  5. Two emails are never joined, and an email is never joined to another fact, to suggest a relation between
 *     them. Where two sources may describe the same email and neither says so, the entries stay apart and say so.
 *  6. An entry that rests on a row already in the ledger says no more than the row and its page say. Words that
 *     are new to the site have a row of their own (E-01 to E-07), written for this page.
 *
 * `passage` holds the source's exact words: the words it quotes from the email, or, where marked in `limit`,
 * the source's own sentence.
 */
export type ReleaseId = 'harvard-2020' | 'house-2025-11' | 'doj-2025-26';

export interface EmailRelease {
  id: ReleaseId;
  name: string;
  by: string;
  when: string;
}

export const emailReleases: EmailRelease[] = [
  { id: 'harvard-2020', name: 'Harvard’s report of May 2020', by: 'Harvard University, Office of the General Counsel', when: '1 May 2020' },
  { id: 'house-2025-11', name: 'House Oversight Committee: documents from Epstein’s estate', by: 'Committee on Oversight, U.S. House of Representatives', when: '12 November 2025' },
  { id: 'doj-2025-26', name: 'Justice Department: releases of December 2025 and January 2026', by: 'U.S. Department of Justice', when: '19 December 2025 and 30 January 2026' },
];

export interface EmailEntry {
  /** The anchor on the page. */
  id: string;
  /** The year under which the entry is printed. A body of messages or an undated email is placed where the source says it began. */
  year: number;
  /** Order within the year. */
  order: number;
  heading: string;
  /** As the source gives it. */
  date: string;
  from: string;
  to: string;
  release: ReleaseId;
  /** Printed after the releasing body in place of the release’s dates, where the source does not give the date of the release. */
  releaseNote?: string;
  /** How the release reaches this page: the document itself, or the news report that read it. */
  through: string;
  /** What the source says, attributed. Plain text or simple HTML. */
  statement: string;
  cites: { id: string; loc?: string }[];
  passage: string[];
  /** Names exactly as in src/data/named.ts. */
  people: string[];
  /** Ledger rows. An E- row was written for this page; any other was already in the ledger. */
  rows: string[];
  responses: string;
  limit: string;
}

export const emailEntries: EmailEntry[] = [
  {
    id: 'rosovsky-2012', year: 2012, order: 1,
    heading: 'Henry Rosovsky to Epstein, after a meeting of April 2012',
    date: 'Not given. The Crimson says only that the email followed a meeting of April 2012.',
    from: 'Henry A. Rosovsky', to: 'Jeffrey Epstein',
    release: 'doj-2025-26', through: 'The Harvard Crimson, 1 February 2026, reporting Justice Department files. The email was not read for this site.',
    statement: 'The Crimson reported, from Justice Department files, that after a meeting of April 2012 Henry Rosovsky, a former dean of Harvard’s Faculty of Arts and Sciences, emailed Epstein that a group of people he had assembled was “extremely interesting” and expressed hope that their next session would be “a bit more one on one.”',
    cites: [{ id: 'crimson-2026-hillel' }],
    passage: ['extremely interesting', 'a bit more one on one.'],
    people: ['Henry A. Rosovsky', 'Jeffrey Epstein'],
    rows: ['E-05', 'P-13'],
    responses: 'No response to this email is on record. Mr Rosovsky died in 2022, and the article records no comment made for him. His statements on other matters are in his entry in <a href="/named/">the index of people named</a>.',
    limit: 'Two short phrases set in the Crimson’s own sentence. That sentence does not make clear which of the two men had assembled the group, and the article does not say who was in it, where the meeting was held or whether a further session took place. The quoted words do not name Harvard. The article says he was scheduled to meet Epstein in Cambridge at least four times between 2011 and 2013 (row P-13); apart from the meeting of April 2012 it does not say which took place.',
  },
  {
    id: 'summers-2013-2019', year: 2013, order: 1,
    heading: 'Lawrence Summers and Epstein: a body of messages, 2013 to 2019',
    date: '2013 to 5 July 2019. A description of many messages, not of one email.',
    from: 'Lawrence H. Summers and Jeffrey Epstein, in both directions', to: 'Each other',
    release: 'house-2025-11', through: 'The Harvard Crimson, 12 and 17 November 2025, which says that it reviewed the messages. They were not read for this site.',
    statement: 'The Crimson reported that it reviewed hundreds of messages between Lawrence Summers, Harvard’s president from 2001 to 2006, and Epstein, spanning 2013 to 2019 and continuing until 5 July 2019. Row N-04 and <a href="/document-releases/#summers-emails">the page about the releases</a> give what the Crimson and other outlets reported from them.',
    cites: [{ id: 'crimson-2025-summers-emails' }, { id: 'crimson-2025-summers-steps-back' }],
    passage: [],
    people: ['Lawrence H. Summers', 'Jeffrey Epstein'],
    rows: ['N-04'],
    responses: 'Mr Summers wrote to the Crimson for its article of 12 November 2025: “I have great regrets in my life,” and “As I have said before, my association with Jeffrey Epstein was a major error of judgement.” On 17 November 2025 he said: “I am deeply ashamed of my actions and recognize the pain they have caused. I take full responsibility for my misguided decision to continue communicating with Mr. Epstein.” (row N-05). University spokespeople declined to comment on the first article and referred the Crimson to Harvard’s 2020 report.',
    limit: 'A newspaper’s description of documents that were not read for this site. The number of messages a newspaper reviewed is not the number released. The description does not say what any one message says, and no message is quoted in this entry. Harvard Magazine reported commentary that the emails did not suggest the commission of a crime (row N-04).',
  },
  {
    id: 'summers-consulting', year: 2013, order: 2,
    heading: 'Emails about two consulting projects, one of which mentions a “Harvard team”',
    date: 'Not given for the email that mentions a “Harvard team”. The Globe says that Epstein arranged the projects starting in 2013.',
    from: 'Lawrence H. Summers for the email that mentions a “Harvard team”. Not given for the other emails the Globe draws on.', to: 'Not given',
    release: 'doj-2025-26', through: 'The Boston Globe, 25 February 2026, reporting Justice Department files. The emails were not read for this site.',
    statement: 'The Boston Globe reported, from the Justice Department files, that starting in 2013 Epstein arranged two international consulting projects for Lawrence Summers, and that in one email about one of them Mr Summers mentioned the involvement of a “Harvard team”. Row N-12 and <a href="/document-releases/#summers-emails">the page about the releases</a> give the rest of the Globe’s account, with the figures proposed in the emails.',
    cites: [{ id: 'globe-2026-spotlight' }],
    passage: ['In one email about the project, Summers mentioned the involvement of a “Harvard team.”'],
    people: ['Lawrence H. Summers', 'Jeffrey Epstein'],
    rows: ['N-12'],
    responses: 'The Globe reported that Mr Summers declined to answer its questions about his financial and personal relationship with Epstein. His statements are at row N-05.',
    limit: 'The passage is the Globe’s own sentence; of the email it quotes two words. The Globe does not say who the “Harvard team” was, or whether any Harvard body took part. A figure proposed in an email is not a payment: the Globe wrote that it was “unclear how much Summers stood to make”. One newspaper’s reading of documents that were not read for this site.',
  },
  {
    id: 'new-2014-thread', year: 2014, order: 1,
    heading: 'Elisa New and Epstein: a thread of 2014 about a proposed contribution, as the Crimson reports it',
    date: '2014. Month and day not given.',
    from: 'Elisa F. New (the words quoted)', to: 'Jeffrey Epstein for the first words quoted, which the Crimson says she “told him”; not given for the others. The Crimson describes a thread between the two.',
    release: 'house-2025-11', through: 'The Harvard Crimson, 12 November 2025, which says that a House committee released the emails and that it reviewed them. They were not read for this site.',
    statement: 'The Crimson reported that in a 2014 thread Elisa New, a Harvard professor who is now emerita, and Epstein discussed a potential $500,000 contribution to her “Poetry in America” project. It reported that, according to an email from her, Epstein and Lawrence Summers had previously talked about the idea, and that she asked Epstein for feedback and edits on her draft budget. It quoted her: “It will absolutely be a Harvard gift,” and that the donation “will count as Campaign success.” It reported that a proposal said the planned funding “would underwrite interviews with prominent figures — including Bill Clinton”, and was intended, she wrote, to “give me discretion over its disbursement to Harvard and WGBH.” It reported that she wrote that Mr Summers had told her that Epstein and “a friend would like to contribute.”',
    cites: [{ id: 'crimson-2025-summers-emails' }],
    passage: ['It will absolutely be a Harvard gift,', 'will count as Campaign success.', 'give me discretion over its disbursement to Harvard and WGBH.', 'a friend would like to contribute.'],
    people: ['Elisa F. New', 'Jeffrey Epstein', 'Lawrence H. Summers', 'Bill Clinton'],
    rows: ['N-15', 'C-12', 'E-01'],
    responses: 'Professor New’s published statements are at row N-16. The Boston Globe reported on 18 November 2025 that she did not respond to its detailed questions and that she said she was “deeply sorry for maintaining contact with him.” Mr Summers wrote to the Crimson for the same article: “I have great regrets in my life,” and “As I have said before, my association with Jeffrey Epstein was a major error of judgement.” The article records no comment from Mr Clinton, and the sources read record none from him on the proposal; CNN reported on 27 February 2026 that he said in his opening statement to a House committee: “I saw nothing, and I did nothing wrong,”. University spokespeople declined to comment on the article and referred the Crimson to Harvard’s 2020 report.',
    limit: 'This shows what Professor New wrote, including what she wrote that Mr Summers had told her. It does not show that he said it, that it was true or that anything was done. The sources checked do not say that the $500,000 contribution was made (row N-15). The interviews are a plan stated in a proposal: the article does not say that Mr Clinton was interviewed, that he knew of the proposal or that he knew who was to pay for it (row C-12), and the other people the proposal named are not listed on this site. The Crimson does not name the friend, and it does not say whether the words quoted come from one message or from several.',
  },
  {
    id: 'new-2014-globe', year: 2014, order: 2,
    heading: 'Elisa New to Epstein in 2014, as the Boston Globe reports it',
    date: '2014. Month and day not given.',
    from: 'Elisa F. New', to: 'Jeffrey Epstein',
    release: 'house-2025-11', through: 'The Boston Globe, 18 November 2025, which says that a House committee released the emails the week before. They were not read for this site.',
    statement: 'The Boston Globe reported that in 2014 Professor New wrote to Epstein that Lawrence Summers had told her that both Epstein and a friend wanted to donate to her work, “suggesting a $500,000 gift”, in the Globe’s words. It quoted her: “Hallelujah and thank you a million times, Jeffrey,” and “your friend would like this to be a Harvard gift.”',
    cites: [{ id: 'globe-2025-report-omitted-gift' }],
    passage: ['Hallelujah and thank you a million times, Jeffrey,', 'your friend would like this to be a Harvard gift.'],
    people: ['Elisa F. New', 'Jeffrey Epstein', 'Lawrence H. Summers'],
    rows: ['E-07', 'D-13'],
    responses: 'The Globe reported in the same article that Professor New did not respond to its detailed questions, and that she said she was “deeply sorry for maintaining contact with him.” (row N-16). It reported that Mr Summers said in a statement that he was “deeply ashamed of my actions and recognize the pain they have caused.”',
    limit: 'The Globe’s account of an email that was not read for this site. Neither newspaper says whether this email belongs to the thread that the Crimson describes in the entry before this one, and this page does not say that it does. The Globe does not name the friend in this passage, and its sentence does not make clear who suggested the figure. What she wrote that Mr Summers had told her is her account, not his. The sources checked do not say that a gift of $500,000 was made (row N-15).',
  },
  {
    id: 'nowak-2014-05', year: 2014, order: 3,
    heading: 'Martin Nowak to Epstein, May 2014, as Harvard’s report prints it',
    date: 'May 2014. Day not given.',
    from: 'Martin A. Nowak', to: 'Jeffrey Epstein',
    release: 'harvard-2020', through: 'Harvard’s report itself, read in full for this site. The report says that he “wrote Epstein”; it does not say that the message was an email.',
    statement: 'Harvard’s 2020 report says, in a footnote, that in May 2014 Professor Martin Nowak, the director of the Program for Evolutionary Dynamics, “wrote Epstein”, and prints his words. The footnote is attached to the report’s statement that in 2014 Professor Nowak “needed additional funds to keep PED operating at its One Brattle Square offices”. PED is the Program.',
    cites: [{ id: 'harvard-2020-report', loc: 'p. 22, footnote 15' }],
    passage: ['it was great to talk. our current lease ends on 30 June 2015. [...] so it would be good to get something this summer. We could then extend our lease until 2017.'],
    people: ['Martin A. Nowak', 'Jeffrey Epstein'],
    rows: ['E-06'],
    responses: 'No response to this passage is on record. On 26 March 2021 Professor Nowak said: “While I have always been grateful to anyone who would support my research, I regret the connection I was part of fostering between Harvard and Jeffrey Epstein and the hurt that it has caused.” In a statement to the Boston Globe on 25 February 2026 he wrote: “I had no knowledge of his crimes,” and “I was urged to cultivate Mr. Epstein to continue his financial support of academic endeavors.”',
    limit: 'The report shows what he wrote, not that anything was given in answer to it. The words speak of the Program’s lease and do not name Harvard. The square brackets mark one sentence left out here, which refers to a member of the Program’s staff by office. The report prints no closing quotation mark. What the report found about gifts to the Program is on <a href="/program-for-evolutionary-dynamics/">the page about the Program</a>.',
  },
  {
    id: 'epstein-church-2014-07', year: 2014, order: 4,
    heading: 'Epstein to George Church, July 2014',
    date: 'July 2014. Day not given.',
    from: 'Jeffrey Epstein', to: 'George M. Church',
    release: 'doj-2025-26', releaseNote: 'The date of the release is not given: CNN says only that the Justice Department released the emails.',
    through: 'CNN, 19 February 2026, reporting emails released by the Justice Department. CNN does not give the date of the release. The email was not read for this site.',
    statement: 'CNN reported that in July 2014 Epstein emailed George Church, a professor at Harvard Medical School: “I have a great idea. lets speak today if possible.” What CNN reported about the emails that followed, and what it did not find, is at rows D-09 and G-18 and on <a href="/harvard-medical-school/#venture">the page about the Medical School</a>.',
    cites: [{ id: 'cnn-2026-donations' }],
    passage: ['I have a great idea. lets speak today if possible.'],
    people: ['George M. Church', 'Jeffrey Epstein'],
    rows: ['D-09', 'G-18'],
    responses: 'CNN wrote in the same article that Professor Church did not reply to its requests for comment, and that he has not been “accused of any wrongdoing in relation to Epstein’s crimes.” In 2019 Professor Church told STAT: “I certainly apologize for my poor awareness and judgment.”',
    limit: 'The quoted words do not name Harvard and do not say what the idea was. CNN’s page links them to a file on the Justice Department’s site numbered EFTA01980272, in the Department’s “DataSet 10”. The number is taken from CNN’s link. The file itself was not read: the Department’s site answered a request for it with an age-verification page, and the request was not repeated.',
  },
  {
    id: 'epstein-summers-2014-11', year: 2014, order: 5,
    heading: 'Epstein and Lawrence Summers, November 2014: whether Harvard would accept a donation',
    date: 'November 2014. Day not given.',
    from: 'Jeffrey Epstein (a question, in the Globe’s paraphrase) and Lawrence H. Summers (the words quoted)', to: 'Each other',
    release: 'doj-2025-26', through: 'The Boston Globe, 25 February 2026, which says “the new documents show” and gives no document number. The emails were not read for this site.',
    statement: 'The Boston Globe reported that in a November 2014 email exchange about Elisa New’s project Epstein asked Lawrence Summers whether Harvard would accept his donation, and that Mr Summers suggested funding options outside Harvard, writing that even “asking will generate much discussion and people who don’t like Lisa and me will go to town.”',
    cites: [{ id: 'globe-2026-spotlight' }],
    passage: ['asking will generate much discussion and people who don’t like Lisa and me will go to town.'],
    people: ['Lawrence H. Summers', 'Jeffrey Epstein', 'Elisa F. New'],
    rows: ['N-47'],
    responses: 'The Globe reported that Mr Summers declined to answer its questions about his financial and personal relationship with Epstein; his statements are at row N-05. Professor New’s statements are at row N-16.',
    limit: 'Epstein’s question is given in the Globe’s paraphrase; only Mr Summers’s words are quoted. One newspaper’s reading of released emails. The exchange shows what was written, not what was then done: the sources checked do not say that the contribution discussed in 2014 was made (row N-15).',
  },
  {
    id: 'new-2015-supporter', year: 2015, order: 1,
    heading: 'Elisa New to Epstein, 2015: “such a wonderful supporter”',
    date: '2015. Month and day not given.',
    from: 'Elisa F. New', to: 'Jeffrey Epstein',
    release: 'house-2025-11', through: 'The Harvard Crimson, 11 December 2025, reporting emails that it says the House Oversight Committee released the month before. The email was not read for this site.',
    statement: 'The Crimson reported that in a 2015 email to Epstein Professor New wrote: “Jeffrey, you have been such a wonderful supporter of my Poetry in America project,”.',
    cites: [{ id: 'crimson-2025-poetry' }],
    passage: ['Jeffrey, you have been such a wonderful supporter of my Poetry in America project,'],
    people: ['Elisa F. New', 'Jeffrey Epstein'],
    rows: ['E-02'],
    responses: 'The article says of Professor New: “She did not respond to multiple requests for comment for this article.” Her other statements are at row N-16. The article also says: “A University spokesperson did not respond to a request for comment Thursday afternoon.”',
    limit: 'Her words as the Crimson quotes them. They do not say what support had been given by then, and the quoted words do not name Harvard. The article quotes another message of 2015 from her to Epstein, which is the next entry; it does not say whether the two are one email. The gift on record from an Epstein foundation to her nonprofit is $110,000 in 2016 (row N-15).',
  },
  {
    id: 'new-2015-gift', year: 2015, order: 2,
    heading: 'Elisa New to Epstein, 2015: on a gift from Leon Black',
    date: '2015. Month and day not given.',
    from: 'Elisa F. New', to: 'Jeffrey Epstein',
    release: 'house-2025-11', through: 'The Harvard Crimson, 11 December 2025, reporting emails that it says the House Oversight Committee released the month before. The email was not read for this site.',
    statement: 'The Crimson reported that Professor New wrote to Epstein in 2015: “The Leon Black gift changed everything for me last year,” and “It gave me leverage, enabling me to set down a solid Harvard base for my activities by giving the school something to point to.” It reported that she added: “The money did it: as soon as they heard about the gift, they took my project more seriously,”. Row D-13 records what the Crimson and the Globe reported about the gift.',
    cites: [{ id: 'crimson-2025-poetry' }],
    passage: ['The Leon Black gift changed everything for me last year,', 'It gave me leverage, enabling me to set down a solid Harvard base for my activities by giving the school something to point to.', 'The money did it: as soon as they heard about the gift, they took my project more seriously,'],
    people: ['Elisa F. New', 'Jeffrey Epstein', 'Leon Black'],
    rows: ['D-13', 'E-03'],
    responses: 'Professor New did not respond to the Crimson’s requests for comment for this article; her other statements are at row N-16. The Crimson’s article records no response from Mr Black on this gift and does not say whether he was asked; the Boston Globe reported on 18 November 2025 that a spokesperson for him declined to comment. The statement his representative made for Harvard’s 2020 report is about other gifts and does not speak of this one. A University spokesperson did not respond to the Crimson’s request.',
    limit: 'Her own account in an email, not a finding about the gift. The article does not say who “they” were, does not give the amount, and does not say whether the gift went to Harvard or to the nonprofit that produces her series. The Crimson’s description of Epstein’s part in the gift is the newspaper’s and is not a quotation from this email (row D-13).',
  },
  {
    id: 'epstein-ito-2019', year: 2019, order: 1,
    heading: 'Epstein to Joi Ito, 2019: a mention of Andrew Farkas and the Hasty Pudding',
    date: '2019. The Crimson says “a string of messages beginning in February” and “the spring of 2019”; days not given.',
    from: 'Jeffrey Epstein (the words quoted)', to: 'Joi Ito',
    release: 'house-2025-11', releaseNote: 'The date of the release is not given. The Crimson, on 27 November 2025, says “emails released by Congress last week” and does not name the committee; the Boston Globe says the emails “were released by the House Oversight Committee in November.”',
    through: 'The Harvard Crimson, 27 November 2025, reporting “emails released by Congress last week”; and the Boston Globe, 4 December 2025. The emails were not read for this site.',
    statement: 'The Crimson reported that, after Joi Ito, then the director of the MIT Media Lab, told Epstein that a $25,000 gift had been rejected, Epstein wrote: “i can have andrew farkas , he gave a building to the hasty pudding harvard. fund plant guys,”. It reported that when Mr Ito replied that Mr Farkas could contribute directly to him at MIT and asked about the amount, Epstein replied: “100-200.” The Boston Globe, reporting the same emails, wrote: “It is not known whether Farkas himself donated to the MIT lab.”',
    cites: [{ id: 'crimson-2025-pudding-gratitude' }, { id: 'globe-2025-hasty-pudding' }],
    passage: ['i can have andrew farkas , he gave a building to the hasty pudding harvard. fund plant guys,', '100-200.'],
    people: ['Jeffrey Epstein', 'Joi Ito', 'Andrew Farkas', 'Hasty Pudding Institute of 1770', 'Massachusetts Institute of Technology'],
    rows: ['E-04', 'P-09', 'P-25'],
    responses: 'The Crimson’s article records no comment from Mr Farkas on this exchange. The Globe’s article quotes a spokesperson for him: “While Mr. Farkas’ dealings with Mr. Epstein were entirely related to their business relationship, he regrets their association and condemns Epstein’s crimes”. Mr Farkas wrote, in a statement the Crimson published on 1 February 2026, that his connections to Epstein were “professional, not personal” (row P-09); the New York Times wrote in July 2026 that he “has never been accused of any criminal behavior or charged with any crime” (row P-25). The sources read record no response from Mr Ito to this exchange. The Tech reported that he wrote in an apology of 15 August 2019: “In all of my interactions with Epstein, I was never involved in, never heard him talk about, and never saw any evidence of the horrific acts that he was accused of. That said, I take full responsibility for my error in judgment.” Neither article records a comment from the Hasty Pudding Institute or from MIT on this exchange. The Institute’s statements about the gifts it received are on <a href="/donors-and-community/#pudding">the page about donors and community</a>.',
    limit: 'This shows what Epstein wrote about Mr Farkas. It does not show that Mr Farkas knew of it, agreed to it or gave anything, and neither article reports such a gift. The article gives no unit for “100-200”. The two newspapers word Mr Ito’s description of the rejected gift differently, so it is not quoted here. They also differ on the interval: the Crimson writes that Epstein “immediately suggested turning to Farkas instead”, and the Globe that he did so “Several months later”. The Globe prints Epstein’s sentence with small differences and without its last three words. What Epstein wrote about a building is his own statement; what this site records about Mr Farkas and the Hasty Pudding Institute is on <a href="/donors-and-community/#farkas-epstein">the page about donors and community</a>.',
  },
];

/** Words searched for in every field of every entry (rule 3). */
export const SENSITIVE = /\b(sex\w*|victim\w*|survivor\w*|minors?|underage|girls?|massage\w*|traffick\w*|rape\w*|assault\w*|abus\w*|prostitut\w*|nude|naked|health|illness\w*|diagnos\w*|patients?|genomes?|DNA|sequenc\w*|honeymoon|daughters?|sons?|child\w*|girlfriend\w*|pregnan\w*)\b/i;

/**
 * Pages and documents that were asked for and not read, with the address and what came back. The address of an
 * official page is given in full. The address of a news article is given up to its headline: an article that was
 * not read is not characterised by its headline, least of all one that names people. The full addresses are in
 * docs/LAUNCH-CHECKLIST.md. Each was requested once and not again. Printed on the page under "What this index does not contain".
 *
 * Two rows stood here until a further pass of 1 January 2027: the committee's page for its release of 12 November
 * 2025 and the front page of its minority's site, both refused by the proxy an earlier pass used. The further pass
 * read the first (it is in the register) and pages of the second; the page says so under "refused".
 */
export const emailsNotRead: { what: string; url: string; result: string }[] = [
  { what: 'The search of the site of the House Oversight Committee’s Democratic members, for the words Epstein and Harvard', url: 'https://oversightdemocrats.house.gov/search?q=Epstein+Harvard', result: 'HTTP 403, an “Access Denied” page. No search of that site by word was therefore run; its lists of press releases were read instead, and not for every month.' },
  { what: 'The Justice Department’s Epstein library', url: 'https://www.justice.gov/epstein', result: 'Returned a page that checks for automated browsers, with no content.' },
  { what: 'The search of that library, for the word Harvard', url: 'https://www.justice.gov/multimedia-search?keys=Harvard&page=0', result: 'HTTP 403, “Access Denied”. No search of the Department’s library was therefore run.' },
  { what: 'The Justice Department file that CNN links for the email of July 2014', url: 'https://www.justice.gov/epstein/files/DataSet%2010/EFTA01980272.pdf', result: 'Returned the Department’s age-verification page, not the document. No other file of the Department’s releases was requested.' },
  { what: 'A search of the House Judiciary Committee minority’s site', url: 'https://democrats-judiciary.house.gov/search?keys=epstein+harvard', result: 'HTTP 403.' },
  { what: 'Axios, 19 February 2026', url: 'https://www.axios.com/local/boston/2026/02/19/', result: 'HTTP 403. The address is given up to the article’s headline, which was not read and is not repeated here.' },
  { what: 'The Chronicle of Higher Education', url: 'https://www.chronicle.com/article/', result: 'HTTP 403. The address is given up to the article’s headline, which was not read and is not repeated here.' },
  { what: 'Boston.com, 3 February 2026', url: 'https://www.boston.com/news/national-news/2026/02/03/', result: 'Refused by the proxy the request was made through. The address is given up to the article’s headline, which was not read and is not repeated here.' },
  { what: 'NPR, 20 November 2025', url: 'https://www.npr.org/2025/11/20/nx-s1-5613427/', result: 'Refused by the proxy the request was made through. The address is given up to the article’s headline, which was not read and is not repeated here.' },
  { what: 'Scientific American', url: 'https://www.scientificamerican.com/article/', result: 'Refused by the proxy the request was made through. The address is given up to the article’s headline, which was not read and is not repeated here.' },
  { what: 'Times Higher Education', url: 'https://www.timeshighereducation.com/news/', result: 'Refused by the proxy the request was made through. The address is given up to the article’s headline, which was not read and is not repeated here.' },
  { what: 'NBC News', url: 'https://www.nbcnews.com/news/us-news/', result: 'Refused by the proxy the request was made through. The address is given up to the article’s headline, which was not read and is not repeated here.' },
  { what: 'An Associated Press report carried by CP24, 13 February 2026', url: 'https://www.cp24.com/news/world/2026/02/13/', result: 'Refused by the proxy the request was made through. The address is given up to the article’s headline, which was not read and is not repeated here. The same report was read in the copy the Boston Globe carried; it quotes no email that mentions Harvard.' },
  { what: 'A report carried by Yahoo News', url: 'https://www.yahoo.com/news/articles/', result: 'Refused by the proxy the request was made through. The address is given up to the article’s headline, which was not read and is not repeated here.' },
];
