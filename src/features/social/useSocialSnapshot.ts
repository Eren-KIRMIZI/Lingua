import { useEffect, useState } from 'react';
import { getSocialRepository } from './socialRepository';
import type { SocialSnapshot } from './types';

const EMPTY: SocialSnapshot = {
  buddy: null, friends: [], challenges: [], activities: [], invitations: [], inviteCode: '',
  unreadCount: 0, lastSeenActivityAt: null,
};
const REFRESH_EVENT = 'lingua:social-refresh';

/** Ask every mounted social screen to re-read through the repository. */
export function refreshSocialSnapshot(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(REFRESH_EVENT));
}

/** Loads the current social snapshot through the repository boundary. */
export function useSocialSnapshot(): SocialSnapshot {
  const [snapshot, setSnapshot] = useState<SocialSnapshot>(EMPTY);
  useEffect(() => {
    let active = true;
    const load = () => {
      void getSocialRepository().getSnapshot()
        .then((data) => { if (active) setSnapshot(data); })
        .catch(() => { if (active) setSnapshot(EMPTY); });
    };
    load();
    if (typeof window !== 'undefined') window.addEventListener(REFRESH_EVENT, load);
    return () => {
      active = false;
      if (typeof window !== 'undefined') window.removeEventListener(REFRESH_EVENT, load);
    };
  }, []);
  return snapshot;
}
