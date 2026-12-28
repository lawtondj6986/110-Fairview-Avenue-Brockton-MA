import type { APIRoute } from 'astro';
import { claims } from '../data/claims';
import { named } from '../data/named';
import { states } from '../data/grades';
import { site } from '../config';
import { claimsJson, buildDate, responsesByClaim } from '../lib/export';
const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
export const GET: APIRoute = () =>
  new Response(JSON.stringify(claimsJson(claims, labels, buildDate(), responsesByClaim(named, site.url)), null, 2), { headers: { 'Content-Type': 'application/json' } });
