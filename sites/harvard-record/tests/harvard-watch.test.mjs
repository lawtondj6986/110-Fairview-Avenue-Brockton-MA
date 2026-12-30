/**
 * The Harvard page watch (scripts/harvard-pages-watch.mjs): its pure parts, in scripts/lib/harvard-watch.mjs.
 * No test here makes a request. Pages come from tests/fixtures/harvard-watch/ and answers from a stand-in.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import {
  MIN_PAUSE_MS, STAMP_LINE, WEEK_STAMP_LINE, addressKey, archiveEntry, archiveWith, charsetOf, compare, curlAnswer, curlArgs, easternDate, isRefusalReading,
  isSignInAddress, looksLikeHtml, observe, publisherDateFor, report, runWatch, sha256, textHash, unifiedDiff, visibleLines, visibleText,
} from '../scripts/lib/harvard-watch.mjs';

const fx = (name) => readFileSync(new URL(`./fixtures/harvard-watch/${name}`, import.meta.url));
const wk52 = fx('page-week52.html');
const wk53 = fx('page-week53.html');
const differs = fx('page-text-differs.html');
const denied = fx('access-denied.html');

/** The words the site does not use of a Harvard page (tests/harvard-pages.test.ts holds the page to the same list). */
const MOTIVE = /\b(?:removed?|deleted?|deletion|taken down|took down|scrubbed|hidden|hid(?:e|ing)|purged?|quietly|still up|no longer|disappear\w*|vanish\w*|suppress\w*|censor\w*|cover(?:ed|ing)? up|now|because|deliberate\w*|on purpose|intend\w*)\b/i;

// ------------------------------------------------------------------------------------------------ visible text

test('watch: the visible text is the body as a reader meets it', () => {
  assert.deepEqual(visibleLines(wk52), [
    'Resources',
    'Admissions',
    'A Message to the Community',
    'Published on',
    'September 13, 2019',
    'Dear Members of the Community,',
    'The first paragraph says one thing & says it plainly, in the coming weeks.',
    'The second paragraph gives a figure: $7.5 million — no more.',
    'Sincerely,',
    'The President',
    '© 2026 The Fixture',
  ]);
});

test('watch: scripts, styles, comments, tags and stamp lines are no part of the text', () => {
  const text = visibleLines(wk52).join('\n');
  for (const gone of ['dataLayer', 'not text', 'color: red', 'cached', 'e-202652', 'iframe', 'logo', 'Version', 'Week 52', '(fixture)', '<', '>']) assert.ok(!text.includes(gone), gone);
});

test('watch: a change of tracking script, version stamp and week stamp alone changes the bytes and not the text hash', () => {
  assert.notEqual(sha256(wk52), sha256(wk53));
  assert.deepEqual(visibleLines(wk52), visibleLines(wk53));
  assert.equal(textHash(wk52), textHash(wk53));
  assert.match(textHash(wk52), /^[0-9a-f]{64}$/);
});

test('watch: a change of words changes the text hash', () => {
  assert.notEqual(textHash(wk53), textHash(differs));
});

test('watch: the text hash does not depend on whitespace or on how the bytes are passed', () => {
  const spaced = wk52.toString('utf8').replace(/<p>/g, '\n\t<p>  ').replace(/ /g, '  ');
  assert.equal(textHash(spaced.replace(/<body\s+class/, '<body class')), textHash(wk52));
  assert.equal(textHash(wk52.toString('utf8')), textHash(new Uint8Array(wk52)));
});

test('watch: a stamp line is dropped only when it is nothing but a machine’s stamp, and only in a footer', () => {
  for (const s of ['Version 6.4.2', 'version: 7.0', 'v2026.52', 'Build 20261229', 'build: 4.12', '2026-W53', 'ver. 2.0.2']) assert.match(s, STAMP_LINE, s);
  for (const s of ['Week 53', 'Week 53, 2026', 'wk 7']) assert.match(s, WEEK_STAMP_LINE, s);
  const words = ['In the coming weeks, we are launching an updated version of the course', 'Week 3 of the seminar', 'Version 2 of the report was sent to the President', 'Volume 12', '2026', 'V', 'Weeks',
    // What a person writes as a heading or in a table is not a stamp.
    'Version 2', 'Version 3', 'version: 7', 'Release 2020', 'Release 2021', 'Release 3.24.1', 'Revision 4', 'rev 12', 'Build 7', 'v1', 'v 2'];
  for (const s of words) { assert.doesNotMatch(s, STAMP_LINE, s); assert.doesNotMatch(s, WEEK_STAMP_LINE, s); }
  for (const s of ['Version 6.4.2', 'Week 3 of the seminar', 'Release 2020']) assert.doesNotMatch(s, WEEK_STAMP_LINE, s);
  // In a footer the stamp goes and the sentence stays; anywhere else both stay.
  assert.deepEqual(visibleText('<body><footer><p>Week 53</p><p>Week 53 of the term began.</p><p>Version 6.4.2</p></footer></body>'), { lines: ['Week 53 of the term began.'], stamps: ['Week 53', 'Version 6.4.2'] });
  assert.deepEqual(visibleLines('<body><main><p>Week 53</p><h2>Version 6.4.2</h2></main><footer><p>ok</p></footer><p>2026-W53</p></body>'), ['Week 53', 'Version 6.4.2', 'ok', '2026-W53']);
});

test('watch: a heading or a table cell that reads like a version is text, and a change of it changes the text hash', () => {
  const pairs = [
    ['<body><h2>Version 2</h2><p>x</p></body>', '<body><h2>Version 3</h2><p>x</p></body>'],
    ['<body><table><tr><td>Release 2020</td></tr></table></body>', '<body><table><tr><td>Release 2021</td></tr></table></body>'],
    ['<body><h2>Version 2.1</h2></body>', '<body><h2>Version 2.2</h2></body>'],
    ['<body><p>Week 12</p></body>', '<body><p>Week 13</p></body>'],
    ['<body><footer><p>Release 2020</p></footer></body>', '<body><footer><p>Release 2021</p></footer></body>'],
  ];
  for (const [a, b] of pairs) assert.notEqual(textHash(a), textHash(b), a);
  assert.deepEqual(visibleLines(pairs[0][0]), ['Version 2', 'x']);
});

test('watch: the lines left out as stamps are kept with the reading and shown when the text hash is the same', () => {
  assert.deepEqual(visibleText(wk52).stamps, ['Version 6.4.1', 'Week 52']);
  const o = observe({ url: 'https://www.harvard.edu/a', title: 'A page' }, [{ url: 'https://www.harvard.edu/a', at: 't', status: 200, contentType: 'text/html; charset=UTF-8', bytes: wk53 }]);
  assert.deepEqual(o.stampLines, ['Version 6.4.2', 'Week 53']);
  const c = compare({ read: '2026-12-29', http: '200', sha256: sha256(wk52), bytes: wk52.length, textSha256: textHash(wk52) }, o);
  assert.equal(c.outcome, 'unchanged');
  assert.match(c.findings.join('\n'), /left out of the compared text as stamps, in the copy of this run: “Version 6\.4\.2”; “Week 53”/);
});

