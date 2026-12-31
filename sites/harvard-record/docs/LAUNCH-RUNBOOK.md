# Launch runbook

State on 31 December 2026, after the DNS change: the site is public at `https://www.harvarduniversityalumni.com`.
“Where things stand” and “What remains” below say what was confirmed that day and what is still open. The steps
are kept as written before the change, for the record and for the way back. `docs/LAUNCH-CHECKLIST.md` carries
the same items with boxes to tick.

## At noon

Written before the DNS change of 31 December 2026; items 3 and 4 of the owner's list are done. The short form of the day. Each line points to the step below that has the detail.

**The owner, in a browser:**

1. **GitHub:** decide whether the repository stays public (step 0). If not: Settings → General → Danger Zone →
   Change repository visibility → Private. Do this first, and tell the maintainer, so that one small push can
   show that Vercel still builds.
2. **Vercel** → `harvard-public-record` → Deployments: the top production deployment says “Ready” and shows the
   latest commit. Open the `vercel.app` home page, `/ledger/`, `/search/` and `/updates/`.
3. **Namecheap** → Domain List → `harvarduniversityalumni.com` → Manage → Advanced DNS. Screenshot the page.
   Remove the “URL Redirect Record” for `@` and the “CNAME Record” `www` → `parkingpage.namecheap.com`. Add
   `A` `@` and `CNAME` `www` with the values Vercel → Settings → Domains shows. Leave nameservers, `MX` and `TXT`
   alone. Save (step 1).
4. **Vercel** → Settings → Domains: wait for “Valid Configuration” on both names.
5. **A private window, and a phone off Wi-Fi:** the five browser checks of checklist item (c).
6. **The corrections address:** create it, send it a test message, see the message arrive, then tell the
   maintainer the address (step 2). The mailbox password stays with the owner; it is never given to the
   maintainer or written in the repository.
7. Say **“done”** to the maintainer. When the maintainer reports that the checks passed: Vercel → Settings →
   Domains → `harvard-public-record.vercel.app` → Edit → redirect to `www.harvarduniversityalumni.com`, 308.
8. **Search Console and Bing:** verify the domain, then submit
   `https://www.harvarduniversityalumni.com/sitemap-index.xml` (step 3, last paragraph).

**The maintainer (the assistant), after “done”:**

```sh
# 1. Before DNS, and again before any push
npm run check                                   # must end "No problems found."

# 2. DNS state. With the Vercel connector: get_domain_config for www.harvarduniversityalumni.com and for
#    harvarduniversityalumni.com, until "misconfigured" is false for both.
#    If this machine may reach the hosts, also the commands of step 3 and rows 10, 11 and 13 of item (c).
#    If it may not, the owner's browser check of item (c) stands in for rows 2 to 11.

# 3. The address the owner gave: set site.correctionsEmail in src/config.ts, add the entry of step 2 (2a) to
#    src/data/updates.ts, then
npm run check

# 4. The letters: set domainLive: true in src/config.ts, then
npm run right-of-reply
grep -rl 'vercel\.app' docs/right-of-reply | wc -l      # must print 0
npm run check                                   # commit and push only when the owner says so

# 5. After the owner's redirect of the vercel.app address
curl -sI https://harvard-public-record.vercel.app/ledger/ | grep -iE '^HTTP|^location'
#    308, location: https://www.harvarduniversityalumni.com/ledger/
```

6. Last, in the same commit: rewrite “Where things stand” in both launch documents and line 20 of `README.md`
   to say that the site is public at `https://www.harvarduniversityalumni.com` and that the `vercel.app` address
   redirects to it; tick items (a) and (c) with the date. Tick only what was confirmed.

## Where things stand

- The site is public at `https://www.harvarduniversityalumni.com` since 31 December 2026. The Vercel project
  `harvard-public-record` builds production from the branch `ccr-d7651432-x1refx`; every push to that
  branch goes live with no step in between.
- Confirmed from the maintainer's machine on 31 December 2026 at about 16:05 UTC: the
  home page `200` and byte for byte the same as the local build; the bare domain and the `http` address each `308` to
  `https://www.harvarduniversityalumni.com/`; `/corrections/` `308` to `/about/#corrections`; a made-up address `404`;
  seven security header lines, among them `strict-transport-security` with `max-age=63072000`; `robots.txt` and the
  sitemap answering on the domain; the canonical link naming the domain.
  Certificates for both names were issued through Vercel at about 16:03 UTC.
