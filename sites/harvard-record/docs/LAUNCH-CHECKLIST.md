# Launch checklist

State on 31 December 2026, after the DNS change: the site is public at `https://www.harvarduniversityalumni.com`. A ticked box means the item is done and was confirmed. An unticked box means it
is not done, or could not be confirmed; nothing here is ticked on trust. `docs/LAUNCH-RUNBOOK.md` gives the
same open items as steps in order, and opens with “At noon”: the one short list of what the owner does on the
day, and the commands the maintainer runs once the owner says “done”.

## Where things stand

- **The site is public at `https://www.harvarduniversityalumni.com` since 31 December 2026.** The Vercel project
  `harvard-public-record` builds production from the branch `ccr-d7651432-x1refx`. Every push to that
  branch is built and put live with no step in between. There is no staging copy.
- **Confirmed from the maintainer's machine on 31 December 2026 at about 16:05 UTC:** the
  home page `200` and byte for byte the same as the local build; the bare domain and the `http` address each `308` to
  `https://www.harvarduniversityalumni.com/`; `/corrections/` `308` to `/about/#corrections`; a made-up address `404`;
  seven security header lines, among them `strict-transport-security` with `max-age=63072000`; `robots.txt` and the
  sitemap answering on the domain; the canonical link naming the domain.
  Certificates for both names were issued through Vercel at about 16:03 UTC. **Not confirmed:** the certificate as
  a browser sees it (the maintainer's network re-signs connections), and rows 3 to 5, 7 to 10 and 14 to 16 of item
  (c) and `/contact/` of row 17, which were not run against the domain that day.
- **The earlier address still answers.** `https://harvard-public-record.vercel.app` shows the site and has no
  redirect yet, so the site is readable at two addresses. The canonical links, the sitemap and `robots.txt` name
  the domain.
- **What remains for the owner:** whether the repository stays public; a corrections address; the Namecheap
  password (the owner's to keep, and to change if it was shared or typed anywhere on the day); the WHOIS privacy
  check; a look at the certificate in a browser; later, the redirect of the `vercel.app` address, then Search
  Console and Bing; the letters. **For the maintainer:** the rows of item (c) not yet run on the domain; the
  address when it is given; the `askedForResponse` sentence on the day the first letter is sent.
- **Unchanged on 31 December 2026:** `site.correctionsEmail` is empty; `aiDisclosureApproved` is `false`;
  `askedForResponse` says no one has been asked; the repository is public.
- **Decisions the owner took on 23 December 2026:** keep the domain; keep the project name; the publisher
  is a private individual and is not named (the About page says so); no contact address is printed for
  now. `site.correctionsEmail` in `src/config.ts` is empty, and every page, the structured data and the
  right-of-reply letters are worded for that. Setting an address there restores it everywhere.
- **Legal advice.** The owner has said that a lawyer has been consulted. This repository holds no record
  of that advice and says nothing about what was advised. A lawyer's read is therefore not listed as an
  open item. `npm run review-pack` still builds `docs/review-pack.html`, the record pages with numbered
  paragraphs, for whenever the owner wants to send them to a lawyer.
- **Size on the evening of 28 December 2026:** 891 pages; 322 sources, 319 with a check date; 419 ledger
  rows, all with a check date; 274 automated tests. `npm run audit` gives the current count.
- **Size on 29 December 2026:** 896 pages; 326 sources, 323 with a check date (three are unread); 426 ledger
  rows, 425 with a check date (row P-44 was reworded in the separate pass and awaits another); 280 automated
  tests.
- **Size after the page on Harvard and MIT was added (dated 29 December 2026):** 898 pages; 327 sources, 324
  with a check date (three are unread); 436 ledger rows, 431 with a check date (P-44 and the four rows J-01,
  J-03, J-04 and J-05, reworded after a separate pass of 29 December, await another); 286 automated tests.
- **Size after the additions from saved texts (dated 29 December 2026):** 899 pages; 328 sources, 325 with a check date
  (three are unread); 438 ledger rows, all 438 with a check date; 286 automated tests. A separate pass compared the fourteen rows extended, the two new rows (A-24 and N-48), row J-01 and the new source
  with the saved texts on 29 December. Five changes made after that pass took words out, moved a page reference or
  restated what a row already said (F-04, B-43, H-36, N-44, J-01), and added no statement; the
  update log says so. The `about` line of Alan Dershowitz's reply to Axios in `src/data/named.ts` was written
  again after that pass and has had no separate read. `npm run audit` gives the current count.
- **Size on the morning of 30 December 2026:** 899 pages; 328 sources, 325 with a check date (three are unread);
  438 ledger rows, all with a check date; 337 automated tests.
- **Size after the reading of Harvard's own pages on 30 December 2026:** 910 pages; 339 sources, 336 with a
  check date and three unread; 449 ledger rows, 448 with a check date and one pending check (S-04, reworded
  in the separate pass); 338 automated tests.
- **Size after the further search for the page on the Clintons and Harvard on 1 January 2027:** 917 pages; 346
  sources, 343 with a check date and three unread; 453 ledger rows, 451 with a check date and two pending
  (N-14 and C-32, both reworded after the separate pass of that day); 339 automated tests. A separate pass
  compared that day's additions with the saved texts; nine rows and eight sources carry its date.
- **Size after the page on emails that mention Harvard was added on 1 January 2027:** 918 pages; 346 sources,
  343 with a check date and three unread; 460 ledger rows, 457 with a check date and three pending (N-14, C-32
  and E-04); 345 automated tests. A separate pass compared the seven rows E-01 to E-07 written for
  `/epstein-emails/` with the saved texts that day: six carry its date, and E-04 was reworded after it. The
  check dates of the sources were not moved.
- **Size after the House committees' own sites were read on 1 January 2027:** 931 pages; 359 sources, 352 with
  a check date, four read that day and pending check (`opened`: the majority's releases of 16 September and
  17 October 2025 and 10 November 2026, and the Republican staff memorandum of 16 November 2025), and three
  unread; 460 ledger rows, 458 with a check date and two pending (C-05 and C-09, reworded after the third
  separate pass of that day, which dated N-14, C-32 and nine of the thirteen new sources); 345
  automated tests. No email was added to `/epstein-emails/`: the released documents are on Google Drive and
  Dropbox, which were not read.
- **Size after the page on Alan Dershowitz and Harvard was added on 1 January 2027:** 943 pages; 370 sources,
  358 with a check date, nine read and pending check (`opened`: the four above and five of the eleven added
  for the page) and three unread; 469 ledger rows, 461 with a check date and eight pending (C-05 and C-09 as
  above; K-03, B-53 and B-54, reworded after the separate passes of that day; K-02, K-06 and N-20, each of
  which rests on a register entry whose note was reworded after them); 348 automated tests. Separate passes
  compared the page, the nine new rows (K-01 to K-06, B-52 to B-54) and the new sources with the saved texts
  that day: six sources and rows K-01, K-04, K-05, B-52, B-31, B-40, H-22, H-25 and N-19 carry its date. The
  five sources still pending are the Crimson's report of 11 November 2022, his letter of 4 December 2018
  (its web address was taken out of the register after the passes), the committee's letters of 12 June and
  21 July 2026, and an article by The Hill of 31 August 2026 that the page describes and does not rely on.
  A separate pass on 30 December compared 21 rows and 11 sources with the saved texts and they carry that
  date. **Owner's decision, made 30 December 2026: the Gift Policy Guide is kept.** The guide's page on
  `alumni.harvard.edu` refused the request (403) and the guide's PDF, at another address on the same host that
  Harvard Magazine prints, was requested 68 seconds later and returned. The source
  `harvard-2020-gift-policy-guide` and rows H-59 to H-61, H-11, H-36, H-38, H-51 and P-17, each of which rests
  in part on the guide, carry the check date of 30 December 2026; the separate pass found that every
  quotation from the guide matches the saved PDF. The update log's entry of 30 December says how the PDF was
  obtained.
  `npm run audit` gives the current count.
- **Changes of 30 December 2026, before the DNS change** (none adds a statement about the subject): the section
  list reopens when a narrow window is widened; the search page speaks its count once, after typing pauses, and is
  marked `noindex` and left out of the sitemap; the back-links and grade badges in every reference list are named
  for a screen reader; the filter bars let go of the top of a window zoomed to 200%; `/nav.js` is kept by the
  browser for a day; the structured data names the publisher as a project and not an organisation, and the FAQ's
  carries no HTML entity; a character outside the first-screen fonts is drawn in the site's typeface; the Privacy
  page says “sign-up forms” where it said “forms”. `tests/launch-guards.test.mjs`, three new rules in
  `scripts/check-dist.mjs` and two checks in `scripts/smoke.mjs` hold each of them.
- **Confirmed on the Vercel address before the change, 30 December 2026 (16:05 to 16:10 UTC):** rows 2 to 11 and 14
  to 16 of item (c), run against `https://harvard-public-record.vercel.app`, each gave the expected answer, and
  38 pages (the home page, `/ledger/`, `/sources/`, one source record, `/search/` and 33 others) returned `200`,
  and each matched the build of commit `8530da1` byte for byte. **Not confirmed:** rows 1, 12 and 13, which need
  the domain after the DNS change; the certificate cannot be judged from the maintainer's machine, whose network
  re-signs connections. On that day `www.harvarduniversityalumni.com` showed the registrar's parking page and
  the bare domain did not complete a secure connection from the maintainer's machine. Row 17 (the two
  redirects to the corrections policy) was added after that run and is not yet deployed.
- **What the Vercel connector reported on 30 December 2026:** both names attached and verified; the bare domain
  redirecting to `www`; DNS still the registrar's parking page (the registrar is Namecheap); no redirect yet on
  `harvard-public-record.vercel.app`.

## Open items

Seven, (a) to (g), after one decision and one check that come first. They are in the order they should be done. Each says who does
it and how.

### First: the repository

- [ ] **Decide whether the repository stays public.** Who: the owner. Still open on 31 December 2026. The GitHub repository that holds this site
      is public (seen on 30 December 2026), and anyone who finds it can read everything in it. To make it
      private: GitHub → the repository → Settings → General → Danger Zone → Change repository visibility → Private.
      Then the maintainer pushes one small commit and Vercel → Deployments must show it “Ready”: on a free Vercel
      plan a private repository may refuse a commit whose author is not the account's owner (the deployment that is
      live stays live if so). GitHub Pages, which is switched on for the repository, may stop being served; nothing
      of this site is served from there. Going private does not recall a copy already made.
