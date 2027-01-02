/**
 * What addresses on Harvard's own web hosts returned when this site requested them, and when.
 *
 * One entry per address. An entry records an answer on a date. It is not a statement about why an address
 * answered as it did, and nothing here may be worded as one: no "removed", "deleted", "taken down", "scrubbed",
 * "hidden", "still up" or "now". A refusal of an automated request says nothing about whether a person with a
 * browser can open the page. An address that this site made up by analogy and that answered 404 is not recorded:
 * it is not a page known to have existed.
 *
 * `sha256` is the SHA-256 of the bytes saved from the final address. Harvard's pages carry values that change
 * between requests (a week-numbered script name, the order of tags in the head), so two copies with the same
 * words can have different hashes. A matching hash shows the same bytes; a different hash does not show
 * different words. It is left out for a refusal, whose page carries a reference number that differs every time.
 *
 * To add a reading: add a line to `readings` of the entry, newest first, and leave the earlier lines in place.
 * `read` is the publisher's date (the date printed on the site); `readUtc` is the time of the request.
 * Several passes ran on 29 December 2026 and some addresses were requested by more than one of them; a reading
 * gives one of those requests, and docs/archive/harvard-pages-2026-12-29.json lists them all.
 * On 30 December 2026 some addresses were requested by more than one pass; docs/archive/harvard-pages-2026-12-30.json
 * lists every request of that day. A page that answered with HTTP 200 and a challenge page in place of its own text is
 * kept in that file only: no value of PageAnswer describes it.
 * On 1 January 2027 several passes ran for the page on the Clintons and Harvard; docs/archive/harvard-pages-2027-01-01.json
 * lists every request of that day to a Harvard host. Later that day four addresses were requested for the page on
 * Alan Dershowitz and Harvard; the same file lists them as a further part, and the two that the site cites are rows here.
 * A search address is not recorded: what a search page returns depends on how the search is built, and it is not a
 * record of the texts behind it.
 * The Harvard Crimson and Harvard Magazine are not Harvard's own hosts and are not listed here.
 */
export type PageAnswer =
  | 'returned the page'
  | 'redirected, then returned the page'
  | 'refused the request (403)'
  | 'not found (404)'
  | 'gone (410)';

export interface PageReading {
  /** Publisher's date of the request, ISO. */
  read: string;
  /** Time of the request, UTC, ISO 8601. */
  readUtc: string;
  answer: PageAnswer;
  /** HTTP status codes in order, e.g. '301, 200'. */
  http: string;
  /** Where a redirect led. */
  finalUrl?: string;
  /** SHA-256 of the saved bytes of the final address. Absent for a refusal. */
  sha256?: string;
  /** Size of the saved copy in bytes. */
  bytes?: number;
  /**
   * SHA-256 of the visible text of the saved copy, as scripts/lib/harvard-watch.mjs extracts it (body only; scripts,
   * styles and tags taken out; whitespace collapsed; week and version stamps in a footer dropped). Kept so that
   * `npm run watch:harvard` can tell a difference of words from a difference of bytes. Working data: it is not
   * printed on the page. Absent where no copy was obtained or the saved copy is not an HTML page.
   */
  textSha256?: string;
}

export interface HarvardPage {
  url: string;
  title: string;
  host: string;
  /** Id in src/data/sources.ts, where the site cites the page. */
  source?: string;
  /** Plain facts only: what was compared with what, and the result. Never a reason. */
  note: string;
  readings: PageReading[];
}

