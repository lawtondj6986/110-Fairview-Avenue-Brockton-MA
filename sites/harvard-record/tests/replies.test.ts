import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { named } from '../src/data/named.ts';
import { noReplyLine, replyKindLabels } from '../src/lib/replies.ts';

const text = (n: (typeof named)[number]) => [n.why, n.recordSays, n.recordMore, n.recordDoesNotSay, n.response].filter(Boolean).join(' ');

test('replies: every entry of the named index carries the field, set by hand', () => {
  for (const n of named) assert.ok(Array.isArray(n.replies), `${n.name}: no replies field`);
});

test('replies: a quotation stands word for word in the entry, dates are ISO and run oldest first', () => {
  for (const n of named) {
    for (const r of n.replies) {
      assert.ok(r.kind in replyKindLabels, `${n.name}: ${r.kind}`);
      assert.ok(r.in, `${n.name}: a reply with no outlet`);
      if (r.quote) assert.ok(text(n).includes(r.quote), `${n.name}: not in the entry: ${r.quote}`);
      if (r.kind === 'declined') assert.equal(r.quote, undefined, `${n.name}: a refusal carries no quotation`);
      if (r.on) assert.match(r.on, /^\d{4}(-\d{2}(-\d{2})?)?$/, n.name);
    }
    const dates = n.replies.map((r) => r.on ?? '').filter(Boolean);
    for (let i = 1; i < dates.length; i++) {
      const len = Math.min(dates[i - 1].length, dates[i].length);
      assert.ok(dates[i - 1].slice(0, len) <= dates[i].slice(0, len), `${n.name}: ${dates[i - 1]} before ${dates[i]}`);
    }
  }
});

test('replies: a refusal is listed only where the entry says that the person declined or refused, and never for a non-reply', () => {
  for (const n of named) {
    const declined = n.replies.some((r) => r.kind === 'declined');
    // A court that declined to hear an appeal is not the person declining. Hillary Clinton’s campaign declined to
    // comment in 2015 for an article that does not concern Epstein; the entry gives it and the list leaves it out.
    const says = /(?<!Court )\bdeclined\b|refused to answer/.test(n.response ?? '');
    if (declined) assert.ok(says, `${n.name}: listed as declining, and the entry does not say so`);
    if (says && !declined) assert.equal(n.name, 'Hillary Clinton', `${n.name}: the entry records a refusal that is not listed`);
  }
});

test('replies: an entry that prints “none found” or no line about a response lists none of its own', () => {
  for (const n of named) {
    if (n.responseSearched) assert.equal(n.replies.length, 0, n.name);
    assert.ok(n.replies.length > 0 || noReplyLine(n).length > 0, n.name);
  }
  assert.match(noReplyLine({ role: 'staff', responseSearched: '2026-12-28' }), /^None found in the sources read, which were searched for one on 28 December 2026\.$/);
  assert.match(noReplyLine({ role: 'source', noResponseLine: 'official-role' }), /^Not looked for/);
});

test('replies: a death on the page is stated in the entry', () => {
  for (const n of named) {
    const said = text(n).match(/\bdied(?: in(?: \w+)?)? (\d{4})\b/i);
    if (n.died) assert.equal(Number(said?.[1]), n.died, n.name);
    else if (n.role !== 'subject') assert.equal(said, null, `${n.name}: the entry gives a death, and “died” is not set`);
  }
});

test('replies: the page gives no count of replies or refusals and says that silence shows nothing', () => {
  const page = readFileSync(new URL('../src/pages/responses.astro', import.meta.url), 'utf8');
  assert.match(page, /Silence is not evidence of anything/);
  assert.doesNotMatch(page, /\{[^}]*filter\([^}]*kind[^}]*\.length/);
});
