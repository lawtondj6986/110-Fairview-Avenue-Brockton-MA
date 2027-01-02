/**
 * Site-wide settings. Everything whoever maintains the site is likely to change lives here.
 */
export const site = {
  /** Working title. It deliberately does not read as an official Harvard property. */
  name: 'Harvard Public Record Project',
  shortName: 'Public Record Project',
  tagline: 'An independent, public-source review of Jeffrey Epstein’s gifts to Harvard University, his access to it and the University’s response.',
  url: 'https://www.harvarduniversityalumni.com',
  /** Date of the first edition, made before anyone could read the site. Pages written later pass their own date to the layout. */
  firstEdition: '2026-11-20',
  /** The day the site was put online for the public (docs/LAUNCH-CHECKLIST.md, “Done”). No page gives an earlier date of publication. */
  publicSince: '2026-12-23',
  /**
   * Whether the domain in `url` shows the site. True since 31 December 2026, when the domain answered with the site
   * (docs/LAUNCH-CHECKLIST.md, item (c)). While it was false the right-of-reply letters gave the host's own address.
   * Nothing on the site reads it.
   */
  domainLive: true,
  /** Owner's decision, 23 Dec 2026: no address is printed for now; the owner will supply one. Set it here and every page shows it. */
  correctionsEmail: '',
  /** Owner's decision, 23 Dec 2026: project name only; the About page says the publisher is a private individual, not named. */
  publisher: 'Harvard Public Record Project (independent)',
  /** The short non-affiliation line shown at the top of every page. */
  disclaimerShort:
    'Independent project. Not affiliated with, endorsed by, or sponsored by Harvard University.',
  disclaimerLong:
    'This site is an independent research project. It is not affiliated with, endorsed by, or sponsored by Harvard University, the Harvard Alumni Association, or any Harvard school or office. “Harvard” is used only to identify the institution being discussed. All material is drawn from public records and published reporting, each cited and graded. Inclusion of a person’s name does not imply wrongdoing unless a cited record says so.',
};

/**
 * THE PUBLISHER DECIDES THIS. Whether the publisher has approved the longer statement below on how AI tools were used.
 *   false  every page, feed and download carries the AI wording that the site had before the statement was written
 *          (“made with the help of AI research tools”) and nothing more: /transparency/ has no section on AI, no page
 *          links to one, and the update log does not mention one.
 *   true   the statement is printed on /transparency/, /about/ and /methodology/, and every page that speaks of the
 *          comparisons says that they were made with AI tools and links to it.
 * Nothing else has to change with it. `node scripts/check-dist.mjs` checks the built site against the value set here.
 */
export const aiDisclosureApproved: boolean = false;

/**
 * How AI tools were used. Used only where aiDisclosureApproved is true. Printed word for word on /transparency/, /about/ and /methodology/, so that the three pages
 * cannot come to say different things (tests/transparency.test.ts). No page says that a person has compared a
 * statement with its source, because none is known to have done so. Change it here if that changes.
 */
export const aiDisclosure =
  'The text of this site was drafted, the research was done and the comparisons with sources were made with AI tools, at the direction of the publisher, who is responsible for it. The pass that checks a statement is not the pass that wrote it, but both are made with AI tools and can miss the same thing. No person is known to have compared any statement on this site with its source.';

/**
 * Whether this site has written to anyone it names. True as long as no letter from docs/right-of-reply/ has been sent.
 * THE OWNER OR MAINTAINER MUST CHANGE THIS SENTENCE WHEN THE FIRST LETTER GOES OUT (docs/LAUNCH-CHECKLIST.md).
 * Printed on /responses/ and /transparency/.
 */
export const askedForResponse =
  'As far as this site’s records show, no person or body named here has been asked by this site for a response. The replies listed are those that other publishers printed.';

