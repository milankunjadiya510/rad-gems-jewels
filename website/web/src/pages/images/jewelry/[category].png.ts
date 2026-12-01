import type { APIRoute, GetStaticPaths } from 'astro';
import { CATEGORIES, type Category } from '../../../lib/jewelry';
import { jewelryArt } from '../../../lib/jewelry-art';
import { productImageSvg, svgToPng } from '../../../lib/product-image';

// One image per jewelry category, built as a static PNG.
export const getStaticPaths = (() =>
  Object.keys(CATEGORIES).map((category) => ({ params: { category } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  new Response(await svgToPng(productImageSvg(jewelryArt(params.category as Category, '', 0.8))), {
    headers: { 'Content-Type': 'image/png' },
  });
