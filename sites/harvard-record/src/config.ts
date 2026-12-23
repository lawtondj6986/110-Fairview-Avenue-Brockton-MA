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
  /** TODO: create this mailbox before launch; it is printed on every page. */
  correctionsEmail: 'corrections@harvarduniversityalumni.com',
  /** TODO: name the publisher (person or entity) responsible for the site. */
  publisher: 'Harvard Public Record Project (independent)',
  /** The short non-affiliation line shown at the top of every page. */
  disclaimerShort:
    'Independent project. Not affiliated with, endorsed by, or sponsored by Harvard University.',
  disclaimerLong:
    'This site is an independent research project. It is not affiliated with, endorsed by, or sponsored by Harvard University, the Harvard Alumni Association, or any Harvard school or office. “Harvard” is used only to identify the institution being discussed. All material is drawn from public records and published reporting, each cited and graded. Inclusion of a person’s name does not imply wrongdoing unless a cited record says so.',
};

export const nav = [
  { href: '/', label: 'Overview' },
  { href: '/program-for-evolutionary-dynamics/', label: 'PED', long: 'Program for Evolutionary Dynamics' },
  { href: '/harvard-medical-school/', label: 'HMS', long: 'Harvard Medical School and the Personal Genome Project' },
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
