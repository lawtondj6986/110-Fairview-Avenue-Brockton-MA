# Launch checklist

State on 23 December 2026. A ticked box means the item is done and was confirmed. An unticked box means it
is not done, or could not be confirmed; nothing here is ticked on trust.

Where things stand:

- The site is public now. The Vercel project `harvard-public-record` builds production from the branch
  `ccr-d7651432-x1refx`, and every push to that branch is built and put live at
  `harvard-public-record.vercel.app` without a further step. There is no staging copy in between.
- The custom domain `www.harvarduniversityalumni.com` is not attached. The canonical links, the sitemap and
  `robots.txt` already name it, so they point at an address that does not answer yet.
- Every page prints a corrections address that does not exist yet, and a publisher that is a project name.
- Nothing in `vercel.json` has been confirmed on the live host: not the security headers, not the
  trailing-slash redirect added on 22 December, not the caching and `noindex` headers added on 23 December.
  The host could not be reached from the machine that made these changes.

## Open items

In the order they should be done. Each says who can do it and how.

### Before every push (the maintainer)

- [ ] **Check before pushing, because a push is a release.** Who: whoever pushes to the branch. How: run
      `npm run check` (tests, a build, then `scripts/check-dist.mjs`) and push only if it ends with “No
      problems found.” A `vercel.json` that the host cannot accept fails the deployment; the previous
      deployment then stays live, and Vercel → Deployments shows the error. `tests/vercel.test.mjs` holds
      the file to the forms known to be valid; do not add a setting or a pattern form that the test does
      not know without checking Vercel's documentation first.

### On the live host (anyone with a browser or a terminal; ten minutes)

- [ ] **Trailing-slash redirect.** Untested on the live host. Who: the owner or the maintainer. How:
      `curl -sI https://harvard-public-record.vercel.app/ledger` should answer `308` with
      `location: /ledger/`; `curl -sI https://harvard-public-record.vercel.app/ledger/` should answer `200`;
      `curl -sI https://harvard-public-record.vercel.app/claims.csv` should answer `200` with no redirect
      (addresses with a file extension are left alone). In a browser: open `/ledger` and see the address
      bar change to `/ledger/`. If `/ledger` answers `200` or `404` instead, `"trailingSlash": true` in
      `vercel.json` is not taking effect: tell the maintainer.
- [ ] **Security headers.** Not confirmed on the live host. Who: the same person. How:
      `curl -sI https://harvard-public-record.vercel.app/` should list `content-security-policy` (with
      `script-src 'self'` and no `'unsafe-inline'` in it), `x-frame-options: DENY`,
      `x-content-type-options: nosniff`, `referrer-policy`, `permissions-policy` and
      `cross-origin-opener-policy`. In a browser, the Console tab should show no blocked script or style on
      the home page, `/ledger/`, `/search/` and `/briefing/`.