- Not confirmed: the certificate as a browser sees it (the maintainer's network re-signs connections; the owner's
  browser shows it), and the rows of checklist item (c) not named above.
- `https://harvard-public-record.vercel.app` still answers with the site. The owner has not yet set its redirect,
  so the site is readable at two addresses. The canonical links, the sitemap and `robots.txt` name the domain.
- `site.domainLive` in `src/config.ts` is `true` since 31 December 2026. The 62 right-of-reply drafts were
  regenerated that day; none mentions `vercel.app`. The update log has an entry of that date for the new address.
- No contact address is set (`site.correctionsEmail` is empty). `aiDisclosureApproved` is `false`.
  `askedForResponse` is unchanged: no letter is recorded as sent. The GitHub repository is public.
- The owner decided on 23 December 2026 to keep the domain and the project name, that the publisher is a
  private individual who is not named, and that no contact address is printed for now.
- The owner has said that a lawyer has been consulted. A lawyer's read is not a step below. The review
  pack (`npm run review-pack`, which writes `docs/review-pack.html`) exists so that the record pages can
  be sent to a lawyer with numbered paragraphs whenever that is wanted.
- Before the change, on 30 December 2026, the commands of step 3 that apply to the Vercel address passed there,
  and the domain showed the registrar's parking page. `docs/LAUNCH-CHECKLIST.md` keeps that record.

## What remains

**The owner:**

1. Decide whether the repository stays public (step 0).
2. Supply a corrections address that exists and is read (step 2). The mailbox password stays with the owner.
3. Namecheap: the account password is the owner's to keep and, if it was shared or typed anywhere on the day, to
   change. See that WHOIS privacy protection is on (step 0, last paragraph).
4. Look at the certificate in a browser: no security warning on the `www` address or the bare domain.
5. Later: redirect `harvard-public-record.vercel.app` to `www.harvarduniversityalumni.com`, 308 (step 3); then
   Search Console and Bing (step 3).
6. Send the right-of-reply letters, or record a decision not to (step 4).

**The maintainer:**

1. Run the rows of checklist item (c) not yet confirmed on the domain (3 to 5, 7 to 10, 14 to 16 and `/contact/`
   of row 17).
2. When the owner gives the address: step 2, then regenerate the letters.
3. On the day the first letter is sent, change the `askedForResponse` sentence in `src/config.ts`.
4. After the owner's redirect: command 5 of “At noon”, and line 20 of `README.md` if it still says otherwise.

## Open items, in order

| Step | What | Who | Blocks |
|---|---|---|---|
| 0 | Whether the repository stays public | the owner | nothing, but it comes first |
| 1 | DNS at the registrar: done 31 December 2026 | the owner | steps 3 and 4 |
| 2 | A contact address for corrections and responses | the owner chooses, the maintainer sets | sending letters with an address in them |
| 3 | Live-host checks: in part 31 December 2026 (see “Where things stand”) | the owner or the maintainer | step 4 |
| 4 | Switch the letters to the custom domain (done 31 December 2026), then send or decide (open) | the maintainer, then the owner | nothing |
| 5 | Three unread sources, one ledger row | the owner, or anyone who can open them | a clean strict audit |
| 6 | Reference statements still unchecked | the owner, or a person with the statutes | nothing |

Steps 2, 5 and 6 do not wait for step 1 and can be done at any time.

### 0. The repository

Who: the owner. The GitHub repository that holds this site is public (seen on 30 December 2026). Anyone who
finds it can read everything in it. The site says nothing about the repository, so no page has to change either
way.

To make it private: GitHub → the repository → Settings → General → Danger Zone → Change repository visibility →
Private. Then:

1. The maintainer pushes one small commit, and Vercel → Deployments shows it built and “Ready”. On a free Vercel
   plan a private repository may refuse to deploy a commit whose author is not the account's owner. If the build
   is refused, the deployment that is live stays live; the commit author or the plan has to change before the
   next release.
2. GitHub Pages is switched on for the repository and may stop being served once it is private. Nothing of this
   site is served from there.
3. Going private does not recall a copy somebody already made.

Also the owner's: at the registrar, see that the domain's public registration record (WHOIS) has privacy
protection turned on. It could not be read from the machine that wrote this.

### Before step 1: the site that is already public

In Vercel → Deployments, the top production deployment says “Ready” and shows the latest commit. Open
`https://harvard-public-record.vercel.app/` and look at the home page, `/ledger/`, `/search/` and `/updates/`. The
maintainer runs the commands of step 3 with `D=https://harvard-public-record.vercel.app` (all but the first and the
last). The domain will show whatever is deployed when DNS changes, so do not start step 1 until this passes.

