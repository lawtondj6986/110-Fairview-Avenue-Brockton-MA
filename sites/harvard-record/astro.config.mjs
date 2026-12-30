// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// ---- Sitemap dates ----
// A page's <lastmod> is the "reviewed" date it passes to the layout, read here from the page files.
// Pages without one (the glossary, the guides, the law explainers, the tools) take the date of the newest
// entry in the update log.
const pagesDir = fileURLToPath(new URL('./src/pages/', import.meta.url));
/** @type {Map<string, string>} */
const reviewedByPath = new Map();
for (const f of readdirSync(pagesDir, { recursive: true, encoding: 'utf8' })) {
  const file = f.replace(/\\/g, '/');
  if (!file.endsWith('.astro') || file.includes('[')) continue;
  const m = readFileSync(pagesDir + file, 'utf8').match(/<Base\b[^>]*?\sreviewed="(\d{4}-\d{2}-\d{2})"/);
  if (m) reviewedByPath.set(`/${file.replace(/\.astro$/, '').replace(/(^|\/)index$/, '')}/`.replace(/\/+/g, '/'), m[1]);
}
const newestUpdate = [...readFileSync(fileURLToPath(new URL('./src/data/updates.ts', import.meta.url)), 'utf8').matchAll(/\bdate:\s*'(\d{4}-\d{2}-\d{2})'/g)]
  .map((m) => m[1]).sort().at(-1);
if (!newestUpdate) throw new Error('astro.config.mjs: no dated entry found in src/data/updates.ts');

export default defineConfig({
  site: 'https://www.harvarduniversityalumni.com',
  trailingSlash: 'always',
  integrations: [sitemap({
    // Source record pages carry other publishers' headlines; they are marked noindex and left out of the sitemap.
    // The search page has no text of its own, and every search address is the same page; it is marked noindex too.
    filter: (page) => !/\/sources\/[^/]+\/$/.test(page) && !/\/search\/$/.test(page),
    serialize(item) {
      item.lastmod = reviewedByPath.get(new URL(item.url).pathname) ?? newestUpdate;
      return item;
    },
  })],
  // Stylesheets are always separate files: the Content-Security-Policy in vercel.json allows no <style> blocks.
  build: { inlineStylesheets: 'never' },
  // Scripts are always separate files too: the policy's script-src is 'self' with no 'unsafe-inline'.
  vite: { build: { assetsInlineLimit: 0 } },
});
