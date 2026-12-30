# Maintaining the site

This is the working manual. It covers the routine jobs: checking a source, adding a claim, handling a
correction, adding reference content, and what to run before publishing.

## The rule that governs everything

A sentence about a named living person may appear on the site only if all of these are true:

1. It is supported by a source graded A1 or A2 in `src/data/sources.ts`.
2. A maintainer has opened that source and read the passage (`checked` is set on the source).
3. The sentence says no more than the source says, and attributes findings to whoever made them.
4. Any denial or response the person has made in public is included.
5. The claim is in the ledger (`src/data/claims.ts`) with its evidence state and caveats.

If any of the five fails, the sentence comes out until it passes.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local preview with live reload. |
| `npm test` | Unit tests, data integrity checks and the editorial lint. No build needed. Fast. |
| `npm run build` | Builds the static site into `dist/`. Fails on an unknown citation id or invalid frontmatter. |
| `npm run check` | Tests, build, then checks every internal link and anchor in the built site. Run before every push. |
| `npm run smoke` | Opens the built site in a headless browser at phone and desktop widths. Run after layout changes. `node scripts/smoke.mjs --all path/to/build` tests every page of a build kept somewhere other than `dist/`. |
| `npm run audit` | Prints verification status, coverage and the order in which to check sources. |
| `npm run check:links` | Requests every external URL. Needs open network access. |
| `npm run verify:build` | Regenerates the verification worksheets and the console in `docs/verification/`. |
| `npm run verify:apply -- file.json` | Applies results exported from the console (dry run unless `--write`). |
| `npm run review-pack` | Builds `docs/review-pack.html`: every claim-bearing page in one printable file with numbered paragraphs, for a lawyer or editor. |
| `npm run right-of-reply` | Drafts a right-of-reply letter for each person and body named, in `docs/right-of-reply/`. Drafts only. |
| `npm run prelaunch` | Everything that must pass before going public: checks, full smoke test, and a strict audit that fails while anything is unverified. |
| `npm run factcheck` | Regenerates the fact-check register for the reference content in `docs/factcheck/`. |
| `npm run progress` | Lines added since a baseline commit, for the daily report. |

## Checking sources with the console (recommended)

The console is a single HTML file you open on your own computer. It needs ordinary internet access to open
the source links, which the cloud build environment does not have.

1. `npm run verify:build` writes `docs/verification/console.html`. Open that file in a browser.
2. Sources are listed with those whose statements name people first, then by how much rests on each.
3. For each source: open the original, tick that the link is the publisher's own copy, then mark every
   claim and statement "Matches the original" or "Needs a change" with a note saying what the original says.
4. Your answers are saved in that browser. Click **Export results** to download a JSON file at any point.
5. `npm run verify:apply -- path/to/verification-YYYY-MM-DD.json` shows what the results allow (a dry run).
6. Add `--write` to record them. This sets `checked` dates on fully confirmed sources and claims, updates
   moved URLs, adds a line to the public update log, and writes `docs/verification/CHANGES-NEEDED.md`
   listing every statement that did not match, with your note.
7. Fix those statements by hand (page, ledger row and named-index entry together), run
   `npm run verify:build` again, and confirm the new wording in the console.
8. `npm run check`, review the diff, commit.

A source is marked checked only when every statement resting on it is confirmed. A claim is marked checked
only when every source behind it is. The script never edits prose.

## Checking a source by hand

This is the most important job before launch and after any new document appears.

1. Run `npm run audit` and take the next source from "Check these sources first".
2. Open its worksheet in `docs/verification/`. It lists every claim that rests on the source and every
   sentence on the site that cites it.
3. Open the original document from the URL in the register. Use the publisher's own copy. If the link is
   dead, find the publisher's current address or an archived snapshot and update `url`.
4. For each claim and sentence on the worksheet, find the passage in the document. Then one of:
   - It matches. Move on.
   - The document says something narrower or different. Rewrite the sentence and the ledger row to match.
   - The document does not say it. Remove the sentence, or re-attribute it to a source that does.