test('watch: a line break inside a paragraph of the source is a space, so re-wrapped or minified markup has the same text hash', () => {
  const wrapped = '<body><p>Harvard received\n   gifts from Epstein.</p>\n<ul>\n<li>One\r\n item</li>\n</ul></body>';
  const flat = '<body><p>Harvard received gifts from Epstein.</p><ul><li>One item</li></ul></body>';
  assert.deepEqual(visibleLines(wrapped), ['Harvard received gifts from Epstein.', 'One item']);
  assert.equal(textHash(wrapped), textHash(flat));
  assert.notEqual(textHash(flat), textHash(flat.replace('gifts', 'a gift')));
});

test('watch: a script that holds “<!--” hides no text after it, and a head script that names “<body” leaks none', () => {
  const page = (sum) => `<body><script>var a="<!--";</script><p>Epstein gave ${sum}</p><!-- x --></body>`;
  assert.deepEqual(visibleLines(page('$9.1 million')), ['Epstein gave $9.1 million']);
  assert.notEqual(textHash(page('$9.1 million')), textHash(page('$6.5 million')));
  const head = (id) => `<html><head><script>if (!document.querySelector("<body class=x>")) track("${id}");</script><!-- <body> --></head><body><p>Words</p></body></html>`;
  assert.deepEqual(visibleLines(head('AAA111')), ['Words']);
  assert.equal(textHash(head('AAA111')), textHash(head('BBB222')));
  // A comment that holds a script tag does not hide what follows the comment; one that is never closed hides the rest.
  assert.deepEqual(visibleLines('<body><!-- <script> --><p>seen</p><script>x</script><p>too</p><!-- open <p>unseen</p>'), ['seen', 'too']);
  assert.deepEqual(visibleLines('<body><STYLE>p{}</STYLE><p>a</p><Script type="x">1</SCRIPT ><p>b</p></body>'), ['a', 'b']);
});

test('watch: bytes are read in the character set they declare, and bytes that cannot be read in it are not text', () => {
  const latin = (word) => Buffer.from(`<html><head><title>t</title></head><body><p>Le ${word} est ouvert.</p></body></html>`, 'latin1');
  const ct = 'text/html; charset=ISO-8859-1';
  assert.deepEqual(visibleLines(latin('café'), ct), ['Le café est ouvert.']);
  assert.notEqual(textHash(latin('café'), ct), textHash(latin('cafè'), ct));
  // With no declaration the bytes are not valid UTF-8: no hash of replacement characters is made.
  assert.throws(() => visibleLines(latin('café')), /not valid utf-8/);
  assert.throws(() => visibleLines(latin('café'), 'text/html; charset=x-no-such-set'), /is not one this script reads/);
  const meta = Buffer.from('<html><head><meta charset="windows-1252"></head><body><p>caf\u00e9</p></body></html>', 'latin1');
  assert.equal(charsetOf(meta), 'windows-1252');
  assert.deepEqual(visibleLines(meta), ['café']);
  assert.equal(charsetOf(wk52), 'utf-8');
  assert.equal(charsetOf(wk52, 'text/html; charset="UTF-8"'), 'utf-8');
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('<body><p>café</p></body>', 'utf16le')]);
  assert.equal(charsetOf(utf16, 'text/html; charset=utf-8'), 'utf-16le', 'a byte order mark is believed before a header');
  assert.deepEqual(visibleLines(utf16), ['café']);
  assert.deepEqual(visibleLines(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('<body><p>café</p></body>')])), ['café']);

  const rec = { read: '2026-12-29', http: '200', sha256: 'f'.repeat(64), bytes: 10, textSha256: 'e'.repeat(64) };
  const o = observe({ url: 'https://www.harvard.edu/a', title: 'A page' }, [{ url: 'https://www.harvard.edu/a', at: 't', status: 200, contentType: 'text/html', bytes: latin('café') }]);
  assert.equal(o.textSha256, undefined);
  assert.match(o.textNote, /not valid utf-8; the visible text was not read/);
  const c = compare(rec, o);
  assert.equal(c.outcome, 'not compared');
  assert.match(c.findings.join(' '), /not valid utf-8/);
});

test('watch: a body that arrives packed, though none was asked for, is not read as a page', () => {
  const gz = gzipSync(wk52);
  const o = observe({ url: 'https://www.harvard.edu/a', title: 'A page' }, [{ url: 'https://www.harvard.edu/a', at: 't', status: 200, contentType: 'text/html; charset=UTF-8', contentEncoding: 'gzip', bytes: gz }]);
  assert.equal(o.textSha256, undefined);
  assert.equal(o.sha256, sha256(gz));
  assert.match(o.textNote, /content-encoding gzip; the visible text was not read/);
  const c = compare({ read: '2026-12-29', http: '200', sha256: sha256(wk52), bytes: wk52.length, textSha256: textHash(wk52) }, o);
  assert.equal(c.outcome, 'not compared');
  assert.match(c.findings.join(' '), /content-encoding gzip/);
  const plain = observe({ url: 'https://www.harvard.edu/a', title: 'A page' }, [{ url: 'https://www.harvard.edu/a', at: 't', status: 200, contentType: 'text/html', contentEncoding: 'identity', bytes: wk52 }]);
  assert.equal(plain.textSha256, textHash(wk52));
  // A file that is not a page has no text either, and the finding says that rather than that nothing is recorded.
  const pdf = observe({ url: 'https://www.harvard.edu/a', title: 'A page' }, [{ url: 'https://www.harvard.edu/a', at: 't', status: 200, contentType: 'application/pdf', bytes: Buffer.from('%PDF-1.7\n') }]);
  assert.match(compare({ read: '2026-12-29', http: '200', sha256: sha256(wk52), textSha256: textHash(wk52) }, pdf).findings.join(' '), /not an HTML page/);
});

test('watch: a page without a body element, an unclosed script and odd entities are read without failing', () => {
  assert.deepEqual(visibleLines('<h1>One</h1>two<br/>three &bogus; &#0; &#x110000; &#65;'), ['One', 'two', 'three &bogus; &#0; &#x110000; A']);
  assert.deepEqual(visibleLines('<body><p>seen</p><script>var a = "<p>unseen</p>"'), ['seen']);
  assert.deepEqual(visibleLines(''), []);
});

test('watch: a page is told from another kind of file', () => {
  assert.ok(looksLikeHtml(wk52, 'text/html; charset=UTF-8'));
  assert.ok(looksLikeHtml(wk52, ''));
  assert.ok(looksLikeHtml(denied, ''));
  assert.ok(!looksLikeHtml(Buffer.from('%PDF-1.7\n'), 'application/pdf'));
  assert.ok(!looksLikeHtml(Buffer.from('%PDF-1.7\n'), ''));
});

// ------------------------------------------------------------------------------------------------ diff

test('watch: the unified diff of the visible text shows the lines that differ and nothing else', () => {
  const d = unifiedDiff(visibleLines(wk53), visibleLines(differs), { from: 'earlier', to: 'later', context: 1 });
  assert.equal(d, [
    '--- earlier',
    '+++ later',
    '@@ -1,3 +1,3 @@',
    ' Resources',
    '-Admissions',
    '+Research',
    ' A Message to the Community',
    '@@ -7,3 +7,3 @@',
    ' The first paragraph says one thing & says it plainly, in the coming weeks.',
    '-The second paragraph gives a figure: $7.5 million — no more.',
    '+The second paragraph gives a figure: $8 million — no more.',
    ' Sincerely,',
    '',
  ].join('\n'));
  assert.equal(unifiedDiff(visibleLines(wk52), visibleLines(wk53)), '');
});

