import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { relate, plainText, sharedTerms, pairKey } from '../src/lib/related.ts';
import { relatedDeny, relatedAllow } from '../src/data/related-pairs.ts';
import { loadCollection } from '../scripts/lib/frontmatter.mjs';

const T = (id: string, term: string) => ({ id, term, short: `Definition of ${term}.`, aliases: [] as string[] });
const glossary = [T('capacity-rating', 'Capacity rating'), T('gift-agreement', 'Gift agreement'), T('title-ix', 'Title IX'), T('clery-act', 'Clery Act'), T('annual-security-report', 'Annual security report'), T('donor-database', 'Donor database')];

test('related: pages that share two glossary terms list each other, the rarer the terms the closer', () => {
  const docs = [
    { key: 'guides/ratings', text: 'A capacity rating sits in the donor database. A gift agreement comes later.' },
    { key: 'guides/gifts', text: 'How a gift agreement is written, and what the donor database records.' },
    { key: 'law/clery', text: 'The Clery Act requires an annual security report.' },
    { key: 'law/title-ix', text: 'Title IX and the Clery Act overlap. See the [annual security report](/glossary/annual-security-report/).' },
    { key: 'guides/safety', text: 'Read the annual security report first, then ask about Title IX.' },
  ];
  const r = relate(docs, glossary, { perPage: 2 });
  assert.deepEqual(r.terms.get('guides/ratings'), ['capacity-rating', 'donor-database', 'gift-agreement']);
  assert.deepEqual(r.related.get('guides/ratings'), ['guides/gifts']);
  assert.deepEqual(r.related.get('guides/gifts'), ['guides/ratings']);
  assert.ok(r.related.get('law/clery')!.includes('law/title-ix'));
  assert.deepEqual(sharedTerms(r, 'law/clery', 'law/title-ix'), ['clery-act', 'annual-security-report']);
  assert.deepEqual(r.usedIn.get('clery-act'), ['law/clery', 'law/title-ix']);
  assert.deepEqual(r.usedIn.get('annual-security-report'), ['guides/safety', 'law/clery', 'law/title-ix']);
  for (const [key, list] of r.related) assert.ok(!list.includes(key), 'a page does not list itself');
  // The same input gives the same lists.
  assert.deepEqual([...relate([...docs].reverse(), glossary, { perPage: 2 }).related], [...r.related]);
});

test('related: one shared term is not enough, shared words count for nothing, and a page with no good neighbour has no list', () => {
  const docs = [
    { key: 'law/a', text: 'Territorial economic development incentives reduce income taxation for qualifying companies.' },
    { key: 'law/b', text: 'A charity is exempt from income taxation if it qualifies; economic benefit to insiders is barred.' },
    { key: 'law/c', text: 'The Clery Act requires an annual security report.' },
    { key: 'law/d', text: 'Title IX and the Clery Act.' },
    { key: 'law/e', text: 'An annual security report and a Title IX coordinator.' },
  ];
  const r = relate(docs, glossary);
  // law/a and law/b use no glossary term: the words they share do not pair them.
  assert.deepEqual(r.related.get('law/a'), []);
  assert.deepEqual(r.related.get('law/b'), []);
  // law/c shares one term with law/d and one with law/e: neither is listed, and nothing is added to make up a number.
  for (const d of docs) assert.deepEqual(r.related.get(d.key), [], `${d.key} has no list`);
  assert.equal(plainText('See [the rule](/law/x/) and **this** [@src-1, p. 2].').replace(/\s+/g, ' ').trim(), 'See the rule and this .');
});

