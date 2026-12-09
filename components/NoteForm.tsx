'use client';

import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { NOTE_CONSENT } from '@/lib/community';

/**
 * The Seasoned note sign-up. Visible labels, an unticked consent box she ticks herself (CASL),
 * no pop-up. After sending she's told exactly what to do next: tap the link in her email.
 */
export default function NoteForm({ source, cta = 'Send me the Seasoned note', red = false, idPrefix = 'note' }: { source: string; cta?: string; red?: boolean; idPrefix?: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (!email.trim()) return setError('Please add your email address.');
    if (!consent) return setError('Please tick the box to say yes to the emails.');
    setBusy(true);
    const website = (new FormData(e.currentTarget).get('website') as string) || '';
    try {
      const res = await fetch('/api/note', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, source, consent, website }) });
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !d.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
      setSentTo(email.trim());
      trackEvent('NoteSignupSubmitted', { placement: source });
    } catch (err) {
      setError((err as Error).message);
      trackEvent('NoteSignupError', { placement: source });
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <div className="rounded-2xl bg-white p-5 ring-2 ring-lilac-line sm:p-6" aria-live="polite">
        <p className="text-[1.3rem] font-bold">Almost done. Check your email.</p>
        <p className="mt-2 text-[1.1rem] leading-relaxed">
          We sent a link to <strong className="break-all">{sentTo}</strong>. Tap it and press “Yes” to go on the list. Nothing comes until you do.
        </p>
        <p className="mt-2 text-[1.05rem] text-ink-soft">Not there in a few minutes? Look in Promotions or Spam, or try again.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-white p-5 ring-2 ring-lilac-line sm:p-6" noValidate onFocus={() => trackEvent('NoteFormFocus', { placement: source })}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-name`} className="block text-[1.05rem] font-bold">
            First name <span className="font-medium text-ink-soft">(if you like)</span>
          </label>
          <input id={`${idPrefix}-name`} className="field mt-1.5" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="e.g. Linda" maxLength={40} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-email`} className="block text-[1.05rem] font-bold">
            Your email
          </label>
          <input id={`${idPrefix}-email`} type="email" className="field mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" placeholder="e.g. linda@gmail.com" required maxLength={200} />
        </div>
      </div>
      <label htmlFor={`${idPrefix}-consent`} className="mt-5 flex cursor-pointer gap-3 text-[1.05rem] leading-snug">
        <input id={`${idPrefix}-consent`} type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-7 w-7 shrink-0 accent-violet" />
        <span>{NOTE_CONSENT}</span>
      </label>
      {/* Hidden from people, filled in by bots */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input id={`${idPrefix}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className={`btn ${red ? 'btn-red' : 'btn-violet'} mt-5 w-full sm:w-auto`} disabled={busy}>
        {busy ? 'Sending…' : cta}
      </button>
      <p className="mt-3 text-[1rem] text-ink-soft">We never sell or share your email. You’ll get one email to confirm first.</p>
      {error && (
        <p className="mt-3 font-bold text-red" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