- [ ] **See that the domain's registration record (WHOIS) has privacy protection on.** Who: the owner, at the
      registrar. Not readable from the machine that made this pass.

### Then: the site that is already public

- [ ] **Before touching DNS, check the site that is already public.** Who: the owner, with the maintainer. The domain
      will show whatever is deployed at the moment DNS changes.
      1. In Vercel → project `harvard-public-record` → Deployments, the top production deployment says “Ready” and
         shows the latest commit.
      2. Open `https://harvard-public-record.vercel.app/` and look at the home page, `/ledger/`, `/search/` and
         `/updates/`.
      3. The maintainer runs rows 2 to 11 and rows 14 to 17 of item (c) against that address. Rows 2 to 11
         and 14 to 16 were run on 30 December 2026 for the commit then live (`8530da1`) and passed; repeat
         after any later push.
      Do not start (a) until this passes. If the maintainer's machine cannot reach the hosts (the assistant's
      could not reach the custom domain's site, and could reach the Vercel address, on 30 December 2026), the owner's browser check of item (c) stands in for rows 2 to 11, and the
      maintainer confirms DNS with the Vercel connector (`get_domain_config` for both names: `misconfigured` must
      be `false`). The owner can instead allow `harvard-public-record.vercel.app`,
      `www.harvarduniversityalumni.com` and `harvarduniversityalumni.com` in the session's network settings.