- [ ] **Caching and `noindex` headers (added 23 December).** Not confirmed on the live host. Who: the
      same person. How, each with `curl -sI https://harvard-public-record.vercel.app<path>`:
      - `/_astro/<any file named in the page source>`: `cache-control: public, max-age=31536000, immutable`.
      - `/ledger/`: `cache-control: public, max-age=0, must-revalidate` (the host's default for pages).
      - `/sources/harvard-2020-report/`: `x-robots-tag: noindex`. `/sources/` itself: no `x-robots-tag`.
      - `/claims.csv`, `/sources.csv`: `content-type: text/csv; charset=utf-8` and `x-robots-tag: noindex`.
      - `/claims.json`, `/sources.json`, `/search-index.json`: `content-type: application/json;
        charset=utf-8` and `x-robots-tag: noindex`.
      - `/sources.bib`: `content-type: text/plain; charset=utf-8` and `x-robots-tag: noindex`.
      If a `content-type` differs from the one listed, the host is not letting `vercel.json` replace its own
      choice for that file; nothing breaks, but tell the maintainer so the rule can be taken out.
- [ ] **The 404 page and the feed.** Who: the same person. How: open a made-up address and see the site's
      own “not found” page; open `/updates.xml` and see the feed.

### Only the owner can do these

- [ ] **Corrections mailbox.** `corrections@harvarduniversityalumni.com` does not exist, and it is printed
      on every page and in every right-of-reply draft. Who: the owner. How: either (a) at the domain
      registrar, create the address or add email forwarding from it to an inbox that is read daily, send a
      test message and confirm it arrives; or (b) set `site.correctionsEmail` in `src/config.ts` to an
      address that already exists and is read, then run `npm run check` and push.
- [ ] **Publisher.** `site.publisher` in `src/config.ts` is a project name only (“Harvard Public Record
      Project (independent)”). No person or entity is named. Who: the owner. How: decide who is
      responsible for the site, put that name (and a postal or registered address, if advised) in
      `site.publisher`, check the About page reads correctly, run `npm run check` and push. The methodology
      page says “the publisher is responsible for the result and for every correction”; that sentence needs
      someone behind it. The right-of-reply letters are signed “for” this name.
- [ ] **Lawyer’s read.** No lawyer has read any page, and the pages are public. Who: the owner. How: run
      `npm run review-pack`, give `docs/review-pack.html` to a media lawyer, and ask for advice on the
      pages listed in section 3, on the domain name, on the use of the University’s name in the title, and
      on the disclaimer wording. Or record in `docs/progress/` a dated decision to go on without one.
- [ ] **Right-of-reply letters.** None has been sent. Who: the maintainer regenerates, the owner sends.
      How: (1) run `npm run right-of-reply`; the drafts in `docs/right-of-reply/` made before 23 December
      still say “Before it is published”, which is no longer true, and the new template says the site is
      online at a preview address ahead of its launch. (2) Read each draft against the page it describes.
      (3) Fill in the date and the reply-by date (at least ten working days). (4) Send it from the
      corrections address once that exists, to a direct private address, and note the date sent in the
      draft. Or record in `docs/progress/` a dated decision not to send, with the reason, person by person.
      A draft whose index line says “Statements not yet verified” is not sent until its sources are read.
- [ ] **Five sources unread.** `npm run audit` lists five of the 213 sources with no check date:
      `stat-2026-tissue` and `stat-2026-mystery` (STAT, behind a paywall; read only above it),
      `ocr-2014-letter` and `ocr-2014-agreement` (the 2014 federal findings letter and agreement), and
      `hupd-asr` (the police annual report). Six of the 326 ledger claims are pending because of them. Who:
      the owner, or anyone with access to the documents. How: open each document, compare every statement
      that cites it (the source’s record page under `/sources/` lists them), correct what differs, then add
      a `checked` date to the entry in `src/data/sources.ts`, run `npm run check` and push. The status page
      says these are unread; that is accurate as it stands.
- [ ] **Law explainers checked in part.** Of the 34 law explainers, 22 carry a check date and 12 are
      marked “checked in part”, because they rest on state law or common law, or on court decisions, that
      were not read. Who: the owner, ideally with the lawyer. How: for each of the 12 (the files in
      `src/content/law/` with no `checked:` line), read the state statute or the decisions cited, correct
      the explainer, and add `checked: "YYYY-MM-DD"`. Each page says it is checked in part until then.
- [ ] **Custom domain.** `www.harvarduniversityalumni.com` is not attached. Who: the owner. How: Vercel →
      project `harvard-public-record` → Settings → Domains → Add; enter `www.harvarduniversityalumni.com`
      (and the bare domain, set to redirect to `www`); then add at the registrar the DNS records Vercel
      shows, and wait for “Valid Configuration”. Do this last, after the items above are done or have been
      decided knowingly. The domain contains the University’s name; that risk is part of the decision.
      Afterwards: repeat the live-host checks above on the new address, set `PREVIEW_URL` to `null` in
      `scripts/right-of-reply.mjs`, and regenerate any letter not yet sent.

If the site should not be public while these are open: Vercel → project → Settings → Deployment Protection
can require a login for production as well. That is the owner's decision.

## Done

- [x] Vercel production branch set to `ccr-d7651432-x1refx` (23 December 2026). Every push to it builds
      and goes live.
- [x] Production live at `harvard-public-record.vercel.app` (23 December 2026).
- [x] `astro.config.mjs` and `src/config.ts` carry the final domain.
- [x] `robots.txt` and the sitemap point at the final domain.
- [x] `npm run check` passes (23 December 2026), including the checks added that day: no withheld
      headline word in any address, id or download (`scripts/withheld-terms.txt`); no source headline in
      the title or description of a source record page; no two indexable pages with one title; a date on
      every sitemap entry; no mention of a ledger row that does not exist
      (`scripts/absent-ledger-rows.txt` lists the four deleted on purpose).

The numbered sections below are the full list. Items already covered above are repeated there unticked.

## 1. Verification

- [ ] Sources checked with the console (`npm run verify:build`, then `npm run verify:apply`).
- [ ] `docs/factcheck/README.md` worked through for the reference content, law explainers first. (Law
      explainers: 22 of 34 carry a check date; 12 are checked in part.)
- [ ] `npm run audit -- --strict` exits cleanly: no source or claim is pending, none is unused. (On 23
      December 2026: 5 of 213 sources and 6 of 326 claims pending.)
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
      `docs/right-of-reply/`; send only after the statements in a letter are verified. (`npm run
      right-of-reply -- --out <new folder>` writes them elsewhere, to read a sample without replacing
      the drafts.)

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
      address could not be opened from the machine that made this pass. The commands are under “On the
      live host” above.)
- [ ] The trailing-slash redirect works on the deployed site (`/ledger` answers 308 to `/ledger/`). Not
      confirmed, for the same reason.
- [ ] The caching and `noindex` headers added on 23 December are active on the deployed site. Not
      confirmed, for the same reason.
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
