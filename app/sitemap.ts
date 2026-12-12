import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/config';
import { designsFor } from '@/lib/designs';
import { vibeParams } from '@/components/pages/VibePage';
import { ROUTES, productPath, shopPath } from '@/lib/locale';
import { REFERRAL } from '@/lib/referral';
import { allArticles, articlePath } from '@/lib/articles';
import { noSlash } from '@/lib/seo';

// Every public page of both stores, so Google, Bing (which ChatGPT search draws on) and AI
// crawlers find all shirts without having to click through the menus.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const url = (path: string) => `${siteUrl}${noSlash(path)}`;

  const en = ROUTES.en;
  const de = ROUTES.de;

  const pages: MetadataRoute.Sitemap = [
    { url: url(en.home), lastModified: now, changeFrequency: 'weekly', priority: 1, alternates: { languages: { 'en-US': url(en.home), 'de-DE': url(de.home) } } },
    { url: url(en.shop), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    ...vibeParams('en').map((v) => ({ url: url(shopPath('en', v.vibe)), lastModified: now, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...designsFor('en').map((d) => ({ url: url(productPath('en', d.slug)), lastModified: now, changeFrequency: 'weekly' as const, priority: 0.8 })),
    { url: url('/articles'), lastModified: now, changeFrequency: 'weekly' as const, priority: 0.7 },
    ...allArticles().map((a) => ({ url: url(articlePath(a.slug)), lastModified: now, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...[en.about, '/reviews/', en.faq, en.shipping, en.returns, `${REFERRAL.path}/`].map((p) => ({
      url: url(p), lastModified: now, changeFrequency: 'monthly' as const, priority: 0.6,
    })),
    ...[en.privacy, en.terms].map((p) => ({ url: url(p), lastModified: now, changeFrequency: 'yearly' as const, priority: 0.2 })),

    { url: url(de.home), lastModified: now, changeFrequency: 'weekly', priority: 0.9, alternates: { languages: { 'en-US': url(en.home), 'de-DE': url(de.home) } } },
    { url: url(de.shop), lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...vibeParams('de').map((v) => ({ url: url(shopPath('de', v.vibe)), lastModified: now, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...designsFor('de').map((d) => ({ url: url(productPath('de', d.slug)), lastModified: now, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...[de.faq, de.shipping, de.returns].map((p) => ({ url: url(p), lastModified: now, changeFrequency: 'monthly' as const, priority: 0.5 })),
    ...[de.privacy, de.terms, de.imprint].map((p) => ({ url: url(p), lastModified: now, changeFrequency: 'yearly' as const, priority: 0.2 })),
  ];

  return pages;
}
