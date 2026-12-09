import variants from '@/data/image-variants.json';
import type { GarmentKey } from './catalog';
import { photoBase } from './design-bases';
import type { MockupColor } from './mockups';

// Product photos: model photos (made in ChatGPT from the reference sheets in out/chatgpt/) and
// realistic mockups (flat lays, lifestyle shots). File: public/photos/<slug>-<n>.jpg, 1200×1200.
// Only add a photo after checking the print matches the real design.
//
// Each photo shows one garment in one colour. The product page only shows the photos that match
// what she has picked; for any other colour it shows the live preview instead, which is drawn in
// every colour. Photos of a personalised design need a blank copy in lib/design-bases.ts
// (PHOTO_BASES): the page then draws her own text on the photo as she types. Without one, the
// photo drops out of the lead as soon as she changes the text. Within a garment + colour, the first
// photo leads (and is the shop card); the second one fades in on hover on computers and is the next
// slide on phones.
export const MODEL_PHOTOS: Record<string, number> = {
  'not-old-seasoned': 1,
  'coffee-hot-flashes-spite': 1,
  'fluent-in-sarcasm': 1,
  'fine-wine-cheap-tequila': 1,
  'vintage-knees': 1,
  'peaked-honey': 1,
  'too-old-for-drama': 2,
  'status-report': 1,
  'dont-do-mornings': 1,
  // 1 lifestyle in the white tee (main), 2 forest flat lay, 3 maroon, 4 heather grey, 5 black
  'say-what-im-thinking': 5,
  // 1 lifestyle, woman in the black tee (main), 2 flat lay (hover), 3 flat lay with coffee and jeans,
  // 4 hoodie with coffee, 5 forest green tee, 6 navy tee, 7 maroon tee
  'good-grandmas-bad-words': 7,
  // 1 lifestyle in maroon (main), 2 maroon flat lay (hover), 3 black flat lay, 4 navy flat lay
  'the-grandma-they-warned-you-about': 4,
  // 1 heather tee flat lay (main), 2 heather hoodie
  'retired-from-parenting': 2,
};

/** Photos that aren't the design's default colour on a tee. Index = photo number − 1. */
const PHOTO_OF: Record<string, Record<number, { garment?: GarmentKey; color?: string }>> = {
  'good-grandmas-bad-words': {
    3: { garment: 'hoodie', color: 'black' },
    4: { color: 'forest' },
    5: { color: 'navy' },
    6: { color: 'maroon' },
  },
  'the-grandma-they-warned-you-about': { 2: { color: 'black' }, 3: { color: 'navy' } },
  'retired-from-parenting': { 1: { garment: 'hoodie' } },
  'say-what-im-thinking': { 1: { color: 'forest' }, 2: { color: 'maroon' }, 3: { color: 'heather' }, 4: { color: 'black' } },
};

export type ModelPhoto = {
  src: string;
  title: string;
  srcSet?: string;
  garment?: GarmentKey;
  color?: string;
  /** Blank copy of this photo: draw her text on it instead of showing the file. */
  live?: MockupColor;
};

// Small WebP copies made by scripts/optimize-images.ts (480, 800 and 1200px wide).
const sizes = (variants as unknown as { photos: Record<string, number[]> }).photos;
// Photos get replaced under the same file name and browsers keep them for a day or more, so every
// URL carries a short hash of the source file: a new photo is a new URL (Nov 22, old thumbnails
// showed next to new big photos).
const hashes = (variants as unknown as { sources: Record<string, string> }).sources;
const v = (src: string) => (hashes[src] ? `?v=${hashes[src].slice(0, 8)}` : '');

/** All photos of a design. `color` undefined = the design's default colour. */
export function modelPhotos(slug: string): ModelPhoto[] {
  const n = MODEL_PHOTOS[slug] ?? 0;
  return Array.from({ length: n }, (_, i) => {
    const src = `/photos/${slug}-${i + 1}.jpg`;
    const widths = sizes[src];
    const of = PHOTO_OF[slug]?.[i];
    const garment = of?.garment ?? 'tee';
    return {
      src: src + v(src),
      title: '',
      srcSet: widths?.map((w) => `${src.replace(/\.jpe?g$/, '')}-${w}.webp${v(src)} ${w}w`).join(', '),
      garment,
      color: of?.color,
      live: photoBase(slug, i + 1, garment) ?? undefined,
    };
  });
}

/** The photos that show exactly this garment in this colour (default colour passed in by the caller). */
export function photosFor(slug: string, garment: GarmentKey, color: string, defaultColor: string): ModelPhoto[] {
  return modelPhotos(slug).filter((p) => (p.garment ?? 'tee') === garment && (p.color ?? defaultColor) === color);
}