If the maintainer's machine cannot reach the hosts (on 30 December 2026 the assistant's could reach
`harvard-public-record.vercel.app`, and could not reach the site on `www.harvarduniversityalumni.com` or
`harvarduniversityalumni.com`, which DNS had not yet pointed at it), the owner's browser check of checklist item (c) stands in for rows 2 to 11, and
the maintainer confirms DNS with the Vercel connector (`get_domain_config` for both names: `misconfigured` must
be `false`). The owner can instead allow those three hosts in the session's network settings.

### 1. DNS at the registrar

Who: the owner, signed in at Namecheap, which holds `harvarduniversityalumni.com`. The menu names below are
Namecheap's as the maintainer knows them; they were not looked at on the day, so a label may differ slightly.

1. Namecheap → Domain List → `harvarduniversityalumni.com` → Manage → Advanced DNS → Host Records. Before
   changing anything, take a screenshot of the whole page, and copy down the type, host, value and TTL of every
   record. This is your way back.
2. Remove only the two parking records: the “URL Redirect Record” for host `@`, and the “CNAME Record” for host
   `www` whose value is `parkingpage.namecheap.com`. (On 30 December 2026 the bare domain answered with the
   parking address `192.64.119.148`; if it is shown as an `A` record for `@`, that is the one to remove.) If there
   is also an `AAAA` record for `@` or `www`, note it and remove it too. Do not touch `MX`, `TXT`, `CAA` or any
   other record. Leave the Nameservers setting on “Namecheap BasicDNS” and leave Mail Settings as they are. If
   you see anything else for `@` or `www` that you do not recognise, stop and ask.
3. Open Vercel → project `harvard-public-record` → Settings → Domains in a second tab first, and copy from there
   the `A` value for `harvarduniversityalumni.com` and the `CNAME` value for `www`. Add two records with them:

   | Type | Host | Value |
   |---|---|---|
   | `A` | `@` | the value Vercel shows |
   | `CNAME` | `www` | the value Vercel shows |

   On 23 December 2026 that page showed `216.150.1.1` and `11ad4b21a75dc1d0.vercel-dns-016.com`. On 30 December
   Vercel's connector recommended its general values, `76.76.21.21` and `cname.vercel-dns.com`. Vercel accepts
   either pair; which one its page shows on the day was not seen, and the page is what it checks against, so
   the page wins.
4. Save, then go back to Vercel → Settings → Domains and wait for both names to show “Valid Configuration”.
   This usually takes under an hour and can take up to two days. Vercel issues the certificate itself.

To see the change from a terminal: `dig +short www.harvarduniversityalumni.com` should end in an address
served by Vercel and no longer the registrar's parking address; `dig +short harvarduniversityalumni.com`
should print the `A` value you entered.

### 2. A contact address

Who: the owner chooses an address that exists and is read; the maintainer sets it.

1. Send a test message to the address and see it arrive.

   If the address is on the domain: Namecheap → Advanced DNS → Mail Settings → choose Email Forwarding (or
   Private Email for a real mailbox), create the alias, wait until Namecheap shows its `MX` records, then send
   the test message. This does not conflict with the `A` and `CNAME` records of step 1. A forwarded address
   receives only: a reply sent from a personal mailbox shows that mailbox's name and address, so reply from a
   mailbox made for the site. The mailbox password is never written in the repository or given to the
   maintainer.
2. Put it in `site.correctionsEmail` in `src/config.ts`. That one line restores the address on the About
   page, at the foot of every page, in the structured data and in the right-of-reply letters. (Tried on
   30 December 2026 in a copy: the address appeared on all 899 pages and in all 62 letters, and the build check
   passed.)

   2a. Add an entry to `src/data/updates.ts`, dated the day the address is set, marked Update: “A contact
   address for corrections and responses is now published on the About page and at the foot of every page.”
   Do not alter the older entries that say there was none: they are the record of that time.
3. `npm run check`, then push.
4. Regenerate any right-of-reply letter not yet sent (step 4), so that it gives the address.

Until then the About page says the address to write to will be published there, and nothing on the site
or in a letter promises one.

### 3. Live-host checks

Who: the owner or the maintainer, once step 1 shows “Valid Configuration”. The checklist, item (c), has
a browser check that needs no terminal, and
the full table of fourteen commands with the answer expected for each. The short form, for a
Mac or Linux terminal or Git Bash on Windows:

