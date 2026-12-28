import type { APIRoute } from 'astro';
import { claims } from '../data/claims';
import { named } from '../data/named';
import { states } from '../data/grades';
import { onePublisher } from '../lib/basis';
import { site } from '../config';
import { claimsCsv, downloadNotice, buildDate, responsesByClaim, CLAIM_ROWS_ARE } from '../lib/export';
const rows = claims.map((c) => ({ ...c, onePublisher: onePublisher(c) }));
const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
export const GET: APIRoute = () =>
  new Response('\uFEFF' + claimsCsv(rows, labels, { notice: downloadNotice(CLAIM_ROWS_ARE, buildDate()), responses: responsesByClaim(named, site.url) }), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
