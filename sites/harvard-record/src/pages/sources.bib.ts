import type { APIRoute } from 'astro';
import { sources } from '../data/sources';
import { sourcesBib, buildDate } from '../lib/export';
export const GET: APIRoute = () =>
  new Response(sourcesBib(Object.entries(sources), buildDate()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
