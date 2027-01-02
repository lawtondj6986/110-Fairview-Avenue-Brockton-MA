# Discoverability plan

Written 2 January 2027, in answer to the owner's brief. Nothing here promises a ranking.

**Counts at this build** (`npm run audit` and `dist/`): 943 pages built, 571 in the sitemap, 372 marked
noindex (370 source records, the search page, the not-found page). 370 sources (91 A1, 279 A2; 358 checked,
12 pending). 469 ledger rows (66 official finding, 327 documented activity, 49 stated intent, 27 nothing on
record; 8 pending check). 398 glossary entries, 34 law explainers, 94 guides, 37 FAQ questions. Use these,
not the figures in the brief, and never print a count that the build does not generate.

**Not confirmed.** Google's and schema.org's documentation could not be reached from the working session
(the network refused both hosts). Every Google or schema.org rule below is from memory. The owner's first
validator run (area 1, step 5) is the confirmation. The same holds for X's card rules, Bing's import
option and Vercel's dashboard steps: vercel.com, developer.x.com, developers.google.com,
support.google.com and schema.org were all refused. Whether the law requires consent for an analytics
script is a question for the lawyer and is not confirmed either.

Confirmed through the Vercel connector instead: Observability has the dimensions used in area 2 (request
path, HTTP status, content type, referring host name, bot category). Not confirmed: that the dashboard
lets a `*.vercel.app` project domain be redirected (area 1, owner step 1).

**Where the brief is wrong about the site.** There is no single "DOJ 2026 release": the site records
several releases by the House Oversight Committee and the Justice Department, and calls them "the 2025–26
document releases". The site gives no verdicts. Ledger rows do not expand. The RSS feed is the update log.

---

## 1. Search, structured data and Search Console

### What the site already does

- Every page: the notice bar, the strap, the footer disclaimer, and a description that opens
  "Independent; not affiliated with Harvard University."
- A self-referencing canonical address on `www.harvarduniversityalumni.com` on every page except the
  not-found page, which has no canonical address and no `og:url` by design; apex and `http` redirect to it; a true 404; `robots.txt` allows all and names the sitemap.
- One JSON-LD graph per page: `WebSite`, a `Project` as publisher, `Article` (146 pages) or `WebPage`, and a
  `BreadcrumbList` on every page but the overview and the not-found page (941 of 943). Glossary entries add `DefinedTerm`; `/faq/` adds `FAQPage`.
- No type anywhere rates a claim or marks up a person.

### What was changed today

1. The site and publisher entries now carry the non-affiliation line as data, the publisher points to
   `/about/`, and Harvard University is named as the subject of the site and nothing else:

```json
{"@type":"WebSite","@id":"https://www.harvarduniversityalumni.com/#website",
 "name":"Harvard Public Record Project","alternateName":"Public Record Project",
 "url":"https://www.harvarduniversityalumni.com/",
 "description":"An independent, public-source review of Jeffrey Epstein’s gifts to Harvard University, his access to it and the University’s response.",
 "disambiguatingDescription":"Independent project. Not affiliated with, endorsed by, or sponsored by Harvard University.",
 "inLanguage":"en-US",
 "about":{"@type":"CollegeOrUniversity","name":"Harvard University","url":"https://www.harvard.edu/"},
 "publisher":{"@id":"https://www.harvarduniversityalumni.com/#publisher"}}

{"@type":"Project","@id":"https://www.harvarduniversityalumni.com/#publisher",
 "name":"Harvard Public Record Project (independent)","alternateName":"Harvard Public Record Project",
 "url":"https://www.harvarduniversityalumni.com/about/",
 "description":"An independent, public-source review of Jeffrey Epstein’s gifts to Harvard University, his access to it and the University’s response.",
 "disambiguatingDescription":"Independent project. Not affiliated with, endorsed by, or sponsored by Harvard University."}
```

   On the home page only, the `WebSite` entry also carries `potentialAction`: a SearchAction with the
   address template `/search/?q={search_term_string}`. It was there before today (see the owner's
   decisions below).

2. The FAQ block is tied to the page and the site, and each question has its own address:

