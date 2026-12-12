# Seasoned store (oldseasoned.com)

Print-on-demand shirts for women aged 50–70 (US store at `/`, German store at `/de/`). Next.js on Vercel,
Stripe checkout, Printful fulfilment.

**Before changing any page, copy, colour or shirt design, read `docs/design-rules.md` and follow it.**
Those rules come from customer research on this exact audience and override general design trends.

- Shirt designs: `lib/designs.ts` (US) and `lib/designs-de.ts` (DE); print colours in `lib/design/types.ts`.
- Site copy: `lib/messages.tsx` (both stores); US promise, order steps and contact copy in `lib/promise.ts`;
  policy pages under `app/(us)/` and `app/de/`. Trust components (photos, payment logos, promise): `components/Trust.tsx`.
- Lifestyle photos: `public/lifestyle/` (900px and 1536px, webp + jpg).
- Model photos: `public/photos/<slug>-<n>.jpg` + `lib/model-photos.ts`. After adding or replacing a photo or a
  Printful mockup run `npm run images` (also runs before every build) and commit the small copies and
  `data/image-variants.json`.
- After touching shirt colours or accents run `npm run check:contrast`; after copy/layout changes run `npm run test:e2e`.
- Store settings (prices, shipping, contact): `lib/config.ts`.
- Analytics events: `docs/analytics.md`.
- Never add fake reviews, ratings, urgency timers or stock counts. Reviews: customers post them on the product page
  (`components/Reviews.tsx`, `app/api/reviews/`), stored in Vercel Blob (`lib/server/reviews.ts`); reviews collected
  by hand go in `data/reviews.json`. The owner gets an email per review with a take-down link (spam/abuse only).
- Referral program ("Give $5, get $5", US only): rules + amounts in `lib/referral.ts`, Stripe logic in
  `lib/server/referral.ts`, form `components/ReferForm.tsx`, page `/refer`. Codes are Stripe promotion codes.
- The Seasoned Table (free Facebook group) + the Seasoned note (email list): read `docs/community.md` first. Group link and
  cadence in `lib/config.ts` → `community`; copy in `lib/community.ts`. Never put a community invite beside Add to cart, in
  the cart/checkout, or in a pop-up.
- Articles (gift/search pieces + Table conversation pieces): read `docs/articles.md` first. Files in `content/articles/*.md`, loader
  `lib/articles.ts`, pages `app/(us)/articles/`. After editing any article run `npm run check:articles`.
