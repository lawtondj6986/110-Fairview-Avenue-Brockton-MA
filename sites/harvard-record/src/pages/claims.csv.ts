import type { APIRoute } from 'astro';
import { claims } from '../data/claims';
import { states } from '../data/grades';
import { claimsCsv } from '../lib/export';
const labels = Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label]));
export const GET: APIRoute = () =>
  new Response('\uFEFF' + claimsCsv(claims, labels), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
