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
    note: 'Words on the page the same as in the copy saved on 22 December 2026 (44 lines of text compared). The copy of 22 December already gave the longer address as its canonical link. The page is the President’s letter of 4 February 2021; the committee’s report is a separate document on another host, which was not reached.',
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
];

/**
 * Harvard hosts that could not be reached from the network this site's checks ran on, on 29 December 2026.
 * The request did not leave that network, so Harvard's server gave no answer. This says nothing about the pages.
 * No person is named here: a host is listed with the kind of page sought, not whose page it was.
 */
export const hostsNotReached: { host: string; sought: string }[] = [
  { host: 'news.harvard.edu', sought: 'the Harvard Gazette' },
  { host: 'provost.harvard.edu', sought: 'the External Review Committee’s report of January 2021; gift policies' },
  { host: 'alumni.harvard.edu', sought: 'the gift policy guide' },
  { host: 'hesma.harvard.edu', sought: 'the tables of the 2024 survey' },
  { host: 'oge.harvard.edu', sought: 'annual reports on disclosures and complaints' },
  { host: 'csndr.harvard.edu', sought: 'annual reports on disclosures and complaints' },
  { host: 'titleix.harvard.edu', sought: 'the Title IX Office’s pages' },
  { host: 'www.fas.harvard.edu', sought: 'messages of the Dean of the Faculty of Arts and Sciences' },
  { host: 'ped.fas.harvard.edu', sought: 'the Program for Evolutionary Dynamics’ pages' },
  { host: 'hms.harvard.edu', sought: 'Harvard Medical School’s pages' },
  { host: 'hls.harvard.edu', sought: 'Harvard Law School’s pages' },
  { host: 'genetics.hms.harvard.edu', sought: 'a department’s faculty page' },
  { host: 'arep.med.harvard.edu', sought: 'a laboratory’s pages' },
  { host: 'pgp.med.harvard.edu', sought: 'the Personal Genome Project’s pages' },
  { host: 'wyss.harvard.edu', sought: 'the Wyss Institute’s pages' },
  { host: 'hutchinscenter.fas.harvard.edu', sought: 'the Hutchins Center’s pages' },
  { host: 'www.math.harvard.edu', sought: 'a department’s directory page' },
  { host: 'www.oeb.harvard.edu', sought: 'a department’s directory page' },
  { host: 'www.physics.harvard.edu', sought: 'a department’s faculty page' },
  { host: 'english.fas.harvard.edu', sought: 'a department’s directory page' },
  { host: 'www.gse.harvard.edu', sought: 'a school’s directory page' },
];

export const harvardPagesRead = '2026-12-29';
