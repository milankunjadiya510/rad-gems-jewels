import type { APIRoute } from 'astro';
import { getStones } from '../../lib/stones';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(getStones()), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
