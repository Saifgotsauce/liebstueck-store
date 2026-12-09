# The Seasoned Table: how the site, the group and the email note fit together

Plan of record: "Seasoned Community Plan v2" (Dec 9, 2026, in the project chat). This file is the short version
for anyone changing the site.

**The store is where she buys. The group is where she belongs. The note is for women who don't want Facebook.**
Buying is never the ticket in, and the group is never a disguised sales channel.

## What's built

| Where | What | File |
| --- | --- | --- |
| `/the-seasoned-table/` | The landing page: promise, weekly conversations (examples labelled), who it's for / isn't, how joining works, safety, note sign-up, FAQ | `app/(us)/the-seasoned-table/page.tsx` |
| Settings | Group link, note cadence, consent version | `lib/config.ts` → `community` |
| All copy | Rituals, who/not, FAQ, consent sentence | `lib/community.ts` |
| Invitations | Home (one hero line + block after the collections), product (below reviews, above "More from"), thanks, About, FAQ, footer, header + phone menu | `components/CommunityInvite.tsx` |
| Emails | Order confirmation and "Did it fit?" each get one line + link | `app/api/webhooks/stripe/route.ts`, `app/api/webhooks/printful/route.ts` |
| Note sign-up | Form → confirm email → "Yes" button on `/note/` → Resend Contacts + welcome note + owner's consent copy. One-tap unsubscribe (+ List-Unsubscribe header) | `components/NoteForm.tsx`, `lib/server/note.ts`, `app/api/note/*`, `app/(us)/note/` |

**Before the group exists** (`community.groupUrl` empty) everything says "opening soon" and the red button is
the email list. Paste the group link into `community.groupUrl` and every invitation switches to "Join".
Don't paste it until the group is seeded (25–50 real members talking) and someone checks it every day.

## Placement rules (don't break these)

- Never beside or above Add to cart. Never in the cart or checkout. Never a pop-up, exit pop-up or gate.
- On the home page, shopping stays first: the community gets one text line in the hero and one block after
  the shirts and collections.
- Every invitation goes to the landing page, which explains the group before asking. Only the landing page
  links to Facebook.
- Copy: never "lonely", never "make new friends", never "meet the women behind Seasoned" (there's no team of
  women to meet). Promise conversation, recommendations and laughs. Examples are labelled as examples until
  real posts exist, and real posts only appear with the member's permission.

## Collections are sorted by attitude, not age

Unbothered · Says It Out Loud · Grandma Rules · Off the Clock · Big Birthdays · Holiday · (Gifts for Him:
`secondary`, off the desktop menu and the home list). No collection is called "Aging". `/shop/aging/`
redirects to `/shop/unbothered/`.

## Email note: the legal bits

The sender is in Canada, so CASL applies on top of CAN-SPAM:
- Consent is a box she ticks herself, with the exact sentence (`NOTE_CONSENT`) and its version stored with
  her contact; the owner's "Note sign-up confirmed" email is the backup record. Keep those emails.
- Every note needs the unsubscribe link and the sender's mailing address. **Fill in `legal.mailingAddress` in
  `lib/config.ts` before sending the first note** (a PO box or mail service is fine for CAN-SPAM; CASL wants a
  valid mailing address). The welcome note adds it automatically once it's set.
- Send notes as Resend Broadcasts to contacts with `unsubscribed = false` (optionally a segment set in
  `RESEND_NOTE_SEGMENT_ID`). Customers who didn't sign up are not on the list.

## Weekly numbers (keep them apart)

Shop: sessions, add to cart, purchases, margin. Community: `CommunityLandingView`, `FacebookGroupClick`, approved
joins (Facebook → Group → Insights), members who posted or replied this week, member-started threads.
Note: confirmed sign-ups, unsubscribes. Never report email subscribers as members, or reactions as activity.