```sh
D=https://www.harvarduniversityalumni.com
curl -sI https://harvarduniversityalumni.com/ | grep -iE '^HTTP|^location'   # 308, location: https://www.harvarduniversityalumni.com/
curl -sI $D/ledger  | grep -iE '^HTTP|^location'                              # 308, location: /ledger/
curl -sI $D/ledger/ | grep -iE '^HTTP'                                        # 200
curl -sI $D/ | grep -iE 'content-security-policy|x-frame-options|x-content-type-options|referrer-policy|permissions-policy|cross-origin-opener-policy|strict-transport-security'   # seven lines
curl -sI $D/sources/harvard-2020-report/ | grep -i x-robots-tag               # x-robots-tag: noindex
curl -sI $D/sources/ | grep -ci x-robots-tag                                  # 0
for f in claims.csv claims.json sources.csv sources.json sources.bib search-index.json; do curl -sI $D/$f | grep -iE '^HTTP|x-robots-tag'; done   # 200 and noindex, six times
curl -sI $D/sources/crimson-2023-lopez-retires/ | grep -iE '^HTTP|^location' # 308, location: /updates/#2026-12-28-48
curl -sI $D/nav.js | grep -i cache-control                                    # a cache-control line that contains max-age=86400 (the host may drop the stale-while-revalidate part; that is expected)
curl -s $D/updates.xml | head -2                                              # the second line begins <rss version="2.0"
for a in corrections contact; do curl -sI $D/$a/ | grep -iE '^HTTP|^location'; done   # 308, location: /about/#corrections, twice
curl -sv $D/ -o /dev/null 2>&1 | grep -E 'subject:|expire date:|SSL certificate verify'   # the domain's name, a future date, "verify ok"
```

Six of the seven header lines come from `vercel.json`. The seventh, `strict-transport-security`, is added by the
host and is not set in `vercel.json`: expect a `max-age` of 63072000. If that line is missing, the rest still
stands; tell the maintainer, who can then set it in `vercel.json` and in `tests/vercel.test.mjs` together.

Then, in a browser: the home page opens with the non-affiliation notice as its first line; a made-up
address shows the site's own “not found” page; the Console tab shows no blocked script or style on the
home page, `/ledger/`, `/search/` and `/briefing/`; three record pages read properly on a phone.
`/updates.xml` is different: Chrome shows it as unbroken text beginning “Harvard Public Record Project: update
log”, and its Console reports a blocked style. That style belongs to the browser's own viewer for XML, not to
the site, and is expected; the sitemap address behaves the same way.

If the first command prints nothing, or shows the parking page or a certificate error, DNS has not finished
changing. (Before the change, on 30 December 2026, the bare domain did not complete a secure connection from the
maintainer's machine and the `www` address showed the registrar's parking page.) If any
other answer differs, stop and tell the maintainer: `vercel.json` is not being applied as written.

When all of it passes, redirect `harvard-public-record.vercel.app` to `www.harvarduniversityalumni.com` (308) under
Settings → Domains, as item (c) of the checklist says.

Then the sitemap. Both search engines ask for proof of ownership first: Search Console → Add property → Domain
→ `harvarduniversityalumni.com`. Google shows a `TXT` value beginning `google-site-verification=`. In Namecheap
Advanced DNS add a `TXT` record, host `@`, with that value (an addition; remove nothing), then press Verify and
submit `https://www.harvarduniversityalumni.com/sitemap-index.xml`. In Bing Webmaster Tools choose Import from
Google Search Console. This needs no push and no change to the site.

Last, paste the home page and `/campus-safety/` into a link-preview
checker. The first should show the card that names the subject; the second the card that carries only the
project's name.

### 4. Switch the letters to the custom domain

Who: the maintainer regenerates; the owner sends.

1. Set `domainLive: true` in `site` in `src/config.ts`, then `npm run right-of-reply`. The drafts in
   `docs/right-of-reply/` then give the domain and no longer mention a preview address, and
   `grep -rl 'vercel\.app' docs/right-of-reply | wc -l` prints 0. While the setting is `false` the script
   drafts for the preview address, which is right until step 3 passes. Once it is `true` no later run can
   write the preview wording again. (`--domain-live` on the command line does the same for one run.)
2. If step 2 is done, the drafts give the contact address. If not, each asks for a reply to the address
   it was sent from, and must be sent from an address that can receive one.
3. The owner reads each draft against its page, fills in the dates (reply-by at least ten working days
   later), and sends it to a press office, a published professional address or a representative
   on record, not a home address; or records, in `docs/progress/`, a decision not to
   write to that person, with the reason and the date. The generator clears `docs/right-of-reply/` each
   time it runs, so notes do not belong there.

