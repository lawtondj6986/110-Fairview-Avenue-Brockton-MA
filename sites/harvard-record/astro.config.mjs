// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// ---- Sitemap dates ----
// A page's <lastmod> is the page's own date, the one it states in its structured data, and never the date of a
// build or of the newest log entry: a date that moves on pages that did not change is a date no crawler trusts.
//   a page file          its "reviewed" date; failing that its "published" date; failing both, the day the site went online
//   a glossary entry     its "checked" date as written (the layout does the same for a page that is not an article)
//   a law explainer      its "checked" date, then "published", never earlier than the day the site went online
//   a guide              the same
//   the update log       the date of its newest entry
// scripts/lib/dist-checks.mjs (sitemapProblems) fails the build if a date here differs from the page's dateModified.
const read = (/** @type {string} */ rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
const publicSince = read('./src/config.ts').match(/\bpublicSince:\s*'(\d{4}-\d{2}-\d{2})'/)?.[1];
if (!publicSince) throw new Error('astro.config.mjs: no publicSince date found in src/config.ts');
const notBefore = (/** @type {string | undefined} */ d) => (d && d > publicSince ? d : publicSince);
const pagesDir = fileURLToPath(new URL('./src/pages/', import.meta.url));
/** @type {Map<string, string>} */
const dateByPath = new Map();
for (const f of readdirSync(pagesDir, { recursive: true, encoding: 'utf8' })) {
  const file = f.replace(/\\/g, '/');
  if (!file.endsWith('.astro') || file.includes('[')) continue;
  const tag = readFileSync(pagesDir + file, 'utf8').match(/<Base\b[\s\S]*?>\s*\n/)?.[0] ?? '';
  const prop = (/** @type {string} */ name) => tag.match(new RegExp(`\\s${name}="(\\d{4}-\\d{2}-\\d{2})"`))?.[1];
  const path = `/${file.replace(/\.astro$/, '').replace(/(^|\/)index$/, '')}/`.replace(/\/+/g, '/');
  // The layout gives an article no date of change earlier than its publication; a page that is not an article keeps its review date as written.
  const isArticle = path !== '/' && !/\sarticle=\{false\}/.test(tag);
  const reviewed = prop('reviewed');
  dateByPath.set(path, reviewed ? (isArticle ? notBefore(reviewed) : reviewed) : notBefore(prop('published')));
}
for (const [dir, article] of /** @type {[string, boolean][]} */ ([['glossary', false], ['law', true], ['guides', true]])) {
  const folder = fileURLToPath(new URL(`./src/content/${dir}/`, import.meta.url));
  for (const f of readdirSync(folder)) {
    if (!/\.mdx?$/.test(f)) continue;
    const front = readFileSync(folder + f, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    const field = (/** @type {string} */ name) => front.match(new RegExp(`^${name}:\\s*"?(\\d{4}-\\d{2}-\\d{2})"?\\s*$`, 'm'))?.[1];
    const checked = field('checked');
    dateByPath.set(`/${dir}/${f.replace(/\.mdx?$/, '')}/`, checked ? (article ? notBefore(checked) : checked) : notBefore(field('published')));
  }
}
const newestUpdate = [...read('./src/data/updates.ts').matchAll(/\bdate:\s*'(\d{4}-\d{2}-\d{2})'/g)]
  .map((m) => m[1]).sort().at(-1);
if (!newestUpdate) throw new Error('astro.config.mjs: no dated entry found in src/data/updates.ts');
dateByPath.set('/updates/', newestUpdate);

export default defineConfig({
  site: 'https://www.harvarduniversityalumni.com',
  trailingSlash: 'always',
  integrations: [sitemap({
    // Source record pages carry other publishers' headlines; they are marked noindex and left out of the sitemap.
    // The search page has no text of its own, and every search address is the same page; it is marked noindex too.
    filter: (page) => !/\/sources\/[^/]+\/$/.test(page) && !/\/search\/$/.test(page),
    serialize(item) {
      item.lastmod = dateByPath.get(new URL(item.url).pathname) ?? publicSince;
      return item;
    },
  })],
  // Stylesheets are always separate files: the Content-Security-Policy in vercel.json allows no <style> blocks.
  build: { inlineStylesheets: 'never' },
  // Scripts are always separate files too: the policy's script-src is 'self' with no 'unsafe-inline'.
  vite: { build: { assetsInlineLimit: 0 } },
});
