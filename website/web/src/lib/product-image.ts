// Share and structured-data images, drawn at build time from the pages' line art.
import type { Category } from './jewelry';
import type { Shape } from './shapes';
import { withBase } from './url';

export const stoneImagePath = (shape: Shape): string => withBase(`/images/stones/${shape}.png`);
export const jewelryImagePath = (category: Category): string => withBase(`/images/jewelry/${category}.png`);

/** 1200 × 1200 SVG. */
export function productImageSvg(artSvg: string): string {
  // Art uses a 40 × 40 grid; centered at 60% size.
  const inner = artSvg
    .replace(/class="[^"]*"/, '')
    .replace(/currentColor/g, '#0E1116')
    .replace('<svg ', '<svg x="240" y="240" width="720" height="720" ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <defs>
    <radialGradient id="light" cx="50%" cy="42%" r="70%">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#ECE7DC"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="1200" fill="url(#light)"/>
  <circle cx="600" cy="600" r="470" fill="none" stroke="#A57A2F" stroke-opacity="0.35" stroke-width="2"/>
  ${inner}
</svg>`;
}

export async function svgToPng(svg: string): Promise<ArrayBuffer> {
  const { default: sharp } = await import('sharp');
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return png.buffer.slice(png.byteOffset, png.byteOffset + png.byteLength) as ArrayBuffer;
}
