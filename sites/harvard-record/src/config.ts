/**
 * Site-wide settings. Everything whoever maintains the site is likely to change lives here.
 */
export const site = {
  /** Working title. It deliberately does not read as an official Harvard property. */
  name: 'Harvard Public Record Project',
  shortName: 'Public Record Project',
  tagline: 'An independent, public-source review of Jeffrey Epstein’s gifts to Harvard University, his access to it and the University’s response.',
  url: 'https://www.harvarduniversityalumni.com',
  /** Date of the first edition. Pages published later pass their own date to the layout. */
  firstPublished: '2026-11-20',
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
  { href: '/donors-and-community/', label: 'Donors and community', long: 'Donors named in the releases, and how the Harvard community responded' },
  { href: '/ghislaine-maxwell/', label: 'Maxwell interview', long: 'What Ghislaine Maxwell said about Harvard, and why it is untested' },
  byHref('/dna-genetics/'),
  byHref('/campus-safety/'),
  byHref('/comparison/'),
  { href: '/clintons-and-harvard/', label: 'Clintons and Harvard', long: 'Bill and Hillary Clinton, the Clinton Foundation and Harvard: what the sources we read show and do not show' },
] as { href: string; label: string; long: string }[];
