#!/usr/bin/env node
/**
 * Requests the addresses listed in src/data/harvard-pages.ts, once each, and reports how each answer compares
 * with the last reading recorded there. See "The page watch" in docs/MAINTAINING.md.
 *
 *   npm run watch:harvard -- [options]
 *
 *   --dry-run            make no request and write nothing; print what would be requested
 *   --limit N            only the first N addresses (after --host), in the order of the data file
 *   --host HOST          only addresses on this host (may be given more than once)
 *   --out DIR            where to save the bytes and the report; default a new folder in the OS temp dir.
 *                        A folder inside the repository is refused: saved pages are not kept there. So is a
 *                        folder that already holds files, and the --previous folder or one inside it: an
 *                        earlier run's saved copies are never overwritten.
 *   --previous DIR       a folder of earlier saved copies (an earlier --out). Where a file in it has the SHA-256
 *                        recorded for an address and the visible text differs, the report carries a unified diff.
 *   --pause SECONDS      pause between two requests to one host; never less than 2
 *   --write-archive      also write docs/archive/harvard-pages-<publisher's date>.json
 *   --date YYYY-MM-DD    the publisher's date of the run, where it is not the US Eastern date at the start.
 *                        Only that date or the day before it is taken.
 *
 * Rules of the requests (kept in scripts/lib/harvard-watch.mjs and tested there): public pages only; a plain
 * request through curl with a user agent that names this project; each address requested once in a run; at
 * least 2 seconds between two requests to one host; a 401, 403, 407 or 429, or a refusal by the network the
 * script runs on, is recorded and not asked again in any form; an address whose last recorded answer in the
 * data file is a refusal is not requested at all, and no option makes it so; no login; no address that the
 * data file or a redirect from a listed address does not give.
 *
 * The script never edits src/data/harvard-pages.ts. A reading is added there by a maintainer, in neutral words.
 * It exits 0 whatever the answers were, and 1 only if it could not run.
 */
import { execFile } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MIN_PAUSE_MS, archiveWith, compare, curlAnswer, curlArgs, easternDate, heldBackDetail, isRefusalReading, looksLikeHtml, publisherDateFor,
  quoteLines, report, runWatch, sha256, unifiedDiff, visibleText,
} from './lib/harvard-watch.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const argv = process.argv.slice(2);
const opt = { hosts: [], pause: MIN_PAUSE_MS / 1000 };
const fail = (msg) => { console.error(`harvard-pages-watch: ${msg}`); process.exit(1); };
for (let i = 0; i < argv.length; i += 1) {
  const a = argv[i];
  const value = () => { i += 1; if (argv[i] === undefined || argv[i].startsWith('--')) fail(`${a} needs a value`); return argv[i]; };
  if (a === '--dry-run') opt.dryRun = true;
  else if (a === '--write-archive') opt.writeArchive = true;
  else if (a === '--limit') { opt.limit = Number(value()); if (!Number.isInteger(opt.limit) || opt.limit < 1) fail('--limit needs a whole number of 1 or more'); }
  else if (a === '--host') opt.hosts.push(value().toLowerCase());
  else if (a === '--out') opt.out = resolve(value());
  else if (a === '--previous') opt.previous = resolve(value());
  else if (a === '--date') opt.date = value();
  else if (a === '--pause') { opt.pause = Number(value()); if (!(opt.pause >= MIN_PAUSE_MS / 1000)) fail(`--pause may not be less than ${MIN_PAUSE_MS / 1000} seconds`); }
  else if (a === '--help' || a === '-h') { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*\n?/, '').replace(/^ \* ?/gm, '')); process.exit(0); }
  else fail(`unknown option ${a}`);
}

const { harvardPages } = await import('../src/data/harvard-pages.ts');
const { site } = await import('../src/config.ts');
const userAgent = `${site.name.replace(/\s+/g, '')}-PageWatch/1.0 (+${site.url}/harvard-pages/; independent reference site, not affiliated with Harvard University; one request per address)`;

