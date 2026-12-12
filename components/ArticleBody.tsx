import Link from 'next/link';
import type { Block } from '@/lib/articles';
import { noSlash } from '@/lib/seo';

/** **bold** and [text](/internal/path/) only. External links are not allowed in articles (check:articles). */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        const b = p.match(/^\*\*([^*]+)\*\*$/);
        if (b) return <strong key={i}>{b[1]}</strong>;
        const l = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (l) {
          return (
            <Link key={i} href={noSlash(l[2])} className="font-bold text-violet underline">
              {l[1]}
            </Link>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5 text-[1.15rem] leading-[1.65]">
      {blocks.map((b, i) => {
        if (b.t === 'h2') {
          return (
            <h2 key={i} className="!mt-11 text-[2rem] leading-tight sm:text-[2.3rem]">
              {b.text}
            </h2>
          );
        }
        if (b.t === 'ul' || b.t === 'ol') {
          const Tag = b.t;
          return (
            <Tag key={i} className={`space-y-3 pl-6 ${b.t === 'ul' ? 'list-disc' : 'list-decimal'}`}>
              {b.items.map((it, j) => (
                <li key={j} className="pl-1">
                  <Inline text={it} />
                </li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={i}>
            <Inline text={b.text} />
          </p>
        );
      })}
    </div>
  );
}