export const harvardPages: HarvardPage[] = [
  // ---------------------------------------------------------------- cited on this site
  {
    url: 'https://ogc.harvard.edu/sites/g/files/omnuum12481/files/ogc/files/report_concerning_jeffrey_e._epsteins_connections_to_harvard_university.pdf',
    title: 'Report Concerning Jeffrey E. Epstein’s Connections to Harvard University (PDF)',
    host: 'ogc.harvard.edu', source: 'harvard-2020-report',
    note: 'The address answered a plain automated request with an “Access Denied” page on 22 and on 29 December 2026. The report was not obtained from this address on either date. The copy read for this site is the one posted by the Boston Globe on DocumentCloud.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:19Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://www.harvard.edu/president/news/2020/report-regarding-jeffrey-epstein-s-connections-to-harvard',
    title: 'Report Regarding Jeffrey Epstein’s Connections to Harvard',
    host: 'www.harvard.edu', source: 'bacow-2020',
    note: 'Words on the page the same as in the copy saved on 22 December 2026 (67 lines of text compared). The copy of 22 December already gave the longer address as its canonical link.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:28:41Z', answer: 'redirected, then returned the page', http: '301, 200', finalUrl: 'https://www.harvard.edu/president/news-and-statements-by-president-bacow/2020/report-regarding-jeffrey-epstein-s-connections-to-harvard/', sha256: 'aa4563f84dd4e156c0884b5a8164e6ea2e8f9372911825a2f8e652e446d63c39', bytes: 49107, textSha256: '098cdebe515b921e1af259b124eaa6ed1dedaf32def9e883dcc32ad6b3eff332' }],
  },
  {
    url: 'https://www.harvard.edu/president/news/2019/a-message-to-the-community-regarding-jeffrey-epstein/',
    title: 'A Message to the Community Regarding Jeffrey Epstein',
    host: 'www.harvard.edu', source: 'harvard-2019-bacow',
    note: 'Words on the page the same as in the copy saved on 22 December 2026 (41 lines of text compared). The copy of 22 December already gave the longer address as its canonical link. The page prints “Published on September 13, 2019”; its metadata gives 2019-09-13T00:02:48Z, which is the evening of 12 September in Cambridge.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:28:43Z', answer: 'redirected, then returned the page', http: '301, 200', finalUrl: 'https://www.harvard.edu/president/news-and-statements-by-president-bacow/2019/a-message-to-the-community-regarding-jeffrey-epstein/', sha256: 'fa8d942d64a0cb11edd2d1cc76a3c66a92e759a6eb522153d1da963ca3b3915a', bytes: 39215, textSha256: '01025b8ee30c94273798370e004f0fe3fa73f7d26b4851e1cb31dc498c8aac70' }],
  },
  {
    url: 'https://www.harvard.edu/president/news/2021/report-of-the-external-review-committee-to-review-sexual-harassment/',
    title: 'Report of the External Review Committee to Review Sexual Harassment',
    host: 'www.harvard.edu', source: 'erc-2021',
    note: 'Words on the page the same as in the copy saved on 22 December 2026 (44 lines of text compared). The copy of 22 December already gave the longer address as its canonical link. The page is the President’s letter of 4 February 2021; the committee’s report is a separate document on another host; that address refused an automated request on 30 December 2026 and no copy was obtained.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:28:47Z', answer: 'redirected, then returned the page', http: '301, 200', finalUrl: 'https://www.harvard.edu/president/news-and-statements-by-president-bacow/2021/report-of-the-external-review-committee-to-review-sexual-harassment/', sha256: 'ca6f8f482746a04ddacb34d7ccd98ec8e92f088d24a2b01b285de31192d767de', bytes: 40338, textSha256: 'a557e79db281aa594845fc76fd64a84c5cafa50e5b5c846e4b32f9b22edbe96d' }],
  },
  {
    url: 'https://www.harvard.edu/president/news/2024/results-of-student-survey-on-sexual-misconduct-and-awareness',
    title: 'Results of Student Survey on Sexual Misconduct and Awareness',
    host: 'www.harvard.edu', source: 'harvard-2024-hesma',
    note: 'Words on the page the same as in the copy saved on 22 December 2026 (49 lines of text compared). The redirect adds a closing slash to the address.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:28:45Z', answer: 'redirected, then returned the page', http: '301, 200', finalUrl: 'https://www.harvard.edu/president/news/2024/results-of-student-survey-on-sexual-misconduct-and-awareness/', sha256: '25e800e64957066e09dacf7e71ea9e9ae9c8781a993257b6380d01890aab6b58', bytes: 41147, textSha256: 'dbf0b3009403044860746f04e810540f1b54af3757fbae308639941c530058b4' }],
  },
  {
    url: 'https://www.harvard.edu/denamingproposals',
    title: 'Denaming proposals',
    host: 'www.harvard.edu', source: 'harvard-2025-denaming-proposals-page',
    note: 'Words on the page the same as in the copies saved on 22 and on 27 December 2026 (252 lines of text compared with each). The redirect adds a closing slash to the address. The page prints “This page was last updated August 27, 2025.”; its metadata gives a modification time of 8 October 2026 and does not say what was modified.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:28:49Z', answer: 'redirected, then returned the page', http: '301, 200', finalUrl: 'https://www.harvard.edu/denamingproposals/', sha256: '8e5c4a36a188a756092223946cf1746a7ae7f2f829e8fc7463077de2c82425a2', bytes: 131734, textSha256: 'ba32f679223c6f1d1d3ebf4143f0d6c1ff7b88b299b397ff5e034358e8480419' }],
  },
  {
    url: 'https://www.harvard.edu/media-relations/2022/02/10/harvard-statements/',
    title: 'Harvard Statements (10 February 2022)',
    host: 'www.harvard.edu', source: 'harvard-2022-statement',
    note: 'The statements are word for word the same as in the copy saved on 22 December 2026. The site menu at the head of the page differs: the copy of 22 December listed “Resources in Times of Crisis”, “Admissions Lawsuit” and “Federal Research Funding”; the copy of 29 December lists nine other items in their place, from “Service to the Nation” to “Safeguarding Research”. The copy of 22 December is 43,023 bytes.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:28:50Z', answer: 'returned the page', http: '200', sha256: '1360516a07042dc5c352c5e7c468538fd7ba2c96e2f6ddcfda5bccca335f6cfd', bytes: 44381, textSha256: 'd3a660a68d7311a809aa0d2769ec2e59b1e0adab657f928349c71378f657fa88' }],
  },
  {
    url: 'https://www.harvard.edu/president/news-and-statements-by-president-bacow/2021/committee-to-articulate-principles-on-renaming/',
    title: 'Committee to Articulate Principles on Renaming',
    host: 'www.harvard.edu', source: 'harvard-2021-renaming-message',
    note: 'The same bytes as the copy saved on 28 December 2026.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:31Z', answer: 'returned the page', http: '200', sha256: 'ba7a9c3e1a47c35c42a33e3ac150f96fd927a4dedd7fa1affb93822ed0fd8b0f', bytes: 40620, textSha256: '57c23adc8622498a58ab0a1fa2b62a8dd421ca2a43c19852c6fecd76ceaab6c1' }],
  },
  {
    url: 'https://www.harvard.edu/president/news-and-statements-by-president-bacow/2020/charge-to-the-committee-to-articulate-principles-on-renaming/',
    title: 'Charge to the Committee to Articulate Principles on Renaming',
    host: 'www.harvard.edu', source: 'harvard-2020-renaming-charge',
    note: 'The same bytes as the copy saved on 28 December 2026.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:33Z', answer: 'returned the page', http: '200', sha256: '78f616d7abb06c3ce56b93cc46816831fa9929665725638d8d90655e9524a843', bytes: 41644, textSha256: '10a3690dbd8b67fd59f23a0d0580b7d0e70b39fd7cedcb3cec0464c705bdd17f' }],
  },
  {
    url: 'https://www.hks.harvard.edu/announcements/wexner-building-denaming-update',
    title: 'Wexner Building Denaming Update',
    host: 'www.hks.harvard.edu', source: 'hks-2026-wexner-building-denaming-update',
    note: 'Words on the page the same as in the copy saved on 27 December 2026.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:28Z', answer: 'returned the page', http: '200', sha256: '114c5373f1bcada8303dfe5de3248a070506f311a3402b26d7624eaee084b40a', bytes: 56821, textSha256: '11b7bb504bc8364f0657d94b4cbe24a6fd0e6a411b457a0f0b301b4f7fd0e9cc' }],
  },
  {
    url: 'https://www.hks.harvard.edu/announcements/hks-announces-jason-furman-director-mossavar-rahmani-center-business-and-government',
    title: 'HKS announces Jason Furman as Director of the Mossavar-Rahmani Center for Business and Government',
    host: 'www.hks.harvard.edu', source: 'hks-2026-furman-announcement',
    note: 'Words on the page the same as in the copy saved on 28 December 2026.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:33Z', answer: 'returned the page', http: '200', sha256: '94d01558d2840f1adac32872964c2da06156b0cae91cff82d7a8ccf917db77af', bytes: 59642, textSha256: 'ab5756221238f8f13c6a6ef4ebe5054e5073ca81dfcf22fcdcf69e5af020ba3b' }],
  },
  {
    url: 'https://www.hks.harvard.edu/announcements/75-million-gift-debra-and-leon-black-family-foundation-support-us-military-and',
    title: '$7.5 Million Gift from Debra and Leon Black Family Foundation to Support U.S. Military and Veteran Fellowship Program',
    host: 'www.hks.harvard.edu', source: 'hks-2018-black',
    note: 'Words on the page the same as in the copy saved on 22 December 2026.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:21Z', answer: 'returned the page', http: '200', sha256: 'aa3c88aa7b91b196d2753ed9d255a757fcbd0f3b12e8a81288e264a602d0f791', bytes: 57938, textSha256: '92fe33e3a4df58a70d09d25e65144ec3edb1cfa6b01c89778c2b81458cf99ee2' }],
  },
  {
    url: 'https://www.hks.harvard.edu/centers/wiener/programs/economy/our-work/reimagining-economy-blog/labor-market-impacts-energy',
    title: 'Labor Market Impacts of the Energy Transition',
    host: 'www.hks.harvard.edu', source: 'hks-2023-energy-transition-webinar',
    note: 'No earlier saved copy to compare with. The page as returned is dated October 16, 2023 and does not contain the name Epstein.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:36Z', answer: 'returned the page', http: '200', sha256: '5cc53b86e783c6a8d98cb947fda4136d1c259a7dcfc7865e92b2c82ad8a8791a', bytes: 45907, textSha256: '38be6963c15e8767c611967e89e0e2bb0277f592e760bc5eb48b28c2c2bca799' }],
  },
  {
    url: 'https://www.hupd.harvard.edu/annual-security-report',
    title: 'Annual Security Report and Clery Act statistics',
    host: 'www.hupd.harvard.edu', source: 'hupd-asr',
    note: 'The address answered a plain automated request with an “Access Denied” page on 15, 22 and 29 December 2026. The report was not obtained on any of those dates.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:24Z', answer: 'refused the request (403)', http: '403' }],
  },
  // ---------------------------------------------------------------- first read on 29 December 2026, and cited
  {
    url: 'https://www.harvard.edu/president/news-and-statements-by-president-bacow/2019/results-of-harvard-aau-student-survey-on-sexual-assault-and-misconduct/',
    title: 'Results of Harvard AAU Student Survey on Sexual Assault and Misconduct',
    host: 'www.harvard.edu', source: 'harvard-2019-aau-message',
    note: 'First read for this site on 29 December 2026; no earlier copy. The page prints “Published on October 15, 2019”.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:23:08Z', answer: 'returned the page', http: '200', sha256: 'a493a061494ff8ade638f57242e6b9ea9be80e3f3d70e9c99401cdf822406008', bytes: 41764, textSha256: 'bd7d48a2f2648f710a8168fd9dbbec89e4cfbc7ffc21badd1474628ab4cd1d2c' }],
  },
  {
    url: 'https://www.harvard.edu/president/news-faust/2015/statement-on-the-results-of-the-sexual-conduct-survey',
    title: 'Statement on the Results of the Sexual Conduct Survey',
    host: 'www.harvard.edu', source: 'harvard-2015-survey-statement',
    note: 'First read for this site on 29 December 2026; no earlier copy. The page prints “Published on September 21, 2015”.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:23:49Z', answer: 'returned the page', http: '200', sha256: '9c411f4d79d9fb9ed718b7c3108df354e618dd92e8ddb16ab7e19a9e882dbb52', bytes: 43936, textSha256: '13898a02740fb70700c83464a6416877d1b64725e8c5fe82281f631b6f63674d' }],
  },
  {
    url: 'https://www.hks.harvard.edu/more/about/policies/annual-security-and-fire-safety-report',
    title: 'Annual Security and Fire Safety Report',
    host: 'www.hks.harvard.edu', source: 'hks-annual-security-report-page',
    note: 'First read for this site on 29 December 2026; no earlier copy. The page prints no date.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:23:13Z', answer: 'returned the page', http: '200', sha256: '5601180ce240e77fec51d6449677a66e377151ddd8ab3536f409d868c7d8b80a', bytes: 54469, textSha256: '0b264dd51323e7b20a6a8c86f639eda98b0f58ef7fa59eba99713e796003ec66' }],
  },
  {
    url: 'https://www.harvard.edu/task-force-on-antisemitism/administrative-infrastructure-policies-procedures-and-training/',
    title: 'Administrative infrastructure, policies, procedures, and training',
    host: 'www.harvard.edu', source: 'harvard-2026-csndr-description',
    note: 'First read for this site on 29 December 2026, and only the passages on the Office for Community Support, Non-Discrimination, Rights and Responsibilities; no earlier copy. The page prints “Last updated November 2026”.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:23:51Z', answer: 'returned the page', http: '200', sha256: 'bcc02c50bf341073d13e2036dad9115f38d759393c589c7f844fe302aeefe67a', bytes: 141972, textSha256: '86a77d4b7df87ccb1fd549ac9b80051dc66b992d46a51ebda58ceb5ebb644e0e' }],
  },
  // ---------------------------------------------------------------- first read on 30 December 2026, and cited
  {
    url: 'https://news.harvard.edu/gazette/story/newsplus/wexners-give-3m-to-hkss-center-for-public-leadership/',
    title: 'Wexners give $3M to HKS’s Center for Public Leadership',
    host: 'news.harvard.edu', source: 'gazette-2012-wexner-cpl',
    note: 'No earlier copy. The page prints August 29, 2012.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:11:50Z', answer: 'returned the page', http: '200', sha256: '20619278d1a6529ea0db69c3c18c355f4d9784ff0689ad52f9292e0ea2be6682', bytes: 139632, textSha256: '7eb8e7d7f46ed54c8630a61d8d978f83a7aba224f1b41492329bea94b744e280' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2020/06/alan-garber-and-brian-lee-discuss-the-universitys-gift-policy',
    title: 'The changing ecosystem of philanthropy',
    host: 'news.harvard.edu', source: 'gazette-2020-gift-policy',
    note: 'No earlier copy. The redirect adds a closing slash to the address. The page prints June 30, 2020.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:10:32Z', answer: 'redirected, then returned the page', http: '301, 200', finalUrl: 'https://news.harvard.edu/gazette/story/2020/06/alan-garber-and-brian-lee-discuss-the-universitys-gift-policy/', sha256: '4d3cfa2f6ac9151b5b35ac0d00f7fb7c20ff5a01204bb906f2661707ded0fbf9', bytes: 152814, textSha256: '45ec5bd68ebe18d5aeec5e07f70d10072314230950e985701927efb3fdde7c97' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2021/02/harvard-issues-report-on-sexual-harassment/',
    title: 'Harvard issues report on sexual harassment',
    host: 'news.harvard.edu', source: 'gazette-2021-erc',
    note: 'No earlier copy. The page prints February 4, 2021.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:10:10Z', answer: 'returned the page', http: '200', sha256: 'd2db42323e15bca11a1c44e7526a29d3ff0674f6cdbafea0447e7e01c7b333e1', bytes: 152749, textSha256: 'f3d0d5ce9d2c7f062a29c0f28772ca3a2b7bfbe345c9f48c6b1b7e0cc36def16' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2024/10/significant-decline-in-sexual-misconduct-at-harvard-survey-finds/',
    title: 'Significant decline in sexual misconduct at Harvard, survey finds',
    host: 'news.harvard.edu', source: 'gazette-2024-hesma',
    note: 'No earlier copy. The page prints October 21, 2024. Two passes requested the address on 30 December 2026 and received the same bytes.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:10:16Z', answer: 'returned the page', http: '200', sha256: 'd66599e88fca1e724baf7c29271ef1bf1f9c8ec7ab5c97787b5e786010ecdc73', bytes: 146610, textSha256: 'ff9059c287651c40fb45ff5c9f6b368aed12253fe62c83783f5d5975c1ad8a0f' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2020/10/harvard-announces-committee-to-articulate-principles-on-renaming/',
    title: 'Harvard announces Committee to Articulate Principles on Renaming',
    host: 'news.harvard.edu', source: 'gazette-2020-renaming',
    note: 'No earlier copy. The page prints October 26, 2020.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:10:19Z', answer: 'returned the page', http: '200', sha256: '12c9cf9d7d2d9c5b43d6433148780c7e48ebfda363eb20dfb7c2d4f725cb9ce2', bytes: 155646, textSha256: '81473367287b6d7072b5d709b229237ac8865cd7c6d89b692e74523ce3200594' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2018/05/harvard-charts-road-ahead-on-title-ix-efforts/',
    title: 'The road ahead for Title IX efforts',
    host: 'news.harvard.edu', source: 'gazette-2018-05-title-ix',
    note: 'No earlier copy. The page prints May 14, 2018.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:09:38Z', answer: 'returned the page', http: '200', sha256: '68f737d9f1e6269f7ced5d2acf00745e8771497cb912bdc553616474ca6073ea', bytes: 153259, textSha256: '3b52f6ccdeaff1f1687a421bea82f9503540c83cd407582725d4dcdfcb52cd93' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2018/09/harvard-adds-to-title-ix-initiatives/',
    title: 'Harvard adds to Title IX initiatives',
    host: 'news.harvard.edu', source: 'gazette-2018-09-title-ix',
    note: 'No earlier copy. The page prints September 27, 2018.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:09:35Z', answer: 'returned the page', http: '200', sha256: 'ed2baa9ade7083c71900834ab59c5c4ec461e2ab835677e725e93330d047cf7c', bytes: 145254, textSha256: '7cea1e9f2d2addb2bebabf25a302c1fab0ec4d9aba64df6908ae7a78446391ca' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2019/04/harvard-launches-new-student-survey-on-sexual-misconduct/',
    title: 'New student survey asks about sexual assault and misconduct',
    host: 'news.harvard.edu', source: 'gazette-2019-survey-launch',
    note: 'No earlier copy. The page prints April 18, 2019. Two passes requested the address on 30 December 2026 and received the same bytes.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:11:19Z', answer: 'returned the page', http: '200', sha256: '78a7a4b98abb55fb29801d40d086a2459ec98a24f52fe94193187d0ef78608a0', bytes: 151308, textSha256: '0afb0d9ec86945bc3d97c8f66acf7708a3677694a5a41ab65bc9a94855c53c39' }],
  },
  {
    url: 'https://news.harvard.edu/wp-content/uploads/2015/09/final_report_harvard_9.21.15.pdf?m=1442784546&utm_source=SilverpopMailing&utm_medium=email&utm_campaign=Mailing%209.21.15%20',
    title: 'Report on the AAU Campus Climate Survey on Sexual Assault and Sexual Misconduct: Harvard University (PDF)',
    host: 'news.harvard.edu', source: 'harvard-2015-aau-report',
    note: 'No earlier copy. A PDF of 254 pages, dated September 21, 2015 on its cover. The address is given as Harvard’s page for the 2024 survey links to it.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:08:19Z', answer: 'returned the page', http: '200', sha256: '3a1556b31bfb9b6605d5ffa87996df396a8f17f2b1006c1abd614e0c38574080', bytes: 2728671 }],
  },
  {
    url: 'https://hesma.harvard.edu/',
    title: 'Higher Education Sexual Misconduct and Awareness Survey (HESMA)',
    host: 'hesma.harvard.edu', source: 'harvard-hesma-page',
    note: 'No earlier copy. The page prints no date. It links the Harvard report and data tables of the 2024 survey; those files were not obtained.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:07:53Z', answer: 'returned the page', http: '200', sha256: '3550cdca82a2417dfa5f29c9d43e883aa57830971b5099ab000655cda2b4cb59', bytes: 87651, textSha256: 'e23a089faf3e2c86f43ea0a27ea7bd099ab54fb509ffaa1b23eb09dcfad3cb4b' }],
  },
  {
    url: 'https://alumni.harvard.edu/sites/default/files/page/files/Gift_Policy_Guide_Overview.pdf',
    title: 'Gift Policy Guide (PDF)',
    host: 'alumni.harvard.edu', source: 'harvard-2020-gift-policy-guide',
    note: 'No earlier copy. A PDF of six pages, dated May 2020 on its cover.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:10:25Z', answer: 'returned the page', http: '200', sha256: '989d5acddc678fe4b8264fb715e1ca670f30f71079083f97465d7ed4eb6fae31', bytes: 77369 }],
  },
  // ---------------------------------------------------------------- first read on 1 January 2027, and cited
  {
    url: 'https://news.harvard.edu/gazette/story/2010/11/like-minded/',
    title: 'Like-minded',
    host: 'news.harvard.edu', source: 'gazette-2010-education-forum',
    note: 'No earlier copy. The page as returned is dated November 19, 2010 and does not contain the name Epstein.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:08:14Z', answer: 'returned the page', http: '200', sha256: 'f764bd9a34bcf087f6fe9f12c58f5e666f123e9b0def079bb6f5b7102fd94a73', bytes: 142945, textSha256: 'a705832224fade1e33854d5727429651d9614a432b86119279f3ed5fbfc059de' }],
  },
  {
    url: 'https://www.hks.harvard.edu/events/study-group-chris-whipple-2026-midterm-elections-preview-john-podesta',
    title: 'Study Group with Chris Whipple: 2026 Midterm Elections Preview with John Podesta',
    host: 'www.hks.harvard.edu', source: 'hks-2026-podesta-study-group-listing',
    note: 'A text copy of the page was saved on 23 December 2026; the two copies were not compared line by line. The page as returned gives the date of the event as October 27, 2026 and does not contain the name Epstein.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:08:17Z', answer: 'returned the page', http: '200', sha256: '58285d084fe91b24859ad325123e0298f6b09c0bd32237fe4689c06c9f54d0ff', bytes: 57451, textSha256: '7f745a3e53aff1ae4f257d56c18d627fd3a3cee015a35a9e7f3cf14ad3f56c85' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2013/10/alan-dershowitz-never-boring/',
    title: 'Alan Dershowitz: ‘Never boring’',
    host: 'news.harvard.edu', source: 'gazette-2013-dershowitz-never-boring',
    note: 'No earlier copy. The page as returned is dated October 4, 2013 and does not contain the name Epstein.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T23:09:26Z', answer: 'returned the page', http: '200', sha256: '5db424098aa28a709fa5c2f6653e40a225389e4ba2e62db182005133b823d8e1', bytes: 150523, textSha256: '5dcd02981288cb98a8b9747dbef12c1b1556f3ca604b9494128f2857d90eef28' }],
  },
  {
    url: 'https://hls.harvard.edu/today/panelists-reflect-on-dershowitzs-50-year-career/',
    title: 'Panelists reflect on Dershowitz’s 50-year career',
    host: 'hls.harvard.edu', source: 'hls-2013-dershowitz-panels',
    note: 'No earlier copy. The page’s metadata dates it 30 October 2013. The page as returned does not contain the name Epstein.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T23:09:31Z', answer: 'returned the page', http: '200', sha256: '14ccd30494c2f06a42a11af65ab4708db3865ecfe9a5e5e1ecee9bb73d6a2347', bytes: 611336, textSha256: '0bc50530c45c83df96b3fcbdcae1f83869087d93d21a7ba452c4d5a38e24c769' }],
  },
  // ---------------------------------------------------------------- read, not cited
  {
    url: 'https://www.harvard.edu/president/news/',
    title: 'News from the Office of the President (first page of the list)',
    host: 'www.harvard.edu',
    note: 'Words on the page the same as in a copy of the list saved on 27 December 2026 (107 lines of text compared). The page lists items dated 2 May 2025 to 8 December 2026. A list of titles is not a search of the messages.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:19:30Z', answer: 'returned the page', http: '200', sha256: 'aa3d8780781815fa1f76bf48bb1400c1f1d448ca70e17a3ed79a3d65aca781e8', bytes: 65142, textSha256: 'c29612afdd9fa1eca3e6a53e6cd158f1d8a644e04f32b546e536262b050962e1' }],
  },
  {
    url: 'https://www.hks.harvard.edu/news-announcements',
    title: 'News and Announcements, Harvard Kennedy School (first page of the list)',
    host: 'www.hks.harvard.edu',
    note: 'No earlier copy. The page lists 20 items dated 16 March to 2 December 2026. One concerns the Wexner name: “Wexner Building Denaming Update” (18 June 2026), listed above.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:23:56Z', answer: 'returned the page', http: '200', sha256: 'ab706c45bed07eb725f8d8339ee60202172ab9ce025381226cb17cba1c45584f', bytes: 96235, textSha256: '1e2e91083250f8561dfb0cc685127f9713e4d91eec370144cb3eb9188b9d7ae4' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2015/04/seeking-answers-on-campus-sexual-assault/',
    title: 'Seeking answers on campus sexual assault',
    host: 'news.harvard.edu',
    note: 'No earlier copy. The page prints April 12, 2015. Two passes requested the address on 30 December 2026 and received the same bytes.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:11:22Z', answer: 'returned the page', http: '200', sha256: '20aa2dfeb09a4dad5010233a27e61a48edf8ae6dd66aa72575e92b3de055c63d', bytes: 157285, textSha256: 'c5c0838c1950aa8608dccb0ced1b5e5f5ff9d1ddfd1839485422afd97aed1e32' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2023/11/committee-to-review-request-to-dename-winthrop-house/',
    title: 'Committee to review request to dename Winthrop House',
    host: 'news.harvard.edu',
    note: 'No earlier copy. The page prints November 16, 2023. It does not contain the name Epstein.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:10:22Z', answer: 'returned the page', http: '200', sha256: '535e08e6c04b657326471481b0c3f2b7dcec59d550ae1967a34682afa89fa136', bytes: 146898, textSha256: '6d8b5f977c84e388b5bb3f41d4cabc721ca7c942b184a1e29b2b6b53543ff4c5' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/story/2025/07/committee-recommends-maintaining-name-of-winthrop-house-adding-historical-context/',
    title: 'Committee recommends maintaining name of Winthrop House, adding historical context',
    host: 'news.harvard.edu',
    note: 'No earlier copy. The page prints July 17, 2025. It does not contain the name Epstein.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:10:25Z', answer: 'returned the page', http: '200', sha256: 'a38f3ca7f8979f107fba6a06b3d99ad62ff1b2f80d36ca47bd36cea5c6e2d2b3', bytes: 144588, textSha256: 'd66a9dd44658f4c762915a8f0dffb40ea858d68256d53a8b01be3734c3f8fb31' }],
  },
  {
    url: 'https://news.harvard.edu/gazette/archives/',
    title: 'All articles, Harvard Gazette (first page of the list)',
    host: 'news.harvard.edu',
    note: 'No earlier copy. The first of 935 numbered pages of a list, newest first. A list of titles is not a search of the articles.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:11:16Z', answer: 'returned the page', http: '200', sha256: '78be98105410af08ec64aa63aa93f782ee48d1dd8482f04ee6ec4a93946718a7', bytes: 213446, textSha256: 'ee1c8216c07f2afa6eacdac950b7394bbd458a45fe6b790c0c877c3fe98fc6da' }],
  },
  {
    url: 'https://hls.harvard.edu/',
    title: 'Harvard Law School (home page)',
    host: 'hls.harvard.edu',
    note: 'No earlier copy. The home page of the school’s site. No statement of the school was read from it.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:06:41Z', answer: 'returned the page', http: '200', sha256: '761c9323180ce7885e7b90b7dde7d26a43d095747d91b8539b502e55b64e8288', bytes: 709880, textSha256: 'babe49cec0a13b54af0a8e779d7ded11e79999ee658574c502f1f65e1a50cb5a' }],
  },
  {
    url: 'https://hls.harvard.edu/today/',
    title: 'Harvard Law Today (first page of the news list)',
    host: 'hls.harvard.edu',
    note: 'No earlier copy. A list of recent articles. A list of titles is not a search of the articles.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:07:44Z', answer: 'returned the page', http: '200', sha256: '25a3045dfc2d8d55c101b16fd4ba6eeff1707b8bf7c59009b06ca881aac0620b', bytes: 661859, textSha256: 'b90589d58b8a2de4781eaa735018fc531d085aaa2500cf34f19e27255e424e80' }],
  },
  // ---------------------------------------------------------------- requested on 1 January 2027, not cited
  {
    url: 'https://news.harvard.edu/gazette/tag/john-podesta',
    title: 'Harvard Gazette, articles tagged “John Podesta”',
    host: 'news.harvard.edu',
    note: 'No earlier copy. The page lists one tagged article, dated November 19, 2010. A list of tagged articles is not a search of the texts.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:09:17Z', answer: 'returned the page', http: '200', sha256: '0a167195fe6818d87ec0c7ad87c6c60a536c08ba6ab340a400cb0dc8b0069882', bytes: 122739, textSha256: '7f0a56edfa8bcb05117fc700f8c8d1aa5da7a2c350ccbf2d4ea24fd5a2c5d76a' }],
  },
  {
    url: 'https://www.hks.harvard.edu/centers/wiener/programs/economy/green-energy-transition',
    title: 'Green Energy Transition, Harvard Kennedy School',
    host: 'www.hks.harvard.edu',
    note: 'No earlier copy. The page does not contain the name Epstein.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:09:19Z', answer: 'returned the page', http: '200', sha256: '9b8389deacac8f5e9a72e265aef7bcb00b2fbbbabe0b3e8ce9a11e6b8e5fd7e3', bytes: 44758, textSha256: 'e510d26ed7fcf2eab3324748a20bdb074883df20c706a9c15f072eeaac3dbf0c' }],
  },
  {
    url: 'https://www.hks.harvard.edu/faculty-research/policy-topics/environment-energy/faculty-focus-climate',
    title: 'Harvard Kennedy School faculty focus on climate',
    host: 'www.hks.harvard.edu',
    note: 'No earlier copy. The page does not contain the name Epstein.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:09:23Z', answer: 'returned the page', http: '200', sha256: '77f5c0b33db4d3b14ef79e7eee50c49dce5049dcee47ebfba8c34cf83c1a0a83', bytes: 82957, textSha256: 'd5acc7d9dc7963f1ff21203bdb68b36e0964b325bc6936f18feaf8a807fa8faf' }],
  },
  {
    url: 'https://www.hks.harvard.edu/centers/cid/publications/including-oral-health-training-health-system-strengthening-program-rwanda',
    title: 'Including oral health training in a health system strengthening program in Rwanda',
    host: 'www.hks.harvard.edu',
    note: 'No earlier copy. A page for a publication. The page does not contain the name Epstein.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:09:24Z', answer: 'returned the page', http: '200', sha256: 'd010e96b58180e1ad58bb67f526ea6400ba10227af81894496a3212da3aadbba', bytes: 63885, textSha256: '1c70e95464550d9fd0d2856f8cd80534068bf774013b94743aa4c4e5b161573c' }],
  },
  {
    url: 'https://www.hks.harvard.edu/centers/wappp/community/students/student-funding/interns',
    title: 'Meet Our WAPPP Interns, Harvard Kennedy School',
    host: 'www.hks.harvard.edu',
    note: 'No earlier copy. The page does not contain the name Epstein.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:09:54Z', answer: 'returned the page', http: '200', sha256: '4de138de49f18a4bc95e31b1e54bbc1ba4c37bf72193c4d83985b22724b5a61a', bytes: 114146, textSha256: '1ebda8cbe7898807f6cf16f2507d6280d538f629eb951892c8570d0ed0c71e07' }],
  },
  {
    url: 'https://www.hks.harvard.edu/events/labor-market-impacts-energy-transition',
    title: 'Labor Market Impacts of the Energy Transition (events listing)',
    host: 'www.hks.harvard.edu',
    note: 'The address refused an automated request on 1 January 2027. No copy was obtained.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:08:30Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://hms.harvard.edu/news/advancing-wellness-education-workplace',
    title: 'A news page of Harvard Medical School (title not obtained)',
    host: 'hms.harvard.edu',
    note: 'The address refused an automated request on 1 January 2027. No copy was obtained.',
    readings: [{ read: '2027-01-01', readUtc: '2027-01-01T20:08:25Z', answer: 'refused the request (403)', http: '403' }],
  },
  // ---------------------------------------------------------------- refused, not cited
  {
    url: 'https://ogc.harvard.edu/report-concerning-Epstein',
    title: 'Office of the General Counsel page for the report (the address the General Counsel’s letter links to)',
    host: 'ogc.harvard.edu',
    note: 'The address refused an automated request on 29 December 2026. No copy was obtained.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:19:40Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://www.hupd.harvard.edu/clery-act-statistics',
    title: 'Clery Act criminal statistics',
    host: 'www.hupd.harvard.edu',
    note: 'The address answered a plain automated request with an “Access Denied” page on 29 December 2026. No copy was obtained.',
    readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:23:12Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://alumni.harvard.edu/giving/gift-policy-guide',
    title: 'Gift policy guide (page on the alumni site; the address the Harvard Gazette’s interview of 30 June 2020 links to)',
    host: 'alumni.harvard.edu',
    note: 'The address refused an automated request on 30 December 2026. No copy of this page was obtained. The PDF of the guide is at another address on the same host, listed above.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:09:17Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://provost.harvard.edu/files/provost/files/report_of_committee_to_president_bacow_january_2021.pdf',
    title: 'Report of the External Review Committee, January 2021 (PDF; the address the President’s letter links to)',
    host: 'provost.harvard.edu',
    note: 'The address answered a plain automated request with an “Access Denied” page on 30 December 2026. No copy was obtained.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:10:22Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://titleix.harvard.edu/',
    title: 'Title IX Office (home page)',
    host: 'titleix.harvard.edu',
    note: 'The address answered a plain automated request with an “Access Denied” page on 30 December 2026. No copy was obtained.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:07:46Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://oge.harvard.edu/',
    title: 'Office for Gender Equity (home page)',
    host: 'oge.harvard.edu',
    note: 'The address answered a plain automated request with an “Access Denied” page on 30 December 2026. No copy was obtained.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:07:48Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://csndr.harvard.edu/',
    title: 'Office for Community Support, Non-Discrimination, Rights and Responsibilities (home page)',
    host: 'csndr.harvard.edu',
    note: 'The address answered a plain automated request with an “Access Denied” page on 30 December 2026. No copy was obtained.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:07:51Z', answer: 'refused the request (403)', http: '403' }],
  },
  {
    url: 'https://www.fas.harvard.edu/',
    title: 'Faculty of Arts and Sciences (home page)',
    host: 'www.fas.harvard.edu',
    note: 'The address answered a plain automated request with an “Access Denied” page on 30 December 2026. No copy was obtained.',
    readings: [{ read: '2026-12-30', readUtc: '2026-12-30T16:06:41Z', answer: 'refused the request (403)', http: '403' }],
  },
];

