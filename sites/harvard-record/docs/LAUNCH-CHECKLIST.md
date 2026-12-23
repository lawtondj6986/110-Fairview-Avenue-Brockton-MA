# Launch checklist

State on 23 December 2026. A ticked box means the item is done and was confirmed. An unticked box means it
is not done, or could not be confirmed; nothing here is ticked on trust.

Where things stand: the Vercel project `harvard-public-record` has its production branch set to
`ccr-d7651432-x1refx`, and production is live at `harvard-public-record.vercel.app` (done 23 December
2026). The custom domain `www.harvarduniversityalumni.com` is not attached. The site is therefore reachable
by anyone who has the Vercel address, and every page of it prints a corrections address that does not exist
yet.

## Open before the custom domain is attached

Each of these is for the owner. Nobody else can do them.

- [ ] **Corrections mailbox.** `corrections@harvarduniversityalumni.com` does not exist, and it is printed
      on every page. Who: the owner. Steps: either (a) at the domain registrar, create the address or add
      email forwarding from it to an inbox that is read daily, send a test message and confirm it arrives;
      or (b) set `site.correctionsEmail` in `src/config.ts` to an address that already exists and is read,
      then rebuild and deploy. Do one of the two before step 2 of the runbook.
- [ ] **Publisher.** `site.publisher` in `src/config.ts` is a project name only (“Harvard Public Record
      Project (independent)”). No person or entity is named. Who: the owner. Steps: decide who is
      responsible for the site, put that name (and a postal or registered address, if advised) in
      `site.publisher`, check the About page reads correctly, rebuild and deploy. The methodology page says
      “the publisher is responsible for the result and for every correction”; that sentence needs someone
      behind it.
- [ ] **Lawyer’s read.** No lawyer has read any page. Who: the owner. Steps: run `npm run review-pack`,
      give `docs/review-pack.html` to a media lawyer, and ask for advice on the pages listed in section 3,
      on the domain name, on the use of the University’s name in the title, and on the disclaimer wording.
      Or record in `docs/progress/` a dated decision to publish without one.
- [ ] **Right-of-reply letters.** None has been sent. Drafts for each person and body named are in
      `docs/right-of-reply/`. Who: the owner. Steps: read each draft against the page it describes, fill
      in the date and the reply-by date (at least ten working days), send it from the corrections address
      once that exists, and note the date sent in the draft. Or record in `docs/progress/` a dated decision
      not to send, with the reason, person by person.
- [ ] **Five sources unread.** `npm run audit` lists five sources with no check date: `stat-2026-tissue`
      and `stat-2026-mystery` (STAT, behind a paywall; read only above it), `ocr-2014-letter` and
      `ocr-2014-agreement` (the 2014 federal findings letter and agreement), and `hupd-asr` (the police
      annual report). Six ledger claims are pending because of them. Who: the owner, or anyone with access
      to the documents. Steps: open each document, compare every statement that cites it (the source’s
      record page under `/sources/` lists them), correct what differs, then add a `checked` date to the
      entry in `src/data/sources.ts`. The site says on the status page that these are unread; that is
      accurate as it stands.
- [ ] **Law explainers checked in part.** Of the 34 law explainers, 22 carry a check date and 12 are
      marked “checked in part”, because they rest on state law or common law, or on court decisions, that
      were not read. Who: the owner, ideally with the lawyer. Steps: for each of the 12 (they are the files
      in `src/content/law/` with no `checked:` line), read the state statute or the decisions cited,
      correct the explainer, and add `checked: "YYYY-MM-DD"`. Each page says it is checked in part until
      then.
- [ ] **Custom domain.** `www.harvarduniversityalumni.com` is not attached. Who: the owner. Steps: Vercel →
      project `harvard-public-record` → Settings → Domains → Add; enter `www.harvarduniversityalumni.com`
      (and the bare domain, set to redirect to `www`); then add at the registrar the DNS records Vercel
      shows, and wait for “Valid Configuration”. Do this last, after the items above are done or have been
      decided knowingly. The domain contains the University’s name; that risk is part of the decision.

## Done

- [x] Vercel production branch set to `ccr-d7651432-x1refx` (23 December 2026).
- [x] Production live at `harvard-public-record.vercel.app` (23 December 2026).
- [x] `astro.config.mjs` and `src/config.ts` carry the final domain.
- [x] `robots.txt` and the sitemap point at the final domain.