5. Note figures exactly as the document gives them, with the period they cover.
6. When every item is confirmed, set `checked: 'YYYY-MM-DD'` on the source.
7. When every source behind a ledger claim is checked, set `checked` on the claim.
8. Add a line to `src/data/updates.ts` if any wording changed. Run `npm run check`.

`npm run audit` flags a claim marked checked while one of its sources is not.

## Adding a new source

1. Choose an id: `publisher-year-topic`, lowercase with hyphens.
2. Add the entry to `src/data/sources.ts`. Grade it using `/methodology/`. A complaint, indictment or
   oversight letter is A1 for what it says, and its `note` must state that its assertions are not findings.
3. Do not add unofficial mirrors, wikis, forums or newsletters. The data tests reject known ones. Use them
   to find the document, then cite the document or established reporting on it.
4. Cite it from a page with `<Cite id="..." />`. A source that nothing cites fails the tests.

## Adding or changing a claim

1. Write the sentence in the page, with its citation.
2. Add a row to `src/data/claims.ts`: the claim as one full sentence, its `state`, the `grade` of the
   strongest source that directly supports it, the `sources`, and any `caveat`.
3. Choose the state conservatively:
   - `intent`: proposed, pitched, said or alleged.
   - `activity`: a record shows it was done.
   - `verified` (label “Official finding”): an official finding, read for this site, confirms the activity. Where the
     finding is an institution’s about itself, it is that institution’s own account.
   - `none`: a statement that no record was found. Always give a caveat.
4. If the claim names a person not already in `src/data/named.ts`, add an entry there. Give it a `response`, or
   `responseSearched` or `noResponseLine` (see “Lines the templates make from the data”).

The tests enforce: unique ids, known sources, a grade no higher than the best source, a caveat on every
absence and every B2 claim, and no `verified` state on a claim that rests only on allegations.

## Lines the templates make from the data

Four things a reader sees are worked out when the site is built. None is typed on a row or an entry
(`tests/rows.test.ts` holds each).

- **No response found.** Every entry in `src/data/named.ts` carries exactly one of `response`,
  `responseSearched` or `noResponseLine`. `responseSearched: 'YYYY-MM-DD'` is for an entry that states something
  the person or body might answer (conduct, a decision, a finding, an allegation) and for whom the pages read
  were searched for a published response on that date without result; `/named/` then prints the standard line
  from `src/lib/named-response.ts`. `noResponseLine` gives the reason an entry prints nothing: a name that
  appears only as a source or for an official role, a body whose own statement is what the entry records, or an
  entry that already prints a statement or says none was found. When a response is found, add `response` and
  delete the other field. After a new search, change the date only if the search covered that person. There is
  no line about a death: add one only for an entry that states the death and after a search for the person's own
  statements has been made.
- **Second-hand.** A row graded B2 prints “Second-hand” beside its grade on the ledger, and beside any badge
  that restates it (`<State row="…" />`, `<Grade g="B2" row />`). A row with a higher grade whose claim or caveat
  opens with “Second-hand” prints “Second-hand in part”. The rule is `secondHandLabel()` in `src/lib/rows.ts`.
  A B2 claim must open with “Second-hand”.
- **Listed, not read.** A source with neither a `checked` nor an `opened` date that a ledger row lists is labelled “listed, not read”
  beside the citation, and its own page heads the rows “Claims that list it”. A row may list such a source only
  after at least one source that was read, and its caveat must say the document was not read. `opened` is for a
  source that was read for this site but whose statements still await a separate check: it prints “pending check”.
  Remove it when `checked` is set (`verify:apply` does so).
- **Row order.** The ledger references in an entry's “Where” list are sorted by series letter and number in the
  template (`sortRowIds`); the order in `claims: [...]` does not matter.

The overview page passes its lede in two parts, `lede` (the first sentence) and `ledeRest`; the layout prints the
“Where to start” panel between them so that it is on a phone's first screen. A table of counts uses
`<table class="num">`, with `figure.num-fig` around several under one caption; it is not stacked into cards on a
phone, so keep it to short numeric cells.

