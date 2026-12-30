# Launch runbook

The steps that remain to put the site on its own domain, in order. State on 29 December 2026.
`docs/LAUNCH-CHECKLIST.md` carries the same items with boxes to tick.

## Where things stand

- The site is public at `https://harvard-public-record.vercel.app`, and only there. The Vercel project
  `harvard-public-record` builds production from the branch `ccr-d7651432-x1refx`; every push to that
  branch goes live with no step in between.
- `www.harvarduniversityalumni.com` and the bare domain (redirecting to `www`) were attached to the
  project on 23 December 2026. DNS at the registrar still points to a parking page, so the domain does not
  show the site.
- The owner decided on 23 December 2026 to keep the domain and the project name, that the publisher is a
  private individual who is not named, and that no contact address is printed for now.
- The owner has said that a lawyer has been consulted. A lawyer's read is not a step below. The review
  pack (`npm run review-pack`, which writes `docs/review-pack.html`) exists so that the record pages can
  be sent to a lawyer with numbered paragraphs whenever that is wanted.
- Neither host could be reached from the machine that wrote this, so nothing in step 3 has been confirmed
  by this pass.

## Open items, in order

| Step | What | Who | Blocks |
|---|---|---|---|
| 1 | DNS at the registrar | the owner | steps 3 and 4 |
| 2 | A contact address for corrections and responses | the owner chooses, the maintainer sets | sending letters with an address in them |
| 3 | Live-host checks | the owner or the maintainer | step 4 |
| 4 | Switch the letters to the custom domain, then send or decide | the maintainer, then the owner | nothing |
| 5 | Three unread sources, one ledger row | the owner, or anyone who can open them | a clean strict audit |
| 6 | Reference statements still unchecked | the owner, or a person with the statutes | nothing |

Steps 2, 5 and 6 do not wait for step 1 and can be done at any time.

### Before step 1: the site that is already public

In Vercel → Deployments, the top production deployment says “Ready” and shows the latest commit. Open
`https://harvard-public-record.vercel.app/` and look at the home page, `/ledger/`, `/search/` and `/updates/`. The
maintainer runs the commands of step 3 with `D=https://harvard-public-record.vercel.app` (all but the first and the
last). The domain will show whatever is deployed when DNS changes, so do not start step 1 until this passes.

### 1. DNS at the registrar

Who: the owner, signed in at the registrar that holds `harvarduniversityalumni.com`.

1. Open the DNS settings for the domain. Before changing anything, take a screenshot of the whole DNS page, and
   copy down the type, host, value and TTL of every record. This is your way back.
2. Remove only the parking records: the one for host `@` and the one for host `www` (each may be shown as `A`,
   `CNAME`, `ALIAS` or “URL redirect”). If there is also an `AAAA` record for `@` or `www`, note it and remove it
   too. Do not touch `MX`, `TXT`, `CAA` or any other record, and do not change the nameservers. If you see anything
   else for `@` or `www` that you do not recognise, stop and ask.
3. Add two records:

   | Type | Host | Value |
   |---|---|---|
   | `A` | `@` | `216.150.1.1` |
   | `CNAME` | `www` | `11ad4b21a75dc1d0.vercel-dns-016.com` |

4. Save, then open Vercel → project `harvard-public-record` → Settings → Domains and wait for both names
   to show “Valid Configuration”. This usually takes under an hour and can take up to two days. Vercel
   issues the certificate itself. If that page shows values different from the two above, use Vercel's.

To see the change from a terminal: `dig +short www.harvarduniversityalumni.com` should end in an address
served by Vercel and no longer the registrar's parking address; `dig +short harvarduniversityalumni.com`
should print `216.150.1.1`.

### 2. A contact address

Who: the owner chooses an address that exists and is read; the maintainer sets it.

1. Send a test message to the address and see it arrive.
2. Put it in `site.correctionsEmail` in `src/config.ts`. That one line restores the address on the About
   page, at the foot of every page, in the structured data and in the right-of-reply letters.
3. `npm run check`, then push.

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
curl -sI $D/ | grep -iE 'content-security-policy|x-frame-options|x-content-type-options|referrer-policy|permissions-policy|cross-origin-opener-policy'   # six lines
curl -sI $D/sources/harvard-2020-report/ | grep -i x-robots-tag               # x-robots-tag: noindex
curl -sI $D/sources/ | grep -ci x-robots-tag                                  # 0
for f in claims.csv claims.json sources.csv sources.json sources.bib search-index.json; do curl -sI $D/$f | grep -iE '^HTTP|x-robots-tag'; done   # 200 and noindex, six times
curl -sI $D/sources/crimson-2023-lopez-retires/ | grep -iE '^HTTP|^location' # 308, location: /updates/#2026-12-28-48
curl -sv $D/ -o /dev/null 2>&1 | grep -E 'subject:|expire date:|SSL certificate verify'   # the domain's name, a future date, "verify ok"
```

Then, in a browser: the home page opens with the non-affiliation notice as its first line; a made-up
address shows the site's own “not found” page; the Console tab shows no blocked script or style on the
home page, `/ledger/`, `/search/` and `/briefing/`; three record pages read properly on a phone.

If the first command shows the parking page or a certificate error, DNS has not finished changing. If any
other answer differs, stop and tell the maintainer: `vercel.json` is not being applied as written.

When all of it passes, redirect `harvard-public-record.vercel.app` to `www.harvarduniversityalumni.com` (308) under
Settings → Domains, as item (c) of the checklist says. Then submit `https://www.harvarduniversityalumni.com/sitemap-index.xml` in Google Search
Console and Bing Webmaster Tools, and paste the home page and `/campus-safety/` into a link-preview
checker. The first should show the card that names the subject; the second the card that carries only the
project's name.

### 4. Switch the letters to the custom domain

Who: the maintainer regenerates; the owner sends.

1. `npm run right-of-reply -- --domain-live` (or `SITE_DOMAIN_LIVE=1 npm run right-of-reply`). The drafts
   in `docs/right-of-reply/` then give the domain and no longer mention a preview address. Run without
   the flag, the script drafts for the preview address, which is right until step 3 passes.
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
`docs/archive/harvard-pages-2026-12-29.json` record the answers, and the page lists the Harvard hosts that
the checking network does not reach, for anyone who wants to save those pages from a browser.

One ledger row, P-44, was reworded on 29 December 2026 in the pass that compared that day's additions, and
carries no check date. Compare it with the Kennedy School's published message
(`hks-2026-wexner-building-denaming-update`) in a pass that did not write it, then add the date.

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

To undo the DNS change: remove that same redirect first if it is in place, then delete the two records added in step 1
(`A` `@` `216.150.1.1` and `CNAME` `www` `11ad4b21a75dc1d0.vercel-dns-016.com`) and type back the ones in your
screenshot. The parking page returns, usually within an hour; the site stays at the Vercel address.
