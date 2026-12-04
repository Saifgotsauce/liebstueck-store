'use client';

// Customers wearing their shirts, drifting slowly sideways like the photo/reel strips on other
// stores' product pages. Only real customer photos (data/customer-photos.json).
//
// Kept gentle on purpose (docs/design-rules.md §1–2, "Motion"): no text moves except the short
// shirt name under each photo, it stops while her finger or mouse is on it, it has a Pause button
// (WCAG 2.2.2), and with "reduce motion" on it doesn't move at all: it becomes a row she can swipe.
// Photos only load when the strip is about to come on screen, so it costs nothing above the fold.

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { CustomerPhoto } from '@/lib/customer-photos';

/** Seconds each photo takes to drift past: slow enough to look at, never a ticker. */
const SECONDS_PER_PHOTO = 3.5;

function Card({ p, show, copy }: { p: CustomerPhoto; show: boolean; copy?: boolean }) {
  const inner = (
    <>
      <div className="aspect-[3/4] w-full overflow-hidden rounded-[1.1rem] bg-lilac">
        {show && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.src}
            srcSet={p.srcSet}
            // phones (2–3x screens) get the 480px copy: sharp at this size, half the bytes and decoding of 800
            sizes="(min-width: 640px) 250px, 150px"
            alt={copy ? '' : p.alt}
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover"
            style={{ objectPosition: p.position }}
          />
        )}
      </div>
      {p.label && <p className="line-clamp-2 px-1.5 pt-2.5 pb-1 text-[0.95rem] leading-snug font-bold text-violet">{p.label}</p>}
    </>
  );
  return (
    <li className="cps-item shrink-0 pr-4" aria-hidden={copy || undefined}>
      <div className="w-[210px] rounded-[1.4rem] bg-white p-2 shadow-[0_10px_28px_-14px_rgba(67,25,95,0.45)] ring-1 ring-lilac-line sm:w-[250px]">
        {p.href ? (
          <Link href={p.href} tabIndex={copy ? -1 : undefined} className="block rounded-[1.1rem]">
            {inner}
          </Link>
        ) : (
          inner
        )}
      </div>
    </li>
  );
}

export default function CustomerPhotoStrip({
  photos,
  title = 'Photos our customers sent us',
  className = '',
  innerClassName = '',
  stripClassName = '-mx-4 sm:-mx-5',
  eager = false,
}: {
  photos: CustomerPhoto[];
  title?: string;
  className?: string;
  /** Width/padding for the heading and Pause button (e.g. "wrap" when the strip runs edge to edge) */
  innerClassName?: string;
  /** Pulls the strip out to the edges of a padded panel; '' for a full-width section */
  stripClassName?: string;
  /** On the first screen (e.g. /reviews): photos load with the page instead of waiting for scroll */
  eager?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [near, setNear] = useState(eager);
  const [onScreen, setOnScreen] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (!('IntersectionObserver' in window)) return setNear(true);
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setNear(true), { rootMargin: '700px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // Off screen it stops moving, so it costs nothing while she reads the rest of the page
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((e) => setOnScreen(e[e.length - 1].isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!photos.length) return null;
  const stopped = paused || holding || !onScreen;

  return (
    <div className={className}>
      <div className={innerClassName}>
        <h3 className="font-sans text-[1.2rem] font-bold tracking-normal text-ink">{title}</h3>
      </div>
      <div
        ref={ref}
        className={`cps mt-3 py-3 ${stripClassName}`}
        data-stopped={stopped || undefined}
        onPointerDown={() => setHolding(true)}
        onPointerUp={() => setHolding(false)}
        onPointerCancel={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
      >
        <ul
          className="cps-track"
          style={
            {
              '--cps-duration': `${photos.length * SECONDS_PER_PHOTO}s`,
            } as React.CSSProperties
          }
          aria-label={title}
        >
          {photos.map((p) => (
            <Card key={p.src} p={p} show={near} />
          ))}
          {/* second copy so the loop never shows a gap; hidden from screen readers and keyboards */}
          {photos.map((p) => (
            <Card key={`copy-${p.src}`} p={p} show={near} copy />
          ))}
        </ul>
      </div>
      <div className={innerClassName}>
        <button
          type="button"
          className="cps-toggle mt-1 inline-flex motion-reduce:hidden min-h-12 items-center gap-2 font-bold text-violet"
          aria-pressed={paused}
          onClick={() => setPaused((v) => !v)}
        >
          <span aria-hidden="true" className="text-[0.85rem]">
            {paused ? '▶' : '❚❚'}
          </span>
          {paused ? 'Play the photos' : 'Pause the photos'}
        </button>
      </div>
    </div>
  );
}