test('watch: the diff handles lines put in, taken out, and an empty side', () => {
  assert.equal(unifiedDiff(['a', 'b', 'c'], ['a', 'c'], { context: 0 }), '--- previous\n+++ current\n@@ -2,1 +1,0 @@\n-b\n');
  assert.equal(unifiedDiff(['a', 'c'], ['a', 'b', 'c'], { context: 0 }), '--- previous\n+++ current\n@@ -1,0 +2,1 @@\n+b\n');
  assert.equal(unifiedDiff([], ['a']), '--- previous\n+++ current\n@@ -0,0 +1,1 @@\n+a\n');
  // Applying the diff's own lines gives the second list back.
  const a = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const b = ['1', '2', 'x', '4', '5', '6', '7', 'y', 'z', '9'];
  const lines = unifiedDiff(a, b, { context: 9 }).split('\n').slice(3, -1);
  assert.deepEqual(lines.filter((l) => l[0] !== '-').map((l) => l.slice(1)), b);
  assert.deepEqual(lines.filter((l) => l[0] !== '+').map((l) => l.slice(1)), a);
});

// ------------------------------------------------------------------------------------------------ the run

const U = 'https://www.harvard.edu/a';
const page = (url, extra = {}) => ({ url, title: 'A page', host: new URL(url).hostname, ...extra });

/** A stand-in network: answers from a table, counts every request, and keeps a clock that only sleep moves. */
function standIn(answers) {
  const log = [];
  let t = Date.parse('2026-12-30T05:00:00Z');
  return {
    log,
    request: async (url) => { log.push({ url, t }); t += 300; const a = answers[url]; if (!a) throw new Error(`unexpected request: ${url}`); return typeof a === 'function' ? a() : a; },
    sleep: async (ms) => { t += ms; },
    now: () => t,
  };
}
const ok = (bytes) => ({ status: 200, contentType: 'text/html; charset=UTF-8', bytes });

test('watch run: each address is requested once, and two requests to one host are at least two seconds apart', async () => {
  const net = standIn({
    'https://www.harvard.edu/a': ok(wk52),
    'https://www.harvard.edu/b': { status: 301, location: 'https://www.harvard.edu/b/' },
    'https://www.harvard.edu/b/': ok(wk53),
    'https://www.hks.harvard.edu/c': ok(differs),
    'https://www.harvard.edu/d': { status: 301, location: '/b/' },
  });
  const obs = await runWatch({ ...net, pauseMs: 1, pages: ['https://www.harvard.edu/a', 'https://www.harvard.edu/b', 'https://www.hks.harvard.edu/c', 'https://www.harvard.edu/d'].map((u) => page(u)) });
  const urls = net.log.map((l) => l.url);
  assert.equal(new Set(urls).size, urls.length, 'no address requested twice');
  assert.equal(urls.length, 5);
  const byHost = {};
  for (const l of net.log) (byHost[new URL(l.url).hostname] ??= []).push(l.t);
  for (const times of Object.values(byHost)) for (let i = 1; i < times.length; i += 1) assert.ok(times[i] - times[i - 1] >= MIN_PAUSE_MS + 300, 'a pause below the floor is raised to it, counted from the end of the request before');
  assert.deepEqual(obs.map((o) => o.kind), ['returned', 'redirected', 'returned', 'redirected']);
  assert.equal(obs[1].http, '301, 200');
  assert.equal(obs[1].finalUrl, 'https://www.harvard.edu/b/');
  // The fourth page's redirect names an address that this run had requested already: its one answer is used.
  assert.equal(obs[3].finalUrl, 'https://www.harvard.edu/b/');
  assert.equal(obs[3].sha256, obs[1].sha256);
  assert.equal(obs[3].hops[1].reused, true);
  assert.equal(obs[0].sha256, sha256(wk52));
  assert.equal(obs[0].textSha256, textHash(wk52));
  assert.equal(obs[0].body.length, wk52.length);
  assert.ok(!JSON.stringify(obs[0]).includes('"body"'), 'the bytes are not part of the record');
});

test('watch run: two spellings of one address are one request, in the list and in a redirect', async () => {
  assert.equal(addressKey('https://WWW.harvard.edu/a#x'), 'https://www.harvard.edu/a');
  const answers = {
    'https://www.harvard.edu/a': ok(wk52),
    'https://www.harvard.edu/b/': { status: 301, location: 'https://www.harvard.edu/b/#main' },
    'https://www.harvard.edu/d': { status: 301, location: '/c#top' },
    'https://www.harvard.edu/c': ok(wk53),
  };
  const net = standIn(answers);
  const listed = ['https://www.harvard.edu/a#x', 'https://www.harvard.edu/a', 'https://WWW.harvard.edu/a', 'https://www.harvard.edu/b/', 'https://www.harvard.edu/d', 'https://www.harvard.edu/c', 'https://www.harvard.edu/c#again'];
  const obs = await runWatch({ ...net, pages: listed.map((u) => page(u)) });
  const urls = net.log.map((l) => l.url);
  assert.deepEqual(urls, ['https://www.harvard.edu/a', 'https://www.harvard.edu/b/', 'https://www.harvard.edu/d', 'https://www.harvard.edu/c'], 'one request for each address, and none carries a fragment');
  assert.deepEqual(obs.map((o) => o.url), listed, 'each page keeps the address as it is listed');
  assert.deepEqual(obs.map((o) => o.kind), ['returned', 'returned', 'returned', 'other', 'redirected', 'returned', 'returned']);
  assert.match(obs[3].detail, /returns to an address already requested for this page/);
  assert.equal(obs[3].hops[0].location, 'https://www.harvard.edu/b/#main', 'the redirect is reported as it was given');
  assert.equal(obs[4].finalUrl, 'https://www.harvard.edu/c');
  assert.equal(obs[5].hops[0].reused, true);
  assert.equal(obs[1].sha256, obs[0].sha256);
});

test('watch run: an address whose last recorded answer is a refusal is never requested, as a listed address or as the target of a redirect', async () => {
  for (const http of ['403', '401', '429', '301, 403']) assert.ok(isRefusalReading({ read: '2026-12-29', http }), http);
  for (const http of ['200', '301, 200', '404', '410', '']) assert.ok(!isRefusalReading({ read: '2026-12-29', http }), http);
  assert.ok(!isRefusalReading(undefined));
  const refusedBefore = { ...page('https://www.harvard.edu/r'), readings: [{ read: '2026-12-29', readUtc: '2026-12-30T03:17:19Z', answer: 'refused the request (403)', http: '403' }, { read: '2026-12-22', readUtc: 'x', answer: 'returned the page', http: '200' }] };
  const net = standIn({
    'https://www.harvard.edu/a': ok(wk52),
    'https://www.harvard.edu/to-r': { status: 301, location: '/r#x' },
    'https://www.harvard.edu/to-s': { status: 302, location: 'https://ogc.harvard.edu/s' },
  });
  const obs = await runWatch({ ...net, pages: [refusedBefore, page(U), page('https://www.harvard.edu/to-r'), page('https://www.harvard.edu/to-s')], neverAsk: ['https://ogc.harvard.edu/s'] });
  assert.deepEqual(net.log.map((l) => l.url), ['https://www.harvard.edu/a', 'https://www.harvard.edu/to-r', 'https://www.harvard.edu/to-s']);
  assert.equal(obs[0].kind, 'not requested');
  assert.equal(obs[0].http, '');
  assert.equal(obs[0].sha256, undefined);
  const c = compare(refusedBefore.readings[0], obs[0]);
  assert.equal(c.outcome, 'not requested');
  assert.deepEqual(c.findings, ['not requested: the last recorded answer (2026-12-29) was HTTP 403; a refused address is not asked again']);
  assert.equal(obs[2].kind, 'other');
  assert.match(obs[2].detail, /last recorded answer was a refusal, which was not requested: https:\/\/www\.harvard\.edu\/r$/);
  assert.match(obs[3].detail, /last recorded answer was a refusal, which was not requested: https:\/\/ogc\.harvard\.edu\/s$/);
  const text = report({ results: [{ observation: obs[0], recorded: refusedBefore.readings[0], comparison: c }], startedUtc: '2027-01-05T15:00:00Z', userAgent: 'Fixture-PageWatch/1.0', pauseMs: 2000 });
  assert.match(text, /\[not requested\] https:\/\/www\.harvard\.edu\/r/);
  assert.match(text, /Addresses: 1\. not requested: 1\./);
  assert.doesNotMatch(text, MOTIVE);
  const e = archiveEntry({ observation: obs[0], recorded: refusedBefore.readings[0], comparison: c });
  assert.equal(e.status, 'not requested');
  assert.equal(e.http, 'none');
  assert.match(e.method, /no request was made/);
});