### (a) DNS at the registrar

- [x] **Point the domain at Vercel.** Done by the owner on 31 December 2026: both names answered with the site
      from the maintainer's machine at about 16:05 UTC, and Vercel issued certificates for both at about 16:03 UTC.
      The steps are kept for the way back. Who: the owner, signed in at Namecheap, where
      `harvarduniversityalumni.com` is held. How (the menu names are Namecheap's as the maintainer knows them, and
      were not looked at on the day): Namecheap → Domain List → `harvarduniversityalumni.com` → Manage → Advanced
      DNS → Host Records.
      1. Before changing anything, take a screenshot of the whole page, and copy down the type, host,
         value and TTL of every record. This is your way back.
      2. Remove only the two parking records: the “URL Redirect Record” for host `@`, and the “CNAME Record” for
         host `www` whose value is `parkingpage.namecheap.com`. (If the parking record for `@` is shown as an `A`
         record with the value `192.64.119.148`, that is the one.) If there is also an `AAAA` record for `@` or
         `www`, note it and remove it too. Do not touch `MX`, `TXT`, `CAA` or any other record. If you see anything
         else for `@` or `www` that you do not recognise, stop and ask.
      3. Open Vercel → project `harvard-public-record` → Settings → Domains in a second tab first, and copy from
         there the `A` value for `harvarduniversityalumni.com` and the `CNAME` value for `www`. On 23 December 2026
         they were `216.150.1.1` and `11ad4b21a75dc1d0.vercel-dns-016.com`; Vercel's general values, `76.76.21.21`
         and `cname.vercel-dns.com`, which its connector recommended on 30 December, are also accepted. The page
         shows the values Vercel checks for, so the page wins.
      4. Add an `A` record: host `@`, the `A` value, TTL automatic.
      5. Add a `CNAME` record: host `www`, the `CNAME` value, TTL automatic. If Namecheap's page shows a full stop
         at the end of such values, keep it.
      6. Save. Leave the Nameservers setting on “Namecheap BasicDNS”, and leave Mail Settings as they are.
      Then: Vercel → project `harvard-public-record` → Settings → Domains. Both names should change to
      “Valid Configuration”, usually within an hour and at most two days. Vercel issues the certificate by
      itself once they do.

      To undo: delete the two records you added (the `A` record for `@` and the `CNAME` record for `www`) and
      type back the ones in your screenshot. The parking page returns,
      usually within an hour. The site stays at `harvard-public-record.vercel.app` throughout, unless you have
      already redirected that address (item (c)); if so, remove that redirect first.
- [ ] **Do not treat the domain as live until item (c) passes.** Who: the same person. On 31 December 2026 the
      owner said the change was done and rows 1, 2, 6 and 11 and `/corrections/` of row 17 passed on the domain;
      `domainLive` was set to `true` on that. The other rows of item (c) are still to be run.

### (b) A contact address for corrections and responses

