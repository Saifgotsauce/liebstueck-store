import { brand, formatPrice, siteUrl, stores } from '@/lib/config';
import { teeFromCents } from '@/lib/catalog';
import { designsFor, vibesFor } from '@/lib/designs';
import { ROUTES, productPath, shopPath } from '@/lib/locale';
import { REFERRAL } from '@/lib/referral';
import { allArticles, articlePath } from '@/lib/articles';
import { noSlash } from '@/lib/seo';

// /llms.txt: a plain-text map of the shop for AI assistants (ChatGPT, Claude, Perplexity).
// Built from the same catalogue as the site, so it never goes out of date.
export const dynamic = 'force-static';

export function GET() {
  const u = (p: string) => `${siteUrl}${noSlash(p)}`;
  const us = stores.en;
  const vibes = vibesFor('en');
  const designs = designsFor('en');

  const lines = [
    `# ${brand.name} (oldseasoned.com)`,
    '',
    `> ${brand.description}`,
    '',
    `${brand.name} sells funny slogan T-shirts and hoodies for women aged about 50 to 70, plus gifts for him. ` +
      `Every shirt is printed to order. Tees from ${formatPrice(teeFromCents('en'))}. ` +
      `Free US shipping over ${formatPrice(us.freeShippingFromCents)}` +
      (us.freeShippingWithHoodie ? ' and on any order with a hoodie' : '') +
      `. Many designs can be personalized with a name, year or age. Secure checkout by Stripe. ` +
      `Contact: ${brand.email}. A German store lives at ${u(ROUTES.de.home)}.`,
    '',
    '## Shop',
    `- [All shirts](${u(ROUTES.en.shop)})`,
    ...vibes.map((v) => `- [${v.name}](${u(shopPath('en', v.key))}): ${v.blurb}`),
    '',
    '## Shirts',
    ...designs.map((d) => `- [${d.title}](${u(productPath('en', d.slug))}): ${d.blurb}`),
    '',
    '## Articles',
    `- [All articles](${u('/articles')})`,
    ...allArticles().map((a) => `- [${a.title}](${u(articlePath(a.slug))}): ${a.description}`),
    '',
    '## Help',
    `- [Our story](${u(ROUTES.en.about)})`,
    `- [Customer reviews](${u('/reviews/')})`,
    `- [Questions and answers](${u(ROUTES.en.faq)})`,
    `- [Shipping](${u(ROUTES.en.shipping)})`,
    `- [Swaps and replacements](${u(ROUTES.en.returns)})`,
    `- [Give $5, get $5](${u(`${REFERRAL.path}/`)})`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