test('watch run: a transfer that is cut off is no answer and no copy', async () => {
  const cut = curlAnswer({ exitCode: 18, stdout: '200 000', stderr: 'curl: (18) transfer closed with 974 bytes remaining\n', headerText: 'HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nLocation: /elsewhere\r\n\r\n', body: Buffer.from('<html><body><p>half a pa') });
  assert.deepEqual(cut, { status: 0, connect: undefined, error: 'transfer closed with 974 bytes remaining', incomplete: 200 });
  for (const [exitCode, stderr] of [[28, 'curl: (28) Operation timed out after 60001 milliseconds with 81920 out of 5242880 bytes received'], [92, 'curl: (92) HTTP/2 stream 1 was not closed cleanly'], [-1, '']]) {
    const a = curlAnswer({ exitCode, stdout: '200 000', stderr, headerText: 'HTTP/2 200\r\ncontent-type: application/pdf\r\n\r\n', body: Buffer.from('%PDF-1.7') });
    assert.equal(a.status, 0, String(exitCode));
    assert.equal(a.bytes, undefined);
    assert.equal(a.location, undefined);
    assert.equal(a.incomplete, 200);
    assert.ok(a.error);
  }
  const net = standIn({ [U]: cut });
  const obs = await runWatch({ ...net, pages: [page(U)] });
  assert.equal(net.log.length, 1, 'not asked again');
  assert.equal(obs[0].kind, 'not reached');
  assert.equal(obs[0].sha256, undefined);
  assert.equal(obs[0].textSha256, undefined);
  assert.equal(obs[0].body, undefined);
  assert.match(obs[0].detail, /did not arrive whole \(HTTP 200, then: transfer closed with 974 bytes remaining\)/);
  const direct = observe(page(U), [{ url: U, at: 't', status: 0, error: 'transfer closed with 974 bytes remaining' }]);
  assert.equal(direct.kind, 'not reached');
  assert.equal(direct.sha256, undefined);
  const c = compare(recorded, obs[0]);
  assert.equal(c.outcome, 'not reached');
  const e = archiveEntry({ observation: obs[0], recorded, comparison: c });
  assert.equal(e.sha256, '');
  assert.equal(e.status, 'not reached');
  assert.doesNotMatch(report({ results: [{ observation: obs[0], recorded, comparison: c }], startedUtc: '2027-01-05T15:00:00Z', userAgent: 'x', pauseMs: 2000 }), MOTIVE);
});

test('watch run: what curl returned is read as it is: a whole answer, a refusal, a refusal by the network, no answer', () => {
  const whole = curlAnswer({ exitCode: 0, stdout: '200 200', stderr: '', headerText: 'HTTP/1.1 200 Connection established\r\n\r\nHTTP/2 200\r\ncontent-type: text/html; charset=UTF-8\r\nContent-Encoding: gzip\r\n\r\n', body: wk52 });
  assert.equal(whole.status, 200);
  assert.equal(whole.connect, 200);
  assert.equal(whole.contentType, 'text/html; charset=UTF-8');
  assert.equal(whole.contentEncoding, 'gzip');
  assert.equal(whole.bytes, wk52);
  assert.equal(whole.error, undefined);
  assert.equal(curlAnswer({ exitCode: 0, stdout: '301 000', headerText: 'HTTP/2 301\r\nlocation: https://www.harvard.edu/b/\r\n\r\n' }).location, 'https://www.harvard.edu/b/');
  // A refusal stays a refusal when its own page is cut off: it is recorded without its bytes in any case.
  assert.deepEqual(curlAnswer({ exitCode: 18, stdout: '403 000', stderr: 'curl: (18) transfer closed', body: denied }), { status: 403, connect: undefined });
  const proxy = curlAnswer({ exitCode: 56, stdout: '000 403', stderr: 'curl: (56) CONNECT tunnel failed, response 403', headerText: 'HTTP/1.1 403 Forbidden\r\n\r\n' });
  assert.deepEqual(proxy, { status: 0, connect: 403, error: 'CONNECT tunnel failed, response 403' });
  assert.deepEqual(curlAnswer({ exitCode: 6, stdout: '000 000', stderr: 'curl: (6) Could not resolve host: x' }), { status: 0, connect: undefined, error: 'Could not resolve host: x' });
});

test('watch run: a refusal is recorded and nothing further is asked for that page', async () => {
  for (const status of [401, 403, 429]) {
    const net = standIn({ [U]: { status, contentType: 'text/html', bytes: denied }, 'https://www.harvard.edu/b': ok(wk52) });
    const obs = await runWatch({ ...net, pages: [page(U), page('https://www.harvard.edu/b')] });
    assert.equal(net.log.filter((l) => l.url === U).length, 1, `${status}: asked once`);
    assert.equal(obs[0].kind, 'refused');
    assert.equal(obs[0].http, String(status));
    assert.equal(obs[0].sha256, undefined, 'a refusal has no hash: its page carries a reference that differs every time');
    assert.equal(obs[1].kind, 'returned');
  }
});

test('watch run: when the network refuses a host, the address is not reached and no other address on that host is sent', async () => {
  const net = standIn({ [U]: { status: 0, connect: 403, error: 'CONNECT tunnel failed, response 403' }, 'https://www.hks.harvard.edu/c': ok(wk52) });
  const obs = await runWatch({ ...net, pages: [page(U), page('https://www.harvard.edu/b'), page('https://www.hks.harvard.edu/c')] });
  assert.deepEqual(net.log.map((l) => l.url), [U, 'https://www.hks.harvard.edu/c']);
  assert.deepEqual(obs.map((o) => o.kind), ['not reached', 'not reached', 'returned']);
  assert.match(obs[0].detail, /did not reach Harvard’s server/);
  assert.match(obs[1].detail, /not requested/);
});

test('watch run: a request that fails without an answer is not reached, and is not made again', async () => {
  const net = standIn({ [U]: () => { throw new Error('timed out'); } });
  const obs = await runWatch({ ...net, pages: [page(U)] });
  assert.equal(net.log.length, 1);
  assert.equal(obs[0].kind, 'not reached');
  assert.match(obs[0].detail, /no answer from the server \(timed out\)/);
});

