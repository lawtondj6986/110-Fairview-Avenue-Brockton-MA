# Launch checklist

State on 28 December 2026. A ticked box means the item is done and was confirmed. An unticked box means it
is not done, or could not be confirmed; nothing here is ticked on trust. `docs/LAUNCH-RUNBOOK.md` gives the
same open items as steps in order.

## Where things stand

- **The site is public at one address:** `https://harvard-public-record.vercel.app`. The Vercel project
  `harvard-public-record` builds production from the branch `ccr-d7651432-x1refx`. Every push to that
  branch is built and put live with no step in between. There is no staging copy.
- **The custom domain is attached but does not resolve to the site.** `www.harvarduniversityalumni.com`
  and the bare domain (set to redirect to `www`) were added to the Vercel project on 23 December 2026. The
  DNS records at the registrar still point to the registrar's parking page, so a visitor to the domain
  sees that page and not the site. The canonical links, the sitemap and `robots.txt` already name the
  domain.
- **Decisions the owner took on 23 December 2026:** keep the domain; keep the project name; the publisher
  is a private individual and is not named (the About page says so); no contact address is printed for
  now. `site.correctionsEmail` in `src/config.ts` is empty, and every page, the structured data and the
  right-of-reply letters are worded for that. Setting an address there restores it everywhere.
- **Legal advice.** The owner has said that a lawyer has been consulted. This repository holds no record
  of that advice and says nothing about what was advised. A lawyer's read is therefore not listed as an
  open item. `npm run review-pack` still builds `docs/review-pack.html`, the record pages with numbered
  paragraphs, for whenever the owner wants to send them to a lawyer.
- **Size on 28 December 2026:** 833 pages; 267 sources, 262 with a check date; 370 ledger rows, 364 with
  a check date; 116 statements in the reference content not yet compared with an official text. What was
  added on 28 December, and what a second read of it took out, is in `docs/progress/2026-12-28.md`.
  A separate pass was still adding sources and ledger rows that afternoon (270 sources and 374 rows when
  this file was last touched); `npm run audit` gives the current count.
- **Not confirmed from the machine that made this pass:** anything on either live host. Both addresses are
  outside what that machine may reach. The commands in item (c) are the check.

## Open items

Seven, in the order they should be done. Each says who does it and how.

### (a) DNS at the registrar

- [ ] **Point the domain at Vercel.** Who: the owner, signed in at the registrar where
      `harvarduniversityalumni.com` is held. How, in the registrar's DNS settings for the domain (often
      called “Advanced DNS” or “Manage DNS”):
      1. Delete the parking records: every existing `A`, `CNAME`, `ALIAS` or “URL redirect” record whose
         host is `@` or `www`. Leave `MX` and `TXT` records alone.
      2. Add an `A` record: host `@`, value `216.150.1.1`, TTL automatic.
      3. Add a `CNAME` record: host `www`, value `11ad4b21a75dc1d0.vercel-dns-016.com`, TTL automatic.
         Some registrars want a full stop at the end of the value; use the form their page shows.
      4. Save. Do not change the nameservers.
      Then: Vercel → project `harvard-public-record` → Settings → Domains. Both names should change to
      “Valid Configuration”, usually within an hour and at most two days. Vercel issues the certificate by
      itself once they do. If Vercel's Domains page shows different values from the two above, use the
      values Vercel shows: they are the ones it checks for.
- [ ] **Do not treat the domain as live until item (c) passes.** Who: the same person.

### (b) A contact address for corrections and responses

- [ ] **Choose the address and set it.** Who: the owner chooses; the maintainer sets it. No address is
      printed anywhere at present, and the corrections policy on the About page says the address will be
      published there. How:
      1. The owner provides an address that exists and is read. Send a test message to it and see it
         arrive before going on.
      2. The maintainer puts it in `site.correctionsEmail` in `src/config.ts`. Nothing else needs editing:
         the About page, the foot of every page, the structured data and the right-of-reply letters all
         take it from there.
      3. Run `npm run check`, then push.
      4. Regenerate any right-of-reply letter not yet sent (item (d)), so that it gives the address.
      Until this is done a person named on the site has no address to write to except the one a letter
      was sent from.

### (c) Live-host checks, once DNS resolves

