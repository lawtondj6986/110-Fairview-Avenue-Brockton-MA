import type { APIRoute } from 'astro';
import { sources } from '../data/sources';
import { claims } from '../data/claims';
import { named } from '../data/named';
import { site } from '../config';
import { sourcesJson, buildDate, responsesBySource } from '../lib/export';
export const GET: APIRoute = () =>
  new Response(JSON.stringify(sourcesJson(Object.entries(sources), buildDate(), responsesBySource(named, claims, site.url)), null, 2), { headers: { 'Content-Type': 'application/json' } });