test('watch run: a redirect to a sign-in address or off Harvard’s hosts is not followed', async () => {
  const net = standIn({
    'https://www.harvard.edu/a': { status: 302, location: 'https://key.harvard.edu/cas/login?service=x' },
    'https://www.harvard.edu/b': { status: 301, location: 'https://example.org/elsewhere' },
    'https://www.harvard.edu/c': { status: 302, location: 'https://www.harvard.edu/wp-login.php?redirect_to=c' },
    'https://www.harvard.edu/d': { status: 301, location: 'https://www.harvard.edu/d' },
    'https://www.harvard.edu/e': { status: 500 },
    'https://www.harvard.edu/f': { status: 404, bytes: Buffer.from('<body>Page not found</body>') },
  });
  const obs = await runWatch({ ...net, pages: ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => page(`https://www.harvard.edu/${x}`)) });
  assert.equal(net.log.length, 6, 'one request for each listed address and none for the addresses the redirects name');
  assert.deepEqual(obs.map((o) => o.kind), ['refused', 'other', 'refused', 'other', 'other', 'not found']);
  assert.match(obs[0].detail, /sign-in address, which was not requested/);
  assert.match(obs[1].detail, /off Harvard’s hosts/);
  assert.ok(isSignInAddress('https://key.harvard.edu/'));
  assert.ok(!isSignInAddress('https://www.harvard.edu/president/news/2019/a-message/'));
  assert.ok(!isSignInAddress('https://www.harvard.edu/casual/login-free-reading'));
});

test('watch run: a chain of redirects stops after the third address', async () => {
  const net = standIn({
    'https://www.harvard.edu/1': { status: 301, location: '/2' }, 'https://www.harvard.edu/2': { status: 301, location: '/3' },
    'https://www.harvard.edu/3': { status: 301, location: '/4' }, 'https://www.harvard.edu/4': ok(wk52),
  });
  const obs = await runWatch({ ...net, pages: [page('https://www.harvard.edu/1')] });
  assert.equal(net.log.length, 3);
  assert.equal(obs[0].kind, 'other');
  assert.equal(obs[0].http, '301, 301, 301');
});

// ------------------------------------------------------------------------------------------------ comparison

const recorded = { read: '2026-12-29', readUtc: '2026-12-30T03:28:41Z', answer: 'returned the page', http: '200', sha256: sha256(wk52), bytes: wk52.length, textSha256: textHash(wk52) };
const seen = (bytes, hops = [{ url: U, at: '2027-01-05T15:00:00Z', ...ok(bytes) }]) => observe(page(U), hops);

test('watch compare: the same bytes, and the same words in other bytes, are both unchanged', () => {
  assert.equal(compare(recorded, seen(wk52)).outcome, 'unchanged');
  const c = compare(recorded, seen(wk53));
  assert.equal(c.outcome, 'unchanged');
  assert.match(c.findings.join(' '), /the bytes differ from the recorded copy .* the visible text has the same hash/);
});

test('watch compare: different words are “text differs”', () => {
  const c = compare(recorded, seen(differs));
  assert.equal(c.outcome, 'text differs');
  assert.match(c.findings.join(' '), /visible text: the hash differs from the one recorded/);
});

test('watch compare: without a recorded text hash, different bytes are “not compared”, never “unchanged” or “text differs”', () => {
  const { textSha256, ...bare } = recorded;
  assert.equal(compare(bare, seen(wk53)).outcome, 'not compared');
  assert.equal(compare(bare, seen(differs)).outcome, 'not compared');
  assert.equal(compare(bare, seen(wk52)).outcome, 'unchanged');
  assert.equal(compare(undefined, seen(wk52)).outcome, 'not compared');
});

test('watch compare: status, redirect target, refusal and no answer', () => {
  const redirected = (to, bytes = wk52) => observe(page(U), [{ url: U, at: 't', status: 301, location: to }, { url: to, at: 't', ...ok(bytes) }]);
  const rec = { ...recorded, answer: 'redirected, then returned the page', http: '301, 200', finalUrl: 'https://www.harvard.edu/a/' };
  assert.equal(compare(rec, redirected('https://www.harvard.edu/a/')).outcome, 'unchanged');
  const moved = compare(rec, redirected('https://www.harvard.edu/elsewhere/a/', differs));
  assert.equal(moved.outcome, 'redirect target differs');
  assert.equal(moved.findings.length, 2, 'the difference of text is listed with it');
  assert.equal(compare(recorded, redirected('https://www.harvard.edu/a/')).outcome, 'status differs');
  assert.equal(compare(rec, seen(wk52)).outcome, 'status differs');
  const nf = compare(recorded, observe(page(U), [{ url: U, at: 't', status: 404, bytes: Buffer.from('x') }]));
  assert.equal(nf.outcome, 'status differs');

  const refusedNow = observe(page(U), [{ url: U, at: 't', status: 403, bytes: denied }]);
  const first = compare(recorded, refusedNow);
  assert.equal(first.outcome, 'refused');
  assert.match(first.findings.join(' '), /status: recorded on 2026-12-29: HTTP 200; returned in this run: HTTP 403/);
  const again = compare({ read: '2026-12-29', readUtc: 'x', answer: 'refused the request (403)', http: '403' }, refusedNow);
  assert.equal(again.outcome, 'refused');
  assert.match(again.findings[0], /No copy was obtained\. The request was not made again\. The last recorded request was answered the same way\./);
  // A page that had been refused and returns the page is a difference of status, not of text.
  assert.equal(compare({ read: '2026-12-29', readUtc: 'x', answer: 'refused the request (403)', http: '403' }, seen(wk52)).outcome, 'status differs');

  const blocked = observe(page(U), [{ url: U, at: 't', status: 0, connect: 403 }]);
  assert.equal(compare(recorded, blocked).outcome, 'not reached');
});

// ------------------------------------------------------------------------------------------------ report, date, record

const results = () => {
  const mk = (rec, o, extra = {}) => ({ observation: o, recorded: rec, comparison: compare(rec, o), ...extra });
  return [
    mk(recorded, seen(wk53)),
    mk(recorded, seen(differs), { diff: unifiedDiff(visibleLines(wk52), visibleLines(differs)) }),
    mk(recorded, observe(page(U, { source: 'some-source' }), [{ url: U, at: '2027-01-05T15:00:02Z', status: 403, bytes: denied }])),
    mk(recorded, observe(page(U), [{ url: U, at: '2027-01-05T15:00:04Z', status: 0, connect: 403 }])),
    mk({ ...recorded, http: '301, 200', finalUrl: 'https://www.harvard.edu/a/' }, observe(page(U), [{ url: U, at: 't', status: 301, location: '/x/' }, { url: 'https://www.harvard.edu/x/', at: 't', ...ok(wk52) }])),
    mk(recorded, observe(page(U), [{ url: U, at: 't', status: 404, bytes: Buffer.from('x') }])),
  ];
};