The numbered sections below are the full list. Items already covered above are repeated there unticked.

## 1. Verification

- [ ] Sources checked with the console (`npm run verify:build`, then `npm run verify:apply`).
- [ ] `docs/factcheck/README.md` worked through for the reference content, law explainers first. (Law
      explainers: 22 of 34 carry a check date; 12 are checked in part.)
- [ ] `npm run audit -- --strict` exits cleanly: no source or claim is pending, none is unused. (On 23
      December 2026: 5 of 197 sources and 6 of 314 claims pending.)
- [ ] Every source worksheet in `docs/verification/` has been worked through against the original.
- [ ] Every figure on the home page and in the "figures" strips has been read from the primary document.
- [ ] The three reported URLs for Harvard's 2020 report have been tried and the live one is in the register.
- [ ] MIT's report is linked as the PDF, not only the press release.
- [ ] The open points in the README's "Known gaps" are each resolved or the affected sentence removed.
- [ ] Every quotation has been compared, character by character, with the source.
- [ ] `npm run check:links` has been run from a machine with open network access.

## 2. People

- [ ] Every person in `src/data/named.ts` has been checked against their entry's ledger claims.
- [ ] Every finding has its denial or response beside it where one exists in public.
- [ ] Jorge Domínguez's own public response has been added from the cited reporting.
- [ ] Roland Fryer's entry uses the wording of the Dean's letter.
- [ ] People named only as recipients carry the explicit safeguard wording on the page and in the index.
- [ ] No complainant is named or identifiable anywhere.
- [ ] Each named living person has been sent a right-of-reply invitation, or a decision not to has been
      recorded with the reason. Drafts are generated by `npm run right-of-reply` into
      `docs/right-of-reply/`; send only after the statements in a letter are verified.

## 3. Legal review

- [ ] The lawyer has been given `docs/review-pack.html` (`npm run review-pack`), which holds the pages
      below with numbered paragraphs.
- [ ] A media lawyer has read every page under `/program-for-evolutionary-dynamics/`,
      `/harvard-medical-school/`, `/donor-pathways/`, `/dna-genetics/`, `/campus-safety/`, `/named/`
      and `/ledger/`.
- [ ] The lawyer has advised on the domain name and on use of the institution's name in the site title.
- [ ] The disclaimer wording in `src/config.ts` has been approved.
- [ ] The publisher is a named person or entity, with a postal or registered address if advised.

## 4. Identity and separation

- [ ] `publisher` and `correctionsEmail` in `src/config.ts` are real, and the mailbox is monitored.
- [ ] The domain decision is made. If the site launches on a domain containing the institution's name, the
      risk has been accepted knowingly and in writing.
- [ ] No shield, seal, crimson color, or institutional typeface appears anywhere.
- [ ] The non-affiliation notice is the first thing on every page (verified by `npm run check`).
- [ ] The site title does not read as an official alumni body.

## 5. Technical

- [ ] `npm run prelaunch` passes (checks, full smoke test, strict audit).
- [ ] The site has been read on a real phone.
- [ ] The site has been navigated with the keyboard only, and with a screen reader on at least two pages.
- [x] `astro.config.mjs` and `src/config.ts` carry the final domain.
- [ ] Security headers in `vercel.json` are active on the deployed site. (Not confirmed: the deployed
      address could not be opened from the machine that made this pass. The policy in `vercel.json` no
      longer allows inline scripts; check the header after the next deployment.)
- [x] `robots.txt` and the sitemap point at the final domain.
- [ ] The 404 page works on the host.
- [ ] The update feed validates.

## 6. On the day

- [ ] `src/data/updates.ts` has an `Edition` entry dated today that no longer says entries are pending.
- [ ] The "Status of this edition" section on the home page and the "First edition" note in the methodology
      have been rewritten to match the true state.
- [ ] Every page's `reviewed` date reflects the day it was actually re-read.
- [ ] A copy of the built site and of every cited document has been archived privately.

## 7. Afterwards

- [ ] Corrections mailbox checked daily for the first month.
- [ ] `npm run check:links` monthly. Dead links get an archived copy or a new address.
- [ ] When Harvard's second review reports, or an investigation concludes, the affected pages, ledger rows
      and named-index entries are updated together and logged.