/**
 * Harvard hosts that could not be reached from the network this site's checks ran on, with the publisher's date of
 * the request. The request did not leave that network, so Harvard's server gave no answer. This says nothing about
 * the pages. No person is named here: a host is listed with the kind of page sought, not whose page it was.
 * A host that was on this list for 29 December 2026 and answered on 30 December 2026 is taken off it and named in
 * `hostsAnsweredLater`; the kept record of 29 December still lists it for that day.
 */
export const hostsNotReached: { host: string; sought: string; on: string }[] = [
  { host: 'ped.fas.harvard.edu', sought: 'the Program for Evolutionary Dynamics’ pages', on: '2026-12-29' },
  { host: 'genetics.hms.harvard.edu', sought: 'a department’s faculty page', on: '2026-12-29' },
  { host: 'arep.med.harvard.edu', sought: 'a laboratory’s pages', on: '2026-12-29' },
  { host: 'pgp.med.harvard.edu', sought: 'the Personal Genome Project’s pages', on: '2026-12-29' },
  { host: 'wyss.harvard.edu', sought: 'the Wyss Institute’s pages', on: '2026-12-29' },
  { host: 'hutchinscenter.fas.harvard.edu', sought: 'the Hutchins Center’s pages', on: '2026-12-29' },
  { host: 'www.math.harvard.edu', sought: 'a department’s directory page', on: '2026-12-29' },
  { host: 'www.oeb.harvard.edu', sought: 'a department’s directory page', on: '2026-12-29' },
  { host: 'www.physics.harvard.edu', sought: 'a department’s faculty page', on: '2026-12-29' },
  { host: 'english.fas.harvard.edu', sought: 'a department’s directory page', on: '2026-12-29' },
  { host: 'www.gse.harvard.edu', sought: 'a school’s directory page', on: '2026-12-29' },
  { host: 'odr.harvard.edu', sought: 'the Office for Dispute Resolution’s pages', on: '2026-12-30' },
  { host: 'osapr.harvard.edu', sought: 'the pages of the Office of Sexual Assault Prevention and Response', on: '2026-12-30' },
  { host: 'iop.harvard.edu', sought: 'the Institute of Politics’ listing of an event', on: '2027-01-01' },
  { host: 'heep.hks.harvard.edu', sought: 'a news item of a Kennedy School programme', on: '2027-01-01' },
  { host: 'salatainstitute.harvard.edu', sought: 'a list of podcasts', on: '2027-01-01' },
  { host: 'hsph.harvard.edu', sought: 'a news item of the School of Public Health', on: '2027-01-01' },
  { host: 'hcuk.clubs.harvard.edu', sought: 'an article on a Harvard club’s site', on: '2027-01-01' },
  { host: 'hcdc.clubs.harvard.edu', sought: 'an article on a Harvard club’s site', on: '2027-01-01' },
  { host: 'archive.blogs.harvard.edu', sought: 'a post on a blog that Harvard hosts', on: '2027-01-01' },
];