- [ ] **Choose the address and set it.** Who: the owner chooses; the maintainer sets it. No address is
      printed anywhere at present, and the corrections policy on the About page says the address will be
      published there. How:
      1. The owner provides an address that exists and is read. Send a test message to it and see it
         arrive before going on. If the address is on the domain: Namecheap → Advanced DNS → Mail Settings →
         choose Email Forwarding (or Private Email for a real mailbox), create the alias, wait until Namecheap
         shows its `MX` records, then send the test message. This does not conflict with the `A` and `CNAME`
         records of item (a). A forwarded address receives only: a reply sent from a personal mailbox shows that
         mailbox's name and address, so reply from a mailbox made for the site. The mailbox password is never
         written in the repository or given to the maintainer.
      2. The maintainer puts it in `site.correctionsEmail` in `src/config.ts`. Nothing else on the site needs
         editing: the About page, the foot of every page, the structured data and the right-of-reply letters all
         take it from there (tried in a copy on 30 December 2026: 899 of 899 pages, 62 of 62 letters).
      3. The maintainer adds an entry to `src/data/updates.ts`, dated the day the address is set, marked Update:
         “A contact address for corrections and responses is now published on the About page and at the foot of
         every page.” The older entries that say there was none are not altered.
      4. Run `npm run check`, then push.
      5. Regenerate any right-of-reply letter not yet sent (item (d): `npm run right-of-reply`, with
         `domainLive` set as that item says), so that it gives the address.
      Until this is done a person named on the site has no address to write to except the one a letter
      was sent from.

### (c) Live-host checks, once DNS resolves

- [ ] **See whether it worked, in a browser.** Who: the owner; five minutes, no terminal. Use a private window, and
      also a phone with Wi-Fi off.
      1. Open `https://www.harvarduniversityalumni.com/`: the first line reads “Independent project. Not affiliated
         with…” and the browser shows no security warning.
      2. Type `harvarduniversityalumni.com` without `www`: you arrive at the `www` address.
      3. Open `/ledger`: the address becomes `/ledger/`.
      4. Open `/no-such-page/`: the site’s own “not found” page appears.
      5. Search for `Clery`: results appear.
      If you see a parking page or a security warning, wait an hour and try again.
- [ ] **For the maintainer: run these and compare each answer.** In part on 31 December 2026, at about 16:05 UTC:
      rows 1, 2, 6 and 11 and `/corrections/` of row 17 gave the expected answer; the `http` address also gave
      `308` to the `www` address; the home page matched the local build byte for byte. Rows 12 and 13 cannot be
      judged from the maintainer's machine. Rows 3 to 5, 7 to 10, 14 to 16 and `/contact/` of row 17 were not run
      against the domain. From a Mac or Linux terminal, or Git Bash on
      Windows; ten minutes. PowerShell and the Command Prompt cannot run them. `curl -sI` prints the response headers only. Header names may print in lower
      case. Copy the commands from the rendered page (GitHub shows it), not from the raw file: there each
      `|` in the table is written with a backslash before it, and the command will not work. Step 3 of
      `docs/LAUNCH-RUNBOOK.md` has a short form without those backslashes: run its first line (`D=…`)
      first, and copy each command without the note that starts at `#`.

      | # | Command | Expected answer |
      |---|---|---|
      | 1 | `curl -sI https://harvarduniversityalumni.com/` | `308` (a `307` is also acceptable) with `location: https://www.harvarduniversityalumni.com/` |
      | 2 | `curl -sI https://www.harvarduniversityalumni.com/` | `200`, `content-type: text/html` |
      | 3 | `curl -sI https://www.harvarduniversityalumni.com/ledger` | `308` with `location: /ledger/` |
      | 4 | `curl -sI https://www.harvarduniversityalumni.com/ledger/` | `200` |
      | 5 | `curl -sI https://www.harvarduniversityalumni.com/claims.csv` | `200`, no redirect, `content-type: text/csv; charset=utf-8`, `x-robots-tag: noindex` |
      | 6 | `curl -sI https://www.harvarduniversityalumni.com/ \| grep -iE 'content-security-policy\|x-frame-options\|x-content-type-options\|referrer-policy\|permissions-policy\|cross-origin-opener-policy\|strict-transport-security'` | seven lines: a `content-security-policy` whose `script-src` is `'self'` with no `'unsafe-inline'`; `x-frame-options: DENY`; `x-content-type-options: nosniff`; `referrer-policy: strict-origin-when-cross-origin`; a `permissions-policy`; `cross-origin-opener-policy: same-origin`; and a `strict-transport-security` with a `max-age` of 63072000, which the host adds (it is not in `vercel.json`; if it is missing, tell the maintainer, and go on) |
      | 7 | `curl -sI https://www.harvarduniversityalumni.com/sources/harvard-2020-report/` | `200` with `x-robots-tag: noindex` |
      | 8 | `curl -sI https://www.harvarduniversityalumni.com/sources/` | `200` with no `x-robots-tag` line |
      | 9 | `for f in claims.json sources.json sources.csv sources.bib search-index.json; do curl -sI https://www.harvarduniversityalumni.com/$f \| grep -iE '^HTTP\|x-robots-tag'; done` | `200` and `x-robots-tag: noindex` for each of the five |
      | 10 | `curl -sI https://www.harvarduniversityalumni.com/og.png` and the same for `/og-neutral.png` | `200`, `content-type: image/png` for both |
      | 11 | `curl -s -o /dev/null -w '%{http_code}\n' https://www.harvarduniversityalumni.com/no-such-page/` | `404` |
      | 12 | `curl -sv https://www.harvarduniversityalumni.com/ -o /dev/null 2>&1 \| grep -E 'subject:\|issuer:\|expire date:\|SSL certificate verify'` | a `subject` naming `www.harvarduniversityalumni.com`, an `expire date` in the future, and `SSL certificate verify ok.` |
      | 13 | the command in row 12 with `https://harvarduniversityalumni.com/` | the same, for the bare domain |
      | 14 | `curl -sI https://www.harvarduniversityalumni.com/sources/crimson-2023-lopez-retires/` | `308` with `location: /updates/#2026-12-28-48` (a source record removed on 28 December, sent to the log entry that says so) |
      | 15 | `curl -sI https://www.harvarduniversityalumni.com/nav.js` | `200` with a `cache-control` that contains `max-age=86400` (the host may drop the `stale-while-revalidate` part; that is expected) |
      | 16 | `curl -s https://www.harvarduniversityalumni.com/updates.xml \| head -2` | a second line beginning `<rss version="2.0"` |
      | 17 | `curl -sI https://www.harvarduniversityalumni.com/corrections/` and the same for `/contact/` | `308` with `location: /about/#corrections` for both (two addresses that no page uses, sent to the corrections policy) |

      In a browser: open the Console tab on the home page,
      `/ledger/`, `/search/` and `/briefing/` and see no blocked script or style. Then open `/updates.xml`: in
      Chrome it shows as unbroken text beginning “Harvard Public Record Project: update log”, and the Console
      reports a blocked style that belongs to the browser's own viewer for XML, not to the site. That is
      expected, and the sitemap address behaves the same way. Do not loosen the policy in `vercel.json` for it.

      If row 1 prints nothing, or row 1 or 2 shows the parking page or a certificate error, DNS has not
      finished changing: wait and repeat. If any of rows 3 to 9, or rows 14 to 17, differs, `vercel.json` is not being applied as written: tell the
      maintainer before going on. The same commands with `https://harvard-public-record.vercel.app` in
      place of the domain (rows 2 to 11 and 14 to 17) check the address that is live today: that is the second item above.
