import type { Metadata } from 'next';
import { Suspense } from 'react';
import NoteAction from '@/components/NoteAction';

export const metadata: Metadata = {
  title: 'The Seasoned note',
  robots: { index: false, follow: false },
};

// Landing for the links in note emails: "Yes, send me the note" (double opt-in) and "Unsubscribe".
// Both need a button press, so mail scanners that open links can't confirm or unsubscribe for her.
export default function NotePage() {
  return (
    <div className="wrap max-w-2xl pt-12 sm:pt-16">
      <Suspense fallback={<p className="text-lg">One moment…</p>}>
        <NoteAction />
      </Suspense>
    </div>
  );
}
