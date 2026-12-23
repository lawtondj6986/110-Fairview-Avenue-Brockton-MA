# Launch runbook

The steps to put the site on its public address, in order. State on 23 December 2026.

Where things stand: the site is already public. The Vercel project `harvard-public-record` builds
production from the branch `ccr-d7651432-x1refx`; every push to that branch is built and goes live at
`harvard-public-record.vercel.app` with no step in between. What remains is to settle the open items and
then attach the domain `www.harvarduniversityalumni.com`, which is not attached.

Not done: the custom domain is not attached; nothing in `vercel.json` (security headers, the
trailing-slash redirect, the caching and `noindex` headers) has been confirmed on the live host; the
corrections mailbox does not exist; the publisher is a project name only; no lawyer has read the pages; no
right-of-reply letter has been sent, and the drafts need regenerating; five sources are unread; twelve law
explainers are checked in part.

## 1. Open items, in order

`docs/LAUNCH-CHECKLIST.md` carries the same list with boxes to tick, and the exact commands.

1. **Treat every push as a release.** Who: whoever pushes. Run `npm run check` first and push only if it
   ends with “No problems found.” If a deployment fails (a `vercel.json` the host cannot accept is the
   likeliest cause), the previous deployment stays live; Vercel → Deployments shows the error, and the fix
   is a new push.
2. **Check the live host.** Who: the owner or the maintainer, with a browser or `curl`; ten minutes. The
   three things never confirmed there are the trailing-slash redirect (`/ledger` should answer `308` to
   `/ledger/`, and `/claims.csv` should not redirect), the security headers, and the caching and `noindex`
   headers added on 23 December. The checklist lists what each address should answer.
3. **Create the corrections mailbox.** Who: the owner. Every page prints
   `corrections@harvarduniversityalumni.com`, and that address does not exist. Either create it (at the
   domain registrar, add the address or email forwarding from it to an inbox that is read daily; send a
   test message and confirm it arrives), or set `site.correctionsEmail` in `src/config.ts` to an address
   that exists, then run `npm run check` and push.
4. **Name the publisher.** Who: the owner. `site.publisher` in `src/config.ts` is “Harvard Public Record
   Project (independent)”, which names no person. Put the responsible person or entity there, run `npm run
   check` and push. The right-of-reply letters are signed “for” this name, so do this before step 7.
5. **Get the lawyer’s read, or decide to go on without it.** Who: the owner. `npm run review-pack` builds
   `docs/review-pack.html` to send. The pages are public while this is open. Record the decision and the
   date in `docs/progress/` either way.
6. **Open Harvard’s 2020 report yourself.** Who: the owner. The report was read in full on 22 December
   2026 in the copy the Boston Globe posted on DocumentCloud (the address is in the register note), and
   the site’s statements about it cite its pages. Harvard’s own address for the report refuses automated
   access, so open that address in a browser, confirm it serves the same 27-page document, and read the
   figures on the home page against it: $9,179,000 (1998 to 2007, p. 3), no gifts accepted after the 2008
   conviction (p. 3), likely more than 40 visits (2010 to 2018, pp. 4 and 17 to 18), $7.5 million and $2
   million from introduced donors (2010 to 2015, p. 3). The methodology page says the comparisons were
   made with the help of AI research tools and are not a substitute for a person opening the documents.
7. **Send the right-of-reply letters, or decide not to.** Who: the maintainer regenerates, the owner
   sends. Run `npm run right-of-reply` first: drafts made before 23 December say “Before it is published”,
   and the template now says the site is online at a preview address ahead of its launch on its own
   domain, that a response will be printed beside the passages concerned, and that corrections are logged.
   Then read each draft against its page, fill in the dates, and send from the corrections address. Record
   a decision not to write, person by person, in `docs/progress/` (not in `docs/right-of-reply/`, which
   the generator clears each time it runs).
8. **Read the five unread sources, or leave them marked unread.** Who: the owner, or anyone with access.
   `npm run audit` lists them: `stat-2026-tissue`, `stat-2026-mystery`, `ocr-2014-letter`,
   `ocr-2014-agreement`, `hupd-asr`. For each, open the document, compare every statement that cites it,
   correct what differs, and add a `checked` date in `src/data/sources.ts`. Until then the status page
   lists them as unread, which is accurate.
9. **Finish the law explainers, or leave them marked.** Who: the owner, ideally with the lawyer. Twelve
   of the 34 are marked “checked in part” (the files in `src/content/law/` with no `checked:` line). They
   rest on state or common law, or on court decisions, that were not read.
10. **Decide knowingly on the domain.** Who: the owner. It contains the University’s name. Record the
    decision and the date in `docs/progress/`, then go to section 2.

Until the domain is attached the site is still public at the Vercel address. If it should not be, Vercel →
project → Settings → Deployment Protection can require a login for production as well.

## 2. The switch (Vercel)

1. Done on 23 December 2026: production branch set to `ccr-d7651432-x1refx`
   (Settings → Environments → Production → Branch Tracking).
2. Done on 23 December 2026: production deployment live at `harvard-public-record.vercel.app`. Each push
   to the branch builds a new production deployment.
3. Not done. Vercel → project `harvard-public-record` → Settings → Domains → Add. Enter
   `www.harvarduniversityalumni.com`, then `harvarduniversityalumni.com`, and set the bare domain to
   redirect to `www`. Add at the registrar the DNS records Vercel shows (usually a CNAME for `www` and an
   A record for the bare domain; use the values Vercel displays). Wait for both to show “Valid
   Configuration”.
4. Settings → Deployment Protection: production must be public; previews can stay protected.

## 3. Checks on the live address

- The home page loads at `https://www.harvarduniversityalumni.com/` with the non-affiliation notice as
  the first line.
- `/sitemap-index.xml`, `/robots.txt`, `/updates.xml` and `/og.png` load.
- A made-up address shows the site's own "not found" page.
- `/ledger` (no slash) redirects to `/ledger/`; `/claims.csv` loads without a redirect.
- `/sources/harvard-2020-report/` and the downloads (`/claims.csv`, `/claims.json`, `/sources.csv`,
  `/sources.json`, `/sources.bib`, `/search-index.json`) answer with `x-robots-tag: noindex`; `/sources/`
  and the other pages do not. Files under `/_astro/` answer with
  `cache-control: public, max-age=31536000, immutable`.
- Response headers include `Content-Security-Policy` and `X-Frame-Options` (browser developer tools,
  Network tab). The policy’s `script-src` should read `'self'` with no `'unsafe-inline'`; the Console tab
  should show no blocked script on the home page, `/ledger/`, `/search/` and `/briefing/`.
- Paste the home address into a link-preview checker; the navy card with the title should appear.
- Read three record pages on a phone.

## 4. Afterwards

- Submit the sitemap in Google Search Console and Bing Webmaster Tools.
- Set `PREVIEW_URL` to `null` in `scripts/right-of-reply.mjs` and regenerate any letter not yet sent, so
  that it gives the final addresses.
- Check the corrections mailbox daily for the first month. Log every correction in
  `src/data/updates.ts`.
- If a complaint arrives from the University, a named person, the registrar or the host, do not reply
  the same day. Take the affected page down if the complaint identifies a factual error, keep a copy of
  everything, and take advice.

## Rolling back

Vercel → Deployments → the previous production deployment → ⋯ → Instant Rollback. To take the site
offline entirely, remove the domain under Settings → Domains.