## How solid, who has responded, what is not known

Three pages are made from the data. No figure is typed on them. Two counts rest on a judgement recorded in the data (a
publisher's group, and what a correction corrected), and the figures for pairs compared are kept by hand in
`src/data/research.ts`: when you add a pass to them, move `countedTo` as well.

- **`/transparency/`** is counted by `src/lib/basis.ts` from the ledger, the register and the update log. It gives no
  overall score, and no figure on it may be read as one.
  - *One publisher.* `src/data/publishers.ts` puts every publisher name in the register into a group, by hand. When
    a source brings a new name, add it there: the tests fail until you do. All offices and schools of Harvard are one
    group (Harvard's own account), and so are MIT's and each government department's. A joint byline belongs to the
    outlet that published it. A report carried by another outlet belongs to the outlet that reported it. A legal text
    belongs to the body that made it. Student newspapers, Harvard Magazine and MIT Technology Review are groups of
    their own. A source that was not read (no `checked` and no `opened` date) is not counted. The ledger prints "One publisher" under the sources of
    each such row and filters on it, and both downloads carry it as `onePublisher`. Never call the other rows
    confirmed or independent: several outlets may repeat one report.
  - *Copies.* Set `copyOn` on a source whose text was read on another publisher's site (AOL carrying Reuters, a law
    school carrying a statute), whether it carries `checked` or only `opened`, and say so in its note. A saved copy of the publisher's own page is not a copy in
    this sense. Where the copy is known not to be the whole text, set `copyIncomplete` to the words that say what it is.
  - *The report and its account.* `restsOnReportAndItsAccount` lists the rows that cite two publishers and rest, for
    what Harvard did, on the 2020 report alone. Its test names the rows: when a row joins or leaves the list, read it
    and change the test.
  - *No link.* A source without `url` must say in its note why no link is given.
  - *Corrections.* A `Correction` in `src/data/updates.ts` carries `about`: what it corrects, from the list in that
    file. Set it by reading the entry. Several are allowed.
- **The switch for the words on AI.** `aiDisclosureApproved` in `src/config.ts` is the publisher's decision, and only the
  publisher takes it. While it is `false`, every page, feed and data file shows the words on AI that the live site showed
  on 28 December 2026 ("with the help of AI research tools"), `/transparency/` has no section on AI, and the update log
  does not mention one. When it is `true`, the text below is printed everywhere. `scripts/check-dist.mjs` checks a build
  against the constant, in either state: run `npm run check` after changing it. If the site has been published with
  `false`, also add a new entry to the update log on the day it is turned on, saying what the pages now say, and take the
  conditional sentences out of the two entries of 28 December 2026: they would otherwise date the statement too early.
- **How AI tools were used** (once approved) is one text, `aiDisclosure` in `src/config.ts`, printed on `/transparency/`, `/about/` and
  `/methodology/`. Do not write a second version on a page. Do not say that a person has checked a statement unless
  one has and the record of it is kept. In the update log a "reader", a "review" or an "audit" means a pass made with
  AI tools, and `/updates/` says so once the text is approved. A check date means compared with the text that was read, not with "the original".
- **Whether anyone was asked.** `askedForResponse` in `src/config.ts` is printed on `/responses/` and `/transparency/`. It
  is a statement about this site's records, and must stay one: as far as they show, nobody named has been asked. Change it on the day the first right-of-reply letter is sent.
- **`/responses/`** prints the `replies` of each entry in `src/data/named.ts`: `statement` (the person's or body's own),
  `for` (a spokesperson or lawyer) or `declined` (the source says that they declined). Set it by reading the entry,
  oldest first; a quotation must stand word for word in the entry. "Did not respond", "did not immediately respond"
  and "could not be reached" are not refusals and are not listed. An empty list prints the line made in
  `src/lib/replies.ts`. The page gives a selection and says so; the entry
  carries all that was found. Put a denial and the person's own account before other remarks, do not list refusals more
  fully than answers, and say in `about` what was asked. Print no count of replies or refusals: it would rank people. `died` moves an entry to the end.
- **`/open-questions/`** prints `src/data/open-questions.ts`. The rules are at the top of that file. A question must
  come from a gap that a source states or from a process still open, and restates checked rows only. `sources`, `replySources` and `whySources` stand behind
  `say`, `reply` and `why`. A statement about one matter is not a reply about another. When a source
  answers one, remove it and say so in the update log. Keep between 12 and 20.

## Recording what Harvard's own addresses returned

`/harvard-pages/` is printed from `src/data/harvard-pages.ts`. It records what each address on a Harvard host
returned to one request on a date. It is a record of an answer, never of a reason. To repeat it:

1. Take the addresses from the file (every source in the register whose address is on a `harvard.edu` host must
   be in it; `tests/harvard-pages.test.ts` fails otherwise).
2. Request each once (if several passes run, say on the page and in the archive that some addresses were
   requested more than once) as an ordinary public page: `curl -sS -D headers -o body URL`, with curl's own user agent,
   no login, at most one request a second for each host. For a redirect (301 or 302), request the address it
   names once and save that. Note the time of each request in UTC.
3. Stop at a refusal. If an address answers 401, 403 or 429, shows a challenge page, or the network refuses the
   host, record that and do not ask again with other headers, and do not look for a mirror or a cache. For an
   address that answers 404 or 410 and is a page known to have existed, look once for a copy at web.archive.org
   and record the date of its capture. An address made up by analogy that answers 404 is not recorded at all.
   A search address is not recorded either, and a note does not say what a list or a search lacks: what a
   search page returns depends on how the search is built, and is no record of the texts behind it.
4. Compute `sha256sum` of each saved body. Compare the words with the last saved copy (strip the tags and
   compare line by line): the hash alone will differ between requests even when no word has changed, because
   these pages carry a week-numbered script name and other values that change.
5. Add a line at the head of `readings` for each address, and leave the earlier lines in place. Write in `note`
   only what was compared with what, and the result. Do not write "removed", "deleted", "taken down", "hidden",
   "still up", "no longer" or "now", and give no reason for a difference: a page that has moved or changed is a
   fact with a date, not evidence of why. The test rejects those words in the data and on the page.
6. Set `harvardPagesRead` to the publisher's date of the latest request. Put the full list of requests, with times
   and hashes and without the saved pages, in `docs/archive/harvard-pages-YYYY-MM-DD.json`.
7. If the words a page of the site cites have changed, treat it as in "Checking a source by hand": the source
   note says what the address returned and when, and the row and the page follow the text that was read.
   A source that had been refused and is read for the first time gets `opened`, not `checked`, loses
   `unreadable`, and every "could not be opened" that speaks of it (rows S-01, S-15 and S-34, the page on campus
   safety) is changed to what is then true.
8. Add an entry to the update log. Say what was requested, what came back, and nothing about why.

## Handling a correction request

1. Acknowledge it. Requests from people named on the site come first.
2. Check the passage against its source, as in "Checking a source".
3. If the site is wrong: fix the page, the ledger row and the named-index entry together. Add a `Correction`
   line to `src/data/updates.ts` that says what was wrong and what it now says.
4. If the site is right but incomplete: add the missing context or the person's response.
5. If the person wants to respond: add the response to the passage and to their named-index entry.
6. If the material cannot be supported at A2 or above: remove it and log the removal.
7. Do not name the person who asked, unless they want to be named.

## Adding reference content

Glossary terms, law explainers and guides are Markdown files in `src/content/`. Follow
`docs/CONTENT-BRIEF.md`. The editorial lint (`tests/content.test.mjs`) rejects a file that names a person or
body from the site's subject matter, names a specific university, uses an em dash, or falls outside the
length range. Reference content is general by design: it explains how things usually work so that the record
pages do not have to.

The "See also" list at the foot of each law explainer and guide, and the "Explainers and guides that use
this term" list on a glossary entry, are worked out at build time from the glossary terms the pages use
(`src/lib/related.ts`). The mechanism is conservative. One page lists another only if the two share at least
two glossary terms that are not among the most widely used, or if the pair is given by hand in
`src/data/related-pairs.ts` (`relatedAllow`). A pair in that file's deny list (`relatedDeny`) is never shown, in
either direction. A page with no good neighbour shows no list. After adding or changing a file, read the lists
of the pages it touches; if a pairing is wrong or could mislead, add it to the deny list with the reason.
`tests/related.test.ts` fails if a denied pair is listed or if a listed pair lacks the shared terms.

A law explainer or guide may carry `published: "YYYY-MM-DD"` in its frontmatter when it was added after
21 November 2026; the date is used in the page's structured data only, and there no page is said to have been
published before the site was put online (`site.publicSince` in `src/config.ts`). Its `checked` date is used there as the
date last modified.

Two glossary entries should not list the same alias. Where they do, an entry named by the phrase wins, and otherwise
the first by file name. When a published address is retired, add a line to `redirects` in `vercel.json`: a removed
source record goes to the update log entry that says it was removed (`tests/vercel.test.mjs` holds the form).

## Page titles

The `<title>` a search result shows is cut at about 60 characters. The layout adds the site's name to a
page's title only where there is room: a title of its own longer than 45 characters stands alone, and a
shorter one takes “Harvard Public Record Project” where the two fit in 60 characters and “Public Record
Project” otherwise. The project's name still travels with every page in `og:site_name` and the structured
data. A guide or law explainer whose title is long may carry `metaTitle` in its frontmatter (60 characters
at most): it is used for the `<title>` element only, and the heading, the link preview and the lists keep the
full title. A record page does the same with two props: a short `title` and the full `heading`. No two
indexable pages may share a title; `scripts/check-dist.mjs` fails if they do.

## Updating a page's review date

Each page passes `reviewed="YYYY-MM-DD"` to the layout. Change it only when someone has actually re-read the
page against its sources. It is a statement to the reader, not a build timestamp.

## Fonts

The pages load two small font files first (`src/assets/fonts/*-first-screen.woff2`), which hold the letters,
figures and punctuation of ordinary English text in weights 400 to 700. The full Latin files from the
`@fontsource-variable` packages remain as the fallback and are fetched only by a page that uses a character
outside that set. After upgrading either font package, or to add a character to the first set, run
`python3 scripts/subset-fonts.py` (it needs `fonttools` and `brotli`) and copy the `unicode-range` it prints
into both "first-screen" rules in `src/styles/fonts.css`. `tests/fonts.test.mjs` checks the two agree.

## Downloads and search

- The CSV and JSON downloads are built in `src/lib/export.ts`. Every file opens with a `notice` (the
  non-affiliation line, the build date, and that each row is a statement attributed to its source and not a
  finding by this site) and a `response` pointer to the person's or body's entry in `/named/`. New columns go
  after the existing ones (`onePublisher` is the last), and `tests/export.test.ts` holds the order. The column lists printed under
  "What the columns are" on the ledger and the register are written by hand in `src/pages/ledger.astro` and
  `src/pages/sources/index.astro`: change them when a column changes.
- Search ranking lives in `src/scripts/search-core.ts` and has no browser code in it, so it can be tested:
  `tests/search.test.ts` holds the cases (misspelt names, sums written several ways, row references, people
  first for a name). Add a case there before changing a weight. A headline listed in
  `scripts/withheld-terms.txt` must never reach the index; a test checks this against the site's data.

## What not to do

- Do not publish a figure from memory or from a search-result summary.
- Do not connect two facts in a sentence unless a source connects them.
- Do not describe an allegation as a finding, or a proposal as an act.
- Do not add analytics, cookies, embedded third-party content or a donation button. The privacy page says
  there are none.
- Do not use Harvard's shield, seal, colors or typefaces, or wording that suggests an official connection.
- Do not delete an entry from the update log.