// An address whose last recorded answer is a refusal is set aside before anything else. No option brings it back:
// asking a refused address again, on a later date, is a decision for the publisher and an edit of the data file.
const onHosts = harvardPages.filter((p) => !opt.hosts.length || opt.hosts.includes(p.host));
const heldBack = onHosts.filter((p) => isRefusalReading(p.readings[0]));
let pages = onHosts.filter((p) => !isRefusalReading(p.readings[0]));
if (opt.limit) pages = pages.slice(0, opt.limit);
if (!pages.length && !heldBack.length) fail('no address in src/data/harvard-pages.ts matches');
const heldBackLines = heldBack.map((p) => `${p.url}\n    ${heldBackDetail(p.readings[0])}`);

// ---- Everything that can go wrong on this machine is checked here, before any request is made, so that a
// ---- local mistake never costs Harvard's servers a second run.

/** The real path of a folder that may not exist yet: that of its nearest existing ancestor, plus the rest. */
const realTarget = (dir) => {
  let d = dir;
  const rest = [];
  while (!existsSync(d) && dirname(d) !== d) { rest.unshift(basename(d)); d = dirname(d); }
  return join(realpathSync(d), ...rest);
};
const within = (parent, dir) => { const rel = relative(parent, dir); return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel)); };
// The repository is the highest folder above this script that holds a .git: the site is one folder of a larger one.
let repoTop = realpathSync(root);
for (let d = repoTop; ; d = dirname(d)) { if (existsSync(join(d, '.git'))) repoTop = d; if (dirname(d) === d) break; }

if (opt.previous) {
  let isDir = false;
  try { isDir = statSync(opt.previous).isDirectory(); } catch { /* reported below */ }
  if (!isDir) fail(`--previous: not a folder that can be read: ${opt.previous}`);
}
if (opt.out) {
  const real = realTarget(opt.out);
  if (within(repoTop, real) || within(realpathSync(root), real) || within(root, opt.out)) fail('--out is inside the repository; saved pages are not kept there');
  if (opt.previous && within(realpathSync(opt.previous), real)) fail('--out is the --previous folder or inside it; give a new folder, so that the earlier saved copies are not overwritten');
  if (existsSync(opt.out)) {
    let entries;
    try { entries = readdirSync(opt.out); } catch { fail(`--out is not a folder that can be read: ${opt.out}`); }
    if (entries.length) fail('--out already holds files; give a new folder, so that an earlier run’s saved copies are not overwritten');
  }
}

const started = new Date();
const startedUtc = started.toISOString().replace(/\.\d+Z$/, 'Z');
let date;
try { date = publisherDateFor(started, opt.date); } catch (e) { fail(e.message); }
const dateSaid = opt.date ? `${date} (given with --date)` : `${date} (US Eastern)`;

// Earlier saved copies, found by the hash recorded for them, whatever they are called. What cannot be read is passed over and counted.
const previousByHash = new Map();
let previousSkipped = 0;
if (opt.previous) {
  const walk = (dir, depth) => {
    let names;
    try { names = readdirSync(dir); } catch { previousSkipped += 1; return; }
    for (const name of names) {
      const p = join(dir, name);
      try {
        const s = lstatSync(p);
        if (s.isDirectory()) { if (depth < 4) walk(p, depth + 1); } else if (s.isFile() && s.size > 0 && s.size < 20_000_000 && !/\.(txt|json|log)$/.test(name)) {
          const h = sha256(readFileSync(p));
          if (!previousByHash.has(h)) previousByHash.set(h, p);
        } else if (!s.isFile()) previousSkipped += 1;
      } catch { previousSkipped += 1; }
    }
  };
  walk(opt.previous, 0);
}

const archiveName = `docs/archive/harvard-pages-${date}.json`;
const archiveFile = join(root, archiveName);
let archiveExisting;
if (opt.writeArchive && existsSync(archiveFile)) {
  try { archiveExisting = JSON.parse(readFileSync(archiveFile, 'utf8')); } catch (e) { fail(`${archiveName} could not be read as JSON (${e.message}); nothing was requested`); }
  if (typeof archiveExisting !== 'object' || archiveExisting === null || typeof archiveExisting.parts !== 'object' || archiveExisting.parts === null || Array.isArray(archiveExisting.parts)) fail(`${archiveName} has no “parts” to add the run to; nothing was requested`);
}

