// Ring sizes, all from the US size: diameter mm = 11.63 + 0.8128 × US; EU = circumference mm;
// UK letters step per half size (US 5 = J½); Indian ≈ circumference − 40 mm. Approximate.

export interface RingSize {
  us: string;
  uk: string;
  eu: string;
  india: string;
  diameterMm: number;
  circumferenceMm: number;
}

const fmtUs = (n: number) => (Number.isInteger(n) ? String(n) : `${Math.floor(n)}½`);

function row(us: number): RingSize {
  const diameterMm = 11.63 + 0.8128 * us;
  const circumferenceMm = Math.PI * diameterMm;
  const letter = String.fromCharCode('H'.charCodeAt(0) + Math.round((us - 4) * 2));
  return {
    us: fmtUs(us),
    uk: `${letter}½`,
    eu: String(Math.round(circumferenceMm)),
    india: String(Math.round(circumferenceMm - 40)),
    diameterMm: Math.round(diameterMm * 10) / 10,
    circumferenceMm: Math.round(circumferenceMm * 10) / 10,
  };
}

/** US 3 to 12½ in half sizes: the range we make. */
export const RING_SIZES: RingSize[] = Array.from({ length: 20 }, (_, i) => row(3 + i / 2));

export const RING_SIZES_WHOLE: RingSize[] = RING_SIZES.filter((r) => !r.us.includes('½'));

export const RING_SIZE_GUIDE_PATH = '/learn/ring-size-guide/';
export const RING_SIZER_PATH = '/learn/ring-size-guide/printable-sizer/';
