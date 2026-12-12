# Articles (`/articles/`)

Two kinds of piece, one file each in `content/articles/<slug>.md` (format at the top of `lib/articles.ts`).
After writing or editing run `npm run check:articles`.

| Kind | What it is | Where it works |
| --- | --- | --- |
| `gift` | Answers something she, or her daughter, types into Google ("funny 60th birthday gifts for mom"). Ends with 2–4 shirts. | Google, the Page, ads' landing links later |
| `table` | A conversation piece ("What have you stopped pretending to enjoy?"). Ends with one quiet invitation to The Seasoned Table. | The Seasoned note (email), Facebook posts, then the group |

Write each piece once; the same article goes on the site, in the note and on the Page.

## Rules

- Voice and facts: `docs/design-rules.md` §4 and the Seasoned voice. Confident, a little rude, never mean. Independence, not decline.
- **No invented anything.** No made-up members, customers, quotes, stories ("my grandma…"), surveys or percentages. Opinion and
  practical advice are fine. A fact from outside (a survey, a law) needs a source named in the sentence, and you check it.
- **No prices in the text.** Prices change; the shirt cards under the article show the real one. Shipping, delivery and the
  promise only as written in `lib/promise.ts` / the shipping page.
- Only internal links, only to pages that exist (`check:articles` checks). Shirts are linked as `/p/<slug>/`.
- Gift pieces must be useful without the shirt: give real alternatives, not only our products.
- Table pieces: no selling, no "join now!" in the text. The invitation block does that, once, at the end. Never a Facebook link in
  the text (only the Table landing page links to Facebook, `docs/community.md`).
- Never "elderly", "senior", "anti-aging", "golden years", "over the hill", bladder or memory jokes (the checker blocks them).
- No em dashes (—). Use a full stop, a colon or a comma.
- Every article has the same publish date (`ARTICLES_PUBLISHED` in `lib/articles.ts`). Change `dateModified` honestly if you
  rewrite one.
- Slow burn: SEO takes months. Don't judge these on this week's sales. Judge the note and the Page first, search later.