const pauseMs = opt.pause * 1000;

if (opt.dryRun) {
  console.log('Harvard pages watch: dry run. No request is made and nothing is written.');
  console.log(`User agent that would be sent: ${userAgent}`);
  console.log(`Pause between two requests to one host: ${opt.pause} seconds. Publisher's date: ${dateSaid}.`);
  console.log(`Bytes and report would be saved under: ${opt.out ?? join(tmpdir(), 'harvard-pages-watch-<random>')}`);
  if (opt.writeArchive) console.log(`Would add this run to ${archiveName}`);
  console.log(`Addresses that would be requested once each (${pages.length} of ${harvardPages.length}); a redirect on a Harvard host would add one request for the address it names:`);
  for (const p of pages) {
    const r = p.readings[0];
    console.log(`  ${p.url}\n    last recorded ${r.read}: ${r.answer} (HTTP ${r.http})${r.textSha256 ? '; a hash of the visible text is recorded' : r.sha256 ? '; no hash of the visible text is recorded' : ''}`);
  }
  if (heldBack.length) {
    console.log(`Addresses that would not be requested (${heldBack.length}):`);
    for (const l of heldBackLines) console.log(`  ${l}`);
  }
  process.exit(0);
}

const notes = [`Addresses taken from src/data/harvard-pages.ts: ${pages.length} of ${harvardPages.length}${opt.hosts.length ? ` (host ${opt.hosts.join(', ')})` : ''}${opt.limit ? ` (limit ${opt.limit})` : ''}.`];
if (heldBack.length) notes.push(`Addresses not requested: ${heldBack.length}.\n${heldBackLines.map((l) => `  ${l}`).join('\n')}`);
if (previousSkipped) notes.push(`In the folder given by --previous, ${previousSkipped} ${previousSkipped === 1 ? 'entry' : 'entries'} could not be read as a file and ${previousSkipped === 1 ? 'was' : 'were'} passed over.`);

const out = opt.out ?? mkdtempSync(join(tmpdir(), 'harvard-pages-watch-'));
mkdirSync(out, { recursive: true });
const scratch = mkdtempSync(join(tmpdir(), 'harvard-pages-watch-headers-'));

/** One plain request through curl. Redirects are not followed here: the run decides whether to ask the next address. */
let n = 0;
const request = (url) => new Promise((done) => {
  n += 1;
  const bodyFile = join(scratch, `${n}.body`);
  const headerFile = join(scratch, `${n}.headers`);
  execFile('curl', curlArgs({ userAgent, headerFile, bodyFile, url }), { encoding: 'utf8', maxBuffer: 1 << 20 }, (err, stdout, stderr) => {
    if (err && err.code === 'ENOENT') fail('curl is not installed');
    // Any way curl did not end well (an exit code, a signal) is passed on as one: the answer is then not a copy.
    const exitCode = !err ? 0 : Number.isInteger(err.code) && err.code !== 0 ? err.code : -1;
    done(curlAnswer({
      exitCode,
      stdout,
      stderr,
      headerText: existsSync(headerFile) ? readFileSync(headerFile, 'latin1') : '',
      body: exitCode === 0 && existsSync(bodyFile) ? readFileSync(bodyFile) : undefined,
    }));
  });
});

const observations = pages.length ? await runWatch({
  pages,
  neverAsk: harvardPages.filter((p) => isRefusalReading(p.readings[0])).map((p) => p.url),
  request,
  pauseMs,
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  onProgress: (url) => console.error(`requesting ${url}`),
}) : [];
notes[0] += ` Requests made: ${n}.`;