```json
{"@context":"https://schema.org","@type":"FAQPage",
 "@id":"https://www.harvarduniversityalumni.com/faq/#faq",
 "isPartOf":{"@id":"https://www.harvarduniversityalumni.com/#website"},
 "mainEntityOfPage":{"@id":"https://www.harvarduniversityalumni.com/faq/#page"},
 "mainEntity":[{"@type":"Question","name":"Is this an official Harvard website?",
   "url":"https://www.harvarduniversityalumni.com/faq/#q-official-site",
   "acceptedAnswer":{"@type":"Answer","text":"No. This is an independent project. …"}}]}
```

3. The sitemap gives each page its own date. Before, 542 of 571 entries took the date of the newest log
   entry and moved together. Now a page takes its "Last reviewed" or check date, and otherwise the day it
   was first published. The build fails if a sitemap date differs from the page's `dateModified`.
4. New build checks (`scripts/lib/dist-checks.mjs`, run by `node scripts/check-dist.mjs`):
   - structured data may not declare `ClaimReview`, `Claim`, `Review`, `Rating`, `NewsArticle`, `Person`,
     `ProfilePage`, `Organization` and kin; may not carry `reviewedBy` or `claimReviewed`; may name only
     the site's own publisher as publisher, author or creator; may not tie the site to Harvard by `sameAs`,
     `parentOrganization`, `memberOf`, `alumniOf`, `affiliation`, `funder` or `sponsor`;
   - every page must carry the notice bar, strap, footer disclaimer and the project's name as
     `og:site_name`; every page except the not-found page, which has neither by design, must carry a
     canonical address and `og:url` on the site's own host.

### What the owner must do

1. **Redirect the old address.** `https://harvard-public-record.vercel.app` still serves the whole site.
   In Vercel: project → Settings → Domains → `harvard-public-record.vercel.app` → Edit → redirect to
   `www.harvarduniversityalumni.com`, permanent (308). Confirm:
   `curl -sI https://harvard-public-record.vercel.app/ledger/` must print `308` and
   `location: https://www.harvarduniversityalumni.com/ledger/`. Tick the item in `docs/LAUNCH-CHECKLIST.md`.
   Checked 2 January 2027: that address still answers 200. The dashboard steps are from memory. If the
   dashboard does not offer the redirect, Vercel's documented route (vercel.com/docs/routing/redirects) is
   a host-matched rule in `vercel.json`; that is a change for the maintainer, with a test in
   `tests/vercel.test.mjs`:

   ```json
   {"source":"/:path*",
    "has":[{"type":"host","value":"harvard-public-record\\.vercel\\.app"}],
    "destination":"https://www.harvarduniversityalumni.com/:path*","permanent":true}
   ```

2. **Verify Search Console by DNS.** Add property → Domain → `harvarduniversityalumni.com` → copy the TXT
   record → add it at the domain's DNS host → Verify. Do not use the HTML-file, meta-tag, Analytics or Tag
   Manager methods: each puts something of Google's on the site.
3. **Submit the sitemap:** `https://www.harvarduniversityalumni.com/sitemap-index.xml`.
4. **Bing Webmaster Tools:** choose "Import from Google Search Console".
5. **Validate.** Run URL Inspection and the Rich Results Test on `/`, `/ledger/`, `/sources/`,
   `/harvard-reviews/`, `/faq/`, one guide and one glossary entry. Expect breadcrumbs valid and Article
   detected. Expect no FAQ rich result.
6. **Watch.** Weekly for a month: Pages → "Duplicate, Google chose different canonical". Monthly: Security
   issues and Manual actions.
7. **Treat the query report as private.** Many queries will be names. Do not export, share or quote them.

### Recommended against

- **ClaimReview: no.** It publishes a verdict on a claim, by a fact-checking organisation. The site gives no
  verdicts, says each row is "not a finding by this site", and does not say that anyone checked anything.
  A grade or evidence state turned into a rating would manufacture a verdict about living people.
- **NewsArticle: no.** The site is a reference, with no bylines or newsroom. `Article` is enough.
- **ResearchProject: no.** It is true of the site but no search feature reads it, and beside the word
  "Harvard" it reads like a university project. The publisher stays a `Project`.
- **Person markup, author names, `sameAs` to anything of Harvard's, badges or "verified by" wording: no.**

