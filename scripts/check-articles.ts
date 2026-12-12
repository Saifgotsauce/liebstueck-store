// Checks every article in content/articles/ against the mechanical rules (docs/articles.md).
// The voice rules (docs/design-rules.md §4) still need a human read. Run: npm run check:articles
import fs from 'node:fs';
import path from 'node:path';
import { parseArticle, type Article } from '../lib/articles';
import { getDesign, vibesFor } from '../lib/designs';

const DIR = path.join(process.cwd(), 'content', 'articles');
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.md')).sort();
const articles: Article[] = [];
let bad = 0;
let warn = 0;
const fail = (slug: string, msg: string) => { bad++; console.log(`✗ ${slug}: ${msg}`); };
const note = (slug: string, msg: string) => { warn++; console.log(`! ${slug}: ${msg}`); };

for (const f of files) {
  const slug = f.replace(/\.md$/, '');
  try {
    articles.push(parseArticle(slug, fs.readFileSync(path.join(DIR, f), 'utf8')));
  } catch (e) {
    fail(slug, (e as Error).message);
  }
}

const slugs = new Set(articles.map((a) => a.slug));
const titles = new Set<string>();
const STATIC = new Set(['/shop/', '/shipping/', '/returns/', '/faq/', '/about/', '/reviews/', '/refer/', '/the-seasoned-table/', '/note/', '/articles/']);
const vibes = new Set(vibesFor('en').map((v) => v.key));
const BANNED: [RegExp, string][] = [
  [/\belderly\b/i, 'elderly'], [/\bseniors?\b/i, 'senior'], [/anti-?aging/i, 'anti-aging'], [/golden years/i, 'golden years'],
  [/over the hill/i, 'over the hill'], [/\bbladder\b/i, 'bladder'], [/\bmemory loss\b/i, 'memory loss'], [/\bsenile\b/i, 'senile'],
  [/perfect gift for any occasion/i, 'filler: perfect gift for any occasion'], [/so excited/i, 'filler: so excited'],
  [/world-class/i, 'world-class'], [/best shirts? ever/i, 'best shirts ever'], [/—/, 'em dash (use a colon, comma or full stop)'],
  [/\bfuck|\bshit\b/i, 'strong language'], [/https?:\/\//i, 'external link or raw URL'],
  [/as seen on/i, 'as seen on'], [/limited time|only \d+ left|hurry/i, 'urgency language'],
  [/\b(study|studies|survey|research) (shows?|found|finds)\b/i, 'unsourced research claim'], [/\b\d+(\.\d+)? ?%/, 'percentage (needs a source: remove it)'],
  [/\bour customers (say|love|tell)/i, 'invented customer voice'], [/\bone (reader|member|customer) (wrote|told|said)/i, 'invented quote'],
];

for (const a of articles) {
  const s = a.slug;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) fail(s, 'slug must be kebab-case');
  if (!a.title || a.title.length > 78) fail(s, `title missing or over 78 characters (${a.title.length})`);
  if (titles.has(a.title.toLowerCase())) fail(s, 'duplicate title');
  titles.add(a.title.toLowerCase());
  if (a.description.length < 90 || a.description.length > 170) fail(s, `description should be 90–170 characters (is ${a.description.length})`);
  const min = a.kind === 'gift' ? 650 : 520;
  if (a.words < min) fail(s, `only ${a.words} words (min ${min} for ${a.kind})`);
  if (a.words > 1500) note(s, `${a.words} words: long`);
  if (a.shirts.length < 2 || a.shirts.length > 4) fail(s, 'shirts: list 2–4 designs');
  for (const d of a.shirts) {
    const g = getDesign(d);
    if (!g || g.hidden || (g.locale ?? 'en') !== 'en') fail(s, `unknown or non-US shirt "${d}"`);
  }
  if (a.intro.length === 0) fail(s, 'no intro');
  if (a.blocks.filter((b) => b.t === 'h2').length < 3) fail(s, 'needs at least 3 headings');
  const raw = fs.readFileSync(path.join(DIR, `${s}.md`), 'utf8');
  for (const [re, label] of BANNED) if (re.test(raw)) fail(s, `banned: ${label}`);
  // Links
  for (const m of raw.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    const href = m[2];
    const p = href.match(/^\/p\/([^/]+)\/$/);
    const ar = href.match(/^\/articles\/([^/]+)\/$/);
    const sh = href.match(/^\/shop\/([^/]+)\/$/);
    if (p) { if (!getDesign(p[1])) fail(s, `link to unknown shirt ${href}`); }
    else if (ar) { if (!slugs.has(ar[1])) fail(s, `link to unknown article ${href}`); }
    else if (sh) { if (!vibes.has(sh[1] as never) && sh[1] !== 'personalized') fail(s, `link to unknown collection ${href}`); }
    else if (!STATIC.has(href)) fail(s, `link not allowed or not found: ${href}`);
  }
  // Every article should send a gift buyer to at least one shirt page in the text itself.
  if (a.kind === 'gift' && !/\]\(\/(p|shop)\//.test(raw)) note(s, 'no link to a shirt or collection in the text');
  const links = [...raw.matchAll(/\]\(\/articles\//g)].length;
  if (links === 0) note(s, 'no link to a related article');
}
const gifts = articles.filter((a) => a.kind === 'gift').length;
console.log(`\n${articles.length} articles (${gifts} gift, ${articles.length - gifts} table), ${articles.reduce((n, a) => n + a.words, 0)} words. ${bad} problems, ${warn} notes.`);
process.exit(bad ? 1 : 0);
