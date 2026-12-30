/**
 * vercel.json is read by the host at deploy time, and a file it cannot accept fails the production deployment.
 * These tests hold the file to the parts of Vercel's configuration that this site uses, pin the security
 * headers, and check that no two rules set the same header on the same address.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const config = JSON.parse(readFileSync(root + 'vercel.json', 'utf8'));

/** The security headers, exactly as they must be sent on every address. Change them here and in vercel.json together. */
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; style-src-elem 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'Cross-Origin-Opener-Policy': 'same-origin',
};

/**
 * A header rule's `source`, as a regular expression. Only the three forms this file uses are understood:
 * a literal path, a named segment (`:id`, one path segment) and the catch-all group `(.*)`.
 */
function toRegex(source) {
  assert.match(source, /^\/(?:[A-Za-z0-9._\/-]|:[a-z]+|\(\.\*\))*$/, `source "${source}" uses a pattern form this test does not know to be valid`);
  const body = source.replace(/[.]/g, '\\.').replace(/\(\\\.\*\)/g, '(.*)').replace(/:[a-z]+/g, '([^/]+)');
  return new RegExp(`^${body}$`);
}
const rules = config.headers.map((r) => ({ ...r, re: toRegex(r.source) }));
const headersFor = (path) => {
  const out = new Map();
  for (const r of rules) if (r.re.test(path)) for (const h of r.headers) out.set(h.key, [...(out.get(h.key) ?? []), h.value]);
  return out;
};
const one = (path, key) => { const v = headersFor(path).get(key); return v?.length === 1 ? v[0] : v; };

test('only known top-level settings, in the shapes Vercel accepts', () => {
  assert.deepEqual(Object.keys(config).sort(), ['headers', 'redirects', 'trailingSlash']);
  assert.equal(config.trailingSlash, true, 'must agree with trailingSlash: "always" in astro.config.mjs');
  assert.match(readFileSync(root + 'astro.config.mjs', 'utf8'), /trailingSlash:\s*'always'/);
  assert.ok(Array.isArray(config.headers) && config.headers.length <= 1024);
  for (const rule of config.headers) {
    assert.deepEqual(Object.keys(rule).sort(), ['headers', 'source']);
    assert.equal(typeof rule.source, 'string');
    assert.ok(rule.source.length <= 4096);
    assert.ok(Array.isArray(rule.headers) && rule.headers.length >= 1 && rule.headers.length <= 1024);
    for (const h of rule.headers) {
      assert.deepEqual(Object.keys(h).sort(), ['key', 'value']);
      assert.match(h.key, /^[A-Za-z0-9-]+$/);
      assert.equal(typeof h.value, 'string');
      assert.ok(h.value.length > 0 && h.value.length <= 4096 && !/[\r\n]/.test(h.value));
    }
  }
  assert.equal(new Set(config.headers.map((r) => r.source)).size, config.headers.length, 'two rules with the same source');
});

