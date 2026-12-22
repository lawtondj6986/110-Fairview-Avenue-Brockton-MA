# Launch runbook

The steps to put the site on its public address, in order. Steps 1 to 3 need the publisher; nobody else
can do them.

## 1. Before the switch

1. **Create the corrections mailbox.** Every page prints `corrections@harvarduniversityalumni.com`. At the
   domain registrar, add email forwarding from that address to an inbox that is read daily. Send a test
   message and confirm it arrives. If a different address is wanted, change `correctionsEmail` in
   `src/config.ts` and rebuild.
2. **Open Harvard's 2020 report yourself.** The report was read in full on 22 December 2026 in the copy
   the Boston Globe posted on DocumentCloud (the address is in the register note), and the site's
   statements about it now cite its pages. Harvard's own address for the report still refuses automated
   access, so open that address in a browser, confirm it serves the same 27-page document, and read the
   figures on the home page against it: $9,179,000 (1998 to 2007, p. 3), no gifts accepted after the
   2008 conviction (p. 3), likely more than 40 visits (2010 to 2018, pp. 4 and 17 to 18), $7.5 million and
   $2 million from introduced donors (2010 to 2015, p. 3). The methodology page says the publisher
   reads the principal sources before publication.
3. **Decide knowingly on the risks that remain open:** no lawyer has read the pages; no right-of-reply
   letter has been sent (drafts are in `docs/right-of-reply/`); the domain contains the University's
   name. Record the decision and the date in `docs/progress/`.

## 2. The switch (Vercel)

1. Project `harvard-public-record` → Settings → Environments → Production → Branch Tracking. Set the
   production branch to the branch that holds the site (`ccr-d7651432-x1refx`), or merge that branch
   into the current production branch.
2. Deployments → the newest deployment of that branch → ⋯ → Promote to Production (or push once more to
   trigger a production build).
3. Settings → Domains → Add `www.harvarduniversityalumni.com` and `harvarduniversityalumni.com`. Set the
   bare domain to redirect to `www`. Add the DNS records Vercel shows at the registrar (a CNAME for
   `www`, an A record for the bare domain). Wait for both to show "Valid Configuration".
4. Settings → Deployment Protection: production must be public; previews can stay protected.

## 3. Checks on the live address

- The home page loads at `https://www.harvarduniversityalumni.com/` with the non-affiliation notice as
  the first line.
- `/sitemap-index.xml`, `/robots.txt`, `/updates.xml` and `/og.png` load.
- A made-up address shows the site's own "not found" page.
- Response headers include `Content-Security-Policy` and `X-Frame-Options` (browser developer tools,
  Network tab).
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