### Decisions that are the owner's

- **Dataset markup for the ledger and the register.** This is the one type in the brief the site truly
  has. It is not applied, because it may list direct downloads of a table that names living people in
  Google Dataset Search, one step from the page where the responses are printed. `vercel.json` serves all
  five downloads with `X-Robots-Tag: noindex` on purpose. A `distribution` entry asks a dataset index to
  link to them directly, which cuts against that header. The safer form of the block omits `distribution`
  and leaves `url` (the ledger page, where the limits and responses are printed) as the only address;
  choose between the two. If approved, add to
  `src/pages/ledger.astro` (and the matching block, with `sources.csv`, `sources.json`, `sources.bib` and
  the date 2026-12-23, to `src/pages/sources/index.astro`), built from `claims.length` and the notice in
  `src/lib/export.ts`:

```json
{"@context":"https://schema.org","@type":"Dataset",
 "@id":"https://www.harvarduniversityalumni.com/ledger/#dataset",
 "name":"Harvard Public Record Project claim ledger","alternateName":"Claim ledger",
 "description":"Independent project; not affiliated with Harvard University. The 469 factual claims behind the site’s record pages on Jeffrey Epstein’s gifts to Harvard University, his access to it and the University’s response, one row each, with its evidence state, reliability grade, sources, limits and response, and verification status. Each row is a statement attributed to the source or sources it cites, not a finding by this site. Each claim should be read with the response printed beside it on the site.",
 "url":"https://www.harvarduniversityalumni.com/ledger/",
 "mainEntityOfPage":{"@id":"https://www.harvarduniversityalumni.com/ledger/#page"},
 "isPartOf":{"@id":"https://www.harvarduniversityalumni.com/#website"},
 "inLanguage":"en-US","isAccessibleForFree":true,
 "creator":{"@type":"Project","@id":"https://www.harvarduniversityalumni.com/#publisher","name":"Harvard Public Record Project (independent)"},
 "publisher":{"@id":"https://www.harvarduniversityalumni.com/#publisher"},
 "dateModified":"2026-12-28",
 "variableMeasured":["id","page","topic","claim","state","stateShown","grade","sources","caveat","checked","pending","onePublisher","response","url (JSON only)","gradeNote (CSV only)"],
 "distribution":[
  {"@type":"DataDownload","encodingFormat":"text/csv","contentUrl":"https://www.harvarduniversityalumni.com/claims.csv"},
  {"@type":"DataDownload","encodingFormat":"application/json","contentUrl":"https://www.harvarduniversityalumni.com/claims.json"}]}
```

- **The SearchAction on the home page.** Recommended: remove it from `src/layouts/Base.astro`. Google
  withdrew the sitelinks search box it fed (November 2024; from memory, unconfirmed), and a search made
  through it puts the reader's words in the page address, where they reach the host, which `/privacy/`
  discloses only for the not-found page's box. If kept, `/privacy/` should say so.
- **A licence for the data.** The site states none. Either leave it so (the block above is valid without
  `license`), or choose one, print it in words on `/ledger/` and `/sources/`, and only then add it to the
  markup. Never a licence in data that no page states.
- **A contact address.** `correctionsEmail` is empty. An unnamed publisher, a university's name in the
  domain and no way to reach anyone is a weak combination. Setting it in `src/config.ts` updates every
  page. Ask the lawyer whether a mailbox at this domain is wise.
- **A sentence about the address itself.** Proposed for `/about/` and the FAQ, once each clause is
  confirmed and a lawyer has seen it: "The address of this site, harvarduniversityalumni.com, is registered
  privately by the publisher. It is not an address of Harvard University or of the Harvard Alumni
  Association, and neither has approved it. Harvard University's own site is harvard.edu and its alumni
  site is alumni.harvard.edu."
- **The domain.** A university's full name plus "alumni" is the largest risk to the site and no page
  change removes it. Ask a US trademark lawyer: does nominative fair use reach this domain string; what is
  the exposure under the UDRP and 15 U.S.C. 1125(d); would a neutral domain with permanent redirects
  reduce it. This is not legal advice.
- **Titles** (area 4) and **a "First published" line** on article pages.
- **The Dershowitz page has no "Last reviewed" date.** Set `reviewed` only to the date of a pass that
  covered the whole page.

