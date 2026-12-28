/**
 * Hand-kept exceptions to the "See also" lists that src/lib/related.ts works out for the law explainers and
 * guides. A key is `law/<file name>` or `guides/<file name>`. Every pair applies in both directions.
 *
 * `relatedDeny`: pairings that must never be shown. Each was found wrong, misleading or too weak to help by a
 * reader who went through every list on 28 December 2026, or by the check made after the mechanism was
 * changed that day. On this site a wrong pairing is not harmless: two general explainers set side by side
 * can make, by placement, a point that the reference pages are written not to make. Add a pair here, with
 * the reason, whenever a list shows one; do not remove a pair because the pages no longer share terms.
 *
 * `relatedAllow`: pairings shown whatever glossary terms the two pages share. Keep it short, and only for
 * pages where one is plainly the counterpart or the practical companion of the other.
 *
 * tests/related.test.ts checks that every key names a file, that no denied pair is listed, and that no pair
 * is in both lists.
 */
type Pair = readonly [string, string];

export const relatedDeny: readonly Pair[] = [
  // A general explainer of tax incentives beside sex-offender registration. Nothing in either explainer
  // connects the two subjects; the only connection is the person this site is about.
  ['law/territorial-tax-incentive-programs', 'law/sorna-sex-offender-registration'],
  // Suggests that money from a U.S. territory is a foreign gift. A U.S. territory is not a foreign source.
  ['law/territorial-tax-incentive-programs', 'law/higher-education-act-section-117'],
  // Unrelated tax subjects; reads as if territorial incentives bear on the deductibility of gifts.
  ['law/charitable-contribution-deduction-and-quid-pro-quo', 'law/territorial-tax-incentive-programs'],
  // Registration law beside nonprofit filings and lessons on numbers and documents: no connection in subject.
  ['law/sorna-sex-offender-registration', 'guides/method-finding-nonprofit-filings'],
  ['law/sorna-sex-offender-registration', 'guides/course-04-reading-numbers'],
  ['law/sorna-sex-offender-registration', 'guides/course-03-finding-the-documents'],
  // The Act concerns victims in federal criminal proceedings. Faculty discipline, university governance and
  // Title IX are different systems; the pairing suggests that campus discipline involves those statutory rights.
  ['law/crime-victims-rights-act', 'guides/primer-faculty-discipline'],
  ['law/crime-victims-rights-act', 'guides/primer-who-governs'],
  ['law/crime-victims-rights-act', 'law/title-ix'],
  // Employment discrimination law beside criminal-procedure rights for victims.
  ['law/title-vii', 'law/crime-victims-rights-act'],
  // Laboratory quality regulation beside tax exemption and private foundations.
  ['law/clia', 'law/irc-501c3-tax-exemption'],
  ['law/clia', 'law/private-foundation-rules'],
  // Research financial-interest rules beside sex-discrimination law: suggests that a financial conflict is a
  // Title IX matter. The two method pieces are unrelated to the rules.
  ['law/phs-financial-conflict-of-interest-rules', 'law/title-ix'],
  ['law/phs-financial-conflict-of-interest-rules', 'law/title-ix-regulations'],
  ['law/phs-financial-conflict-of-interest-rules', 'guides/example-stating-absence-genetics'],
  ['law/phs-financial-conflict-of-interest-rules', 'guides/method-grading-a-source'],
  // Research misconduct (fabrication, falsification, plagiarism) is not a matter for a state attorney
  // general's oversight of charities.
  ['law/phs-research-misconduct-policy', 'law/state-attorney-general-oversight-of-charities'],
  // Could mislead on this site in particular: the faculty sanctions it records were for breaches of conduct,
  // access and endorsement policies, not research misconduct in the federal sense.
  ['guides/read-a-faculty-sanction-announcement', 'law/phs-research-misconduct-policy'],
  ['guides/primer-faculty-discipline', 'law/phs-research-misconduct-policy'],
  // Trademark law has nothing to do with faculty discipline, and only a remote connection with findings,
  // civil suits and court records; the defamation explainer is the relevant one for those.
  ['law/trademark-nominative-fair-use', 'guides/primer-faculty-discipline'],
  ['law/trademark-nominative-fair-use', 'guides/course-06-findings-and-allegations'],
  ['law/trademark-nominative-fair-use', 'guides/primer-civil-lawsuit-stages'],
  ['law/trademark-nominative-fair-use', 'guides/method-finding-court-records'],
  // Suggests that the federal Act reaches a university's safety records. It applies to federal agencies;
  // campus crime figures come from the Clery Act.
  ['law/freedom-of-information-act', 'guides/evaluate-university-safety-record'],
  ['law/freedom-of-information-act', 'guides/primer-campus-crime-statistics'],
  // Patent rights in federally funded inventions beside FOIA and private gifts: unrelated.
  ['law/bayh-dole-act', 'law/freedom-of-information-act'],
  ['law/bayh-dole-act', 'guides/primer-how-a-gift-moves'],
  // Suggests that a university's foreign-gift reports or governance records can be had under the state
  // records law, which covers state and municipal bodies.
  ['law/massachusetts-public-records-law', 'law/higher-education-act-section-117'],
  ['law/massachusetts-public-records-law', 'guides/primer-who-governs'],
  // Section 117 is enforced by the federal Department of Education and the Attorney General of the United
  // States, not by state attorneys general.
  ['law/higher-education-act-section-117', 'law/state-attorney-general-oversight-of-charities'],
  // Chapter 151B is an employment-discrimination statute; its federal counterpart is Title VII, not Title VI.
  ['law/massachusetts-chapter-151b', 'law/title-vi'],
  // Weak: Title VI is about discrimination in funded programs, not faculty discipline.
  ['law/title-vi', 'guides/primer-faculty-discipline'],
  // Weak: a health-privacy rule beside a lesson on public records, with nothing to say how they relate.
  ['law/hipaa-privacy-rule', 'guides/course-01-what-a-public-record-is'],
  // A template for asking for a correction beside court records can read as a step towards litigation.
  ['guides/template-correction-request', 'guides/method-finding-court-records'],
  // The same template on the lesson that listed it beside court records: nothing connects the two.
  ['guides/template-correction-request', 'guides/course-01-what-a-public-record-is'],
  // Unrelated.
  ['guides/read-a-released-email', 'guides/primer-federal-civil-rights-enforcement'],
  // Unrelated: donor research beside government document releases.
  ['guides/primer-prospect-research-and-ratings', 'guides/primer-government-document-releases'],
  // Unrelated.
  ['guides/method-grading-a-source', 'guides/primer-how-a-gift-moves'],
  // Unrelated.
  ['guides/method-building-a-chronology', 'guides/course-05-reading-money'],
  // A congressional letter is not obtained by a state records request; the pairing misdirects.
  ['guides/read-a-congressional-oversight-letter', 'guides/template-state-public-records-request'],
  // Could mislead: suggests that fact-finding reports of the kind this site describes (about gifts and
  // access) are part of a sexual-misconduct complaint process.
  ['guides/read-a-fact-finding-report', 'guides/primer-sexual-misconduct-complaint-process'],
  // Weak: reading an invoice has no evident connection with internal investigations, their independence or
  // government document releases.
  ['guides/read-an-invoice-or-proposal', 'guides/primer-internal-investigations'],
  ['guides/read-an-invoice-or-proposal', 'guides/primer-government-document-releases'],
  ['guides/read-an-invoice-or-proposal', 'guides/was-an-internal-review-independent'],
  // Weak: a worked example about differing gift totals beside right of reply and statements of absence.
  ['guides/template-right-of-reply-invitation', 'guides/example-figures-that-differ-gift-totals'],
  ['guides/method-stating-an-absence', 'guides/example-figures-that-differ-gift-totals'],
  // Weak: the genetics example has nothing to do with reading a crisis statement.
  ['guides/read-a-crisis-statement', 'guides/example-stating-absence-genetics'],
  // Found when the lists were read again after the mechanism was changed on 28 December 2026.
  // Unrelated: grading a source, or using a student newspaper as a record, beside who decides what in a
  // university. The pages share only two general terms.
  ['guides/method-grading-a-source', 'guides/who-decides-in-a-decentralized-university'],
  ['guides/student-newspaper-as-a-record', 'guides/who-decides-in-a-decentralized-university'],
  // Weak: a worked example about a capacity rating beside a letter template about gift acceptance.
  ['guides/template-alum-gift-acceptance-letter', 'guides/example-reading-capacity-rating'],
];

export const relatedAllow: readonly Pair[] = [
  // Chapter 151B is the state employment-discrimination statute; Title VII is its federal counterpart.
  ['law/massachusetts-chapter-151b', 'law/title-vii'],
  // The request template and the guide to federal agency records are the practical companions of the Act.
  ['law/freedom-of-information-act', 'guides/template-federal-foia-request'],
  ['law/freedom-of-information-act', 'guides/method-federal-agency-records-and-foia-reading-rooms'],
  // The explainer on defamation and the fair-report privilege is the law that bears on findings and allegations.
  ['law/defamation-and-fair-report-privilege', 'guides/course-06-findings-and-allegations'],
];
