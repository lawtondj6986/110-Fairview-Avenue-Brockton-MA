import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const css = readFileSync(new URL('src/styles/fonts.css', root), 'utf8');
const layout = readFileSync(new URL('src/layouts/Base.astro', root), 'utf8');
const script = readFileSync(new URL('scripts/subset-fonts.py', root), 'utf8');
const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => ({
  family: m[1].match(/font-family:\s*'([^']+)'/)?.[1],
  src: m[1].match(/url\('([^']+)'\)/)?.[1] ?? '',
  range: m[1].match(/unicode-range:\s*([^;]+);/)?.[1] ?? '',
  display: m[1].match(/font-display:\s*(\w+)/)?.[1],
  weight: m[1].match(/font-weight:\s*([^;]+);/)?.[1].trim(),
}));
const files = { 'Source Serif 4 Variable': 'source-serif-4-first-screen.woff2', 'Inter Variable': 'inter-first-screen.woff2' };

test('fonts: each typeface ends with its first-screen subset, and only the subsets are preloaded', () => {
  for (const [family, file] of Object.entries(files)) {
    const mine = faces.filter((f) => f.family === family);
    assert.equal(mine.length, 3, `${family}: Latin Extended, Latin and the first-screen subset`);
    // Where two rules cover a character the later one is used, so the subset must be declared last.
    assert.ok(mine.at(-1).src.endsWith(`assets/fonts/${file}`), `${family}: the subset is the last rule`);
    assert.match(mine.at(-2).src, /-latin-wght-normal\.woff2$/, `${family}: the full Latin file stays declared, for characters the subset lacks`);
    for (const f of mine) assert.equal(f.display, 'swap', `${family}: text is shown in the fallback face while a font loads`);
    // Chromium falls through from the subset to the full file only when the rules agree on everything but
    // src and unicode-range. With another weight range a character the subset lacks is drawn in a system font.
    assert.equal(new Set(mine.map((f) => f.weight)).size, 1, `${family}: the three rules declare one font-weight range (${mine.map((f) => f.weight).join(' / ')})`);
    assert.ok(layout.includes(`'../assets/fonts/${file}?url'`), `the layout preloads ${file}`);
    const size = statSync(new URL(`src/assets/fonts/${file}`, root)).size;
    assert.ok(size > 10_000 && size < 34_000, `${file} is ${size} bytes; a first-screen subset is about 23 to 29 KB`);
  }
  assert.equal((layout.match(/rel="preload"[^>]*as="font"/g) ?? []).length, 2, 'two font preloads, no more');
  assert.doesNotMatch(layout, /latin-wght-normal\.woff2\?url/, 'the full Latin files are not preloaded');
});

test('fonts: the subset rules cover the same characters, and those are the ones the script asks for', () => {
  const ranges = Object.values(files).map((file) => faces.find((f) => f.src.endsWith(file)).range.replace(/\s/g, ''));
  assert.equal(ranges[0], ranges[1]);
  const has = (cp) => ranges[0].split(',').some((r) => {
    const [a, b = a] = r.replace('U+', '').split('-').map((h) => parseInt(h, 16));
    return cp >= a && cp <= b;
  });
  // Printable ASCII and the punctuation the site's prose is written with.
  for (let cp = 0x20; cp < 0x7f; cp++) assert.ok(has(cp), `U+${cp.toString(16)}`);
  for (const ch of '’‘“”–…·§×é↑') assert.ok(has(ch.codePointAt(0)), `${ch} is in the first-screen subset`);
  // The rule must not claim a character the file does not hold: these are requested by the script but are
  // not in the typefaces' Latin files, so the script leaves them out and so must the rule.
  for (const cp of [0x2010, 0x2011]) assert.ok(!has(cp), `U+${cp.toString(16)} is not in the subset files`);
  assert.match(script, /WEIGHTS = \(400, 700\)/);
  for (const m of readFileSync(new URL('src/styles/global.css', root), 'utf8').matchAll(/font-weight:\s*(\d+)/g)) {
    assert.ok(+m[1] >= 400 && +m[1] <= 700, `font-weight ${m[1]} is outside the subset's 400 to 700`);
  }
});
