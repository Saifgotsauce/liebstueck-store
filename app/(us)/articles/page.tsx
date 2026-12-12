import type { Metadata } from 'next';
import Link from 'next/link';
import { allArticles, articlePath } from '@/lib/articles';
import { TABLE } from '@/lib/community';
import { ROUTES } from '@/lib/locale';

export const metadata: Metadata = {
  title: 'Articles: gift ideas and good conversation',
  description: 'Gift ideas for the women who say what they think, and honest conversation pieces from The Seasoned Table. Written by the Seasoned team.',
  alternates: { canonical: '/articles/' },
};

export default function ArticlesIndex() {
  const all = allArticles();
  const gifts = all.filter((a) => a.kind === 'gift');
  const table = all.filter((a) => a.kind === 'table');
  const Row = ({ a }: { a: (typeof all)[number] }) => (
    <li>
      <Link href={articlePath(a.slug)} className="block rounded-2xl bg-white p-5 no-underline ring-1 ring-lilac-line hover:ring-2 hover:ring-violet">
        <h3 className="font-display text-[1.45rem] font-black leading-tight text-violet">{a.title}</h3>
        <p className="mt-2 text-[1.05rem] leading-snug text-ink">{a.description}</p>
        <p className="mt-2 text-[1rem] text-ink-soft">{a.minutes} min read</p>
      </Link>
    </li>
  );
  return (
    <>
      <section className="bg-lilac">
        <div className="wrap py-10 lg:py-14">
          <h1 className="text-[2.7rem] leading-[1] sm:text-[3.6rem]">Read something good.</h1>
          <p className="mt-4 max-w-2xl text-[1.2rem] leading-relaxed">
            Gift ideas for women who say what they think, and conversation pieces for the kitchen table. Written by the Seasoned team, with no fluff and no “golden years”.
          </p>
        </div>
      </section>
      <div className="wrap mt-12 space-y-14">
        <section aria-labelledby="gifts">
          <h2 id="gifts" className="text-[2.1rem] sm:text-[2.4rem]">Gift ideas</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {gifts.map((a) => <Row key={a.slug} a={a} />)}
          </ul>
        </section>
        <section aria-labelledby="table">
          <h2 id="table" className="text-[2.1rem] sm:text-[2.4rem]">From {TABLE}</h2>
          <p className="mt-3 max-w-2xl text-[1.12rem] leading-relaxed">The questions and opinions we’d rather argue about than the weather.</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {table.map((a) => <Row key={a.slug} a={a} />)}
          </ul>
        </section>
        <div>
          <Link href={ROUTES.en.shop} className="btn btn-red w-full sm:w-auto">Shop all shirts</Link>
        </div>
      </div>
    </>
  );
}
