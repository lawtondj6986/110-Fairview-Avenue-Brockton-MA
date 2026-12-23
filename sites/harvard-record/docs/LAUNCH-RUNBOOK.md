# Launch runbook

The steps to put the site on its public address, in order. State on 23 December 2026.

Done: the Vercel project `harvard-public-record` has its production branch set to `ccr-d7651432-x1refx`,
and production is live at `harvard-public-record.vercel.app` (23 December 2026).

Not done: the custom domain is not attached; the corrections mailbox does not exist; the publisher is a
project name only; no lawyer has read the pages; no right-of-reply letter has been sent; five sources are
unread; twelve law explainers are checked in part.

## Open before the custom domain is attached

All of these need the owner; nobody else can do them. `docs/LAUNCH-CHECKLIST.md` carries the same list
with boxes to tick.

1. **Create the corrections mailbox.** Every page prints `corrections@harvarduniversityalumni.com`, and
   that address does not exist. Either create it (at the domain registrar, add the address or email
   forwarding from it to an inbox that is read daily; send a test message and confirm it arrives), or set
   `site.correctionsEmail` in `src/config.ts` to an address that exists, then rebuild and deploy.
2. **Name the publisher.** `site.publisher` in `src/config.ts` is “Harvard Public Record Project
   (independent)”, which names no person. Put the responsible person or entity there, rebuild and deploy.
3. **Open Harvard’s 2020 report yourself.** The report was read in full on 22 December 2026 in the copy
   the Boston Globe posted on DocumentCloud (the address is in the register note), and the site’s
   statements about it cite its pages. Harvard’s own address for the report refuses automated access, so
   open that address in a browser, confirm it serves the same 27-page document, and read the figures on
   the home page against it: $9,179,000 (1998 to 2007, p. 3), no gifts accepted after the 2008 conviction
   (p. 3), likely more than 40 visits (2010 to 2018, pp. 4 and 17 to 18), $7.5 million and $2 million from
   introduced donors (2010 to 2015, p. 3). The methodology page says the comparisons were made with the
   help of AI research tools and are not a substitute for a person opening the documents.
4. **Read the five unread sources, or leave them marked unread.** `npm run audit` lists them:
   `stat-2026-tissue`, `stat-2026-mystery`, `ocr-2014-letter`, `ocr-2014-agreement`, `hupd-asr`. For each,
   open the document, compare every statement that cites it, correct what differs, and add a `checked`
   date in `src/data/sources.ts`. Until then the status page lists them as unread, which is accurate.
5. **Finish the law explainers, or leave them marked.** Twelve of the 34 are marked “checked in part”
   (the files in `src/content/law/` with no `checked:` line). They rest on state or common law, or on
   court decisions, that were not read.
6. **Decide knowingly on the risks that remain open:** no lawyer has read the pages (`npm run
   review-pack` builds the pack to send); no right-of-reply letter has been sent (drafts are in
   `docs/right-of-reply/`); the domain contains the University’s name. Either do them or record the
   decision and the date in `docs/progress/`.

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
- Response headers include `Content-Security-Policy` and `X-Frame-Options` (browser developer tools,
  Network tab). The policy’s `script-src` should read `'self'` with no `'unsafe-inline'`; the Console tab
  should show no blocked script on the home page, `/ledger/`, `/search/` and `/briefing/`.
- Paste the home address into a link-preview checker; the navy card with the title should appear.
- Read three record pages on a phone.

## 4. Afterwards

- Submit the sitemap in Google Search Console and Bing Webmaster Tools.
- Check the corrections mailbox daily for the first month. Log every correction in
  `src/data/updates.ts`.
- If a complaint arrives from the University, a named person, the registrar or the host, do not reply
  the same day. Take the affected page down if the complaint identifies a factual error, keep a copy of
  everything, and take advice.

## Rolling back

Vercel → Deployments → the previous production deployment → ⋯ → Instant Rollback. To take the site
offline entirely, remove the domain under Settings → Domains.
