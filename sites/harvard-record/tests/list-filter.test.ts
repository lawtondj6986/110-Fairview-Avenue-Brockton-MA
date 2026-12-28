import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fold, holds } from '../src/scripts/list-filter.ts';
import { searchFold } from '../src/scripts/search-words.ts';

const folded = (s: string) => searchFold(fold(s));

test('a word of three letters or fewer counts only at the start of a word', () => {
  assert.equal(holds(folded('the House committee'), 'mit'), false);
  assert.equal(holds(folded('MIT’s news release'), 'mit'), true);
  assert.equal(holds(folded('a committee at M.I.T.'), 'mit'), true);
  assert.equal(holds(folded('(US Virgin Islands)'), 'us'), true);
  assert.equal(holds(folded('row F-15'), 'f-1'), true);
});

test('a longer word is still found inside another, so that part of a name finds the name', () => {
  assert.equal(holds(folded('Mossavar-Rahmani'), 'rahm'), true);
  assert.equal(holds(folded('Goldfarb'), 'farb'), true);
});
