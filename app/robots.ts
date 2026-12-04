import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/config';

// Search engines and AI assistants (ChatGPT, Claude, Perplexity, Google, Bing) may read every
// public page. Cart, checkout, thank-you pages, ad landing pages and the API stay out.
const PRIVATE = ['/api/', '/cart', '/thanks', '/pair/', '/de/warenkorb', '/de/kasse', '/de/danke'];

const AI_AND_SEARCH_BOTS = [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot',
  'DuckDuckBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...AI_AND_SEARCH_BOTS.map((userAgent) => ({ userAgent, allow: '/', disallow: PRIVATE })),
      { userAgent: '*', allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
