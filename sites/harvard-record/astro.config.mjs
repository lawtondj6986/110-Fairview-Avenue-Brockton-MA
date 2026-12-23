// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.harvarduniversityalumni.com',
  trailingSlash: 'always',
  // Source record pages carry other publishers' headlines; they are marked noindex and left out of the sitemap.
  integrations: [sitemap({ filter: (page) => !/\/sources\/[^/]+\/$/.test(page) })],
  // Stylesheets are always separate files: the Content-Security-Policy in vercel.json allows no <style> blocks.
  build: { inlineStylesheets: 'never' },
  // Scripts are always separate files too: the policy's script-src is 'self' with no 'unsafe-inline'.
  vite: { build: { assetsInlineLimit: 0 } },
});