test('each redirect is a literal address that no page uses, sent for good to an address that exists', async () => {
  const { updates } = await import('../src/data/updates.ts');
  const { updateId } = await import('../src/lib/export.ts');
  const { sources } = await import('../src/data/sources.ts');
  const ids = new Set(updates.map((u, i) => updateId(u, i, updates.length)));
  assert.ok(Array.isArray(config.redirects) && config.redirects.length >= 1);
  assert.equal(new Set(config.redirects.map((r) => r.source)).size, config.redirects.length, 'two redirects from one address');
  // Two addresses a reader may type; each goes to the corrections policy on the About page.
  const toPolicy = ['/corrections/', '/contact/'];
  const about = readFileSync(new URL('../src/pages/about.astro', import.meta.url), 'utf8');
  for (const r of config.redirects) {
    assert.deepEqual(Object.keys(r).sort(), ['destination', 'permanent', 'source']);
    assert.equal(r.permanent, true);
    if (toPolicy.includes(r.source)) {
      assert.equal(r.destination, '/about/#corrections');
      assert.match(about, /id="corrections"/, 'the About page has the section the redirect names');
      const name = r.source.replace(/\//g, '');
      assert.ok(!existsSync(new URL(`../src/pages/${name}.astro`, import.meta.url)) && !existsSync(new URL(`../src/pages/${name}/`, import.meta.url)), `${r.source} is a page of the site`);
      continue;
    }
    // Otherwise the address of a removed source record, sent to the log entry that records the removal.
    const id = r.source.match(/^\/sources\/([a-z0-9-]+)\/$/)?.[1];
    assert.ok(id && !(id in sources), `${r.source} must be the address of a source record that no longer exists`);
    const entry = r.destination.match(/^\/updates\/#(\d{4}-\d{2}-\d{2}-\d+)$/)?.[1];
    assert.ok(entry && ids.has(entry), `${r.destination} is not an entry in the update log`);
  }
  for (const a of toPolicy) assert.ok(config.redirects.some((r) => r.source === a), `${a} has no redirect`);
});

test('the security headers are sent, unchanged, on every kind of address', () => {
  for (const path of ['/', '/ledger/', '/sources/harvard-2020-report/', '/claims.csv', '/search-index.json', '/_astro/x.Abc123.js', '/404.html', '/no-such-page'])
    for (const [key, value] of Object.entries(SECURITY)) assert.equal(one(path, key), value, `${key} on ${path}`);
});

test('no address gets the same header from two rules', () => {
  const sample = ['/', '/ledger/', '/sources/', '/sources/harvard-2020-report/', '/sources.json', '/sources.csv', '/sources.bib', '/claims.json', '/claims.csv', '/search-index.json', '/updates.xml', '/updates/', '/sitemap-index.xml', '/sitemap-0.xml', '/robots.txt', '/_astro/ledger.DNbwOcVS.css', '/_astro/inter-latin-wght-normal.Dx4kXJAl.woff2', '/favicon.svg', '/og.png', '/nav.js'];
  for (const path of sample) for (const [key, values] of headersFor(path)) assert.equal(values.length, 1, `${key} is set ${values.length} times on ${path}`);
});

test('hashed assets and fonts are cached for a year; pages and data are revalidated', () => {
  assert.equal(one('/_astro/ledger.DNbwOcVS.css', 'Cache-Control'), 'public, max-age=31536000, immutable');
  assert.equal(one('/_astro/inter-latin-wght-normal.Dx4kXJAl.woff2', 'Cache-Control'), 'public, max-age=31536000, immutable');
  // Every font the stylesheet names is under /_astro/, with a content hash in its name.
  const fonts = readFileSync(root + 'src/styles/fonts.css', 'utf8').match(/url\('[^']+'\)/g) ?? [];
  assert.ok(fonts.length > 0);
  // A font comes from the font package or from src/assets/fonts/ (the first-screen subsets); the bundler copies both
  // to /_astro/ under a hashed name. An address that starts with "/" or "http" would not be.
  for (const f of fonts) assert.match(f, /^url\('(@fontsource-variable\/|\.\.\/assets\/fonts\/[a-z0-9-]+\.woff2'\))/, `${f} is not bundled into /_astro/`);
  // The script in the masthead stops the parser while it is fetched, so it is kept for a day and not asked for on every page.
  // It has no hash in its name: an edit to public/nav.js can take a day to reach a returning reader.
  assert.equal(one('/nav.js', 'Cache-Control'), 'public, max-age=86400, stale-while-revalidate=604800');
  assert.ok(existsSync(root + 'public/nav.js'));
  // Pages are left to the host's default for static files, which is to revalidate on every request.
  for (const path of ['/', '/ledger/', '/sources/harvard-2020-report/']) assert.equal(one(path, 'Cache-Control'), undefined);
  for (const path of ['/claims.csv', '/claims.json', '/sources.csv', '/sources.json', '/sources.bib', '/search-index.json', '/updates.xml'])
    assert.equal(one(path, 'Cache-Control'), 'public, max-age=0, must-revalidate', path);
});

test('the downloads and the search index: a declared type, and not for indexing', () => {
  const types = {
    '/claims.csv': 'text/csv; charset=utf-8', '/sources.csv': 'text/csv; charset=utf-8',
    '/claims.json': 'application/json; charset=utf-8', '/sources.json': 'application/json; charset=utf-8', '/search-index.json': 'application/json; charset=utf-8',
    '/sources.bib': 'text/plain; charset=utf-8',
  };
  for (const [path, type] of Object.entries(types)) {
    assert.equal(one(path, 'Content-Type'), type, path);
    assert.equal(one(path, 'X-Robots-Tag'), 'noindex', path);
    assert.ok(existsSync(`${root}src/pages${path}.ts`), `${path} is not a file this site builds`);
  }
});

test('source record pages are noindex; the register and the other pages are not', () => {
  assert.equal(one('/sources/harvard-2020-report/', 'X-Robots-Tag'), 'noindex');
  for (const path of ['/sources/', '/', '/ledger/', '/updates.xml', '/sitemap-index.xml', '/robots.txt']) assert.equal(one(path, 'X-Robots-Tag'), undefined, path);
});

test('no header rule depends on an address the trailing-slash redirect would move', () => {
  // With "trailingSlash": true the host redirects /about to /about/ and leaves addresses with a file extension
  // alone. A rule for a page must therefore name the address with its slash, or it would match only the redirect.
  for (const { source } of config.headers) {
    if (source.includes('(.*)')) continue;
    assert.ok(source.endsWith('/') || /\.[a-z0-9]+$/.test(source), `${source} names a page without its trailing slash`);
  }
});