- [ ] **Redirect the Vercel address to the domain.** Who: the owner. Not done on 31 December 2026: the address still answers with the site. Only after every row above passes, and
      not before: until then the Vercel address is the only one that shows the site. Vercel → project →
      Settings → Domains → `harvard-public-record.vercel.app` → Edit → redirect to
      `www.harvarduniversityalumni.com`, permanent (308). Otherwise the whole site stays readable, and open
      to search engines, at two addresses. Then `curl -sI https://harvard-public-record.vercel.app/ledger/`
      should give `308` with `location: https://www.harvarduniversityalumni.com/ledger/`. If the domain is
      ever removed from the project, undo this redirect first.
- [ ] **Submit the sitemap** (`https://www.harvarduniversityalumni.com/sitemap-index.xml`) in Google
      Search Console and Bing Webmaster Tools. Who: the owner. Only after the rows above pass. Both ask for proof
      of ownership first: Search Console → Add property → Domain → `harvarduniversityalumni.com`. Google shows a
      `TXT` value beginning `google-site-verification=`. In Namecheap Advanced DNS add a `TXT` record, host `@`,
      with that value (an addition; remove nothing), then press Verify and submit the sitemap. In Bing Webmaster
      Tools choose Import from Google Search Console. This needs no push and no change to the site.
- [ ] **Paste two addresses into a link-preview checker**: the home page should show the card that reads
      “Harvard and Jeffrey Epstein: what the public record shows”; `/campus-safety/` should show the card
      that carries only the project's name. Who: the owner or the maintainer.

### (d) Switch the letters to the custom domain

- [x] **Regenerate the right-of-reply drafts for the domain.** Done on 31 December 2026: `domainLive` is `true`,
      `npm run right-of-reply` wrote 62 drafts and the `grep` below printed 0. Who: the maintainer, after item (c) passes.
      How: set `domainLive: true` in `site` in `src/config.ts`, then `npm run right-of-reply`; afterwards
      `grep -rl 'vercel\.app' docs/right-of-reply | wc -l` must print 0. While the setting is `false` the drafts
      give the preview address and say the site is online there ahead of its launch on its own domain; once it
      is `true` they give the domain only, and no later run can write the preview wording again. (The flag
      `--domain-live` does the same for a single run.) Nothing in the script needs editing.
      The folder `docs/right-of-reply/` is cleared and rewritten each time, so keep notes about what was
      sent somewhere else (`docs/progress/`).