---

## 2. Measurement

### What the site already does

Nothing is measured on the page. `/privacy/` promises "No cookies", "No analytics or advertising
scripts" and "No third-party code runs on any page", and the Content-Security-Policy enforces it. The
host keeps request records, which `/privacy/` discloses.

### What was changed today

- A build check fails if any page loads anything from another host, carries a script of its own, or
  contains the name of an analytics product (Google's tag, Vercel's analytics and speed scripts, and
  others). Its message: "change /privacy/ first".
- `docs/MAINTAINING.md` now forbids grouping the host's figures by requesting address, user agent,
  fingerprint or full referring address.

### Recommended against: Google Analytics 4

The brief asks for GA4. The site should not add it. It would make four sentences on `/privacy/` false,
send every reader's visit to an advertising company, need the security policy opened to Google, and, for
readers in the EU and the UK at least, would probably need consent before it loads (a legal question for
the lawyer; not confirmed). Its defaults would also send what readers type into the search and filter boxes, often
a surname, to Google. In Vercel Observability, 23 December 2026 to 2 January 2027, 1,040 of 4,921
requests (about a fifth) carried no bot category; the rest were classed as crawlers or unknown automated
clients, and the 1,040 include the maintainer's own test requests. So the human numbers are too small to
mean anything. These totals were read while this plan was written and checked (two aggregate reads, and
one that grouped the `/ledger/` requests of a 90-minute window by user agent to find a test request; it
returned only the test tool). That was before the `/privacy/` sentence below was approved; the totals
should not be read again until it is. Vercel Web Analytics and Speed Insights are refused for the same reason.

### What to use instead: totals from the host, with no script

Read monthly in Vercel → project → Observability, grouped by request path. Record each figure twice:
all traffic, and traffic with no bot category. Call every figure "requests", never "readers".

```text
Name                   What is counted                                                    Answers the brief's
page_request           HTML requests, by path                                             page views
referral               requests by referring host name only                               channel
data_download          /claims.csv /claims.json /sources.csv /sources.json /sources.bib   downloads
feed_fetch             /updates.xml (fetches by feed readers, not subscribers)            RSS
search_open            /search-index.json (fetched only when search is used; no words)    (none)
source_record_request  /sources/<id>/                                                     nearest stand-in for a citation click
ledger_request         /ledger/                                                           ledger use
briefing_request       /briefing/                                                         (none)
not_found              status 404, by path                                                broken inbound links
```

Cannot be seen without a script, and not to be estimated: citation clicks, clicks out to sources, which
ledger row was opened, print, copy.

**Never collect:** what a reader types; full referring addresses; requesting address or user agent as a
grouping; any reader identifier. No traffic figure is printed on the site or in a letter. Do not look
for the query string anywhere (request logs, a log drain, the `referrerUrl` dimension): the list filters
and the not-found page's search box write what a reader typed into the same place (`?q=`), so any view
that shows a campaign label also shows those words.

### What the owner must do

Decide whether to read the totals at all. If yes, approve this addition to "Server logs" on
`/privacy/` **before** starting (it was not made today), and keep the monthly table unpublished: "The
publisher looks at totals drawn from these records: how many times each page or file was requested and
which sites visits came from. The publisher does not look up requesting addresses and does not try to
tell one reader from another."

### Decision that is the owner's

If click counts are ever wanted, the least harmful design is a counting request to the site's own host
with no cookie and no identifier. It would still end "No analytics", so `/privacy/` changes first. If GA4
were chosen against this advice, the event names would be `citation_click`,
`source_outbound_click`, `ledger_row_anchor`, `ledger_row_arrival`, `data_download`, `feed_click`,
`print_click`, `citation_copy`, `search_used`, `list_filter_used`, with enhanced measurement off, no
Google Signals, no Ads link, and nothing loaded before consent.

---

## 3. Sharing: Open Graph, X cards and campaign labels

### What the site already does

Every page carries this set, from `src/layouts/Base.astro` (the not-found page has no `og:url`):

