// The Seasoned Table: every word the site says about the group and the email note lives here, so
// the promise stays the same everywhere (docs/community.md). Settings (group link, cadence) are in
// lib/config.ts → `community`.
//
// Rules for this copy (docs/design-rules.md §4 + docs/community.md):
// - Never call her lonely or say she needs friends. People 50+ join groups for fun, advice and
//   recommendations, so that's what we promise.
// - Buying is never the ticket in. No "put on a shirt and you're in".
// - Never "meet the women behind Seasoned": there's no team of women to meet. Members are the point.
// - Only promise what the group really does. Prompts shown before launch are labelled as examples.
import { community } from './config';

export const TABLE = community.name;

/** Link to the community page, tagged with where she came from (?from=, not utm_*, which would overwrite her ad source). */
export const tableHref = (from: string) => `${community.path}?from=${from}`;

/** The recurring conversations, in the order of the week. Launch with these three, add more only once they're busy. */
export const RITUALS = [
  {
    day: 'Mondays',
    name: 'The Unfiltered Question',
    what: 'One question. Honest answers only.',
    examples: ['What have you stopped pretending to enjoy?', 'What’s the best “no” you’ve said this year?'],
  },
  {
    day: 'Wednesdays',
    name: 'Worth Passing Along',
    what: 'The show, recipe, book, place or face cream that actually lived up to the hype.',
    examples: ['What did a friend recommend that turned out to be right?', 'What’s overrated? Be specific.'],
  },
  {
    day: 'Thursdays',
    name: 'Throwback Thursday',
    what: 'Bad haircuts, first cars and the things your mother used to say.',
    examples: ['What hairstyle did you commit to with your whole chest?', 'What did your mother say that you now say?'],
  },
] as const;

export const FOR_WHO = [
  'Women who laugh too loud and don’t apologise for it',
  'Opinions, recommendations and stories worth telling',
  'Grandmas welcome. Grandkids not required',
  'Customers welcome. Buying anything not required',
];

export const NOT_THIS = [
  'No MLM pitches, no “hey hun” messages, no selling to each other',
  'No dating, no politics, no religion fights',
  'No sales feed. Our own posts about shirts are rare and labelled',
  'No messages from strangers: report anyone who DMs you uninvited and they’re out',
];

export const TABLE_FAQ = [
  { q: 'Is it free?', a: 'Yes. Completely free, and it stays free.' },
  {
    q: 'Do I have to buy a shirt?',
    a: 'No. You never have to buy anything to join or to stay. The group is for the conversation, not the checkout.',
  },
  {
    q: 'Who can join?',
    a: 'Women who enjoy a good laugh, an honest opinion and a useful recommendation. It’s made with women roughly 45 to 75 in mind, but nobody checks your birth certificate.',
  },
  {
    q: 'Is it only for grandmothers?',
    a: 'No. Grandmas are very welcome, and so is everyone who isn’t one.',
  },
  {
    q: 'How do I join?',
    a: 'Tap the join button. Facebook asks you to log in, then shows three short questions, including agreeing to the group rules. We usually approve requests within a day.',
  },
  {
    q: 'Is it private?',
    a: 'It’s a private Facebook group: only members can see who’s in it and what’s posted. But any member could screenshot a post, so don’t share anything you’d hate to see passed around.',
  },
  {
    q: 'Who runs it?',
    a: 'The Seasoned team. We read every report, remove spam fast and post as “Seasoned”. We’ll never message you privately to sell you something.',
  },
  {
    q: 'Will you sell to me in there?',
    a: 'Rarely. When we post about shirts it’s labelled, and if we ask for your opinion on a new design, we’ll say that it helps us decide what to make.',
  },
  {
    q: 'How often do you email, and can I stop?',
    a: `The Seasoned note comes ${community.noteCadence}. Every email has an unsubscribe link at the bottom, and one tap is all it takes. Leaving the group is one tap too.`,
  },
];

/** The consent sentence beside the box. Change it → change `community.consentVersion` in lib/config.ts. */
export const NOTE_CONSENT = `Yes, email me the Seasoned note (${community.noteCadence}): a good question, a recommendation and the best of ${TABLE}. I can unsubscribe any time.`;
