// ─────────────────────────────────────────────────────────────────────────────
// Brand + shop settings. Change the brand name, contact details, prices, shipping
// and offers here – everything on the site reads from this file.
// Square brackets [like this] mark details to fill in before launch.
// ─────────────────────────────────────────────────────────────────────────────

export const brand = {
  name: 'Seasoned',
  tagline: 'Not old. Seasoned.',
  // Browser tab + search results
  description:
    'Funny shirts for women who stopped asking permission: unbothered, outspoken, grandmas who make the rules, retired and big birthdays. Personalize with names and years. Printed to order.',
  email: 'hello@oldseasoned.com', // public support address (shown on the site)
  /** Facebook Messenger link for the shop's page, e.g. 'https://m.me/oldseasoned'. Hidden while empty. */
  messengerUrl: '',
  /** How support emails and pages sign off. Never invent a person (docs/design-rules.md §5). */
  signOff: 'The Seasoned team',
};

/**
 * The Seasoned Table: the free private Facebook group (docs/community.md).
 * While `groupUrl` is empty the site says the doors open soon and only offers the email list.
 * Paste the group's link here (e.g. 'https://www.facebook.com/groups/theseasonedtable') once the
 * group is set up, seeded and someone is moderating it, and every invitation switches to "Join".
 */
export const community = {
  name: 'The Seasoned Table',
  path: '/the-seasoned-table/',
  groupUrl: '',
  /** Shown next to the email form. Must match what you really send. */
  noteCadence: 'about twice a month',
  /** Change the version whenever the consent sentence on the form changes (kept with each sign-up). */
  consentVersion: 'note-v1-2026-12-09',
};
export const communityOpen = () => community.groupUrl.trim().length > 0;

/** The US store's customer promise (docs/design-rules.md §5). Wording lives in lib/promise.ts. */
export const promise = {
  /** Wrong size: we print and send the right one for this flat fee, she keeps the first one. */
  sizeSwapCents: 995,
  /** Days after delivery to report a problem (Printful needs reports within 30 days). */
  problemDays: 30,
  /** Tracking stuck this many business days = we treat it as lost. */
  lostAfterBusinessDays: 7,
};

import type { Locale } from './locale';

type Bundle = { minItems: number; percent: number };
export type Store = {
  locale: Locale;
  currency: 'USD' | 'EUR';
  /** Intl locale for numbers and dates */
  intl: string;
  /** Prices already include VAT (Germany) or tax is added at checkout (US). */
  vatIncluded: boolean;
  shippingCents: number;
  freeShippingFromCents: number;
  /** Any order with a hoodie in it ships free, whatever the total. */
  freeShippingWithHoodie: boolean;
  bundles: Bundle[];
  deliveryMinDays: number;
  deliveryMaxDays: number;
  shipToCountries: readonly string[];
  /** Printful stock region to check availability against */
  fulfilmentRegion: 'US' | 'EU';
  maxQuantityPerItem: number;
  maxItemsPerOrder: number;
  holiday: { name: string; orderBy: string };
  /** The business day to promise as "get it by" on product pages (US). Inside min–max. */
  deliveryByDays?: number;
  /**
   * Store-wide sale. Off (null) until you run a real one, e.g. { percent: 20, label: 'Black Friday', ends: 'Monday' }.
   * When on, every price drops by `percent` at checkout too, and the regular price shows crossed out.
   * US (FTC 16 CFR 233): only cross out a price you really charged for a good while before the sale.
   * Germany (§ 11 PAngV): the crossed-out price must be your lowest price of the last 30 days.
   */
  sale: null | { percent: number; label: string; ends?: string };
  /**
   * Holiday pricing (US tees): today's prices are the holiday price, and the tee price goes up to
   * `teeCents` on `from`. Shown as a future price, never crossed out: $44.99 hasn't been charged yet.
   * Only say it if you really raise the price on that day (lib/catalog.ts + lib/prices.ts).
   */
  holidayPrice: null | { teeCents: number; from: string };
};

const BUNDLES: Bundle[] = [
  { minItems: 3, percent: 15 },
  { minItems: 2, percent: 10 },
];

export const stores: Record<Locale, Store> = {
  en: {
    locale: 'en',
    currency: 'USD',
    intl: 'en-US',
    vatIncluded: false,
    shippingCents: 495,
    freeShippingFromCents: 5000,
    freeShippingWithHoodie: true,
    bundles: BUNDLES,
    deliveryMinDays: 5,
    deliveryMaxDays: 9,
    deliveryByDays: 8,
    shipToCountries: ['US'],
    fulfilmentRegion: 'US',
    maxQuantityPerItem: 10,
    maxItemsPerOrder: 20,
    holiday: { name: 'Christmas', orderBy: '2026-12-11' },
    sale: null,
    holidayPrice: { teeCents: 4499, from: 'January 2' },
  },
  de: {
    locale: 'de',
    currency: 'EUR',
    intl: 'de-DE',
    vatIncluded: true,
    shippingCents: 495,
    freeShippingFromCents: 5000,
    freeShippingWithHoodie: false,
    bundles: BUNDLES,
    // printed in Printful's EU facilities (2–5 days) + 4–7 days to Germany
    deliveryMinDays: 6,
    deliveryMaxDays: 10,
    shipToCountries: ['DE'],
    fulfilmentRegion: 'EU',
    maxQuantityPerItem: 10,
    maxItemsPerOrder: 20,
    holiday: { name: 'Weihnachten', orderBy: '2026-12-10' },
    sale: null,
    holidayPrice: null,
  },
};

/** The US store (most of the code was written for it first). */
export const shop = stores.en;

// Shown on the policy pages. No street address is shown publicly unless you add one here.
export const legal = {
  businessName: '[Legal business name]',
  contactEmail: brand.email,
  // Where returns or legal letters can be sent (optional; leave the brackets to hide it)
  mailingAddress: '[Mailing address]',
  governingLaw: '[State], United States',
  lastUpdated: 'November 10, 2026',
};

/**
 * German store: seller details for the Impressum, GPSR and the legal pages.
 * German law (§ 5 DDG) needs a real name and a postal address that can receive letters
 * (a business address service is fine, a PO box is not). Fill these in before German ads run.
 */
export const legalDe = {
  name: '[Vor- und Nachname]',
  /** optional trading name shown after the name, e.g. "Seasoned" */
  tradingAs: brand.name,
  street: '[Straße und Hausnummer]',
  city: '[PLZ und Ort]',
  country: '[Land]',
  email: brand.email,
  phone: '', // optional
  vatId: '', // USt-IdNr., once you have one
  /** Where withdrawn (non-personalized) shirts go back to. Printful doesn't take returns, so use your own address. */
  returnAddress: '[Rücksendeadresse]',
  /** EU responsible person for product safety (GPSR) – Printful's, unless you have your own in the EU */
  euResponsible: { name: 'SINDEN VENTURES LIMITED', address: 'Markou Evgenikou 11, Mesa Geitonia 4002 Limassol, Zypern', email: 'gpsr@sindenventures.com' },
  lastUpdated: '9. November 2026',
};

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const isDemo = process.env.NEXT_PUBLIC_DEMO === '1';

const MONEY: Record<Locale, [Intl.NumberFormat, Intl.NumberFormat]> = {
  en: [new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })],
  de: [new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }), new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })],
};
/** $34.95 / 29,95 €, but $50 / 50 € for round amounts. */
export function formatPrice(cents: number, locale: Locale = 'en') {
  const [money, whole] = MONEY[locale];
  return cents % 100 === 0 ? whole.format(cents / 100) : money.format(cents / 100);
}

export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());