- [ ] **Run these and compare each answer.** Who: the owner or the maintainer, from any computer with a
      terminal; ten minutes. `curl -sI` prints the response headers only. Header names may print in lower
      case.

      | # | Command | Expected answer |
      |---|---|---|
      | 1 | `curl -sI https://harvarduniversityalumni.com/` | `308` (a `307` is also acceptable) with `location: https://www.harvarduniversityalumni.com/` |
      | 2 | `curl -sI https://www.harvarduniversityalumni.com/` | `200`, `content-type: text/html` |
      | 3 | `curl -sI https://www.harvarduniversityalumni.com/ledger` | `308` with `location: /ledger/` |
      | 4 | `curl -sI https://www.harvarduniversityalumni.com/ledger/` | `200` |
      | 5 | `curl -sI https://www.harvarduniversityalumni.com/claims.csv` | `200`, no redirect, `content-type: text/csv; charset=utf-8`, `x-robots-tag: noindex` |
      | 6 | `curl -sI https://www.harvarduniversityalumni.com/ \| grep -iE 'content-security-policy\|x-frame-options\|x-content-type-options\|referrer-policy\|permissions-policy\|cross-origin-opener-policy'` | six lines: a `content-security-policy` whose `script-src` is `'self'` with no `'unsafe-inline'`; `x-frame-options: DENY`; `x-content-type-options: nosniff`; `referrer-policy: strict-origin-when-cross-origin`; a `permissions-policy`; `cross-origin-opener-policy: same-origin` |
      | 7 | `curl -sI https://www.harvarduniversityalumni.com/sources/harvard-2020-report/` | `200` with `x-robots-tag: noindex` |
      | 8 | `curl -sI https://www.harvarduniversityalumni.com/sources/` | `200` with no `x-robots-tag` line |
      | 9 | `for f in claims.json sources.json sources.csv sources.bib search-index.json; do curl -sI https://www.harvarduniversityalumni.com/$f \| grep -iE '^HTTP\|x-robots-tag'; done` | `200` and `x-robots-tag: noindex` for each of the five |
      | 10 | `curl -sI https://www.harvarduniversityalumni.com/og.png` and the same for `/og-neutral.png` | `200`, `content-type: image/png` for both |
      | 11 | `curl -s -o /dev/null -w '%{http_code}\n' https://www.harvarduniversityalumni.com/no-such-page/` | `404` |
      | 12 | `curl -sv https://www.harvarduniversityalumni.com/ -o /dev/null 2>&1 \| grep -E 'subject:\|issuer:\|expire date:\|SSL certificate verify'` | a `subject` naming `www.harvarduniversityalumni.com`, an `expire date` in the future, and `SSL certificate verify ok.` |
      | 13 | the command in row 12 with `https://harvarduniversityalumni.com/` | the same, for the bare domain |

      In a browser: open the home page and see the non-affiliation notice as the first line; open
      `/ledger`, and see the address bar change to `/ledger/`; open the Console tab on the home page,
      `/ledger/`, `/search/` and `/briefing/` and see no blocked script or style; open `/updates.xml` and
      see the feed.

      If row 1 or 2 shows the parking page or a certificate error, DNS has not finished changing: wait and
      repeat. If any of rows 3 to 9 differs, `vercel.json` is not being applied as written: tell the
      maintainer before going on. The same commands with `https://harvard-public-record.vercel.app` in
      place of the domain (rows 2 to 11) check the address that is live today, and can be run now.
- [ ] **Submit the sitemap** (`https://www.harvarduniversityalumni.com/sitemap-index.xml`) in Google
      Search Console and Bing Webmaster Tools. Who: the owner. Only after the rows above pass.
- [ ] **Paste two addresses into a link-preview checker**: the home page should show the card that reads
      “Harvard and Jeffrey Epstein: what the public record shows”; `/campus-safety/` should show the card
      that carries only the project's name. Who: the owner or the maintainer.

### (d) Switch the letters to the custom domain

- [ ] **Regenerate the right-of-reply drafts for the domain.** Who: the maintainer, after item (c) passes.
      How: `npm run right-of-reply -- --domain-live` (or `SITE_DOMAIN_LIVE=1 npm run right-of-reply`).
      Without the flag the drafts give the preview address and say the site is online there ahead of its
      launch on its own domain; with it they give the domain only. Nothing in the script needs editing.
      The folder `docs/right-of-reply/` is cleared and rewritten each time, so keep notes about what was
      sent somewhere else (`docs/progress/`).
- [ ] **Send the letters, or record a decision not to.** Who: the owner. No letter is recorded as sent.
      Read each draft against the page it describes, fill in the date and a reply-by date at least ten
      working days later, and send it to a direct private address. While no contact address is set
      (item (b)) each letter asks for a reply to the address it was sent from and promises no other, so it
      must be sent from an address that can receive a reply. A draft whose index line says “Statements not
      yet verified” is not sent until its sources are read (item (e)). A decision not to write to someone
      is recorded in `docs/progress/` with the name, the reason and the date.

### (e) Five sources still unread, and six ledger rows resting on them

