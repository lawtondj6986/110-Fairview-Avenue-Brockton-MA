import type { APIRoute } from 'astro';
import { claims } from '../data/claims';
import { states } from '../data/grades';
import { exportNotice, PENDING_LABEL } from '../lib/export';
export const GET: APIRoute = () =>
  new Response(JSON.stringify({ notice: exportNotice, claims: claims.map((c) => ({ ...c, checked: c.checked ?? null, pending: !c.checked, stateShown: c.checked ? states[c.state].label : PENDING_LABEL })) }, null, 2), { headers: { 'Content-Type': 'application/json' } });
