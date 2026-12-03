import type { APIRoute } from 'astro';
import { getJewelry, jewelryCardData } from '../../lib/jewelry';

// The jewelry designs as card data, for the Shortlist page. Built as a static file.
export const GET: APIRoute = () =>
  new Response(JSON.stringify(getJewelry().map(jewelryCardData)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