/**
 * Hosts that the kept record of 29 December 2026 lists as not reached and that answered a request on 30 December
 * 2026. `answered` is what came back, in the words the page prints; it is an answer on a date and gives no reason.
 */
export const hostsAnsweredLater: { host: string; answered: string }[] = [
  { host: 'news.harvard.edu', answered: 'returned pages, listed above' },
  { host: 'hesma.harvard.edu', answered: 'returned its home page, listed above; the three files requested from it redirected to a host that is not Harvard’s, which was not reached' },
  { host: 'alumni.harvard.edu', answered: 'returned one file and refused one page, both listed above' },
  { host: 'hls.harvard.edu', answered: 'returned pages, listed above' },
  { host: 'provost.harvard.edu', answered: 'refused the two addresses requested (HTTP 403); one of them, the address of the External Review Committee’s report, is listed above' },
  { host: 'titleix.harvard.edu', answered: 'refused the request (HTTP 403)' },
  { host: 'oge.harvard.edu', answered: 'refused the request (HTTP 403)' },
  { host: 'csndr.harvard.edu', answered: 'refused the request (HTTP 403)' },
  { host: 'www.fas.harvard.edu', answered: 'refused the request (HTTP 403)' },
  { host: 'hms.harvard.edu', answered: 'returned, with HTTP 200, a challenge page in place of the school’s home page; no page of the school was obtained and no other address on the host was requested that day; on 1 January 2027 one address on the host refused the request, listed above' },
];

export const harvardPagesRead = '2027-01-01';
