import type { APIRoute } from 'astro';
import { getJewelry, jewelryCardData } from '../../lib/jewelry';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(getJewelry().map(jewelryCardData)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