```html
<meta property="og:type" content="article">            <!-- "website" on pages that are not articles -->
<meta property="og:site_name" content="Harvard Public Record Project">
<meta property="og:title" content="…page title…">
<meta property="og:description" content="Independent; not affiliated with Harvard University. …">
<meta property="og:url" content="https://www.harvarduniversityalumni.com/…/">
<meta property="og:image" content="https://www.harvarduniversityalumni.com/og-neutral.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="Harvard Public Record Project: an independent public-records reference. Not affiliated with, endorsed by, or sponsored by Harvard University.">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="…page title…">
<meta name="twitter:description" content="…same description…">
<meta name="twitter:image" content="…same image…">
<meta name="twitter:image:alt" content="…same alternative text…">
```

Article pages also carry `article:published_time` and, where the page has a review date,
`article:modified_time`. The 13 pages with the Epstein card carry that card's own alternative text.

Two cards. The one that names Jeffrey Epstein (`/og.png`) is on 13 pages; the other 930 take the neutral
card, which names no person. Both pictures print the non-affiliation line.

### What was changed today

- The 13 pages that take the Epstein card are now a list in `src/config.ts` (`subjectCardPages`). Before,
  every record page got that card unless someone remembered to exclude it. A new page about a person now
  gets the neutral card by default. The built output is unchanged.
- A build check fails if any address of the site, in a page, the feed or the sitemap, carries `utm_`.

### Campaign labels (UTM): the convention

**On this host the labels cannot be read, so post plain addresses.** Confirmed 2 January 2027: a request
for `/ledger/?utm_source=x` is recorded in Vercel Observability under the request path `/ledger/`; the
query string is dropped. The convention below is kept only in case the host changes.

A plain address is always acceptable and is the only form for citations. Three parameters,
lower case. One identical link for every recipient. A labelled link keeps its clean canonical address.

```text
Where posted           utm_source  utm_medium  utm_campaign      Example (after https://www.harvarduniversityalumni.com)
X                      x           social      update-2027-01    /?utm_source=x&utm_medium=social&utm_campaign=update-2027-01
LinkedIn               linkedin    social      briefing          /briefing/?utm_source=linkedin&utm_medium=social&utm_campaign=briefing
Substack               substack    newsletter  ledger            /ledger/?utm_source=substack&utm_medium=newsletter&utm_campaign=ledger
Reddit                 reddit      social      update-2027-01    /methodology/?utm_source=reddit&utm_medium=social&utm_campaign=update-2027-01
Journalists, by email  email       outreach    press-2027-01     /briefing/?utm_source=email&utm_medium=outreach&utm_campaign=press-2027-01
Researchers, by email  email       outreach    research-2027-01  /sources/?utm_source=email&utm_medium=outreach&utm_campaign=research-2027-01
```

Campaign values: `launch-2026-12`, `update-YYYY-MM`, `ledger`, `briefing`, `press-YYYY-MM`,
`research-YYYY-MM`. No `utm_content`, `utm_term` or `utm_id`.

Rules: never a person's name, an outlet, a handle, an email address or a per-recipient code in any
value. The campaign says what was shared, never who received it or who a page is about. The site's own
links never carry a label.

**What is lost.** Little. X, LinkedIn, Reddit and Substack arrivals already show as referring host
names; only the email channel goes unseen.

### What the owner must do

1. Post plain addresses.
2. If the host changes and labels are adopted, first approve a sentence for `/privacy/` saying that some
   links the publisher posts end in a label naming where they were posted. Do not look for the query
   string in request logs, a log drain or the `referrerUrl` dimension (see "Never collect" in area 2).

### Recommended against

Share buttons or embedded posts that load a platform's script; `twitter:site` or `twitter:creator`
pointing at a personal account; one link per journalist.

### Decisions that are the owner's

- The Epstein card says "statement-and-source pairs checked"; the pages say "compared". Change the card's
  word to "compared", or remove the three figures so that no picture carries a number that can go stale.
- Adding the project's name to `og:title` on short-titled pages ("Claim ledger" beside the bare domain).
- The description of `/dershowitz-and-harvard/`: where a preview is cut, only a name and a role
  survive. Lead with scope and limits, as the Clintons page does.
- One source address carries another publisher's campaign labels (the 2015 AAU report); shorten it once
  the shorter address is confirmed to load.

