import list from '@/data/customer-photos.json';
import variants from '@/data/image-variants.json';
import { getDesign } from './designs';
import { productPath } from './locale';

// Real customers wearing their shirts, for the slow-scrolling strip (components/CustomerPhotoStrip.tsx).
// Edit data/customer-photos.json to add or reorder photos. Only photos customers actually sent us:
// lifestyle and model photos never go here (docs/design-rules.md §3, §5).

export type CustomerPhoto = {
  src: string;
  srcSet?: string;
  alt: string;
  /** Shirt name under the photo, and where tapping the photo goes */
  label?: string;
  href?: string;
  /** CSS object-position: which part of the tall photo stays in view */
  position: string;
};

type Entry = { file: string; design?: string; alt: string; focus?: 'top' | 'center' | 'bottom' };

const sizes = (variants as unknown as { customerPhotos?: Record<string, number[]> }).customerPhotos ?? {};
const FOCUS = { top: 'center 20%', center: 'center 45%', bottom: 'center 85%' } as const;

export function customerPhotos(): CustomerPhoto[] {
  return (list.photos as Entry[]).map((p) => {
    const src = `/customer-photos/${p.file}`;
    const base = src.replace(/\.(jpe?g|png)$/i, '');
    const widths = sizes[src] ?? [];
    const d = p.design ? getDesign(p.design) : undefined;
    return {
      // the small copy when it exists, the original otherwise (never a broken picture)
      src: widths.length ? `${base}-${widths[0]}.webp` : src,
      srcSet: widths.length ? widths.map((w) => `${base}-${w}.webp ${w}w`).join(', ') : undefined,
      alt: p.alt,
      label: d?.title,
      href: d ? productPath('en', d.slug) : undefined,
      position: FOCUS[p.focus ?? 'center'],
    };
  });
}
