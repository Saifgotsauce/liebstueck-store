import { NextResponse } from 'next/server';
import { env } from '@/lib/server/env';
import { cleanFirstName, cleanSource, normalizeNoteEmail, sendConfirm } from '@/lib/server/note';

export const runtime = 'nodejs';

/** POST /api/note {email, name?, source, consent: true} → emails her a confirm link. Nothing is stored until she confirms. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; name?: unknown; source?: unknown; consent?: unknown; website?: unknown } | null;
  if (body?.website) return NextResponse.json({ error: 'Please try again.' }, { status: 400 }); // bots fill the hidden field
  const email = normalizeNoteEmail(body?.email);
  if (!email) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });
  if (body?.consent !== true) return NextResponse.json({ error: 'Please tick the box to say yes to the emails.' }, { status: 400 });
  if (!env.resendApiKey || !env.emailFrom || !env.printFileSecret) {
    return NextResponse.json({ error: 'Sign-ups aren’t switched on yet. Please try again later.' }, { status: 503 });
  }
  const sent = await sendConfirm({ e: email, n: cleanFirstName(body?.name), s: cleanSource(body?.source) }).catch(() => false);
  if (!sent) return NextResponse.json({ error: 'We couldn’t send the email just now. Please try again in a minute.' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