// Save the bytes of each final answer. Names are made from the address; no path of this machine goes in the report.
const slug = (url) => url.replace(/^https:\/\//, '').replace(/[^a-z0-9.-]+/gi, '_').replace(/^_+|_+$/g, '').slice(0, 150);
const savedNames = new Map();
const texts = new Map();
for (const [i, o] of observations.entries()) {
  const hopBytes = o.body;
  if (!hopBytes) continue;
  const name = `${String(i + 1).padStart(2, '0')}-${slug(o.url)}${looksLikeHtml(hopBytes, o.contentType) && !o.textNote ? '.html' : '.bin'}`;
  writeFileSync(join(out, name), hopBytes);
  if (o.textSha256) {
    texts.set(o.url, visibleText(hopBytes, o.contentType));
    writeFileSync(join(out, name.replace(/\.html$/, '.txt')), texts.get(o.url).lines.join('\n') + '\n');
  }
  savedNames.set(o.url, `out/${name}`);
}
rmSync(scratch, { recursive: true, force: true });

const results = observations.map((o) => {
  const recorded = pages.find((p) => p.url === o.url).readings[0];
  const comparison = compare(recorded, o);
  const r = { observation: o, recorded, comparison };
  const bytesDiffer = o.textSha256 && recorded.sha256 && recorded.sha256 !== o.sha256;
  if (!bytesDiffer) return r;
  const textDiffers = recorded.textSha256 !== o.textSha256;
  if (!opt.previous) {
    if (textDiffers) r.diffNote = 'give --previous <folder of earlier saved copies> to see a diff of the visible text';
    return r;
  }
  const prev = previousByHash.get(recorded.sha256);
  let earlier;
  try { if (prev) earlier = visibleText(readFileSync(prev)); } catch (e) { r.diffNote = `the previous saved copy could not be read as text (${e.message}), so no diff is shown`; return r; }
  if (!earlier) {
    if (textDiffers) r.diffNote = 'no file with the recorded SHA-256 is in the folder given by --previous, so no diff is shown';
  } else if (textDiffers) {
    r.diff = unifiedDiff(earlier.lines, texts.get(o.url).lines, { from: `copy recorded on ${recorded.read} (SHA-256 ${recorded.sha256.slice(0, 12)}…)`, to: `copy of this run (SHA-256 ${o.sha256.slice(0, 12)}…)` });
    if (!r.diff) r.diffNote = 'the visible text of the previous saved copy and of this run’s copy is line for line the same';
  } else if (earlier.stamps.length) {
    // The text hash is the same. Any line that was left out of it is shown, so that nothing is passed over unseen.
    r.diffNote = `lines of the footer left out of the compared text as stamps, in the previous saved copy: ${quoteLines(earlier.stamps)}`;
  }
  return r;
});

const text = report({ results, startedUtc, userAgent, pauseMs, notes, date });
console.log(text);
writeFileSync(join(out, 'report.txt'), text + '\n');
writeFileSync(join(out, 'run.json'), JSON.stringify({ started_utc: startedUtc, publisher_date: date, user_agent: userAgent, not_requested: heldBack.map((p) => ({ url: p.url, detail: heldBackDetail(p.readings[0]) })), results: results.map((r) => ({ ...r.observation, saved_as: savedNames.get(r.observation.url)?.replace(/^out\//, '') ?? '', outcome: r.comparison.outcome, findings: r.comparison.findings })) }, null, 2) + '\n');
console.log(`Saved copies, report.txt and run.json: ${out}`);

if (opt.writeArchive) {
  // The report and run.json are on disk by this point, so a failure here loses nothing of the run.
  try {
    writeFileSync(archiveFile, JSON.stringify(archiveWith(archiveExisting, { results, startedUtc, userAgent, pauseMs, savedNames, date }), null, 1) + '\n');
    console.log(`${archiveExisting ? 'Added this run to' : 'Wrote'} ${archiveName}`);
  } catch (e) {
    console.error(`harvard-pages-watch: ${archiveName} was not written (${e.message}). The run is in run.json beside the saved copies; do not run again for it.`);
  }
}
console.log('src/data/harvard-pages.ts was not edited.');