### 5. Three unread sources, one ledger row

Who: the owner, or anyone who can open the documents. `npm run audit` lists them: `ocr-2014-letter` and
`ocr-2014-agreement` (the 2014 federal letter and agreement) and `hupd-asr` (the police annual report).
Ledger row S-01 cites the first two and says they were not read.

For each: open the document, compare every statement that cites it, correct what differs, add a `checked`
date in `src/data/sources.ts` (and in `src/data/claims.ts` for a row whose sources are now all dated),
`npm run check`, push. Until then the status page lists them as unread, which is accurate. All three
addresses refused an automated request again on 29 December 2026; `/harvard-pages/` and
`docs/archive/harvard-pages-2026-12-29.json` record the answers (the requests of 30 December 2026 are in
`docs/archive/harvard-pages-2026-12-30.json`), and the page lists the Harvard hosts that
the checking network did not reach, for anyone who wants to save those pages from a browser.

Ledger row P-44, reworded on 29 December 2026, was compared again that day in a pass that did not write it
and carries that date.

One ledger row carries no check date after the reading of Harvard's own pages on 30 December 2026. Row S-04
was reworded in the separate pass of that day; compare it with the Harvard Gazette's article of 18 April 2019
(`gazette-2019-survey-launch`) in a pass that did not write it, then add the date. The owner decided on 30
December 2026 to keep the material from Harvard's Gift Policy Guide: the guide's page refused the request and
the PDF was read at another address on the same host that Harvard Magazine prints. The separate pass found
that every quotation from the guide matches the saved PDF, and rows H-59 to H-61, H-11, H-36, H-38, H-51 and
P-17 and the source `harvard-2020-gift-policy-guide` carry the check date of 30 December 2026.

### 6. Reference statements still unchecked

Who: the owner, or a person with access to the statutes and regulations. On 28 December 2026
the status page counts 107 statements in the reference content that have not been compared with an
official text: 32 in the glossary, 12 in the guides and 63 in the 4 law explainers marked “checked in part”.
`docs/factcheck/README.md` lists them file by file. The pages say what they are until this is done.

## Every push is a release

Run `npm run check` first and push only if it ends with “No problems found.” If a deployment fails (a
`vercel.json` the host cannot accept is the likeliest cause), the previous deployment stays live; Vercel →
Deployments shows the error, and the fix is a new push.

## Done already

1. 23 December 2026: production branch set to `ccr-d7651432-x1refx` (Settings → Environments → Production
   → Branch Tracking); production live at `harvard-public-record.vercel.app`.
2. 23 December 2026: `www.harvarduniversityalumni.com` and `harvarduniversityalumni.com` added under
   Settings → Domains, the bare domain redirecting to `www`.
3. 23 December 2026: the owner's decisions on the domain, the project name, the publisher and the contact
   address, as set out above.
4. Settings → Deployment Protection: production must be public; previews can stay protected.
5. 31 December 2026: DNS at the registrar points to Vercel; certificates for both names issued through Vercel at
   about 16:03 UTC; the domain answered with the site at about 16:05 UTC (“Where things stand”).
6. 31 December 2026: `domainLive: true` in `src/config.ts`; `npm run right-of-reply` wrote 62 drafts, and
   `grep -rl 'vercel\.app' docs/right-of-reply | wc -l` printed 0. `--domain-live` is no longer needed.

## Afterwards

- Read the contact address daily for the first month. Log every correction in `src/data/updates.ts`.
- If a complaint arrives from the University, a named person, the registrar or the host, do not reply the
  same day. Take the affected page down if the complaint identifies a factual error, keep a copy of
  everything, and take advice.

## Rolling back

Vercel → Deployments → the previous production deployment → ⋯ → Instant Rollback. After a rollback, a new
push is built but does not go live by itself: when the fix is built, open it under Deployments → ⋯ →
Promote to Production. That puts it live and makes later pushes go live again. To take the site off
the domain: first, if `harvard-public-record.vercel.app` has been set to redirect to the domain, remove that
redirect under Settings → Domains; then remove the domain there. To take it offline at the Vercel address as well,
turn on Deployment Protection for production.

To undo the DNS change: remove that same redirect first if it is in place, then delete the two records you added in step 1
(the `A` record for `@` and the `CNAME` record for `www`) and type back the ones in your
screenshot. The parking page returns, usually within an hour; the site stays at the Vercel address.
