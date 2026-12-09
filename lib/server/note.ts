import 'server-only';
import crypto from 'node:crypto';
import { brand, community, communityOpen, isPlaceholder, legal, siteUrl } from '../config';
import { NOTE_CONSENT, RITUALS, TABLE } from '../community';
import { emailLayout, escapeHtml, sendEmail } from './email';
import { env, requireEnv } from './env';

// The Seasoned note: the opt-in email list (docs/community.md).
//
// Double opt-in, because the sender is in Canada (CASL) and the list has to be clean:
// 1. The form posts {email, first name, source, consent ticked} → we email a confirm link. Nothing is stored yet.
// 2. She taps the link, then "Yes" on /note/ (a button, so mail scanners can't confirm for her) → she's added to Resend Contacts with where she signed up, when, and which consent
//    wording she agreed to; she gets the welcome note; the owner gets a copy of that record.
// 3. Every note has a one-tap unsubscribe link (and the List-Unsubscribe header Gmail and Apple Mail show).
//
// Links are signed with PRINT_FILE_SECRET (prefixed "note:"), the same way review take-down links are.
// Email subscribers are NOT group members. Report them separately (docs/analytics.md).

const CONFIRM_DAYS = 7;
export const NOTE_SOURCES = ['table-page', 'home', 'product', 'thanks', 'footer', 'about', 'faq', 'email'] as const;
export type NoteSource = (typeof NOTE_SOURCES)[number];

type Pending = { e: string; n: string; s: NoteSource; t: number; v: string };

