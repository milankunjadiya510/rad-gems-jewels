import type { APIRoute } from 'astro';
import { getStones } from '../../lib/stones';

// Stock data for the in-browser search and the shortlist. Built as a static file.
export const GET: APIRoute = () =>
  new Response(JSON.stringify(getStones()), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
