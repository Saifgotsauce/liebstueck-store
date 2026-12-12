import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleBody from '@/components/ArticleBody';
import CommunityInvite from '@/components/CommunityInvite';
import { ProductGrid } from '@/components/ProductCard';
import { ARTICLES_PUBLISHED, allArticles, articlePath, getArticle } from '@/lib/articles';
import { brand, siteUrl } from '@/lib/config';
import { getDesign } from '@/lib/designs';
import { ROUTES } from '@/lib/locale';

export const dynamicParams = false;
export const generateStaticParams = () => allArticles().map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.description,
    alternates: { canonical: articlePath(a.slug) },
    openGraph: { type: 'article', siteName: brand.name, locale: 'en_US', title: a.title, description: a.description, publishedTime: ARTICLES_PUBLISHED, url: articlePath(a.slug), images: [{ url: '/og/not-old-seasoned.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: a.title, description: a.description },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const shirts = a.shirts.map((s) => getDesign(s)).filter((d): d is NonNullable<typeof d> => !!d);
  // A stable, small "read next": the next three of the same kind, wrapping round.
  const i = allArticles().filter((x) => x.kind === a.kind).findIndex((x) => x.slug === a.slug);
  const same = allArticles().filter((x) => x.kind === a.kind);
  const next = [1, 2, 3].map((n) => same[(i + n) % same.length]).filter((x) => x && x.slug !== a.slug);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    datePublished: ARTICLES_PUBLISHED,
    dateModified: ARTICLES_PUBLISHED,
    author: { '@type': 'Organization', name: brand.name },
    publisher: { '@type': 'Organization', name: brand.name, url: siteUrl },
    mainEntityOfPage: `${siteUrl}${articlePath(a.slug)}`,
    image: `${siteUrl}/og/not-old-seasoned.jpg`,
    inLanguage: 'en-US',
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Articles', item: `${siteUrl}/articles` },
      { '@type': 'ListItem', position: 3, name: a.title, item: `${siteUrl}${articlePath(a.slug)}` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <article>
        <header className="bg-lilac">
          <div className="wrap py-9 lg:py-14">
            <p className="text-[1.05rem] font-bold text-violet">
              <Link href="/articles" className="underline">Articles</Link> · {a.kind === 'gift' ? 'Gift ideas' : 'From The Seasoned Table'}
            </p>
            <h1 className="mt-3 max-w-3xl text-[2.5rem] leading-[1.05] sm:text-[3.4rem]">{a.title}</h1>
            <p className="mt-4 text-[1.05rem] text-ink-soft">
              By {brand.signOff} · {a.minutes} min read
            </p>
          </div>
        </header>
        <div className="wrap mt-10 max-w-3xl">
          <div className="text-[1.25rem] leading-[1.6]">
            <ArticleBody blocks={a.intro} />
          </div>
          <div className="mt-6">
            <ArticleBody blocks={a.blocks} />
          </div>
        </div>
      </article>

      {shirts.length > 0 && (
        <section className="wrap mt-14" aria-labelledby="shirts">
          <h2 id="shirts" className="text-[2rem] sm:text-[2.3rem]">
            {a.kind === 'gift' ? 'Shirts that go with this' : 'If you want the shirt for it'}
          </h2>
          <div className="mt-6">
            <ProductGrid designs={shirts} eagerCount={0} />
          </div>
          <Link href={ROUTES.en.shop} className="btn btn-red mt-8 w-full sm:w-auto">
            See all shirts
          </Link>
        </section>
      )}

      {a.kind === 'table' && (
        <CommunityInvite placement="article" className="wrap mt-14" />
      )}

      {next.length > 0 && (
        <section className="wrap mt-14" aria-labelledby="more">
          <h2 id="more" className="text-[2rem] sm:text-[2.3rem]">Keep reading</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {next.map((x) => (
              <li key={x.slug}>
                <Link href={articlePath(x.slug)} className="block h-full rounded-2xl bg-white p-5 no-underline ring-1 ring-lilac-line hover:ring-2 hover:ring-violet">
                  <span className="font-display text-[1.3rem] font-black leading-tight text-violet">{x.title}</span>
                  <span className="mt-2 block text-[1rem] text-ink-soft">{x.minutes} min read</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href="/articles" className="font-bold text-violet underline">All articles</Link>
          </p>
        </section>
      )}
    </>
  );
}
