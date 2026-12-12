import Link from 'next/link';
import { colorLabel, defaultColor, GARMENTS, holidayLaterTeeCents, unitPriceCents } from '@/lib/catalog';
import { formatPrice, stores } from '@/lib/config';
import { designLocale, isPersonalized, type Design } from '@/lib/designs';
import { defaultValues, getTemplate } from '@/lib/design/templates';
import { productPath } from '@/lib/locale';
import { MESSAGES } from '@/lib/messages';
import { photosFor } from '@/lib/model-photos';
import ShirtPreview, { LivePhoto } from './ShirtPreview';

export default function ProductCard({ design, eager = false }: { design: Design; eager?: boolean }) {
  const locale = designLocale(design);
  const t = MESSAGES[locale];
  const color = defaultColor(design, 'tee', locale);
  const c = GARMENTS.tee.colors.find((x) => x.key === color);
  const [photo, second] = photosFor(design.slug, 'tee', color, color);
  const values = defaultValues(getTemplate(design.slug));
  const label = t.card.label(design.title, c ? colorLabel(c, locale) : '');
  return (
    <li className="group">
      <Link href={productPath(locale, design.slug)} className="block no-underline" prefetch={eager ? undefined : false}>
        <div className="relative overflow-hidden rounded-2xl bg-white ring-1 ring-lilac-line transition group-hover:ring-2 group-hover:ring-violet">
          {photo ? (
            // Photos with a blank copy are drawn with the real print file's text, so the tile matches what she gets.
            <>
              {photo.live ? (
                <LivePhoto design={design.slug} garment="tee" colorKey={color} values={values} photo={photo.live} label={label} className="block aspect-square w-full" small />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo.src} srcSet={photo.srcSet} sizes="(min-width: 1024px) 290px, (min-width: 768px) 33vw, 50vw" alt={label} className="block aspect-square w-full object-cover" loading={eager ? 'eager' : 'lazy'} />
              )}
              {second && (
                // Computers: a second look at the same shirt on hover. Hover-only devices never fetch it before hover.
                <div aria-hidden="true" className="absolute inset-0 hidden bg-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none md:block">
                  {second.live ? (
                    <LivePhoto design={design.slug} garment="tee" colorKey={color} values={values} photo={second.live} label="" className="block aspect-square w-full" small />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={second.src} srcSet={second.srcSet} sizes="(min-width: 1024px) 290px, 33vw" alt="" className="block aspect-square w-full object-cover" loading="lazy" />
                  )}
                </div>
              )}
            </>
          ) : (
            <ShirtPreview design={design.slug} garment="tee" colorKey={color} values={defaultValues(getTemplate(design.slug))} label={t.card.label(design.title, c ? colorLabel(c, locale) : '')} className="block aspect-square w-full" view="tile" />
          )}
          {isPersonalized(design) && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-sun px-2.5 py-1 text-[0.88rem] font-bold text-ink">{t.card.badge}</span>
          )}
        </div>
        <h3 className="mt-3 font-sans text-[1.02rem] font-bold leading-snug tracking-normal text-ink group-hover:text-violet">{design.title}</h3>
        <p className="mt-1 text-[0.98rem] text-ink-soft">
          {t.common.from && `${t.common.from} `}<span className="font-bold text-ink">{formatPrice(unitPriceCents('tee', undefined, locale, design.slug), locale)}</span>
          {/* Holiday sale: the price after the holidays, explained on the product page */}
          {!stores[locale].sale && stores[locale].holidayPrice && (
            <s className="ml-2">
              <span className="sr-only">Price after the holidays: </span>
              {formatPrice(holidayLaterTeeCents(locale, design.slug), locale)}
            </s>
          )}
        </p>
      </Link>
    </li>
  );
}

export function ProductGrid({ designs, eagerCount = 4 }: { designs: Design[]; eagerCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
      {designs.map((d, i) => (
        <ProductCard key={d.slug} design={d} eager={i < eagerCount} />
      ))}
    </ul>
  );
}