- [ ] **Send the letters, or record a decision not to.** Who: the owner. No letter is recorded as sent.
      On the day the first one goes out, change `askedForResponse` in `src/config.ts`: `/responses/` and
      `/transparency/` say until then that this site has asked nobody for a response.
      Read each draft against the page it describes, fill in the date and a reply-by date at least ten
      working days later, and send it to a press office, a published professional
      address or a representative on record, not a home address. While no contact address is set
      (item (b)) each letter asks for a reply to the address it was sent from and promises no other, so it
      must be sent from an address that can receive a reply. A draft whose index line says “Statements not
      yet verified” is not sent until its sources are read (item (e)). A decision not to write to someone
      is recorded in `docs/progress/` with the name, the reason and the date.

### (e) Three sources still unread

- [ ] **Read them, or leave them marked unread.** Who: the owner, or anyone who can open the documents.
      `npm run audit` lists the three: `ocr-2014-letter` and `ocr-2014-agreement` (the Office for Civil
      Rights letter and agreement of 2014; the hosting site refused access) and `hupd-asr` (the Harvard
      police annual security report; the publisher's site refused automated access). All three addresses
      refused an automated request again on 29 December 2026 (HTTP 403); the Department of Education's own
      hosts for the two documents of 2014 (`www2.ed.gov`, `www.ed.gov`) are outside the network the checks
      run on. To read them: open them in a browser, or allow `www2.ed.gov` in the session's network
      settings. No mirror or cache was sought. Row S-01 lists the
      first two and says they were not read; the audit reports it as the one known inconsistency. Two STAT
      articles were read only in the part STAT shows without a subscription, and the status page says so.
- [x] **Finish the check of four reworded ledger rows.** Who: a reader who wrote none of them. Rows G-10, G-19,
      H-22 and N-20 were reworded late on 28 December and were then compared and dated the same day. The four sources and the
      other rows that were pending that evening have been compared and dated. `npm run audit` gives the count;
      `docs/verification/` holds the worksheets.
- [x] **Check row S-31 and its source.** Who: a reader who did not write them. Both were added late on 28 December.
      They were then compared with the saved text of the Harvard Magazine article (`hm-2026-union-actions`) and dated the same day.

- [x] **Compare the additions of 29 December in a separate pass.** Who: a pass that did not write them. Done
      the same day for the four new sources (`harvard-2019-aau-message`, `harvard-2015-survey-statement`,
      `hks-annual-security-report-page`, `harvard-2026-csndr-description`), for six of the seven new rows
      (P-43, D-17, H-58, S-32, S-33, S-34), for the two extended rows (S-07, S-19) and for P-28 after a
      sentence was taken out of its caveat: each quotation and figure was found in the saved pages, which
      are listed, with hashes, in `docs/archive/harvard-pages-2026-12-29.json`. The copy of Harvard's page
      on denaming proposals saved on 22 December 2026 was found and has the same words as those of 27 and
      29 December.
- [x] **Compare row P-44 once more.** Who: a pass that did not write it. Done on 29 December 2026: the row
      had its further separate read and carries that check date.
- [ ] **Compare rows C-05 and C-09 and four sources with the saved files.** Who: a pass that did not write
      them. On 1 January 2027 the House Oversight Committee's transcript of Bill Clinton's deposition and its
      majority staff report were first read, in part. A third separate pass of that day compared the reworded
      rows and the new sources with the files saved under the research folder of that day; N-14, C-32 and nine
      sources carry its date. C-05 (the figure in the answer on pp. 17-18 of the transcript) and C-09 (the
      majority's sentence called a characterisation, with the transcript's words beside it) were reworded after
      it and carry no check date. Four sources are `opened`: `ogr-2025-09-16-new-actions-release` and
      `ogr-2025-11-16-republican-staff-memorandum`, added after that pass, and `ogr-2025-10-17-estate-records-release`
      and `ogr-2026-11-10-report-release`, whose notes were corrected after it. The memorandum was read only in
      its overview and the passages about the release of 12 November 2025.
- [x] **Compare row E-04 of `/epstein-emails/` with its sources once more.** Who: a pass that did not write
      it. Rows E-01 to E-07 were written on 1 January 2027 from texts already read. A separate pass of that day
      compared all seven, and the eleven entries, with the saved texts; E-01, E-02, E-03, E-05, E-06 and E-07
      carry its date (in E-06 only a pointer to another row was corrected, from R-13 to R-13 and R-10). E-04 was
      reworded after the pass (the committee and the date of the release are not given by the Crimson; the
      statement of Mr Farkas at P-09; no comment from the Hasty Pudding Institute or MIT on the exchange). Done
      later on 1 January 2027: a second separate pass compared the row as reworded, and it carries that date. The entry `epstein-ito-2019` also gained rows P-09 and P-25 and `releaseNote`.
      The page prints the addresses of nine unread news articles only up to the headline; the full addresses
      as requested were: Axios https://www.axios.com/local/boston/2026/02/19/harvard-epstein-probe-donors-faculty-summers-nowak-church-farkas; the Chronicle https://www.chronicle.com/article/heres-what-the-latest-epstein-files-say-about-his-ties-to-higher-ed; Boston.com https://www.boston.com/news/national-news/2026/02/03/more-harvard-connections-jeffrey-epstein-revealed-new-documents/; NPR https://www.npr.org/2025/11/20/nx-s1-5613427/the-latest-epstein-emails-reveal-the-powerful-people-who-sought-his-counsel; Scientific American https://www.scientificamerican.com/article/jeffrey-epstein-emails-reveal-ties-to-prominent-scientists/; Times Higher Education https://www.timeshighereducation.com/news/he-was-surrounded-smart-people-academics-epstein-files; NBC News https://www.nbcnews.com/news/us-news/larry-summers-years-emails-jeffrey-epstein-roil-harvard-rcna244798; CP24 https://www.cp24.com/news/world/2026/02/13/professors-in-the-epstein-files-say-they-hoped-friendship-would-lead-to-research-funding/; Yahoo News https://www.yahoo.com/news/articles/jeffrey-epstein-larry-summers-exchanges-171053479.html. Each quotation is held in `src/data/epstein-emails.ts` (`passage`) and in the row.
      The saved texts are the Crimson's articles of 12 and 27 November and 11 December 2025 and 1 February 2026,
      the Boston Globe's of 18 November and 4 December 2025, and Harvard's report (p. 22, footnote 15). No
      document of the House or Justice Department releases was read; if one is obtained, compare the entry with
      it and say so in the entry's `through`.
- [ ] **Compare the rows of `/harvard-and-mit/` with their sources.** Who: a pass that did not write them. A separate
      pass on 29 December 2026 compared every quotation with the text read; rows J-06 to J-11 and the source
      `cnn-2019-harvard-rejected-donations` carry that check date. Rows J-01, J-03, J-04 and J-05 were reworded
      after it; a further separate pass the same day read the new wording against the sources, and the four
      carry the check date of 29 December 2026. For J-01, a Boston
      Globe article of 21 November 2025 about the researcher was not read; if it carries a statement of his,
      print it beside the footnote, without his name, and take out the sentence that says it was not read.
      Each quotation is held in `src/data/harvard-and-mit.ts` (`passage`). Three are printed
      with a small departure from the text read: the first passage of the Maxwell transcript runs two transcript
      lines together and stops before "and", the second runs across the break between pages 280 and 281, and the
      passage of the two congressional letters runs across a line break. The meeting of March 2015 (row A-20) is
      not an item of the page: the Crimson names MIT there only as a participant's title.
      The CNN address answered HTTP 451 to one request on 29 December 2026; the page was read in a copy of
      CNN's own page saved on 28 December. There is no row J-02 (`scripts/absent-ledger-rows.txt`). The open
      question drafted for row J-01 was not added: `/open-questions/` restates checked rows only.

### (f) Reference statements still unchecked

- [ ] **Work through the queue, or leave it counted.** Who: the owner, or a person with access to the
      statutes and regulations. The status page counts 107 sentences in the reference content that state a
      number, date, threshold, deadline, citation or absolute rule and have not been compared with an
      official text: 32 in the glossary (113 of the 398 entries carry a check date), 12 in the guides (68
      of the 94 carry a check date) and 63 in the 4 law explainers that are marked “checked in part” (30
      of the 34 carry a check date). The figure was 375 on 27 December. How: `docs/factcheck/README.md`
      lists them file by file, law explainers first. For each, read the official text, correct the
      sentence, and add `checked: "YYYY-MM-DD"` to the file in `src/content/` when every statement in it
      has been read. Every reference page says it is general explanation, and each unfinished law
      explainer says it is checked in part, until then.

### (g) Share card figures

- [ ] **Render the card again if a source or ledger row is added.** Who: the maintainer. The figures on
      `public/og.png` are typed into `scripts/og-card.html` (370 sources and 469 claims after the page on Alan Dershowitz and Harvard was added on 1 January 2027; rendered again then).
      `tests/share-card.test.ts` fails when the figures in that file differ from the data; it cannot see
      whether the image was rendered again.

### Decided by the publisher: the statement on AI tools

- [x] **Declined on 28 December 2026; the site keeps the words it had before.** Who: the publisher. The text is
      `aiDisclosure` in `src/config.ts`. It is not printed: `aiDisclosureApproved`, in the same file, is `false`, and the
      site shows the words it had before. Setting it to `true` prints the statement on `/transparency/`, `/about/` and
      `/methodology/` and changes the shorter mentions elsewhere. `docs/MAINTAINING.md` says what else to do that day.

### Before every push (the maintainer)

- [ ] **A push is a release.** Run `npm run check` (tests, a build, then `scripts/check-dist.mjs`) and
      push only if it ends with “No problems found.” A `vercel.json` the host cannot accept fails the
      deployment; the previous deployment stays live and Vercel → Deployments shows the error.
      `tests/vercel.test.mjs` holds the file to the forms known to be valid.

If the site should not be public while these are open: Vercel → project → Settings → Deployment Protection
can require a login for production. That is the owner's decision.

## Done

- [x] A table of what Harvard's own addresses returned, and when (29 December 2026). `/harvard-pages/` is
      printed from `src/data/harvard-pages.ts`: every Harvard address in the source register and a few
      others, each with the answer it gave to a request, the time, and a hash of the copy saved. Each row
      was compared by script with the record of the requests (status, time, hash and size agree), and each
      hash with the saved file. Some addresses were requested by more than one pass that day; the page and
      the archive say so. A search address and a sentence about the titles in a list were taken out in the
      separate pass: neither is a record of the texts behind it. No page
      the site cites was found gone or changed in the words cited. The record of every request of that day
      is in `docs/archive/harvard-pages-2026-12-29.json`. Most Harvard school hosts and the Gazette were
      outside the network the requests ran on that day; the page lists the hosts not reached, with a date.
      On 30 December 2026 ten of those hosts answered: the Gazette and three others returned pages, five
      refused the request and one returned a challenge page. The page names them, the table has a row for
      each address that is recorded, and `docs/archive/harvard-pages-2026-12-30.json` lists every request
      of that day.
      `tests/harvard-pages.test.ts` holds the table to its rules, among them that no note gives a reason
      for an answer. `docs/MAINTAINING.md` says how to repeat it.
- [x] The three sentences that had not had a read of their own were read by a reader who did not write
      them (28 December 2026). One was wrong and is corrected in the update log; two were narrowed.
- [x] Replies and wording in rows, entries and source notes that are read alone (28 December 2026). A
      separate pass compared each sentence added or changed with the saved text of its source; the update
      log's newest entry lists them. The check dates of the rows were not moved, and no count changed.
      Three small things were changed by that pass: row P-09 keeps the New York Times's sentence that
      row P-25 carries beside the Crimson's; "a list of prominent figures" now stands on the page on the
      document releases and in one index entry as it does in row N-13; and one example guide no longer
      says on which day a request for comment went unanswered, since its source does not.
- [x] `scripts/smoke.mjs` tests the build it is given (28 December 2026). Until then it left its preview
      server running, and a later run could read an older build. Its results from earlier that day are not
      evidence; the pages were tested again after the repair.

- [x] Vercel production branch set to `ccr-d7651432-x1refx` (23 December 2026). Every push builds and
      goes live.
- [x] Production live at `harvard-public-record.vercel.app` (23 December 2026).
- [x] The domain shows the site (31 December 2026, about 16:05 UTC, from the maintainer's machine; the evidence is
      under “Where things stand”). `site.domainLive` is `true`, the update log has an entry of that date, and
      the right-of-reply drafts give the domain only.
- [x] `www.harvarduniversityalumni.com` and the bare domain attached to the Vercel project, the bare
      domain set to redirect to `www` (23 December 2026). DNS, item (a), was done on 31 December 2026.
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
      `og:site_name` and in the structured data. 50 of 891 titles are over 60 characters, down from 609;
      48 of the 50 are source record pages, which are not indexed. The other two are the overview (81
      characters, kept by decision) and one glossary entry (67).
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
      December 2026: 3 of 322 sources pending, of which row S-01 lists two; no claims pending of 419. Item (e).)
