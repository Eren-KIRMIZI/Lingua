import { useEffect, useState } from 'react';
import { getSocialRepository } from './socialRepository';
import type { SocialSnapshot } from './types';

const EMPTY: SocialSnapshot = {
  buddy: null, friends: [], challenges: [], activities: [], invitations: [], inviteCode: '',
  unreadCount: 0, lastSeenActivityAt: null,
};

/** Loads the current social snapshot through the repository boundary. */
export function useSocialSnapshot(): SocialSnapshot {
  const [snapshot, setSnapshot] = useState<SocialSnapshot>(EMPTY);
  useEffect(() => {
    let active = true;
    void getSocialRepository().getSnapshot().then((data) => {
      if (active) setSnapshot(data);
    });
    return () => { active = false; };
  }, []);
  return snapshot;
}
