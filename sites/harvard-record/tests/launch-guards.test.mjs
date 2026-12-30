/**
 * Faults found in the audit of 30 December 2026 that live in a source file and not in the built pages, each held
 * here so that it cannot come back unnoticed. The built pages are held by scripts/check-dist.mjs and the browser
 * behaviour by scripts/smoke.mjs.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(root + p, 'utf8');

test('nav.js follows the window across the breakpoint, and is safe to load twice', () => {
  const js = read('public/nav.js');
  // Loaded narrow and then widened, the section list has no button; it must be opened by the script.
  assert.match(js, /matchMedia\('\(max-width: 61\.99rem\)'\)/);
  assert.match(js, /addEventListener\('change'/, 'listens for the window crossing the breakpoint');
  assert.match(js, /if \(!window\.navWatch\)/, 'the layout loads the file twice; the listener is added once');
  assert.match(js, /\.open = !e\.matches/);
  // The same breakpoint as the stylesheet that hides the button on a wide screen.
  assert.match(read('src/styles/global.css'), /61\.99rem/);
  // Served under script-src 'self' with no inline script: the file may use no eval or inline handler.
  assert.doesNotMatch(js, /\beval\(|new Function|innerHTML/);
});

test('the search page speaks its count once: the visible line is not a live region', () => {
  const page = read('src/pages/search.astro');
  const status = page.match(/<p id="status"[^>]*>/)?.[0] ?? '';
  assert.ok(status, 'the visible status line');
  assert.doesNotMatch(status, /role=|aria-live/, 'the line rewritten on every keystroke is not read aloud each time');
  assert.match(page, /<p id="status-live" class="visually-hidden" role="status"><\/p>/);
  assert.equal((page.match(/role="status"|aria-live=/g) ?? []).length, 1, 'one live region on the page');
  assert.match(page, /aria-describedby="status sr-keys"/);
  const js = read('src/scripts/search.ts');
  assert.match(js, /getElementById\('status-live'\)/);
  const wait = Number(js.match(/live\.textContent = status\.textContent; \}, (\d+)\)/)?.[1]);
  assert.ok(wait >= 400 && wait <= 1500, `the hidden line is written ${wait} ms after typing stops`);
});

test('a live region is never display:none while it waits for its first words', () => {
  // A region that enters the accessibility tree in the same step as its text is not reliably announced.
  const live = new Set();
  const walk = (dir) => readdirSync(root + dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  for (const f of walk('src').filter((f) => /\.(astro|ts)$/.test(f)))
    for (const m of read(f).matchAll(/<[a-z]+\b[^>]*\bclass="([^"{]+)"[^>]*\b(?:aria-live=|role="status")/g)) for (const c of m[1].split(/\s+/)) live.add(c);
  assert.ok(live.has('tl-count'), 'the timeline count is a live region');
  for (const f of readdirSync(root + 'src/styles').filter((f) => f.endsWith('.css'))) {
    for (const m of read(`src/styles/${f}`).matchAll(/([^{}]*):empty\s*\{([^}]*)\}/g)) {
      const hit = [...live].find((c) => new RegExp(`\\.${c}\\b`).test(m[1]));
      if (hit) assert.doesNotMatch(m[2], /display:\s*none/, `${f}: .${hit}:empty hides a live region before it speaks`);
    }
  }
});

test('the bars that stay at the top let go in a window 512px high (1280 by 1024 at 200%)', () => {
  for (const [file, rule] of [['src/styles/index-pages.css', /@media \(max-height: (\d+)rem\) \{ \.lbar \{ position: static; \} \}/], ['src/styles/global.css', /@media \(max-height: (\d+)rem\) and \(max-width: 61\.99rem\) \{ \.js \.toc \{ position: static; \} \}/]]) {
    const rem = Number(read(file).match(rule)?.[1]);
    assert.ok(rem * 16 >= 512, `${file}: the bar is still sticky at 512px of height (threshold ${rem}rem)`);
    assert.ok(rem * 16 < 768, `${file}: the bar must stay sticky on a 1366 by 768 laptop`);
  }
});

test('the privacy page does not say the site has no forms', () => {
  const page = read('src/pages/privacy.astro');
  // The tools, the list filters and the search box are forms. What the site does not have is a form that asks who you are.
  assert.doesNotMatch(page, /No accounts, forms\b/);
  assert.match(page, /No accounts, sign-up forms or newsletters\./);
});

test('no file of the project names a folder on the machine that wrote it', () => {
  const skip = /^(node_modules|dist|\.astro|docs\/archive|docs\/review-pack\.html)/;
  const walk = (dir) => readdirSync(root + dir, { withFileTypes: true }).flatMap((e) => {
    const p = dir ? `${dir}/${e.name}` : e.name;
    return skip.test(p) ? [] : e.isDirectory() ? walk(p) : [p];
  });
  const self = 'tests/launch-guards.test.mjs';
  for (const f of walk('').filter((f) => f !== self && /\.(html|css|mjs|ts|astro|js|json|md|py|txt|svg|xml)$/.test(f))) {
    assert.doesNotMatch(read(f), /file:\/\/\/|\/home\/[a-z]+\/|\/Users\/[A-Za-z]+\/|[A-Z]:\\Users\\/, `${f} carries a local path`);
  }
  // The share-card templates are opened from scripts/, and find the typefaces from there.
  for (const f of ['scripts/og-card.html', 'scripts/og-card-neutral.html']) assert.equal((read(f).match(/url\('\.\.\/node_modules\/@fontsource-variable\//g) ?? []).length, 2, f);
});