- [ ] `docs/factcheck/README.md` worked through for the reference content. (107 statements queued; 30 of
      34 law explainers carry a check date. Item (f).)
- [ ] Every figure on the home page and in the “figures” strips has been read from the primary document
      by a person. (Harvard's 2020 report was read in full on 22 December 2026 in the copy the Boston
      Globe posted on DocumentCloud, with the help of AI research tools. Harvard's own address for it
      refuses automated access; a person can open it in a browser and compare.)
- [ ] `npm run check:links` has been run from a machine with open network access.
- [x] The three sentences that had not had a read of their own have been read against their sources by a
      reader who did not write them (28 December 2026; see “Done”).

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
      `vercel.json` are confirmed on the live host. (Item (c). On 31 December 2026 the seven security header
      lines were seen on the domain; the other three were not run there.)
- [ ] The certificate for both names is valid. (Item (c), rows 12 and 13. Issued through Vercel on 31 December
      2026 at about 16:03 UTC; not seen as a browser sees it.)
- [ ] The site has been read on a real phone, and navigated with the keyboard only and with a screen
      reader on at least two pages. (Automated checks only so far, among them a scripted keyboard walk of four pages on 28 December: see
      `docs/progress/2026-12-28.md`.)
- [ ] The update feed validates in a feed validator.

### 6. Afterwards

- [ ] The contact address is read daily for the first month.
- [ ] `npm run check:links` monthly. Dead links get an archived copy or a new address.
- [ ] When Harvard's second review reports, or an investigation concludes, the affected pages, ledger
      rows and index entries are updated together and logged in `src/data/updates.ts`.
