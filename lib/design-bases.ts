// Real photos of a blank shirt for one design, so its live (editable) preview looks like a photo
// instead of Printful's mockup. Made from the owner's photos with the print removed (Nov 23, Dec 3).
// d = where the 1200×1600 design box sits on the photo, in photo pixels, measured so the default
// text lands where it's printed in the original photo.
//
// Every model photo of a personalised design needs a blank copy here (PHOTO_BASES), or the photo
// keeps showing the example name after she types hers. To add one: remove the print from the photo
// (the whole print block, not letter by letter, or the glow around the old letters shows), save it
// as public/mockups/designs/<slug>-…webp, and measure d by matching the default print's ink box.
import { printfileSize, type GarmentKey } from './catalog';
import { designRect } from './design/svg';
import type { MockupColor } from './mockups';

type Base = { src: string; w: number; h: number; d: { x: number; y: number; w: number } };

const GRANDMA_WARNED = {
  maroon: { src: '/mockups/designs/the-grandma-they-warned-you-about-tee-maroon.webp', w: 1254, h: 1254, d: { x: 381.6, y: 233.0, w: 524.0 } },
  black: { src: '/mockups/designs/the-grandma-they-warned-you-about-tee-black.webp', w: 1254, h: 1254, d: { x: 382.2, y: 226.6, w: 523.8 } },
  navy: { src: '/mockups/designs/the-grandma-they-warned-you-about-tee-navy.webp', w: 1254, h: 1254, d: { x: 382.2, y: 232.1, w: 524.8 } },
};
const RETIRED_PARENTING = {
  tee: { src: '/mockups/designs/retired-from-parenting-tee-heather.webp', w: 1254, h: 1254, d: { x: 346.0, y: 264.5, w: 563.1 } },
  hoodie: { src: '/mockups/designs/retired-from-parenting-hoodie-heather.webp', w: 1254, h: 1254, d: { x: 440.4, y: 423.4, w: 380.9 } },
};

/** The flat lays used for the live preview in this garment and colour. */
const BASES: Record<string, Partial<Record<GarmentKey, Record<string, Base>>>> = {
  'the-grandma-they-warned-you-about': { tee: GRANDMA_WARNED },
  'retired-from-parenting': { tee: { heather: RETIRED_PARENTING.tee }, hoodie: { heather: RETIRED_PARENTING.hoodie } },
};

/** Blank copies of the model photos (lib/model-photos.ts), by photo number. */
const PHOTO_BASES: Record<string, Record<number, Base>> = {
  'the-grandma-they-warned-you-about': {
    // lifestyle shot: she stands a little turned, so the text is fitted to the middle of the old print
    1: { src: '/mockups/designs/the-grandma-they-warned-you-about-photo-1.webp', w: 1200, h: 1200, d: { x: 456.0, y: 670.3, w: 453.5 } },
    2: GRANDMA_WARNED.maroon,
    3: GRANDMA_WARNED.black,
    4: GRANDMA_WARNED.navy,
  },
  'retired-from-parenting': { 1: RETIRED_PARENTING.tee, 2: RETIRED_PARENTING.hoodie },
};

function asMockup(b: Base, garment: GarmentKey): MockupColor {
  const pf = printfileSize(garment);
  const r = designRect(pf.width, pf.height, pf.dpi);
  const k = b.d.w / r.w;
  return {
    w: b.w,
    h: b.h,
    area: { left: b.d.x - r.x * k, top: b.d.y - r.y * k, width: pf.width * k, height: pf.height * k },
    bg: b.src,
    bgColor: null,
    overlay: null,
    overlayOnTop: false,
    // a touch of the fabric shows through, like real ink
    printOpacity: 0.95,
  };
}

/** The design's own blank photo for this garment and colour, in the same shape as a Printful mockup. */
export function designBase(slug: string, garment: GarmentKey, color: string): MockupColor | null {
  const b = BASES[slug]?.[garment]?.[color];
  return b ? asMockup(b, garment) : null;
}

/** The blank copy of model photo number `n` (1-based), so her own text can be drawn on it. */
export function photoBase(slug: string, n: number, garment: GarmentKey): MockupColor | null {
  const b = PHOTO_BASES[slug]?.[n];
  return b ? asMockup(b, garment) : null;
}
