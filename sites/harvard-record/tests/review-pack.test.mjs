import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extract, prepare, PAGES } from '../scripts/review-pack.mjs';
import { draftLetter } from '../scripts/right-of-reply.mjs';
import { named } from '../src/data/named.ts';
import { claims } from '../src/data/claims.ts';

test('extract pulls the title, lede, article and references out of a built page', () => {
  const html = '<h1 class="x">The <em>title</em></h1><p class="lede">Lede text.</p><article class="prose"><p>Body.</p></article><section class="refs prose" aria-labelledby="references"><ol><li id="ref-1">Ref</li></ol></section>';
  const r = extract(html);
  assert.equal(r.title, 'The title');
  assert.equal(r.lede, 'Lede text.');
  assert.equal(r.article, '<p>Body.</p>');
  assert.match(r.refs, /id="ref-1"/);
});

test('prepare prefixes ids and in-page links so pages can share one file', () => {
  const out = prepare('<h2 id="summary">S</h2><p>Text<sup class="cite"><a href="#ref-1" id="cite-1-1">1</a></sup></p>', 'PED');
  assert.match(out, /<h2 id="PED-summary">/);
  assert.match(out, /href="#PED-ref-1" id="PED-cite-1-1"/);
});

test('prepare numbers paragraphs, list items and table rows in order', () => {
  const out = prepare('<p>One</p><ul><li>Two</li></ul><table><tr><td>Three</td></tr></table>', 'X');
  assert.deepEqual([...out.matchAll(/data-n="([^"]+)"/g)].map((m) => m[1]), ['X ¶1', 'X ¶2', 'X ¶3']);
});

test('prepare removes scripts, forms and buttons and turns site links into text', () => {
  const out = prepare('<p>See <a class="term" href="/glossary/x/" title="t">the term</a>.</p><script>alert(1)</script><form><input></form><button>Go</button>', 'X');
  assert.doesNotMatch(out, /<script|<form|<button|href="\//);
  assert.match(out, /<span class="xref">the term<\/span>/);
});

test('prepare keeps external links so a reviewer can open sources', () => {
  const out = prepare('<p><a href="https://example.org/doc">Source</a></p>', 'X');
  assert.match(out, /href="https:\/\/example\.org\/doc"/);
});

test('the review pack covers every page that the claim ledger points at', () => {
  const inPack = new Set(PAGES.map(([, path]) => path));
  for (const c of claims) assert.ok(inPack.has(c.page), `${c.id}: ${c.page} is not in the review pack`);
  for (const p of ['/named/', '/ledger/', '/briefing/', '/about/']) assert.ok(inPack.has(p), `${p} missing from the review pack`);
  assert.equal(new Set(PAGES.map(([code]) => code)).size, PAGES.length, 'page codes must be unique');
});

test('every right-of-reply draft quotes each of its ledger claims and says it is a draft', () => {
  const byId = new Map(claims.map((c) => [c.id, c]));
  for (const n of named) {
    const letter = draftLetter(n);
    assert.match(letter, /DRAFT generated/, n.name);
    assert.ok(letter.includes(n.recordDoesNotSay), `${n.name}: letter omits what the record does not say`);
    for (const id of n.claims) assert.ok(letter.includes(byId.get(id).claim), `${n.name}: letter omits claim ${id}`);
    if (n.response) assert.ok(letter.includes(n.response), `${n.name}: letter omits the recorded response`);
  }
});

test('right-of-reply drafts warn against sending while statements are unverified', () => {
  const letters = named.map((n) => draftLetter(n));
  // Every draft either says all its sources are checked or carries the warning; never neither.
  for (const l of letters) assert.ok(/all sources checked/.test(l) !== /NOT YET VERIFIED\. Do not send\./.test(l));
  const letter = letters.find((l) => /NOT YET VERIFIED/.test(l)) ?? letters[0];
  assert.match(letter, /will not describe you as having\s+declined to comment/);
});

test('right-of-reply drafts describe the site as it is: online at a preview address, not unpublished', async () => {
  const { PREVIEW_URL, PREVIEW_ADDRESS } = await import('../scripts/right-of-reply.mjs');
  const { site } = await import('../src/config.ts');
  // Run without the flag or the environment variable, the script drafts for the preview address.
  if (!site.domainLive && !process.argv.includes('--domain-live') && !process.env.SITE_DOMAIN_LIVE) assert.equal(PREVIEW_URL, PREVIEW_ADDRESS);
  // The setting in src/config.ts decides by itself: once it is true, a run with no flag drafts for the domain.
  const { domainIsLive } = await import('../scripts/right-of-reply.mjs');
  assert.equal(domainIsLive([], {}, { domainLive: true }), true);
  assert.equal(domainIsLive([], {}, { domainLive: false }), false);
  assert.equal(domainIsLive(['--domain-live'], {}, { domainLive: false }), true);
  assert.equal(domainIsLive([], { SITE_DOMAIN_LIVE: '1' }, { domainLive: false }), true);
  assert.equal(typeof site.domainLive, 'boolean', 'src/config.ts says whether the domain is live');
  for (const n of named) {
    for (const domainLive of [false, true]) {
      const letter = draftLetter(n, { domainLive });
      assert.doesNotMatch(letter, /before it is published|before publication|not yet published/i, n.name);
      assert.match(letter, /printed beside the passages it\s+concerns/, n.name);
      assert.match(letter, /public update log/, n.name);
      assert.ok(letter.includes(`for ${site.publisher}`), `${n.name}: the publisher's name must come from src/config.ts`);
      // The letter makes no claim about who read or checked the site.
      assert.doesNotMatch(letter, /\b(reviewed|checked|read) by (a|an|our) (person|editor|lawyer|human)/i, n.name);
      if (!domainLive) {
        assert.match(letter, /online now at a preview address/, n.name);
        for (const p of n.pages) assert.ok(letter.includes(`${PREVIEW_ADDRESS}${p}`), `${n.name}: ${p} should be given at the address that can be opened today`);
        assert.ok(letter.includes(`ahead of its launch on its own domain, ${site.url}`), n.name);
        assert.ok(letter.includes(`${PREVIEW_ADDRESS}/about/#corrections`), n.name);
      } else {
        // Once the domain is live the letter gives the domain only and says nothing of a preview or a launch.
        for (const p of n.pages) assert.ok(letter.includes(`${site.url}${p}`), n.name);
        assert.ok(!letter.includes(PREVIEW_ADDRESS), `${n.name}: the preview address must not appear once the domain is live`);
        assert.doesNotMatch(letter, /preview address|ahead of its launch|After the launch/, n.name);
        assert.ok(letter.includes(`${site.url}/about/#corrections`), n.name);
      }
    }
  }
});

test('the switch to the domain is a setting, a flag or an environment variable, not an edit to the script', async () => {
  const { domainIsLive } = await import('../scripts/right-of-reply.mjs');
  // The setting is passed here, so that the test reads the same on either side of the day it is changed.
  const off = { domainLive: false };
  assert.equal(domainIsLive(['node', 'x'], {}, off), false);
  assert.equal(domainIsLive(['node', 'x', '--domain-live'], {}, off), true);
  for (const v of ['1', 'true', 'YES']) assert.equal(domainIsLive(['node', 'x'], { SITE_DOMAIN_LIVE: v }, off), true, v);
  for (const v of ['', '0', 'false', 'no']) assert.equal(domainIsLive(['node', 'x'], { SITE_DOMAIN_LIVE: v }, off), false, v);
  // No flag can say the domain is not live once the setting says it is.
  for (const v of ['', '0', 'false']) assert.equal(domainIsLive(['node', 'x'], { SITE_DOMAIN_LIVE: v }, { domainLive: true }), true, v);
});

test('a right-of-reply draft promises a contact address only when src/config.ts has one', async () => {
  const { site } = await import('../src/config.ts');
  for (const n of named) {
    const none = draftLetter(n, { correctionsEmail: '' });
    // No address: the letter asks for a reply to the address it came from, says the site prints none, and tells
    // whoever sends it why.
    assert.doesNotMatch(none, /You can reach me at/, n.name);
    assert.doesNotMatch(none, /mailto:|[\w.+-]+@[\w-]+\.[a-z]{2,}/i, `${n.name}: no e-mail address may appear in a letter when none is set`);
    assert.match(none, /Please reply to the address this letter was sent from\. The site does not print a contact address at\s+present\./, n.name);
    assert.match(none, /The site prints no contact address yet/, n.name);
    const withAddress = draftLetter(n, { correctionsEmail: 'reply@example.org' });
    assert.match(withAddress, /You can reach me at reply@example\.org\. The site's corrections policy is at /, n.name);
    assert.doesNotMatch(withAddress, /does not print a contact address|prints no contact address/, n.name);
    // The default is whatever src/config.ts holds today.
    assert.equal(draftLetter(n), draftLetter(n, { correctionsEmail: site.correctionsEmail }), n.name);
  }
});
