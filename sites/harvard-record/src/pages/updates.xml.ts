import type { APIRoute } from 'astro';
import { updates } from '../data/updates';
import { site, aiDisclosureApproved } from '../config';
import { xmlEscape, rssDate, exportNotice, updateId, updateTitle } from '../lib/export';
export const GET: APIRoute = () => {
  // Each item links to its own entry on the update log page; the guid is the same address.
  const items = updates.map((u, i) => {
    const link = `${site.url}/updates/#${updateId(u, i, updates.length)}`;
    return `    <item>
      <title>${xmlEscape(updateTitle(u))}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rssDate(u.date)}</pubDate>
      <description>${xmlEscape(u.text)}</description>
    </item>`;
  }).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(site.name)}: update log</title>
    <link>${site.url}/updates/</link>
    <atom:link href="${site.url}/updates.xml" rel="self" type="application/rss+xml" />
    <description>Editions, updates and corrections. ${aiDisclosureApproved ? 'A “reader”, a “second read”, a “review” or an “audit” of this site means a separate pass made with AI tools, not a person. ' : ''}${xmlEscape(exportNotice)}</description>
    <language>en</language>
    <lastBuildDate>${rssDate(updates[0].date)}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
