import type { APIRoute } from 'astro';
import { priceListCsv } from '../../lib/trade-prices';

export const GET: APIRoute = () =>
  new Response(priceListCsv(), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
