import { NextResponse } from 'next/server';
import { brand } from '@/lib/config';
import { env } from '@/lib/server/env';
import { emailLayout, escapeHtml, sendEmail } from '@/lib/server/email';
import { readUnsubscribe, unsubscribeContact } from '@/lib/server/note';

export const runtime = 'nodejs';

/** Link in the email: show the page with the "Unsubscribe me" button (mail scanners open links, they don't press buttons). */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const to = new URL('/note/', req.url);
  to.searchParams.set('unsub', q.get('e') ?? '');
  to.searchParams.set('s', q.get('s') ?? '');
  return NextResponse.redirect(to, 303);
}

/** One-click unsubscribe: Gmail/Apple Mail (List-Unsubscribe-Post) and the button on /note/. */
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  let e = q.get('e');
  let s = q.get('s');
  if ((req.headers.get('content-type') ?? '').includes('application/json')) {
    const b = (await req.json().catch(() => null)) as { e?: string; s?: string } | null;
    e = b?.e ?? e;
    s = b?.s ?? s;
  }
  const email = readUnsubscribe(e, s);
  if (!email) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const done = await unsubscribeContact(email);
  // If Resend didn't take it, the owner removes her by hand (the law gives 10 days; we promise faster).
  if (!done && env.ownerEmail) {
    await sendEmail(env.ownerEmail, `[${brand.name}] ACTION NEEDED: unsubscribe ${email}`, emailLayout('Unsubscribe by hand', `<p>${escapeHtml(email)} unsubscribed from the Seasoned note, but Resend didn’t accept it. Please set her to unsubscribed in Resend → Audience → Contacts today.</p>`)).catch(() => {});
  }
  return NextResponse.json({ ok: true });
}
