/**
 * Social data boundary.
 *
 * UI never reads mock data directly. Today the only adapter is the mock one;
 * a future Supabase adapter can implement the same interface without touching
 * the screens. No credentials or production user data live here.
 */
import { MOCK_SOCIAL_SNAPSHOT } from './mockSocialData';
import type { SocialSnapshot } from './types';

export interface SocialRepository {
  readonly isMock: boolean;
  getSnapshot: () => Promise<SocialSnapshot>;
  /** Called when the Friends screen is opened so the home indicator clears. */
  markSeen: () => Promise<void>;
}

const RECENT_ACTIVITY_MS = 60 * 60 * 1000;

let mockLastSeenAt: number | null = null;
const mockSeenInvitations = new Set<string>();

function activityTimestamp(minutesAgo: number, now: number): number {
  return now - minutesAgo * 60_000;
}

function currentMockSnapshot(): SocialSnapshot {
  const now = Date.now();
  const unreadActivities = mockLastSeenAt === null
    ? MOCK_SOCIAL_SNAPSHOT.activities.filter((a) => a.minutesAgo * 60_000 <= RECENT_ACTIVITY_MS).length
    : MOCK_SOCIAL_SNAPSHOT.activities.filter((a) => activityTimestamp(a.minutesAgo, now) > mockLastSeenAt!).length;
  const unreadInvitations = MOCK_SOCIAL_SNAPSHOT.invitations.filter(
    (i) => i.status === 'received' && !mockSeenInvitations.has(i.id),
  ).length;
  return {
    ...MOCK_SOCIAL_SNAPSHOT,
    unreadCount: unreadActivities + unreadInvitations,
    lastSeenActivityAt: mockLastSeenAt,
  };
}

export const mockSocialRepository: SocialRepository = {
  isMock: true,
  getSnapshot: async () => currentMockSnapshot(),
  markSeen: async () => {
    mockLastSeenAt = Date.now();
    for (const invitation of MOCK_SOCIAL_SNAPSHOT.invitations) {
      if (invitation.status === 'received') mockSeenInvitations.add(invitation.id);
    }
  },
};

let activeRepository: SocialRepository = mockSocialRepository;

/** Swap this single adapter when a social backend is available. */
export function getSocialRepository(): SocialRepository {
  return activeRepository;
}

export function setSocialRepository(repository: SocialRepository): void {
  activeRepository = repository;
}

/** UI-facing read-state update; production adapters persist this server-side. */
export async function markSocialSeen(): Promise<void> {
  await getSocialRepository().markSeen();
}
