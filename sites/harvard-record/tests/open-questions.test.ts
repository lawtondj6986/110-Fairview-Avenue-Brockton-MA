import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openQuestions } from '../src/data/open-questions.ts';
import { claims } from '../src/data/claims.ts';
import { sources } from '../src/data/sources.ts';
import { named } from '../src/data/named.ts';

const byId = new Map(claims.map((c) => [c.id, c]));

test('open questions: between 12 and 20, each with its own anchor and ending in a question mark', () => {
  assert.ok(openQuestions.length >= 12 && openQuestions.length <= 20, String(openQuestions.length));
  assert.equal(new Set(openQuestions.map((q) => q.id)).size, openQuestions.length);
  for (const q of openQuestions) {
    assert.match(q.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.match(q.question, /^[A-Z].*\?$/, q.id);
    for (const t of [q.say, q.why, q.settle, q.reply ?? 'x.']) assert.match(t, /[.!][”’]?$/, `${q.id}: ${t.slice(-40)}`);
  }
});

test('open questions: every row exists and is checked, and every source exists, was read and stands behind one of the rows', () => {
  for (const q of openQuestions) {
    assert.ok(q.rows.length > 0 && q.sources.length > 0, q.id);
    assert.equal(new Set(q.rows).size, q.rows.length, q.id);
    for (const id of q.rows) assert.ok(byId.get(id)?.checked, `${q.id}: row ${id} does not exist or is not checked`);
    const cited = new Set(q.rows.flatMap((id) => byId.get(id)!.sources));
    for (const id of [...q.sources, ...(q.replySources ?? []), ...q.whySources]) {
      assert.ok(sources[id]?.checked, `${q.id}: source ${id}`);
      assert.ok(cited.has(id), `${q.id}: ${id} is behind none of the rows listed`);
    }
  }
});

test('open questions: a quotation is one that the rows listed, or a response in the index of names, already carry', () => {
  const responses = named.map((n) => n.response ?? '').join(' ');
  for (const q of openQuestions) {
    const rows = q.rows.map((id) => `${byId.get(id)!.claim} ${byId.get(id)!.caveat ?? ''}`).join(' ') + ` ${responses}`;
    for (const t of [q.say, q.reply ?? '', q.why]) {
      for (const [, quote] of t.matchAll(/“([^”]+)”/g)) assert.ok(rows.includes(quote.replace(/[.,]$/, '')), `${q.id}: not in its rows: ${quote}`);
    }
  }
});

test('open questions: a reply names its sources unless it says that none is recorded, and so does every reason', () => {
  const page = readFileSync(new URL('../src/pages/open-questions.astro', import.meta.url), 'utf8');
  for (const list of ['q.sources', 'q.replySources?', 'q.whySources']) assert.ok(page.includes(`{${list}.map((id) => <Cite id={id} />)}`), list);
  for (const q of openQuestions) {
    assert.ok(q.whySources.length > 0, `${q.id}: whySources`);
    if (q.reply && !q.reply.startsWith('The sources read record no ')) assert.ok(q.replySources?.length, `${q.id}: a reply with no source`);
    if (!q.reply) assert.equal(q.replySources, undefined, q.id);
    for (const l of [q.sources, q.replySources ?? [], q.whySources]) assert.equal(new Set(l).size, l.length, `${q.id}: a source twice`);
  }
});

test('open questions: no loaded words', () => {
  for (const q of openQuestions) assert.doesNotMatch(`${q.question} ${q.say} ${q.why} ${q.settle}`, /\b(secret|cover[- ]?up|conceal|hidden|hiding|suspicious|failed to|refuses? to|really|allegedly|linked to|tied to|connected to|reveal)/i, q.id);
});