---

## 4. Queries, page structure and answer engines

### What the site already does

- Opening paragraphs that are dated, attributed answers; "What the record does not show" sections; a
  denial beside the report it answers.
- Stable addresses for every heading, ledger row (`/ledger/#B-01`) and named entry.
- 34 law explainers, 398 glossary entries and 86 guides that name no one: the safest clusters to grow.
  The other 8 guides are the worked examples (`src/content/guides/example-*.md`); they name Jeffrey
  Epstein and, between them, living people (Martin Nowak, George Church, Drew Faust, Claudine Gay, Leon
  Black, Hopi Hoekstra). Treat those 8 as record pages: same checking pass, and not a cluster to promote.
- All crawlers allowed; no `llms.txt`.

### Query clusters the site answers, and where

```text
Cluster (informational)                                          Page
Is harvarduniversityalumni.com Harvard's site                    /faq/#q-official-site, /about/
Epstein's gifts after 2008; what the 2020 report found           /, /harvard-reviews/, /faq/#q-after-2008
Program for Evolutionary Dynamics and Epstein                    /program-for-evolutionary-dynamics/
Donors Epstein introduced                                        /donor-pathways/, /faq/#q-introduced-donor
Is Harvard's review finished                                     /harvard-reviews/, /faq/#q-review-finished
Harvard and MIT compared                                         /comparison/, /faq/#q-harvard-mit
The 2025-26 document releases: who released what, when           /document-releases/
What is the Clery Act, Title IX, Section 117, FERPA, Form 990    /law/...
How to read a report, a redacted document, a Form 990            /guides/...
What is a donor-advised fund, a Bates number                     /glossary/...
```

### What was changed today

- Each of the 37 FAQ answers has its own address (`/faq/#q-…`), in the page and in the structured data.
- Each row of `/claims.json` carries `url`, the address of the row in the ledger, so a quoted row leads
  back to its limits and the responses. The CSV is unchanged.

### What the owner must do

1. Decide on the six titles below. They name the subject, but each drops the project's name from the
   title, which works against area 1. That trade is the owner's.

```text
Page               Now                               Proposed
/chronology/       Chronology                        Harvard and Epstein: chronology, early 1990s to 2026
/epstein-emails/   Emails that mention Harvard       Epstein emails that mention Harvard: an index
/dna-genetics/     The DNA and genetics record       Epstein, Harvard and DNA: what the sources report
/comparison/       Cross-institutional comparison    Epstein at Harvard and MIT: the records compared
/open-questions/   What is still not known           Harvard and Epstein: what is still not known
/briefing/         The record in brief               Harvard and Epstein: the record in brief
```

   Also proposed, so that no title opens with "Harvard's" beside this domain: `/harvard-pages/` → "Pages
   on harvard.edu: what each returned and when"; `/harvard-reviews/` → "Reviews by Harvard of its Epstein
   connections".
2. Have two FAQ answers written and compared with their rows before publication: "How much did Jeffrey
   Epstein give to Harvard, and when?" (rows B-01 to B-04) and "What were the 2025–26 document releases,
   and who released them?" (rows N-01, N-02). New wording is a new statement.
3. Small text changes for the maintainer, each through the usual check: "Harvard's 2020 review" in the
   first sentence of `/before-2008/`; the Epstein Files Transparency Act named in its heading on
   `/document-releases/`; an address for each dated event in the chronology.
4. Decide on AI crawlers and record it. Recommended: leave all allowed. An engine that cannot read the
   page answers anyway, from sources without the limits and denials.

### Recommended against: clusters never to target

In no title, description, heading, FAQ question or campaign name:

- anything that reads as Harvard's own: "Harvard alumni", "alumni directory", "login", "reunion", "giving";
- victims or complainants, in any form;
- a name with "allegations", "accused", "scandal", "island", "flight logs";
- "client list", "who is implicated", "cover-up", "exposed", "fact check", "debunked";
- "secret", "eugenics", "blackmail", "network", "ties", "linked to";
- page or mention counts as hooks;
- Ghislaine Maxwell's untested statements as claims;
- the campus-safety cases joined to Epstein queries.

An `llms.txt` is of doubtful use. If made, it must be generated and hold pointers only.