test('related: a common term does not count, a denied pair is never listed, and a pair given by hand is', () => {
  const docs = [
    { key: 'law/c', text: 'The Clery Act requires an annual security report.' },
    { key: 'law/d', text: 'Title IX, the Clery Act and the annual security report.' },
    { key: 'law/e', text: 'An annual security report under the Clery Act, and a donor database.' },
    { key: 'guides/f', text: 'A gift agreement and a donor database.' },
  ];
  const all = relate(docs, glossary);
  assert.deepEqual(all.related.get('law/c'), ['law/d', 'law/e']);
  // With "Clery Act" treated as common (used by more than two pages), only one term is left to share.
  const strict = relate(docs, glossary, { commonOver: 2 });
  assert.deepEqual([...strict.common].sort(), ['annual-security-report', 'clery-act']);
  for (const d of docs) assert.deepEqual(strict.related.get(d.key), []);
  // The deny list applies in both directions, whichever way round the pair is written.
  const denied = relate(docs, glossary, { deny: [['law/d', 'law/c']] });
  assert.deepEqual(denied.related.get('law/c'), ['law/e']);
  assert.deepEqual(denied.related.get('law/d'), ['law/e']);
  // A pair given by hand is listed first, in both directions, though the pages share one term only.
  const byHand = relate(docs, glossary, { allow: [['guides/f', 'law/e']] });
  assert.deepEqual(byHand.related.get('guides/f'), ['law/e']);
  assert.equal(byHand.related.get('law/e')![0], 'guides/f');
  // Denying wins over allowing.
  assert.deepEqual(relate(docs, glossary, { allow: [['guides/f', 'law/e']], deny: [['law/e', 'guides/f']] }).related.get('guides/f'), []);
});

test('related, on the site’s content: no denied pair is listed, and every listed pair shares two uncommon glossary terms or is given by hand', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const terms = loadCollection(root, 'glossary').map((e: any) => ({ id: e.slug, term: e.data.term, short: e.data.short ?? '', aliases: e.data.aliases ?? [] }));
  const docs = [
    ...loadCollection(root, 'law').map((e: any) => ({ key: `law/${e.slug}`, text: `${e.data.title}. ${e.data.short} ${e.body}` })),
    ...loadCollection(root, 'guides').map((e: any) => ({ key: `guides/${e.slug}`, text: `${e.data.title}. ${e.data.description} ${e.body}` })),
  ];
  assert.ok(docs.length > 100 && terms.length > 300);
  const keys = new Set(docs.map((d) => d.key));
  // The hand-kept lists name real pages, hold no pair twice, and do not contradict each other.
  const deny = new Set<string>();
  for (const [a, b] of relatedDeny) {
    assert.ok(keys.has(a) && keys.has(b) && a !== b, `deny list: ${a} and ${b} are two pages of the site`);
    assert.ok(!deny.has(pairKey(a, b)), `deny list: ${a} and ${b} are listed once`);
    deny.add(pairKey(a, b));
  }
  assert.ok(deny.size >= 50, 'the deny list holds the pairs found on 28 December 2026');
  const allow = new Set<string>();
  for (const [a, b] of relatedAllow) {
    assert.ok(keys.has(a) && keys.has(b) && a !== b, `allow list: ${a} and ${b} are two pages of the site`);
    assert.ok(!deny.has(pairKey(a, b)), `${a} and ${b} are not both allowed and denied`);
    allow.add(pairKey(a, b));
  }
  const r = relate(docs, terms, { deny: relatedDeny, allow: relatedAllow });
  assert.ok(r.common.size > 0 && r.common.size < 25, 'a few terms are common, most are not');
  let listed = 0;
  for (const d of docs) {
    const list = r.related.get(d.key)!;
    assert.ok(list.length <= 4, `${d.key} lists ${list.length}`);
    assert.equal(new Set(list).size, list.length);
    for (const k of list) {
      assert.ok(keys.has(k) && k !== d.key);
      assert.ok(!deny.has(pairKey(d.key, k)), `${d.key} lists ${k}, a denied pair`);
      assert.ok(allow.has(pairKey(d.key, k)) || sharedTerms(r, d.key, k).length >= 2, `${d.key} lists ${k} without two uncommon shared terms`);
      listed++;
    }
  }
  // Without the deny list the mechanism would still list some of the denied pairs: the list is doing work.
  const bare = relate(docs, terms);
  assert.ok(relatedDeny.some(([a, b]) => bare.related.get(a)!.includes(b) || bare.related.get(b)!.includes(a)));
  // The lists are conservative, not empty: most pages still have one.
  assert.ok(listed > 150 && docs.filter((d) => r.related.get(d.key)!.length > 0).length > docs.length / 2);
  // The pairings a reader found misleading on this site in particular.
  assert.ok(!r.related.get('law/territorial-tax-incentive-programs')!.includes('law/sorna-sex-offender-registration'));
  assert.ok(!r.related.get('law/sorna-sex-offender-registration')!.includes('law/territorial-tax-incentive-programs'));
  assert.ok(!r.related.get('guides/primer-faculty-discipline')!.includes('law/phs-research-misconduct-policy'));
  assert.ok(!r.related.get('guides/template-correction-request')!.includes('guides/method-finding-court-records'));
});
