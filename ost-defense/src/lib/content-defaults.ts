/**
 * Built-in copy for the editable pages. Used by the seed script and as a
 * fallback if a page has not been created in the database yet.
 * Staff edit these under Command Center → Content.
 */
export const DEFAULT_CONTENT: Record<string, { title: string; body: string }> = {
  about: {
    title: "About OST Defense",
    body: `OST Defense is a federally licensed firearms manufacturer and dealer (FFL Type 07) operating from Woburn, Massachusetts.

## How we work

- **Straight answers.** If an item is not legal to transfer to you in Massachusetts, we will say so before you make the drive.
- **Compliance first.** Every transfer is done by the book: license verification, ATF Form 4473, NICS and the Massachusetts transaction record.
- **Counter service.** Requests submitted through this site are read and answered by the people who will be standing at the counter when you arrive.

## What we do

- Retail sales of firearms, ammunition and accessories to properly licensed customers
- Manufacturing under our Type 07 license
- Transfers from other licensees, by prior arrangement
- Sales to law enforcement agencies and other licensees

## Visiting

We operate from licensed premises at 38 B Sixth Road in Woburn. Please call ahead to confirm availability of a specific item or to arrange a transfer.`,
  },
  transfers: {
    title: "Transfers & Massachusetts Compliance",
    body: `Nothing on this website is an online firearm sale. Firearms, ammunition and feeding devices are never shipped to individuals. Every transfer takes place in person, at our licensed premises, after the checks described below.

## How a hold request works

- **1. Request.** Find an item in the catalog and submit a hold request or an inquiry. No payment is taken online.
- **2. Confirmation.** A member of staff reviews the request, confirms the item is available and that it can lawfully be transferred to you, and contacts you. A hold is not confirmed until we tell you it is.
- **3. Visit.** Come to the shop with your license. Confirmed holds are kept for a limited time, stated in your confirmation.
- **4. Paperwork.** You complete ATF Form 4473. We run the NICS background check and record the transaction with the Commonwealth as required.
- **5. Transfer.** Once everything is approved, you take possession in person. If a check is delayed or denied, the transfer does not proceed.

## What to bring

- A valid Massachusetts **License to Carry (LTC)** for handguns, semi-automatic rifles and shotguns, and large-capacity items
- A valid Massachusetts **FID card or LTC** for other rifles and shotguns and for ammunition
- Your license must be current and in your possession. If the address on it is not current, bring supporting government documentation.

## Massachusetts restrictions you should know about

- **Approved Firearms Roster and Attorney General regulations.** Handguns sold by a Massachusetts dealer to a consumer must meet the Approved Firearms Roster requirements and the Attorney General's handgun sales regulations. Many handguns sold elsewhere in the country cannot be sold to Massachusetts consumers.
- **Assault-style firearms.** Massachusetts restricts assault-style firearms. Items that fall under those restrictions are marked as restricted in our catalog and are not available to consumers.
- **Large-capacity feeding devices.** Massachusetts restricts magazines capable of holding more than ten rounds (more than five shells for shotguns).
- **Catalog indicators.** Each regulated item carries a compliance indicator set by our staff. "MA Compliant" means we have reviewed the item as transferable to a properly licensed Massachusetts resident. It is not a guarantee that you personally are eligible.

## Out-of-state residents

Federal law generally requires a handgun to be transferred through a licensee in the buyer's state of residence. Contact us before planning a purchase and we will explain what is and is not possible.

## Incoming transfers

We accept transfers from other licensees by prior arrangement only. Call us before having anything sent. Items that cannot lawfully be transferred to you in Massachusetts will be refused or returned at your expense.

## Law enforcement, agencies and dealers

Restricted items in our catalog may be available to qualified agencies and licensees. Submit an inquiry from the product page or call us.

## Important

This page is a plain-language summary, not legal advice. Firearms law changes. The law in force on the day of the transfer controls, and we reserve the right to decline any transaction.`,
  },
  privacy: {
    title: "Privacy & Data Retention",
    body: `We collect only what we need to answer you and to prepare for an in-person transaction.

## What this website collects

- Your name, email address and, if you provide it, phone number
- The type of Massachusetts license you tell us you hold. **We never ask for a license number, date of birth or Social Security number through this website.**
- The messages you send us and our replies
- Basic security logs, including IP address, for sign-in attempts and form submissions

## What this website does not hold

ATF Form 4473, background check results and acquisition and disposition records are **not** stored in this website. They are completed in person and kept in our regulated records as federal law requires.

## How we use it

- To respond to your request and arrange an in-person visit
- To keep a history of our conversation with you
- To protect the site against abuse

We do not sell, rent or share customer information for marketing. We disclose information only where the law requires it.

## Who can see it

Access is limited to our staff, through individual accounts. Access to and changes of customer requests are recorded in an audit log.

## Retention

Requests that have been closed are anonymised after a fixed retention period: the name, contact details and message contents are removed, leaving only non-identifying statistics. Regulated transaction records are a separate matter and are kept for as long as federal and state law require.

## Your choices

You can ask us to correct or delete the information this website holds about you by contacting us. We will act on the request unless we are legally required to keep the record.

## Cookies

We use a session cookie to keep you signed in and a cookie that remembers you have acknowledged the age notice. If you save items or browse the catalog, two more cookies remember your saved list and recently viewed items on this device; they hold product references only, nothing about you. If you join the First Look list we keep your email address, and your name and interests if you give them, to email you about new arrivals until you unsubscribe. We do not use advertising or cross-site tracking cookies.`,
  },
  terms: {
    title: "Terms of Use",
    body: `By using this website you agree to the following.

## Eligibility

You must be at least 18 years old to use this site and at least 21 to purchase a handgun. You must not be prohibited by federal or state law from possessing firearms or ammunition.

## Listings are not offers

Catalog listings are informational. Availability, specifications and prices can change and may contain errors. A listing is not an offer to sell, and every item is subject to prior sale.

## Hold requests and inquiries

A hold request is a request, not a purchase. It creates no obligation on either side until we confirm it, and a confirmed hold expires on the date stated in the confirmation. No payment is taken through this website.

## In-person transfers only

No firearm, ammunition or feeding device is shipped to an individual. All transfers are completed in person at our licensed premises in compliance with federal and Massachusetts law.

## Right to decline

We may decline or cancel any request or transaction at our discretion, including where we are not satisfied that a transfer would be lawful.

## Accuracy of what you tell us

You agree that the information you submit is true. Providing false information in connection with the acquisition of a firearm is a serious crime.

## No legal advice

Compliance information on this site is a general summary and is not legal advice.`,
  },
};

