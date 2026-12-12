'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { trackEvent } from '@/lib/analytics';
import { communityOpen } from '@/lib/config';
import { RITUALS, TABLE, tableHref } from '@/lib/community';

type Placement = 'home' | 'product' | 'thanks' | 'about' | 'article';

/** Fires CommunityModuleView once, when at least half the block has been on screen. */
function useSeen(placement: string) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          trackEvent('CommunityModuleView', { placement, open: communityOpen() ? 1 : 0 });
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [placement]);
  return ref;
}

/**
 * Invitations to The Seasoned Table (docs/community.md §placement). Never beside Add to cart, never in the
 * cart or checkout, never a pop-up. Every one leads to the community page, which explains the group
 * before asking her to join.
 */
export default function CommunityInvite({ placement, className = '' }: { placement: Placement; className?: string }) {
  const ref = useSeen(placement);
  const open = communityOpen();
  const click = () => trackEvent('CommunityCtaClick', { placement, open: open ? 1 : 0 });

  if (placement === 'home') {
    return (
      <section ref={ref} className={`bg-lilac ${className}`} aria-labelledby="table-home">
        <div className="wrap py-12 lg:py-16">
          <div className="max-w-3xl">
            <h2 id="table-home" className="text-[2.3rem] sm:text-[2.8rem]">
              Pull up a chair. Bring opinions.
            </h2>
            <p className="mt-4 text-[1.15rem] leading-relaxed">
              {TABLE} is our free, private Facebook group for women who’d rather laugh than behave. Honest questions, recommendations that actually work out, and bad haircuts from 1983. No sales pitches, no “hey hun” messages, and you don’t need to buy a thing.
            </p>
          </div>
          <ul className="mt-7 grid gap-4 md:grid-cols-3">
            {RITUALS.map((r) => (
              <li key={r.name} className="rounded-2xl bg-white p-5">
                <p className="text-[1rem] font-bold text-violet">{r.day}</p>
                <p className="mt-1 font-display text-[1.45rem] font-black leading-tight">{r.name}</p>
                <p className="mt-2 text-[1.05rem] leading-snug">{r.what}</p>
                <p className="mt-3 text-[1.05rem] leading-snug">
                  <span className="font-bold">For example:</span> “{r.examples[0]}”
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={tableHref('home')} className="btn btn-violet w-full sm:w-auto" onClick={click}>
              {open ? `Meet us at ${TABLE}` : `See ${TABLE}`}
            </Link>
            <p className="text-[1.05rem]">{open ? 'Free. Facebook group, private, moderated.' : 'Opening soon. Get on the list and you’re invited first.'}</p>
          </div>
        </div>
      </section>
    );
  }

  if (placement === 'product') {
    return (
      <section ref={ref} className={`rounded-[1.75rem] bg-lilac p-6 sm:p-9 ${className}`} aria-labelledby="table-product">
        <h2 id="table-product" className="text-[2rem] sm:text-[2.4rem]">
          If this made you laugh, you’ll fit right in.
        </h2>
        <p className="mt-3 max-w-2xl text-[1.12rem] leading-relaxed">
          The jokes don’t stop at the shirt. {TABLE} is our free Facebook group for stories, opinions and recommendations from women who say what they think. No sales feed. No shirt required.
        </p>
        <Link href={tableHref('product')} className="btn btn-line mt-6 w-full sm:w-auto" onClick={click}>
          {open ? `Come to ${TABLE}` : `See ${TABLE}`}
        </Link>
      </section>
    );
  }

  if (placement === 'thanks') {
    return (
      <section ref={ref} className={`rounded-2xl bg-lilac p-5 sm:p-7 ${className}`} aria-labelledby="table-thanks">
        <h2 id="table-thanks" className="text-[1.9rem] leading-tight sm:text-[2.2rem]">
          {open ? 'Your shirt’s being printed. The conversation’s already open.' : 'Your shirt’s being printed. The table’s almost set.'}
        </h2>
        <p className="mt-3 text-[1.1rem] leading-relaxed">
          {TABLE} is our free, private Facebook group: stories, opinions, good recommendations and the occasional bad-perm throwback. You don’t need to buy anything else to belong.
          {open ? '' : ' It opens soon, and people on the list get invited first.'}
        </p>
        <Link href={tableHref('thanks')} className="btn btn-violet mt-5 w-full sm:w-auto" onClick={click}>
          {open ? `Join ${TABLE}` : `Get on the list`}
        </Link>
      </section>
    );
  }

  if (placement === 'article') {
    // End of a Table article: one quiet block, never beside a buy button (there is none on article pages).
    return (
      <section ref={ref} className={className} aria-labelledby="table-article">
        <div className="rounded-[1.75rem] bg-lilac p-6 sm:p-9">
          <h2 id="table-article" className="text-[2rem] sm:text-[2.4rem]">
            Got an answer? Bring it to the table.
          </h2>
          <p className="mt-3 max-w-2xl text-[1.12rem] leading-relaxed">
            {TABLE} is our free, private Facebook group where this kind of question gets honest answers. No sales feed, and you never need to buy anything to join.
            {open ? '' : ' It opens soon, and people on the list are invited first.'}
          </p>
          <Link href={tableHref('article')} className="btn btn-violet mt-6 w-full sm:w-auto" onClick={click}>
            {open ? `Come to ${TABLE}` : 'Get on the list'}
          </Link>
        </div>
      </section>
    );
  }

  // about
  return (
    <section ref={ref} className={className} aria-labelledby="table-about">
      <h2 id="table-about" className="text-[2.1rem] sm:text-[2.4rem]">
        {TABLE}
      </h2>
      <p className="mt-4">
        The shirts start the conversation. {TABLE} is where it keeps going: our free, private Facebook group for women who trade stories, opinions and recommendations, and laugh too loud doing it. It’s not a sales feed, and it isn’t for customers only. You never need to buy anything to belong.
      </p>
      <p className="mt-4">
        <Link href={tableHref('about')} className="font-bold text-violet" onClick={click}>
          {open ? `Come and pull up a chair` : `See what it’s about and get on the list`}
        </Link>
      </p>
    </section>
  );
}
