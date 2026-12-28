import type { APIRoute } from 'astro';
import { sources } from '../data/sources';
import { claims } from '../data/claims';
import { named } from '../data/named';
import { site } from '../config';
import { sourcesCsv, downloadNotice, buildDate, responsesBySource, SOURCE_ROWS_ARE } from '../lib/export';
export const GET: APIRoute = () =>
  new Response('\uFEFF' + sourcesCsv(Object.entries(sources), { notice: downloadNotice(SOURCE_ROWS_ARE, buildDate()), responses: responsesBySource(named, claims, site.url) }), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
