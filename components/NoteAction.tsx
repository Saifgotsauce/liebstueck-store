'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { brand, community, communityOpen } from '@/lib/config';
import { TABLE } from '@/lib/community';
import { ROUTES } from '@/lib/locale';

type State = 'ready' | 'busy' | 'done' | 'expired' | 'error';

/** Confirm (double opt-in) or unsubscribe, each with one clear button. */
export default function NoteAction() {
  const q = useSearchParams();
  const d = q.get('d');
  const s = q.get('s');
  const unsub = q.get('unsub');
  const [state, setState] = useState<State>('ready');

  if (unsub && s) {
    async function go() {
      setState('busy');
      const res = await fetch('/api/note/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ e: unsub, s }) }).catch(() => null);
      if (res?.ok) {
        setState('done');
        trackEvent('NoteUnsubscribed');
      } else setState('error');
    }
    if (state === 'done') {
      return (
        <div aria-live="polite">
          <h1 className="text-[2.6rem] sm:text-[3.2rem]">Done. No more notes.</h1>
          <p className="mt-4 text-lg">You’re off the list. If you ordered a shirt, you’ll still get the emails about that order.</p>
          <Link href={ROUTES.en.home} className="btn btn-line mt-8">
            Back to the shop
          </Link>
        </div>
      );
    }
    return (
      <div>
        <h1 className="text-[2.6rem] sm:text-[3.2rem]">Unsubscribe from the Seasoned note?</h1>
        <p className="mt-4 text-lg">One tap and you won’t get any more. No hard feelings, no “are you sure?” emails.</p>
        <button type="button" className="btn btn-red mt-7 w-full sm:w-auto" onClick={go} disabled={state === 'busy'}>
          {state === 'busy' ? 'One moment…' : 'Unsubscribe me'}
        </button>
        {state === 'error' && (
          <p className="mt-4 font-bold text-red" role="alert">
            That didn’t work. Email {brand.email} with the word “unsubscribe” and a real person takes you off the list within a day.
          </p>
        )}
      </div>
    );
  }

  if (d && s) {
    async function confirm() {
      setState('busy');
      const res = await fetch('/api/note/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ d, s }) }).catch(() => null);
      if (res?.ok) {
        const j = (await res.json().catch(() => ({}))) as { source?: string };
        setState('done');
        trackEvent('NoteSignupConfirmed', { placement: j.source ?? 'unknown' });
      } else setState(res?.status === 410 ? 'expired' : 'error');
    }
    if (state === 'done') {
      return (
        <div aria-live="polite">
          <h1 className="text-[2.6rem] sm:text-[3.2rem]">You’re on the list.</h1>
          <p className="mt-4 text-lg">
            Your welcome note is on its way, with your first question. {communityOpen() ? `And ${TABLE} is open whenever you are.` : `When ${TABLE} opens, you’ll get the invitation first.`}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {communityOpen() && (
              <Link href={`${community.path}?from=note-confirmed`} className="btn btn-red w-full sm:w-auto">
                See {TABLE}
              </Link>
            )}
            <Link href={ROUTES.en.shop} className="btn btn-line w-full sm:w-auto">
              See the shirts
            </Link>
          </div>
        </div>
      );
    }
    if (state === 'expired' || state === 'error') {
      return (
        <div role="alert">
          <h1 className="text-[2.6rem] sm:text-[3.2rem]">{state === 'expired' ? 'That link has run out.' : 'That link didn’t work.'}</h1>
          <p className="mt-4 text-lg">No problem. Sign up again and we’ll send a fresh one.</p>
          <Link href={`${community.path}#note`} className="btn btn-red mt-7 w-full sm:w-auto">
            Sign up again
          </Link>
        </div>
      );
    }
    return (
      <div>
        <h1 className="text-[2.6rem] sm:text-[3.2rem]">One last tap.</h1>
        <p className="mt-4 text-lg">Say yes and you’ll get the Seasoned note {community.noteCadence}. Unsubscribe any time with one tap.</p>
        <button type="button" className="btn btn-red mt-7 w-full sm:w-auto" onClick={confirm} disabled={state === 'busy'}>
          {state === 'busy' ? 'One moment…' : 'Yes, send me the note'}
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[2.6rem] sm:text-[3.2rem]">The Seasoned note</h1>
      <p className="mt-4 text-lg">This link is missing a piece. Sign up on the {TABLE} page and we’ll send you a fresh one.</p>
      <Link href={`${community.path}#note`} className="btn btn-red mt-7">
        Go to {TABLE}
      </Link>
    </div>
  );
}
