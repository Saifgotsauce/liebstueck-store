'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';
import { community, communityOpen } from '@/lib/config';
import { TABLE } from '@/lib/community';

/** Fires CommunityLandingView once per page view, with where she came from (?from=home|product|…, or the email/ad utm). */
export function TableLandingView() {
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    trackEvent('CommunityLandingView', { from: (q.get('from') || q.get('utm_campaign') || 'direct').slice(0, 40), open: communityOpen() ? 1 : 0 });
  }, []);
  return null;
}

/** The one red button on the community page: join on Facebook when the group is open, otherwise the email list. */
export function TableJoinButton({ where, className = '' }: { where: 'hero' | 'bottom'; className?: string }) {
  if (communityOpen()) {
    return (
      <a
        href={community.groupUrl}
        target="_blank"
        rel="noopener"
        className={`btn btn-red ${className}`}
        onClick={() => trackEvent('FacebookGroupClick', { placement: `table-${where}` })}
      >
        Join {TABLE} on Facebook
      </a>
    );
  }
  return (
    <a href="#note" className={`btn btn-red ${className}`} onClick={() => trackEvent('CommunityCtaClick', { placement: `table-${where}`, open: 0 })}>
      Get on the list
    </a>
  );
}