const sign = (data: string) => crypto.createHmac('sha256', requireEnv('printFileSecret')).update(`note:${data}`).digest('base64url').slice(0, 32);
const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function normalizeNoteEmail(v: unknown) {
  const e = typeof v === 'string' ? v.trim().toLowerCase() : '';
  return e.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : null;
}
export const cleanFirstName = (v: unknown) => (typeof v === 'string' ? v.replace(/[<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40) : '');
export const cleanSource = (v: unknown): NoteSource => (NOTE_SOURCES.includes(v as NoteSource) ? (v as NoteSource) : 'table-page');

// ── Links ────────────────────────────────────────────────────────────────────
function confirmUrl(p: Pending) {
  const d = Buffer.from(JSON.stringify(p)).toString('base64url');
  // A page with a button, not an API link: mail scanners open links on their own and must not confirm for her.
  return `${siteUrl}/note/?d=${d}&s=${sign(d)}`;
}
export function readConfirm(d: string | null, s: string | null): Pending | 'expired' | null {
  if (!d || !s || !same(s, sign(d))) return null;
  try {
    const p = JSON.parse(Buffer.from(d, 'base64url').toString('utf8')) as Pending;
    if (!p.e || !p.t) return null;
    return Date.now() - p.t > CONFIRM_DAYS * 86_400_000 ? 'expired' : p;
  } catch {
    return null;
  }
}
export function unsubscribeUrl(email: string) {
  const e = Buffer.from(email).toString('base64url');
  return `${siteUrl}/api/note/unsubscribe?e=${e}&s=${sign(`unsub:${email}`)}`;
}
export function readUnsubscribe(e: string | null, s: string | null) {
  if (!e || !s) return null;
  const email = Buffer.from(e, 'base64url').toString('utf8');
  return normalizeNoteEmail(email) && same(s, sign(`unsub:${email}`)) ? email : null;
}

// ── Resend Contacts ──────────────────────────────────────────────────────────
const API = () => process.env.RESEND_API_BASE || 'https://api.resend.com';
const auth = () => ({ Authorization: `Bearer ${env.resendApiKey}`, 'Content-Type': 'application/json' });

/** Add (or re-subscribe) her in Resend Contacts. Returns false when Resend isn't set up or refused. */
async function saveContact(p: Pending, confirmedAt: string) {
  if (!env.resendApiKey) return false;
  const properties = { seasoned_source: p.s, seasoned_consent: p.v, seasoned_signed_up: new Date(p.t).toISOString(), seasoned_confirmed: confirmedAt };
  const segments = process.env.RESEND_NOTE_SEGMENT_ID ? [{ id: process.env.RESEND_NOTE_SEGMENT_ID }] : undefined;
  const base = { email: p.e, ...(p.n ? { first_name: p.n } : {}), unsubscribed: false, ...(segments ? { segments } : {}) };
  // Custom properties only stick if they exist in Resend (Audience → Properties). If they don't, save without them:
  // the owner's copy of the sign-up email is the consent record either way.
  for (const body of [{ ...base, properties }, base]) {
    const res = await fetch(`${API()}/contacts`, { method: 'POST', headers: auth(), body: JSON.stringify(body) }).catch(() => null);
    if (res?.ok) return true;
    const text = (await res?.text().catch(() => '')) ?? '';
    // Already a contact (e.g. signed up, unsubscribed, signed up again): switch her back on.
    if (res && (res.status === 409 || /already exists/i.test(text))) {
      const upd = await fetch(`${API()}/contacts/${encodeURIComponent(p.e)}`, { method: 'PATCH', headers: auth(), body: JSON.stringify({ unsubscribed: false, ...(p.n ? { first_name: p.n } : {}) }) }).catch(() => null);
      return !!upd?.ok;
    }
    console.error('Resend contact create failed', res?.status, text.slice(0, 300));
  }
  return false;
}

export async function unsubscribeContact(email: string) {
  if (!env.resendApiKey) return false;
  const res = await fetch(`${API()}/contacts/${encodeURIComponent(email)}`, { method: 'PATCH', headers: auth(), body: JSON.stringify({ unsubscribed: true }) }).catch(() => null);
  if (!res?.ok) console.error('Resend unsubscribe failed', res?.status, await res?.text().catch(() => ''));
  return !!res?.ok;
}

// ── Emails ───────────────────────────────────────────────────────────────────
/** Who sent this and how to stop it: CAN-SPAM and CASL want both in every marketing email. */
function senderFooter(email: string) {
  const address = isPlaceholder(legal.mailingAddress) ? '' : ` · ${escapeHtml(legal.mailingAddress)}`;
  return `<p style="font-size:14px;color:#5E5468;margin-top:22px;border-top:1px solid #E5DCEF;padding-top:14px">You’re getting this because you asked for the Seasoned note at ${escapeHtml(siteUrl.replace(/^https?:\/\//, ''))}. Sent by ${escapeHtml(brand.name)} · ${escapeHtml(brand.email)}${address}.<br><a href="${unsubscribeUrl(email)}" style="color:#5B2A86;font-weight:bold">Unsubscribe</a> (one tap, no questions).</p>`;
}
const button = (href: string, label: string) =>
  `<p style="margin:22px 0"><a href="${href}" style="display:inline-block;background:#E2342B;color:#fff;padding:14px 24px;border-radius:999px;font-weight:bold;font-size:17px;text-decoration:none">${label}</a></p>`;
const tablePage = (campaign: string) => `${siteUrl}${community.path}?utm_source=email&utm_medium=note&utm_campaign=${campaign}`;

export async function sendConfirm(p: Omit<Pending, 't' | 'v'>) {
  const pending: Pending = { ...p, t: Date.now(), v: community.consentVersion };
  const hi = p.n ? `${escapeHtml(p.n)}, one` : 'One';
  const html = emailLayout(
    `${hi} tap and you’re on the list`,
    `<p>You asked for the Seasoned note. Tap the button to say yes, and that’s it.</p>
${button(confirmUrl(pending), 'Yes, send me the note')}
<p>What you’re saying yes to: “${escapeHtml(NOTE_CONSENT)}”</p>
<p style="color:#5E5468">Didn’t ask for this? Ignore this email and you won’t hear from us. The link stops working in ${CONFIRM_DAYS} days.</p>`,
  );
  return sendEmail(p.e, 'Tap to confirm your Seasoned note', html);
}

export async function confirmSignup(p: Pending) {
  const confirmedAt = new Date().toISOString();
  const saved = await saveContact(p, confirmedAt);
  const open = communityOpen();
  const ritual = RITUALS[0];
  const hello = p.n ? `${escapeHtml(p.n)}, you’re in` : 'You’re in';
  const html = emailLayout(
    `${hello}. Pull up a chair.`,
    `<p>Here’s what to expect: ${escapeHtml(community.noteCadence)}, one good question, one thing worth passing along and the best of ${escapeHtml(TABLE)}. No daily noise. No “last chance!” emails.</p>
<p style="background:#F2ECF8;border-radius:10px;padding:14px 16px"><strong>Your first question:</strong> ${escapeHtml(ritual.examples[0])}<br>Hit reply and tell us. A real person reads every answer.</p>
${
  open
    ? `<p>The conversation lives in ${escapeHtml(TABLE)}, our free private Facebook group. Stories, opinions, good recommendations, zero sales pitches.</p>${button(tablePage('welcome'), `Join ${escapeHtml(TABLE)}`)}`
    : `<p>${escapeHtml(TABLE)}, our free private Facebook group, is opening soon. You’re on the list, so you’ll get the invitation first.</p>`
}
${senderFooter(p.e)}`,
  );
  await sendEmail(p.e, `${p.n ? `${p.n}, you’re` : 'You’re'} on the list`, html, undefined, undefined, listUnsubscribe(p.e));
  if (env.ownerEmail) {
    const rec = [
      ['Email', p.e],
      ['First name', p.n || '–'],
      ['Signed up on', p.s],
      ['Asked at', new Date(p.t).toISOString()],
      ['Confirmed at', confirmedAt],
      ['Consent wording', `${p.v}: “${NOTE_CONSENT}”`],
      ['Saved in Resend Contacts', saved ? 'yes' : 'NO – add her by hand (Resend → Audience → Contacts)'],
    ]
      .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;font-weight:bold;vertical-align:top">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`)
      .join('');
    await sendEmail(env.ownerEmail, `[${brand.name}] Note sign-up confirmed${saved ? '' : ' – ACTION NEEDED'}`, emailLayout('New Seasoned note sign-up', `<p>Keep this email: it’s the consent record (CASL / CAN-SPAM).</p><table>${rec}</table>`)).catch(() => {});
  }
  return saved;
}

/** One-click unsubscribe header (RFC 8058). */
export const listUnsubscribe = (email: string) => ({
  'List-Unsubscribe': `<${unsubscribeUrl(email)}>, <mailto:${brand.email}?subject=Unsubscribe>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
});
