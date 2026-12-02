import type { APIRoute } from 'astro';
import { priceListCsv } from '../../lib/trade-prices';

// The trade price list as a spreadsheet, built as a static file at /for-jewelers/trade-price-list.csv.
export const GET: APIRoute = () =>
  new Response(priceListCsv(), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