export const nav = [
  { href: '/', label: 'Overview' },
  { href: '/program-for-evolutionary-dynamics/', label: 'Evolutionary Dynamics', long: 'Program for Evolutionary Dynamics' },
  { href: '/harvard-medical-school/', label: 'Medical School', long: 'Harvard Medical School and the Personal Genome Project' },
  { href: '/donor-pathways/', label: 'Donor pathways', long: 'Donors Epstein introduced: what the reviews found' },
  { href: '/harvard-reviews/', label: 'Reviews', long: 'Harvard’s reviews of its Epstein connections' },
  { href: '/document-releases/', label: '2025–26 releases', long: 'The 2025–26 document releases: affiliates named and responses' },
  { href: '/dna-genetics/', label: 'DNA record', long: 'DNA and genetics: what the sources report' },
  { href: '/campus-safety/', label: 'Campus safety', long: 'Campus safety and sexual misconduct record' },
  { href: '/comparison/', label: 'Comparison', long: 'Cross-institutional comparison' },
  { href: '/reference/', label: 'Reference', long: 'Glossary, law explainers, guides and claim ledger' },
  { href: '/methodology/', label: 'Methodology', long: 'Methodology and sourcing standards' },
  { href: '/about/', label: 'About', long: 'About, disclaimer and corrections' },
];

/**
 * The record pages in reading order: roughly chronological, then by theme. The layout uses this list for the
 * footer's “The record” column, for the previous and next links at the foot of each record page, and for the
 * phone “Sections” menu, which has room for every page. The header row on a wide screen is full, so it shows
 * only the pages that are also in `nav`; a page listed here and not there is reached from the footer, the
 * pager, the overview and the phone menu.
 */
const byHref = (href: string) => nav.find((n) => n.href === href)!;
export const recordOrder: { href: string; label: string; long: string }[] = [
  { href: '/before-2008/', label: 'Before 2008', long: 'Before the conviction: gifts, appointments and contacts, 1992 to 2008' },
  byHref('/program-for-evolutionary-dynamics/'),
  byHref('/harvard-medical-school/'),
  byHref('/donor-pathways/'),
  byHref('/harvard-reviews/'),
  byHref('/document-releases/'),
  { href: '/epstein-emails/', label: 'Released emails', long: 'Emails that mention Harvard: what was released, and what each source says' },
  { href: '/donors-and-community/', label: 'Donors and community', long: 'Donors named in the releases, and how the Harvard community responded' },
  { href: '/ghislaine-maxwell/', label: 'Maxwell interview', long: 'What Ghislaine Maxwell said about Harvard, and why it is untested' },
  byHref('/dna-genetics/'),
  byHref('/campus-safety/'),
  byHref('/comparison/'),
  { href: '/harvard-and-mit/', label: 'Harvard and MIT', long: 'Harvard and MIT named in the same source: what each source says, and what none says' },
  { href: '/clintons-and-harvard/', label: 'Clintons and Harvard', long: 'Bill and Hillary Clinton, the Clinton Foundation and Harvard: what the sources we read show and do not show' },
  { href: '/dershowitz-and-harvard/', label: 'Dershowitz and Harvard', long: 'Alan M. Dershowitz, Harvard Law School and Jeffrey Epstein: what the sources we read show and do not show' },
] as { href: string; label: string; long: string }[];

/**
 * The pages whose share card names Jeffrey Epstein (public/og.png): the overview and the record pages whose subject
 * is Epstein and Harvard. A list of the pages that take it, not of the pages that do not: a record page added to
 * recordOrder takes the neutral card, which names no person, until it is added here on purpose.
 * The layout and scripts/check-dist.mjs both read this list.
 */
export const subjectCardPages: string[] = [
  '/',
  '/before-2008/',
  '/program-for-evolutionary-dynamics/',
  '/harvard-medical-school/',
  '/donor-pathways/',
  '/harvard-reviews/',
  '/document-releases/',
  '/epstein-emails/',
  '/donors-and-community/',
  '/ghislaine-maxwell/',
  '/dna-genetics/',
  '/comparison/',
  '/harvard-and-mit/',
];
