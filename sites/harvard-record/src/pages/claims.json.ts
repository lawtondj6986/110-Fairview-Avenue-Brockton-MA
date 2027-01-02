import type { APIRoute } from 'astro';
import { claims } from '../data/claims';
import { named } from '../data/named';
import { states } from '../data/grades';
import { onePublisher } from '../lib/basis';
import { site } from '../config';
import { claimsJson, buildDate, responsesByClaim } from '../lib/export';
const rows = claims.map((c) => ({ ...c, onePublisher: onePublisher(c) }));
const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
export const GET: APIRoute = () =>
  new Response(JSON.stringify(claimsJson(rows, labels, buildDate(), responsesByClaim(named, site.url), site.url), null, 2), { headers: { 'Content-Type': 'application/json' } });
