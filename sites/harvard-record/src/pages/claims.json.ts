import type { APIRoute } from 'astro';
import { claims } from '../data/claims';
import { exportNotice } from '../lib/export';
export const GET: APIRoute = () =>
  new Response(JSON.stringify({ notice: exportNotice, claims: claims.map((c) => ({ ...c, checked: c.checked ?? null })) }, null, 2), { headers: { 'Content-Type': 'application/json' } });