- [ ] **Read them, or leave them marked unread.** Who: the owner, or anyone who can open the documents.
      `npm run audit` lists the five of the 267 sources that have no check date:

      | Source id | What it is | Why it is unread | Ledger rows that wait on it |
      |---|---|---|---|
      | `stat-2026-tissue` | STAT article | paywall: only the opening paragraphs were read | G-01, G-02, G-21 |
      | `stat-2026-mystery` | STAT article | paywall: only the opening paragraphs were read | G-02, G-12, G-16 |
      | `ocr-2014-letter` | Office for Civil Rights letter of findings, 2014 | the hosting site refused access | S-01 |
      | `ocr-2014-agreement` | Office for Civil Rights resolution agreement, 2014 | the hosting site refused access | S-01 |
      | `hupd-asr` | Harvard police annual security report | the publisher's site refused automated access | none (cited once, on `/campus-safety/`) |

      Six of the 370 ledger rows carry no check date because of them: G-01, G-02, G-12, G-16 and G-21 (on
      `/harvard-medical-school/`) and S-01 (on `/campus-safety/`). How: open each document; compare every
      statement that cites it (the source's record page under `/sources/` lists them); correct what
      differs; add a `checked` date to the entry in `src/data/sources.ts` and to each row in
      `src/data/claims.ts` once all its sources are dated; run `npm run check`; push. Until then the status
      page lists the five as unread and the six rows show “Not yet checked” in place of an evidence state.
      That is accurate as it stands.

### (f) Reference statements still unchecked

- [ ] **Work through the queue, or leave it counted.** Who: the owner, or a person with access to the
      statutes and regulations. The status page counts 116 sentences in the reference content that state a
      number, date, threshold, deadline, citation or absolute rule and have not been compared with an
      official text: 49 in the glossary (101 of the 398 entries carry a check date), 30 in the guides (64
      of the 94 carry a check date) and 37 in the 7 law explainers that are marked “checked in part” (27
      of the 34 carry a check date). The figure was 375 on 27 December. How: `docs/factcheck/README.md`
      lists them file by file, law explainers first. For each, read the official text, correct the
      sentence, and add `checked: "YYYY-MM-DD"` to the file in `src/content/` when every statement in it
      has been read. Every reference page says it is general explanation, and each unfinished law
      explainer says it is checked in part, until then.

### (g) Three sentences that have not had a read of their own

- [ ] **Have each compared with its source by a reader who did not write it.** Who: the maintainer
      arranges it; the owner may do it. On 28 December a second read of that day's additions led to
      changes, and three sentences were worded while those changes were being made. The second read did
      not see them in their present form:
      1. In George Church's entry in the index of names (`src/data/named.ts`, shown on `/named/#church`):
         the sentence about an entry on a laboratory's schedule, as reported by the Boston Globe.
      2. On `/document-releases/`: the sentence saying that Alan Dershowitz's reply about the birthday
         album reaches the site at second hand, through CNN.
      3. On `/faq/`: the answer about the annual security report.
      How: open the source each cites (the source's record page under `/sources/` gives the address),
      compare the sentence, correct what differs in the page, the ledger row and the index entry
      together, and log any change in `src/data/updates.ts`.

### Before every push (the maintainer)

- [ ] **A push is a release.** Run `npm run check` (tests, a build, then `scripts/check-dist.mjs`) and
      push only if it ends with “No problems found.” A `vercel.json` the host cannot accept fails the
      deployment; the previous deployment stays live and Vercel → Deployments shows the error.
      `tests/vercel.test.mjs` holds the file to the forms known to be valid.

If the site should not be public while these are open: Vercel → project → Settings → Deployment Protection
can require a login for production. That is the owner's decision.

## Done

- [x] Vercel production branch set to `ccr-d7651432-x1refx` (23 December 2026). Every push builds and
      goes live.
- [x] Production live at `harvard-public-record.vercel.app` (23 December 2026).
- [x] `www.harvarduniversityalumni.com` and the bare domain attached to the Vercel project, the bare
      domain set to redirect to `www` (23 December 2026). DNS is item (a).
- [x] Owner's decisions recorded (23 December 2026): the domain is kept; the project name is kept; the
      publisher is a private individual, not named, and the About page says so; no contact address is
      printed for now.
- [x] No page, download or letter prints a contact address that does not exist. `site.correctionsEmail`
      is empty and every place that used it is worded for that case.
- [x] `astro.config.mjs` and `src/config.ts` carry the final domain; `robots.txt` and the sitemap point
      at it.
- [x] Two share cards (27 December 2026). The card that names Jeffrey Epstein is used by the overview and
      by the record pages about Epstein and Harvard. Every other page, including `/campus-safety/`,
      `/clintons-and-harvard/`, `/named/`, the glossary, the law explainers, the guides and the tools,
      uses a card that carries the project's name and the non-affiliation line and names no person.
      `scripts/check-dist.mjs` fails the build check if a page carries the wrong card.
- [x] The evidence-state tool uses the third state's current name and definition, “Official finding”
      (27 December 2026).
- [x] Page titles shortened (28 December 2026, approved by the owner): a page whose own title is longer
      than 45 characters carries no site-name suffix in its `<title>`; the project's name stays in
      `og:site_name` and in the structured data. 142 of 833 titles are over 60 characters, down from 609;
      63 of the 142 are source record pages, which are not indexed. `docs/progress/2026-12-28.md` lists
      what remains.
- [x] Every printed sheet carries the non-affiliation notice and the page's address at its foot, in a
      browser that prints page-margin boxes (28 December 2026; confirmed in PDFs made with Chromium).
- [x] The tests and `scripts/check-dist.mjs` pass on a build of 28 December 2026 (the build was made
      outside the project folder; `npm run check` does the same in `dist/`), including: no withheld headline word in any address, id
      or download (`scripts/withheld-terms.txt`, extended on 27 December); no source headline in the
      title or description of a source record page; no two indexable pages with one title; a date on
      every sitemap entry; no mention of a ledger row that does not exist; the right share card on every
      page.

## The full list

Items already covered above are repeated here so that nothing is lost. Unticked means not done or not
confirmed.

### 1. Verification

- [ ] `npm run audit -- --strict` exits cleanly: no source or claim is pending, none is unused. (On 28
      December 2026: 5 of 267 sources and 6 of 370 claims pending. Item (e).)
- [ ] `docs/factcheck/README.md` worked through for the reference content. (116 statements queued; 27 of
      34 law explainers carry a check date. Item (f).)
- [ ] Every figure on the home page and in the “figures” strips has been read from the primary document
      by a person. (Harvard's 2020 report was read in full on 22 December 2026 in the copy the Boston
      Globe posted on DocumentCloud, with the help of AI research tools. Harvard's own address for it
      refuses automated access; a person can open it in a browser and compare.)
- [ ] `npm run check:links` has been run from a machine with open network access.
- [ ] The three sentences in item (g) have been read against their sources by someone who did not write
      them.

### 2. People

- [ ] Each named living person has been sent a right-of-reply invitation, or a decision not to has been
      recorded with the reason. (No letter is recorded as sent. Item (d).)
- [ ] No complainant is named or identifiable anywhere. (A rule in `docs/STYLE.md`, and a point the reads
      recorded in the update log looked for. Not confirmed by a person reading every page.)
- [ ] People named only as recipients, bystanders or sources carry that wording on the page and in the
      index of people and bodies named. (The same: looked for in the recorded reads, not confirmed by a
      person.)

### 3. Legal advice

Not an open item: the owner has said a lawyer has been consulted. What the repository can supply, when
asked for:

- `npm run review-pack` builds `docs/review-pack.html`: every record page, the index of names, the ledger
  and the About page, with numbered paragraphs, so that advice can refer to a paragraph by number.
- The points a lawyer is usually asked about on a site like this are the domain name and the use of the
  University's name in the title; the disclaimer wording in `src/config.ts`; and the pages
  `/program-for-evolutionary-dynamics/`, `/harvard-medical-school/`, `/donor-pathways/`,
  `/dna-genetics/`, `/campus-safety/`, `/clintons-and-harvard/`, `/named/` and `/ledger/`.

### 4. Identity and separation

- [x] The domain decision is made (owner, 23 December 2026). The domain contains the University's name;
      the owner has accepted that knowingly.
- [x] The publisher is described truthfully: a private individual, not named.
- [ ] A contact address exists and is read. (Item (b).)
- [ ] No shield, seal, crimson color or institutional typeface appears anywhere. (None is in the
      stylesheets, the two share cards or the pages looked at on 27 December; not checked page by page.)
- [x] The non-affiliation notice is the first thing on every page (verified by `npm run check`), and is on
      both share cards.

### 5. Technical

- [ ] `npm run prelaunch` passes (checks, full smoke test, strict audit). It cannot pass while item (e) is
      open, because the strict audit fails on a pending source.
- [ ] Security headers, the trailing-slash redirect, and the caching and `noindex` headers in
      `vercel.json` are confirmed on the live host. (Item (c).)
- [ ] The certificate for both names is valid. (Item (c), rows 12 and 13.)
- [ ] The site has been read on a real phone, and navigated with the keyboard only and with a screen
      reader on at least two pages. (Automated checks only so far, among them a scripted keyboard walk of four pages on 28 December: see
      `docs/progress/2026-12-28.md`.)
- [ ] The update feed validates in a feed validator.

### 6. Afterwards

- [ ] The contact address is read daily for the first month.
- [ ] `npm run check:links` monthly. Dead links get an archived copy or a new address.
- [ ] When Harvard's second review reports, or an investigation concludes, the affected pages, ledger
      rows and index entries are updated together and logged in `src/data/updates.ts`.
