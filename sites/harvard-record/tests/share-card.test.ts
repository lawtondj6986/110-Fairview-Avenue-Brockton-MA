import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sources } from '../src/data/sources.ts';
import { claims } from '../src/data/claims.ts';
import * as research from '../src/data/research.ts';

// The card's figures are typed by hand. When this fails: put the new figures in scripts/og-card.html and render
// public/og.png from it again at 1200 by 630. The test reads the template; it cannot read the picture.
test('the share card’s template carries the current counts', () => {
  const text = readFileSync(new URL('../scripts/og-card.html', import.meta.url), 'utf8').replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
  const pairs = JSON.stringify(research).match(/"pairsChecked":(\d+)/)?.[1];
  for (const n of [Object.keys(sources).length, claims.length, Number(pairs)]) assert.ok(text.includes(n.toLocaleString('en-US')), `the card does not carry ${n}`);
});
