/**
 * Social data boundary.
 *
 * UI never reads backend rows directly: all reads and writes go through this
 * interface. The Supabase adapter is used when public client env is present;
 * otherwise the clearly-labelled mock adapter powers the design preview.
 * No credentials or production user data live in this folder.
 */
import { isSupabaseConfigured } from '../../core/env';
import { MOCK_SOCIAL_SNAPSHOT } from './mockSocialData';
import { supabaseSocialRepository } from './supabaseSocialRepository';
import type { SocialSnapshot } from './types';

export interface SocialRepository {
  readonly isMock: boolean;
  getSnapshot: () => Promise<SocialSnapshot>;
  /** Called when the Friends screen is opened so the home indicator clears. */
  markSeen: () => Promise<void>;
  sendRequestByCode: (code: string) => Promise<void>;
  respondToRequest: (requestId: string, accept: boolean) => Promise<void>;
  joinChallenge: (challengeId: string, joined: boolean) => Promise<void>;
  completeBuddyDay: () => Promise<void>;
  removeFriend: (friendId: string) => Promise<void>;
  recordChallengeSession: (input: { words: number; readingMinutes: number }) => Promise<void>;
}

const RECENT_ACTIVITY_MS = 60 * 60 * 1000;

let mockLastSeenAt: number | null = null;
const mockSeenInvitations = new Set<string>();
// A private copy keeps preview-only writes out of the authored fixture.
const mutableMock = JSON.parse(JSON.stringify(MOCK_SOCIAL_SNAPSHOT)) as SocialSnapshot;

function activityTimestamp(minutesAgo: number, now: number): number {
  return now - minutesAgo * 60_000;
}

function currentMockSnapshot(): SocialSnapshot {
  const now = Date.now();
  const unreadActivities = mockLastSeenAt === null
    ? mutableMock.activities.filter((a) => a.minutesAgo * 60_000 <= RECENT_ACTIVITY_MS).length
    : mutableMock.activities.filter((a) => activityTimestamp(a.minutesAgo, now) > mockLastSeenAt!).length;
  const unreadInvitations = mutableMock.invitations.filter(
    (i) => i.status === 'received' && !mockSeenInvitations.has(i.id),
  ).length;
  return {
    ...mutableMock,
    unreadCount: unreadActivities + unreadInvitations,
    lastSeenActivityAt: mockLastSeenAt,
  };
}

export const mockSocialRepository: SocialRepository = {
  isMock: true,
  getSnapshot: async () => currentMockSnapshot(),
  markSeen: async () => {
    mockLastSeenAt = Date.now();
    for (const invitation of mutableMock.invitations) {
      if (invitation.status === 'received') mockSeenInvitations.add(invitation.id);
    }
  },
  sendRequestByCode: async () => {
    // Preview-only: no network request and no persisted relation.
  },
  respondToRequest: async (requestId, accept) => {
    const invitation = mutableMock.invitations.find((item) => item.id === requestId);
    if (!invitation) return;
    mutableMock.invitations = mutableMock.invitations.filter((item) => item.id !== requestId);
    if (accept && invitation.status === 'received') {
      mutableMock.friends.push({
        id: `preview-${requestId}`,
        name: invitation.name,
        initials: invitation.initials,
        tone: invitation.tone,
        streak: 1,
        weeklyWords: 0,
        weeklyGoal: 100,
        weeklyActivity: [0, 0, 0, 0, 0, 0, 0],
        totalWords: 0,
        learnedWords: 0,
        completedChallenges: [],
        online: false,
        lastActiveTr: 'Şu an çevrimiçi',
        lastActiveEn: 'Online now',
        farm: { items: [], ambience: 'morning', rankTr: 'Acemi', rankEn: 'Beginner' },
      });
    }
  },
  joinChallenge: async (challengeId, joined) => {
    const challenge = mutableMock.challenges.find((item) => item.id === challengeId);
    if (challenge) challenge.joined = joined;
  },
  completeBuddyDay: async () => {
    if (!mutableMock.buddy) return;
    mutableMock.buddy.todayCompleted = true;
    mutableMock.buddy.days += 1;
    mutableMock.buddy.weeklyDone += 1;
  },
  removeFriend: async (friendId) => {
    mutableMock.friends = mutableMock.friends.filter((friend) => friend.id !== friendId);
    if (mutableMock.buddy?.friendId === friendId) mutableMock.buddy = null;
  },
  recordChallengeSession: async ({ words, readingMinutes }) => {
    for (const challenge of mutableMock.challenges) {
      if (!challenge.joined) continue;
      if (challenge.id === 'challenge-words') challenge.progress = Math.min(challenge.target, challenge.progress + Math.max(0, words));
      if (challenge.id === 'challenge-reading') challenge.progress = Math.min(challenge.target, challenge.progress + Math.max(0, readingMinutes));
    }
  },
};

let override: SocialRepository | null = null;

/** Supabase adapter when configured, mock adapter for offline preview. */
export function getSocialRepository(): SocialRepository {
  return override ?? (isSupabaseConfigured() ? supabaseSocialRepository : mockSocialRepository);
}

/** Test hook: forces an adapter without touching environment variables. */
export function setSocialRepository(repository: SocialRepository | null): void {
  override = repository;
}

/** UI-facing read-state update; production adapters persist this server-side. */
export async function markSocialSeen(): Promise<void> {
  await getSocialRepository().markSeen();
}

const SOCIAL_ERROR_KEYS = new Set([
  'socialSignInRequired', 'socialRateLimited', 'socialRecipientLimit', 'socialInvalidCode', 'socialSelfInvite',
  'socialAlreadyFriends', 'socialInvalidRequest', 'socialGenericError',
]);

// The adapter normally translates SQL errors first; this map keeps the UI
// safe even if a raw Postgres message reaches it.
const RAW_ERROR_KEYS: Record<string, string> = {
  not_authenticated: 'friends.socialSignInRequired',
  rate_limited: 'friends.socialRateLimited',
  recipient_limit: 'friends.socialRecipientLimit',
  invalid_code: 'friends.socialInvalidCode',
  self_invite: 'friends.socialSelfInvite',
  already_related: 'friends.socialAlreadyFriends',
  invalid_request: 'friends.socialInvalidRequest',
};

/** Maps adapter error codes to localization keys without leaking SQL text. */
export function socialErrorMessageKey(error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  if (SOCIAL_ERROR_KEYS.has(message)) return `friends.${message}`;
  return RAW_ERROR_KEYS[message] ?? 'friends.socialGenericError';
}
