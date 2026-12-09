import { NextResponse } from 'next/server';
import { confirmSignup, readConfirm } from '@/lib/server/note';

export const runtime = 'nodejs';

/** POST /api/note/confirm {d, s} – the "Yes, send me the note" button on /note/. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { d?: string; s?: string } | null;
  const p = readConfirm(body?.d ?? null, body?.s ?? null);
  if (p === 'expired') return NextResponse.json({ error: 'expired' }, { status: 410 });
  if (!p) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  try {
    await confirmSignup(p);
    return NextResponse.json({ ok: true, source: p.s });
  } catch (e) {
    console.error('Note confirm failed', e);
    return NextResponse.json({ error: 'failed' }, { status: 502 });
  }
}
