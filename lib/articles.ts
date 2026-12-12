// Articles: plain text files in content/articles/<slug>.md, read at build time.
//
// File format (kept deliberately small, so writing one never needs code):
//   ---
//   title: The headline (sentence case, no clickbait)
//   description: One or two sentences for Google (110–160 characters).
//   kind: gift | table
//   shirts: slug-one, slug-two, slug-three     (2–4 designs from lib/designs.ts that fit the piece)
//   ---
//   Intro paragraph(s).
//
//   ## A heading
//   Paragraph with **bold** and a [link](/p/some-shirt/).
//
//   - bullet
//   - bullet
//
// `gift` = answers something she (or her daughter) types into Google, and links to shirts.
// `table` = a conversation piece for the Seasoned note and the Table, written once and used everywhere.
// Rules: docs/design-rules.md §4 (voice) + docs/articles.md. `npm run check:articles` enforces the mechanical ones.
import fs from 'node:fs';
import path from 'node:path';

export type ArticleKind = 'gift' | 'table';
export type Block =
  | { t: 'p'; text: string }
  | { t: 'h2'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] };

export type Article = {
  slug: string;
  title: string;
  description: string;
  kind: ArticleKind;
  shirts: string[];
  /** Blocks before the first heading */
  intro: Block[];
  blocks: Block[];
  words: number;
  minutes: number;
};

/** The day the first batch was written. Every article shares it: there is no honest way to pretend otherwise. */
export const ARTICLES_PUBLISHED = '2026-12-12';

const DIR = path.join(process.cwd(), 'content', 'articles');

export function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  const chunks = body.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  for (const raw of chunks) {
    const chunk = raw.trim();
    if (!chunk) continue;
    if (chunk.startsWith('## ')) {
      blocks.push({ t: 'h2', text: chunk.slice(3).trim() });
    } else if (/^- /.test(chunk)) {
      blocks.push({ t: 'ul', items: chunk.split('\n').map((l) => l.replace(/^- /, '').trim()).filter(Boolean) });
    } else if (/^1\. /.test(chunk)) {
      blocks.push({ t: 'ol', items: chunk.split('\n').map((l) => l.replace(/^\d+\.\s+/, '').trim()).filter(Boolean) });
    } else {
      blocks.push({ t: 'p', text: chunk.replace(/\n/g, ' ') });
    }
  }
  return blocks;
}

export function parseArticle(slug: string, source: string): Article {
  const m = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`Article ${slug}: missing --- front matter ---`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const kind = meta.kind as ArticleKind;
  if (kind !== 'gift' && kind !== 'table') throw new Error(`Article ${slug}: kind must be gift or table`);
  const all = parseBody(m[2]);
  const firstH2 = all.findIndex((b) => b.t === 'h2');
  const text = all.map((b) => (b.t === 'p' || b.t === 'h2' ? b.text : b.items.join(' '))).join(' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: meta.title ?? '',
    description: meta.description ?? '',
    kind,
    shirts: (meta.shirts ?? '').split(',').map((s) => s.trim()).filter(Boolean),
    intro: firstH2 === -1 ? all : all.slice(0, firstH2),
    blocks: firstH2 === -1 ? [] : all.slice(firstH2),
    words,
    minutes: Math.max(2, Math.round(words / 200)),
  };
}

let cache: Article[] | null = null;

/** Every article, gift pieces and Table pieces interleaved by file name. */
export function allArticles(): Article[] {
  if (cache) return cache;
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.md')).sort() : [];
  cache = files.map((f) => parseArticle(f.replace(/\.md$/, ''), fs.readFileSync(path.join(DIR, f), 'utf8')));
  return cache;
}

export const getArticle = (slug: string) => allArticles().find((a) => a.slug === slug);
export const articlePath = (slug: string) => `/articles/${slug}/`;