test('watch report: it names every outcome, carries the diff, and gives no reason for anything', () => {
  const text = report({ results: results(), startedUtc: '2027-01-05T15:00:00Z', userAgent: 'Fixture-PageWatch/1.0', pauseMs: 2000 });
  for (const o of ['[unchanged]', '[text differs]', '[refused]', '[not reached]', '[redirect target differs]', '[status differs]']) assert.ok(text.includes(o), o);
  assert.match(text, /Addresses: 6\. not reached: 1; refused: 1; status differs: 1; redirect target differs: 1; text differs: 1; unchanged: 1\./);
  assert.match(text, /publisher's date 2027-01-05 \(US Eastern\)/);
  assert.match(text, /User agent sent: Fixture-PageWatch\/1\.0/);
  assert.match(text, /\+The second paragraph gives a figure: \$8 million — no more\./);
  assert.match(text, /a refusal or an unreached host says nothing about whether the page exists/);
  // The diff quotes the pages; everything else is the watch's own wording and is held to the site's list.
  const own = text.split('\n').filter((l) => !/^ {4}[-+ @]/.test(l)).join('\n');
  assert.doesNotMatch(own, MOTIVE);
  assert.doesNotMatch(text, /\/tmp\/|\/home\//);
});

test('watch: a stated publisher’s date is taken only if it is the US Eastern date at the start or the day before it', () => {
  const at = new Date('2026-12-30T05:05:10Z');
  assert.equal(publisherDateFor(at), '2026-12-30');
  assert.equal(publisherDateFor(at, '2026-12-30'), '2026-12-30');
  assert.equal(publisherDateFor(at, '2026-12-29'), '2026-12-29');
  assert.equal(publisherDateFor(new Date('2027-01-01T05:30:00Z'), '2026-12-31'), '2026-12-31');
  assert.equal(publisherDateFor(new Date('2027-03-01T06:00:00Z'), '2027-02-28'), '2027-02-28');
  for (const bad of ['2026-12-28', '2026-12-31', '2025-12-29', '29 December 2026', '2026-12-29T00:00', '', '2026-1-1']) assert.throws(() => publisherDateFor(at, bad), /--date/, bad);
  const given = report({ results: [], startedUtc: '2026-12-30T05:05:10Z', userAgent: 'x', pauseMs: 2000, date: '2026-12-29' });
  assert.match(given, /Run started 2026-12-30T05:05:10Z \(UTC\); publisher's date 2026-12-29 \(given with --date; the US Eastern date at the start was 2026-12-30\)\./);
  assert.match(report({ results: [], startedUtc: '2026-12-30T05:05:10Z', userAgent: 'x', pauseMs: 2000, date: '2026-12-30' }), /publisher's date 2026-12-30 \(US Eastern\)/);
});

test('watch: the publisher’s date is the date in US Eastern time, in winter and in summer', () => {
  assert.equal(easternDate('2026-12-30T03:28:41Z'), '2026-12-29');
  assert.equal(easternDate('2026-12-30T04:59:59Z'), '2026-12-29');
  assert.equal(easternDate('2026-12-30T05:00:00Z'), '2026-12-30');
  assert.equal(easternDate('2026-07-01T03:59:59Z'), '2026-06-30');
  assert.equal(easternDate('2026-07-01T04:00:00Z'), '2026-07-01');
});

test('watch record: a new file has the shape of the one kept, and a run is added to a kept file without touching what is in it', () => {
  const kept = JSON.parse(readFileSync(new URL('../docs/archive/harvard-pages-2026-12-29.json', import.meta.url), 'utf8'));
  const run = { results: results(), startedUtc: '2027-01-05T15:00:00Z', userAgent: 'Fixture-PageWatch/1.0', pauseMs: 2000, savedNames: new Map([[U, 'out/01-a.html']]) };
  const fresh = archiveWith(undefined, run);
  assert.deepEqual(Object.keys(fresh), ['about', 'publisher_date', 'method', 'parts']);
  assert.deepEqual(Object.keys(fresh).filter((k) => !(k in kept)), []);
  assert.equal(fresh.publisher_date, '2027-01-05');
  const part = fresh.parts.watch_20270105T150000Z;
  assert.equal(part.length, 6);
  const keptKeys = new Set(Object.values(kept.parts).flat().flatMap((e) => Object.keys(e)));
  for (const e of part) for (const k of Object.keys(e)) assert.ok(keptKeys.has(k) || k === 'text_sha256', `${k}: a key the kept record does not use`);
  assert.deepEqual(part.map((e) => e.status), ['read', 'read', 'refused', 'network blocked', 'redirected', 'not found']);
  assert.deepEqual(part.map((e) => e.difference), ['unchanged', 'text differs', 'refused', 'not reached', 'redirect target differs', 'status differs']);
  assert.equal(part[2].id, 'some-source');
  assert.equal(part[2].sha256, '');
  assert.equal(part[4].http, '301 then 200');
  assert.doesNotMatch(JSON.stringify(fresh), /\/tmp\/|\/home\//);
  assert.doesNotMatch(JSON.stringify(fresh), MOTIVE);

  const before = JSON.stringify(kept.parts);
  const method = kept.method;
  const added = archiveWith(structuredClone(kept), run);
  const { watch_20270105T150000Z: mine, ...rest } = added.parts;
  assert.equal(JSON.stringify(rest), before);
  assert.equal(mine.length, 6);
  assert.ok(added.method.startsWith(method) && added.method.length > method.length);
  assert.equal(added.publisher_date, '2026-12-29');
  // What the file says of itself is brought up to what it holds.
  assert.ok(added.about.startsWith(kept.about));
  assert.ok(added.about.endsWith(' A further run started 2027-01-05T15:00:00Z was added as “watch_20270105T150000Z”; names under “out/” in it name working files that are not kept.'));
  assert.doesNotMatch(added.about.slice(kept.about.length), MOTIVE);
  assert.equal(archiveWith(undefined, { ...run, startedUtc: '2026-12-30T05:05:10Z', date: '2026-12-29' }).publisher_date, '2026-12-29');
  assert.match(archiveWith(undefined, { ...run, startedUtc: '2026-12-30T05:05:10Z', date: '2026-12-29' }).about, /publisher’s date 2026-12-29/);
  for (const broken of [{ about: 'x' }, { parts: null }, { parts: [] }, 'text', []]) assert.throws(() => archiveWith(broken, run), /no “parts”/);
  assert.equal(results()[4].observation.hops.length, 2);
  assert.equal(archiveEntry(results()[4]).final_read_at_utc, 't', 'the time of the request for the address a redirect named');
  assert.equal(archiveEntry(results()[0], 'out/x.html').saved_to, 'out/x.html');
});

// ------------------------------------------------------------------------------------------------ the script and the data

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('watch script: it never writes the data file, sends a user agent that names the project, and follows no redirect by itself', () => {
  const s = read('scripts/harvard-pages-watch.mjs');
  assert.ok(!/writeFileSync\([^)]*harvard-pages\.ts/.test(s) && !/writeFileSync\([^)]*src/.test(s), 'no write under src/');
  assert.match(s, /site\.name/);
  assert.doesNotMatch(s, /Mozilla|Chrome\/|Safari\/|Gecko/, 'no browser is imitated');
  assert.doesNotMatch(s, /'-L'|--location|--retry|-H'|--header|--cookie|-b'|--user\b|-u'|--insecure|-k'/, 'no following, retrying, extra headers, cookies, credentials or unverified TLS');
  assert.match(read('package.json'), /"watch:harvard": "node scripts\/harvard-pages-watch\.mjs"/);
  // The one curl call: no configuration file of the machine is read (-q must come first), and nothing is added to it.
  const args = curlArgs({ userAgent: 'Fixture-PageWatch/1.0', headerFile: 'h', bodyFile: 'b', url: U });
  assert.equal(args[0], '-q');
  assert.equal(args.at(-1), U);
  assert.equal(args.at(-2), '--');
  assert.equal(args[args.indexOf('-A') + 1], 'Fixture-PageWatch/1.0');
  for (const flag of ['-L', '--location', '--retry', '-b', '-c', '-u', '-H', '--header', '--cookie', '--cookie-jar', '--user', '-K', '--config', '--compressed', '-k', '--insecure', '-e', '--referer']) assert.ok(!args.includes(flag), flag);
  assert.match(s, /execFile\('curl', curlArgs\(/, 'the script makes its request with these arguments and no others');
  assert.equal(s.match(/execFile\(/g).length, 1);
  assert.doesNotMatch(read('scripts/lib/harvard-watch.mjs'), /Mozilla|Chrome\/|Safari\/|Gecko|'-L'|'--location'|'--retry'|'-H'|'--header'|'--cookie'|'-b'|'--user'|'-u'|'--insecure'|'-k'|'--compressed'/);
});

// The script itself, with --dry-run: it makes no request and writes nothing, and every check on local input runs before that point.
const script = fileURLToPath(new URL('../scripts/harvard-pages-watch.mjs', import.meta.url));
const dry = (...args) => spawnSync(process.execPath, [script, '--dry-run', ...args], { encoding: 'utf8' });
const siteRoot = fileURLToPath(new URL('..', import.meta.url));

test('watch script: a default run would not request the addresses whose last recorded answer is a refusal', async () => {
  const { harvardPages } = await import('../src/data/harvard-pages.ts');
  const refused = harvardPages.filter((p) => isRefusalReading(p.readings[0]));
  assert.ok(refused.length >= 4);
  const r = dry();
  assert.equal(r.status, 0, r.stderr);
  const [would, wouldNot] = r.stdout.split('Addresses that would not be requested');
  assert.match(would, new RegExp(`requested once each \\(${harvardPages.length - refused.length} of ${harvardPages.length}\\)`));
  assert.match(wouldNot, new RegExp(`^ \\(${refused.length}\\):`));
  for (const p of refused) {
    assert.ok(!would.includes(p.url), `${p.url}: listed for a request`);
    assert.ok(wouldNot.includes(`${p.url}\n    not requested: the last recorded answer (${p.readings[0].read}) was HTTP ${p.readings[0].http}; a refused address is not asked again`), p.url);
  }
  // Naming the host does not bring them back, and --limit counts only addresses that would be requested.
  const host = dry('--host', refused[0].host);
  assert.equal(host.status, 0, host.stderr);
  for (const p of refused.filter((x) => x.host === refused[0].host)) assert.ok(!host.stdout.split('Addresses that would not be requested')[0].includes(p.url));
  assert.match(dry('--limit', '3').stdout, /requested once each \(3 of /);
  const s = read('scripts/harvard-pages-watch.mjs');
  assert.doesNotMatch(s, /--(?:include|force|retry|again|ask)-?refus|--force\b|--retry-refused/, 'no option asks a refused address again');
});

test('watch script: --out is refused anywhere in the repository, in a folder that holds files, and in or under --previous', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'harvard-watch-test-'));
  try {
    const inRepo = /--out is inside the repository/;
    const outer = join(siteRoot, '..', '..');
    for (const dir of [join(siteRoot, 'x'), siteRoot, join(outer, 'saved-pages'), join(outer, 'public', 'watch'), outer]) {
      const r = dry('--out', dir);
      assert.equal(r.status, 1, dir);
      assert.match(r.stderr, inRepo, dir);
    }
    // A link that leads into the repository is refused as the folder it leads to.
    symlinkSync(outer, join(tmp, 'link'));
    assert.match(dry('--out', join(tmp, 'link', 'saved-pages')).stderr, inRepo);
    assert.match(dry('--out', join(tmp, 'link', 'sites', 'harvard-record', 'docs', 'new', 'deeper')).stderr, inRepo);

    const earlier = join(tmp, 'earlier');
    mkdirSync(join(earlier, 'sub'), { recursive: true });
    writeFileSync(join(earlier, '01-page.html'), wk52);
    const held = dry('--out', earlier);
    assert.equal(held.status, 1);
    assert.match(held.stderr, /--out already holds files; give a new folder/);
    for (const dir of [earlier, join(earlier, 'sub'), join(earlier, 'not-yet', 'there')]) {
      const r = dry('--out', dir, '--previous', earlier);
      assert.equal(r.status, 1, dir);
      assert.match(r.stderr, /--out is the --previous folder or inside it/, dir);
    }
    assert.equal(readFileSync(join(earlier, '01-page.html')).length, wk52.length);

    // A new folder, or an empty one, outside the repository is taken; the dry run does not make it.
    mkdirSync(join(tmp, 'empty'));
    for (const dir of [join(tmp, 'new'), join(tmp, 'empty')]) {
      const r = dry('--out', dir, '--previous', earlier, '--limit', '1');
      assert.equal(r.status, 0, r.stderr);
      assert.ok(r.stdout.includes(`would be saved under: ${dir}`));
    }
    assert.throws(() => readFileSync(join(tmp, 'new', 'report.txt')));
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test('watch script: a --previous that cannot be used stops the run before any request, and an unreadable entry in it does not', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'harvard-watch-test-'));
  try {
    writeFileSync(join(tmp, 'a-file'), 'x');
    symlinkSync(join(tmp, 'nowhere'), join(tmp, 'dangling'));
    for (const p of [join(tmp, 'a-file'), join(tmp, 'dangling'), join(tmp, 'absent')]) {
      const r = dry('--previous', p);
      assert.equal(r.status, 1, p);
      assert.match(r.stderr, /--previous: not a folder that can be read/);
      assert.doesNotMatch(r.stderr, /\n\s+at /, 'no stack trace');
    }
    const prev = join(tmp, 'prev');
    mkdirSync(prev);
    writeFileSync(join(prev, '01-page.html'), wk52);
    symlinkSync(join(tmp, 'nowhere'), join(prev, 'dangling.html'));
    symlinkSync(prev, join(prev, 'loop'));
    const r = dry('--previous', prev, '--limit', '1');
    assert.equal(r.status, 0, r.stderr);
    const s = read('scripts/harvard-pages-watch.mjs');
    // In the script, the folder is walked and the kept record parsed before the first request can be made.
    assert.ok(s.indexOf('walk(opt.previous, 0)') > 0 && s.indexOf('walk(opt.previous, 0)') < s.indexOf('await runWatch('));
    assert.ok(s.indexOf('JSON.parse(readFileSync(archiveFile') > 0 && s.indexOf('JSON.parse(readFileSync(archiveFile') < s.indexOf('await runWatch('));
    assert.ok(s.indexOf("'report.txt'), text") < s.indexOf('writeFileSync(archiveFile'), 'the report is on disk before the kept record is written');
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test('watch script: --date states the publisher’s date, and only a date the clock allows', () => {
  const byClock = easternDate(Date.now());
  const dayBefore = new Date(Date.parse(`${byClock}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  const r = dry('--date', dayBefore, '--write-archive', '--limit', '1');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.includes(`Publisher's date: ${dayBefore} (given with --date).`));
  assert.ok(r.stdout.includes(`Would add this run to docs/archive/harvard-pages-${dayBefore}.json`));
  assert.ok(dry('--limit', '1').stdout.includes(`Publisher's date: ${byClock} (US Eastern).`));
  for (const bad of ['2020-01-01', 'yesterday', '2026-12-29x']) {
    if (bad === dayBefore || bad === byClock) continue;
    const b = dry('--date', bad);
    assert.equal(b.status, 1, bad);
    assert.match(b.stderr, /--date/);
  }
});

test('watch record: the kept record of 29 December 2026 lists the watch run of that date, request by request', async () => {
  const kept = JSON.parse(read('docs/archive/harvard-pages-2026-12-29.json'));
  const { harvardPages } = await import('../src/data/harvard-pages.ts');
  const part = kept.parts.watch_20261230T050510Z;
  assert.equal(part.length, 3);
  const times = part.flatMap((e) => [e.read_at_utc, e.final_read_at_utc]);
  assert.equal(times.length, 6);
  for (const t of times) assert.match(t, /^2026-12-30T05:05:\d\dZ$/);
  for (let i = 1; i < times.length; i += 1) assert.ok(Date.parse(times[i]) - Date.parse(times[i - 1]) >= MIN_PAUSE_MS, 'two seconds apart');
  for (const e of part) {
    const p = harvardPages.find((x) => x.url === e.url);
    const r = p.readings.find((x) => x.read === '2026-12-29');
    assert.equal(e.http, '301 then 200');
    assert.equal(e.final_url, r.finalUrl);
    assert.equal(e.sha256, r.sha256);
    assert.equal(e.text_sha256, r.textSha256);
    assert.equal(e.bytes, r.bytes);
    assert.equal(e.bytes_identical, true);
    assert.equal(e.difference, 'unchanged');
    assert.match(e.saved_to, /^out\//);
  }
  assert.match(kept.about, /03:13 to 05:06 UTC on 30 December 2026/);
  assert.match(kept.about, /names under “out\/” name working files that are not kept/);
  assert.match(kept.method, /A further run started 2026-12-30T05:05:10Z with scripts\/harvard-pages-watch\.mjs/);
  assert.match(kept.method, /six requests, each once, at least 2 seconds apart/);
  assert.match(kept.method, /HarvardPublicRecordProject-PageWatch\/1\.0/);
  assert.match(kept.method, /these addresses had been requested earlier the same day/);
  // The span the file gives covers every time in it.
  const all = Object.values(kept.parts).flat().flatMap((e) => [e.read_at_utc, e.final_read_at_utc]).filter((t) => /^\d{4}-/.test(t ?? '')).map((t) => Date.parse(t));
  assert.ok(Math.min(...all) >= Date.parse('2026-12-30T03:13:00Z') && Math.max(...all) <= Date.parse('2026-12-30T05:06:00Z'));
});

test('watch data: every returned page carries a text hash, no refusal does, and the page prints none of them', async () => {
  const { harvardPages } = await import('../src/data/harvard-pages.ts');
  let n = 0;
  for (const p of harvardPages) {
    for (const r of p.readings) {
      if (r.textSha256 === undefined) continue;
      n += 1;
      assert.match(r.textSha256, /^[0-9a-f]{64}$/, p.url);
      assert.ok(r.sha256, `${p.url}: a text hash without a hash of the bytes`);
      assert.notEqual(r.textSha256, r.sha256, p.url);
    }
    const last = p.readings[0];
    // A PDF has no visible text for the script to hash (see PageReading.textSha256).
    const isPdf = new URL(last.finalUrl ?? p.url).pathname.toLowerCase().endsWith('.pdf');
    if (/returned the page$/.test(last.answer) && !isPdf) assert.ok(last.textSha256, `${p.url}: the latest reading has no text hash for the watch to compare with`);
  }
  assert.ok(n > 0);
  assert.doesNotMatch(read('src/pages/harvard-pages.astro'), /textSha256/);
});

test('watch script: with a stand-in for curl, a cut-off transfer is saved nowhere, a whole one is saved once, and a used folder stops the next run before a request', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'harvard-watch-test-'));
  try {
    // A program named curl that touches no network: it writes what the script asked for and logs how it was called.
    const bin = join(tmp, 'bin');
    mkdirSync(bin);
    writeFileSync(join(bin, 'curl'), `#!${process.execPath}
const fs = require('node:fs');
const a = process.argv.slice(2);
fs.appendFileSync(process.env.FAKE_CURL_LOG, JSON.stringify(a) + '\\n');
const page = fs.readFileSync(process.env.FAKE_CURL_PAGE);
fs.writeFileSync(a[a.indexOf('-D') + 1], 'HTTP/2 200\\r\\ncontent-type: text/html; charset=UTF-8\\r\\n\\r\\n');
if (process.env.FAKE_CURL_MODE === 'cut') {
  fs.writeFileSync(a[a.indexOf('-o') + 1], page.subarray(0, 26));
  process.stdout.write('200 000');
  process.stderr.write('curl: (18) transfer closed with 974 bytes remaining\\n');
  process.exit(18);
}
fs.writeFileSync(a[a.indexOf('-o') + 1], page);
process.stdout.write('200 000');
`, { mode: 0o755 });
    const log = join(tmp, 'log');
    const run = (mode, ...args) => spawnSync(process.execPath, [script, '--limit', '1', ...args], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, FAKE_CURL_LOG: log, FAKE_CURL_MODE: mode, FAKE_CURL_PAGE: fileURLToPath(new URL('./fixtures/harvard-watch/page-week52.html', import.meta.url)) },
    });
    const calls = () => readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));

    const cutOut = join(tmp, 'cut');
    const cut = run('cut', '--out', cutOut);
    assert.equal(cut.status, 0, cut.stderr);
    assert.equal(calls().length, 1, 'one request, not made again');
    assert.equal(calls()[0][0], '-q');
    assert.match(cut.stdout, /\[not reached\] https:\/\//);
    assert.match(cut.stdout, /did not arrive whole \(HTTP 200, then: transfer closed with 974 bytes remaining\)/);
    assert.doesNotMatch(cut.stdout, /saved copy:|visible text:/);
    const cutRun = JSON.parse(readFileSync(join(cutOut, 'run.json'), 'utf8'));
    assert.equal(cutRun.results[0].sha256, undefined);
    assert.equal(cutRun.results[0].saved_as, '');
    assert.equal(cutRun.results[0].outcome, 'not reached');
    assert.ok(cutRun.not_requested.length >= 4);
    assert.match(cut.stdout, /Addresses not requested: \d+\.\n {2}https:\/\/ogc\.harvard\.edu\//);

    const okOut = join(tmp, 'ok');
    const whole = run('ok', '--out', okOut);
    assert.equal(whole.status, 0, whole.stderr);
    assert.equal(calls().length, 2);
    const okRun = JSON.parse(readFileSync(join(okOut, 'run.json'), 'utf8'));
    assert.equal(okRun.results[0].sha256, sha256(wk52));
    assert.equal(okRun.results[0].textSha256, textHash(wk52));
    assert.equal(sha256(readFileSync(join(okOut, okRun.results[0].saved_as))), sha256(wk52));
    assert.equal(readFileSync(join(okOut, okRun.results[0].saved_as.replace(/\.html$/, '.txt')), 'utf8'), visibleLines(wk52).join('\n') + '\n');
    assert.match(whole.stdout, /src\/data\/harvard-pages\.ts was not edited\./);

    // The folder of that run is not written over: the next run into it stops before curl is called.
    const before = readFileSync(join(okOut, 'report.txt'), 'utf8');
    const again = run('cut', '--out', okOut);
    assert.equal(again.status, 1);
    assert.match(again.stderr, /--out already holds files/);
    assert.equal(run('cut', '--out', join(okOut, 'next'), '--previous', okOut).status, 1);
    assert.equal(calls().length, 2, 'no request was made');
    assert.equal(readFileSync(join(okOut, 'report.txt'), 'utf8'), before);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
