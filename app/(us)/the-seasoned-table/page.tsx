import type { Metadata } from 'next';
import Link from 'next/link';
import { IconChat, IconCheck, IconLock, IconShield } from '@/components/Icons';
import NoteForm from '@/components/NoteForm';
import { TableJoinButton, TableLandingView } from '@/components/TableJoin';
import { Photo } from '@/components/Trust';
import { brand, community, communityOpen } from '@/lib/config';
import { FOR_WHO, NOT_THIS, RITUALS, TABLE, TABLE_FAQ } from '@/lib/community';
import { ROUTES } from '@/lib/locale';
import { noSlash } from '@/lib/seo';

export const metadata: Metadata = {
  title: `${TABLE} – a free group for women who say what they think`,
  description: `${TABLE} is ${brand.name}’s free, private Facebook group: honest questions, recommendations that actually work out and stories worth telling. No sales feed, no shirt required.`,
  alternates: { canonical: noSlash(community.path) },
  openGraph: { title: `${TABLE}: the shirt is optional. The attitude isn’t.`, description: 'A free, private Facebook group for women who’d rather laugh than behave.', images: [{ url: '/lifestyle/patio-friends-1536.jpg', width: 1536, height: 1024 }] },
};

// The community landing page (docs/community.md). Explains the group before asking for a join, offers the
// email note to anyone who doesn't want Facebook, and only promises what the group really does.
// While community.groupUrl is empty, the page says "opening soon" and the red button goes to the email list.
export default function TablePage() {
  const open = communityOpen();
  return (
    <>
      <TableLandingView />
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="bg-lilac" aria-labelledby="table-title">
        <div className="wrap grid items-center gap-6 pb-10 pt-4 sm:gap-8 sm:pt-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12 lg:py-14">
          <div className="order-2 lg:order-1">
            {!open && <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-[1rem] font-bold text-violet">Opening soon</p>}
            <h1 id="table-title" className="mt-3 text-[2.6rem] leading-[1] sm:text-[3.8rem]">
              The shirt is optional. The attitude isn’t.
            </h1>
            <p className="mt-4 max-w-xl text-[1.15rem] leading-relaxed sm:text-[1.2rem]">
              {TABLE} is a free, private Facebook group where women trade stories, opinions, recommendations and ridiculous memories. No perfect answers. No age rules. Just good conversation.
            </p>
            <TableJoinButton where="hero" className="mt-6 w-full sm:w-auto" />
            <p className="mt-3 text-[1.05rem]">
              {open
                ? 'Opens Facebook. You may need to log in, then answer three quick questions.'
                : 'We’re setting the table now. People on the list get the first invitations.'}
            </p>
            <p className="mt-2 text-[1.05rem]">
              Not on Facebook?{' '}
              <a href="#note" className="font-bold text-violet underline">
                Get the Seasoned note by email
              </a>
            </p>
          </div>
          <div className="order-1 lg:order-2">
            <Photo
              name="patio-friends"
              alt="Four women in their fifties and sixties laughing around a patio table at sunset, with wine and cheese."
              sizes="(min-width: 1024px) 52vw, 100vw"
              eager
              className="block h-auto w-full rounded-[1.75rem] max-sm:aspect-[10/7] max-sm:object-cover"
            />
          </div>
        </div>
      </section>

      {/* ── What happens inside ──────────────────────────────────────────── */}
      <section className="wrap mt-14" aria-labelledby="inside">
        <h2 id="inside" className="text-[2.2rem] sm:text-[2.6rem]">
          What happens at the table
        </h2>
        <p className="mt-3 max-w-2xl text-[1.15rem] leading-relaxed">
          {open ? 'A few conversations come round every week. Join in, or just read and laugh. Both count.' : 'Here’s the plan: a few conversations that come round every week. Join in, or just read and laugh. Both count.'}
        </p>
        <ul className="mt-7 grid gap-4 md:grid-cols-3">
          {RITUALS.map((r) => (
            <li key={r.name} className="rounded-2xl bg-lilac p-6">
              <p className="text-[1rem] font-bold text-violet">{r.day}</p>
              <h3 className="mt-1 text-[1.6rem] leading-tight">{r.name}</h3>
              <p className="mt-2 text-[1.08rem] leading-snug">{r.what}</p>
              <p className="mt-4 text-[1rem] font-bold">Example questions</p>
              <ul className="mt-1 space-y-1.5 text-[1.08rem] leading-snug">
                {r.examples.map((x) => (
                  <li key={x}>“{x}”</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[1.05rem]">Plus whatever members start themselves. The best threads usually are.</p>
      </section>

      {/* ── Who it's for / what it's not ─────────────────────────────────── */}
      <section className="wrap mt-16 grid gap-10 lg:grid-cols-2 lg:gap-14" aria-label="Who it’s for and what it isn’t">
        <div>
          <h2 className="text-[2rem] sm:text-[2.3rem]">Who it’s for</h2>
          <ul className="mt-5 space-y-3">
            {FOR_WHO.map((x) => (
              <li key={x} className="flex gap-3 text-[1.12rem]">
                <IconCheck className="mt-1 h-5 w-5 shrink-0 text-red" />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-[2rem] sm:text-[2.3rem]">What it isn’t</h2>
          <ul className="mt-5 space-y-3">
            {NOT_THIS.map((x) => (
              <li key={x} className="flex gap-3 text-[1.12rem]">
                <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[0.95rem] font-bold leading-none text-white">
                  ✕
                </span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── How joining works + safety ───────────────────────────────────── */}
      <section className="mt-16 bg-lilac" aria-labelledby="how">
        <div className="wrap grid gap-10 py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <h2 id="how" className="text-[2.2rem] sm:text-[2.6rem]">
              {open ? 'How joining works' : 'How joining will work'}
            </h2>
            <ol className="mt-6 space-y-5">
              {[
                { t: 'Tap “Join”.', d: 'Facebook opens. If it asks, log in with your usual account.' },
                { t: 'Answer three quick questions.', d: 'Including saying yes to the group rules. It keeps out spammers and sales pitches.' },
                { t: 'We let you in.', d: 'Usually within a day. A real person checks every request.' },
                { t: 'Say hello, or don’t.', d: 'Start with the pinned “Start here” post, or just read for a while. Nobody’s taking attendance.' },
              ].map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet text-[1.15rem] font-bold text-white">{i + 1}</span>
                  <p className="text-[1.12rem] leading-relaxed">
                    <strong>{s.t}</strong> {s.d}
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl bg-white p-6 sm:p-7">
            <h3 className="text-[1.8rem]">Safe, private and moderated</h3>
            <ul className="mt-5 space-y-4">
              {[
                { Icon: IconLock, t: 'Private group.', d: 'Only members see who’s in it and what’s posted.' },
                { Icon: IconShield, t: 'Moderated every day.', d: 'Spam, pitches and rude behaviour come down. Report anything with the three dots on a post.' },
                { Icon: IconChat, t: 'Run by the Seasoned team.', d: 'We post as “Seasoned” and never message you privately to sell you something.' },
              ].map(({ Icon, t, d }) => (
                <li key={t} className="flex gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lilac text-violet">
                    <Icon className="h-6 w-6" />
                  </span>
                  <p className="text-[1.08rem] leading-relaxed">
                    <strong>{t}</strong> {d}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[1.05rem] leading-relaxed">
              One honest warning: any member can screenshot a post. Share what you’d be happy to see passed around, and keep the rest for your real friends.
            </p>
          </div>
        </div>
      </section>

      {/* ── Email bridge ─────────────────────────────────────────────────── */}
      <section id="note" className="wrap mt-16 scroll-mt-24" aria-labelledby="note-title">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-14">
          <div>
            <h2 id="note-title" className="text-[2.2rem] sm:text-[2.6rem]">
              {open ? 'Not big on Facebook? Get the Seasoned note.' : 'Get on the list. Get the Seasoned note.'}
            </h2>
            <p className="mt-4 text-[1.15rem] leading-relaxed">
              One email {community.noteCadence}: a good question, one thing worth passing along, and the best of {TABLE}. No daily noise. No “last chance!” Unsubscribe with one tap.
            </p>
            {!open && <p className="mt-4 text-[1.15rem] leading-relaxed">You’ll also be the first to get the invitation when the group opens.</p>}
          </div>
          <NoteForm source="table-page" red={!open} idPrefix="note-table" cta={open ? 'Send me the Seasoned note' : 'Put me on the list'} />
        </div>
      </section>

      {/* ── Questions ────────────────────────────────────────────────────── */}
      <section className="wrap mt-16" aria-labelledby="table-faq">
        <h2 id="table-faq" className="text-[2.2rem] sm:text-[2.6rem]">
          Fair questions. Straight answers.
        </h2>
        <dl className="mt-7 grid gap-x-12 gap-y-7 md:grid-cols-2">
          {TABLE_FAQ.map((x) => (
            <div key={x.q}>
              <dt className="text-[1.2rem] font-bold">{x.q}</dt>
              <dd className="mt-1.5 text-[1.08rem] leading-relaxed">{x.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Close: one more join, and a quiet way to the shirts ──────────── */}
      <section className="wrap mt-16" aria-label={open ? `Join ${TABLE}` : 'Get on the list'}>
        <div className="flex flex-col gap-4 rounded-[1.75rem] bg-violet p-7 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <p className="font-display text-[2rem] font-black leading-tight text-white sm:text-[2.4rem]">{open ? 'Your chair’s waiting.' : 'Your chair’s being set.'}</p>
          <div className="flex flex-wrap gap-3">
            <TableJoinButton where="bottom" className="w-full sm:w-auto" />
            <Link href={ROUTES.en.shop} className="btn w-full bg-white text-violet hover:bg-lilac sm:w-auto">
              Or see the shirts
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
