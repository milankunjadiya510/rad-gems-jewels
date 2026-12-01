import type { APIRoute, GetStaticPaths } from 'astro';
import { productImageSvg, svgToPng } from '../../../lib/product-image';
import { SHAPE_IDS, shapeSvg, type Shape } from '../../../lib/shapes';

// One image per shape, built as a static PNG.
export const getStaticPaths = (() => SHAPE_IDS.map((shape) => ({ params: { shape } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  new Response(await svgToPng(productImageSvg(shapeSvg(params.shape as Shape, '', 0.9))), {
    headers: { 'Content-Type': 'image/png' },
  });
