/**
 * Supabase-backed social adapter.
 *
 * Uses the public anon key + the signed-in user's JWT. Every table is guarded
 * by RLS; write operations either target rows owned by auth.uid() or go through
 * an explicit ownership-checked RPC. There is no service-role path here.
 * When Supabase is not configured or the user is signed out, reads return an
 * empty snapshot (the mock adapter remains available for offline previews).
 */
import { getCurrentSession, getSupabaseClient } from '../../core/supabase';
import { computeStreak } from '../../core/selectors';
import { useStore } from '../../core/store';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  mapActivity, mapChallenge, mapFriend, mapInvitation, normalizeInviteCode,
  type ActivityRow, type ChallengeProgressRow, type ChallengeRow, type FriendshipRow, type ProfileRow,
} from './socialMapper';
import type { SocialRepository } from './socialRepository';
import type { ActivityItem, SocialFriend, SocialSnapshot, WeeklyChallenge } from './types';

const EMPTY: SocialSnapshot = {
  buddy: null, friends: [], challenges: [], activities: [], invitations: [], inviteCode: '',
  unreadCount: 0, lastSeenActivityAt: null,
};
const PROFILE_SYNC_INTERVAL_MS = 5 * 60 * 1000;
const RECENT_ACTIVITY_MS = 60 * 60 * 1000;
let lastProfileSyncAt = 0;

type QueryError = { message?: string } | null;

function socialError(error: QueryError): Error {
  const message = (error?.message ?? '').toLowerCase();
  if (message.includes('rate_limited')) return new Error('socialRateLimited');
  if (message.includes('recipient_limit')) return new Error('socialRecipientLimit');
  if (message.includes('invalid_code')) return new Error('socialInvalidCode');
  if (message.includes('self_invite')) return new Error('socialSelfInvite');
  if (message.includes('already_related')) return new Error('socialAlreadyFriends');
  if (message.includes('invalid_request')) return new Error('socialInvalidRequest');
  if (message.includes('not_authenticated')) return new Error('socialSignInRequired');
  return new Error('socialGenericError');
}

function rows<T>(data: T[] | null | undefined): T[] {
  return Array.isArray(data) ? data : [];
}

async function currentUserId(): Promise<string | null> {
  const session = await getCurrentSession();
  return session?.user.id ?? null;
}

/** Publishes local progress as the friend-facing profile. Best effort only. */
async function syncOwnProfile(sb: SupabaseClient, userId: string): Promise<void> {
  const now = Date.now();
  if (now - lastProfileSyncAt < PROFILE_SYNC_INTERVAL_MS) return;
  lastProfileSyncAt = now;
  const state = useStore.getState();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  const mondayOffset = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - mondayOffset);
  const weekly = state.reviewLogs.filter((log) => log.ts >= weekStart.getTime() && log.correct);
  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(weekStart);
    day.setDate(day.getDate() + index);
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    return weekly.filter((log) => log.ts >= day.getTime() && log.ts < next.getTime()).length;
  });
  const learned = state.words.filter((word) => word.srs?.state === 'learned').length;
  const earned = state.farm.totalEarned;
  await sb.from('lingua_profiles').upsert({
    user_id: userId,
    weekly_words: weekly.length,
    weekly_activity: weeklyActivity,
    total_words: state.words.length,
    learned_words: learned,
    current_streak: computeStreak(state.reviewLogs, now),
    farm: {
      items: state.farm.items,
      ambience: state.farm.ambience,
      rankTr: earned >= 2000 ? 'Usta Bahçıvan' : earned >= 600 ? 'Deneyimli' : 'Acemi',
      rankEn: earned >= 2000 ? 'Master Gardener' : earned >= 600 ? 'Experienced' : 'Beginner',
    },
    updated_at: new Date(now).toISOString(),
  }, { onConflict: 'user_id' });
}

export const supabaseSocialRepository: SocialRepository = {
  isMock: false,

  getSnapshot: async (): Promise<SocialSnapshot> => {
    const sb = getSupabaseClient();
    const userId = await currentUserId();
    if (!sb || !userId) return EMPTY;
    await syncOwnProfile(sb, userId);

    const [friendships, challengeRows, progress, buddy, seen, profiles] = await Promise.all([
      sb.from('lingua_friendships').select('id,requester_id,addressee_id,status,created_at')
        .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`),
      sb.from('lingua_challenges').select('*').eq('active', true).order('week_start', { ascending: false }).limit(8),
      sb.from('lingua_challenge_progress').select('challenge_id,progress,joined').eq('user_id', userId),
      sb.from('lingua_buddy_streaks').select('*').eq('user_id', userId).maybeSingle(),
      sb.from('lingua_social_seen').select('last_seen_at,seen_request_ids').eq('user_id', userId).maybeSingle(),
      sb.from('lingua_profiles').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    if (friendships.error || challengeRows.error || profiles.error) return EMPTY;
    const live = rows<FriendshipRow>(friendships.data).filter((row) => row.status === 'accepted');
    const pending = rows<FriendshipRow>(friendships.data).filter((row) => row.status === 'pending');
    const friendIds = live.map((row) => row.requester_id === userId ? row.addressee_id : row.requester_id);
    const pendingIds = pending.map((row) => row.requester_id === userId ? row.addressee_id : row.requester_id);
    const profileIds = [...new Set([...friendIds, ...pendingIds])];

    // Second pass: profiles (accepted friends + pending peers) and friend feeds.
    const [friendProfiles, friendActivities, completedChallenges] = await Promise.all([
      profileIds.length
        ? sb.from('lingua_profiles').select('*').in('user_id', profileIds)
        : Promise.resolve({ data: [] as ProfileRow[], error: null }),
      friendIds.length
        ? sb.from('lingua_activities').select('id,actor_id,kind,text_tr,text_en,created_at')
          .in('actor_id', [userId, ...friendIds]).order('created_at', { ascending: false }).limit(30)
        : Promise.resolve({ data: [] as ActivityRow[], error: null }),
      friendIds.length
        ? sb.from('lingua_challenge_progress').select('challenge_id,user_id,progress,joined')
          .in('user_id', friendIds).eq('joined', true)
        : Promise.resolve({
            data: [] as Array<{ challenge_id: string; user_id: string; progress?: number }>,
            error: null,
          }),
    ]);
    if (friendProfiles.error || friendActivities.error) return EMPTY;

    const profileById = new Map<string, ProfileRow>();
    for (const row of rows<ProfileRow>(friendProfiles.data)) profileById.set(row.user_id, row);
    const ownProfile = profiles.data as ProfileRow | null;
    if (ownProfile) profileById.set(userId, ownProfile);

    const buddyRow = buddy.data as { friend_id?: string; days?: number; weekly_done?: number; weekly_target?: number; last_completed_date?: string | null } | null;
    const streakByFriend = new Map<string, number>();
    if (buddyRow?.friend_id) streakByFriend.set(buddyRow.friend_id, buddyRow.days ?? 0);
    const targetById = new Map<string, number>();
    for (const row of rows<ChallengeRow>(challengeRows.data)) targetById.set(row.id, row.target);
    const completedByFriend = new Map<string, string[]>();
    for (const row of rows<{ challenge_id: string; user_id: string; progress?: number }>(completedChallenges.data)) {
      if ((row.progress ?? 0) < (targetById.get(row.challenge_id) ?? Infinity)) continue;
      const list = completedByFriend.get(row.user_id) ?? [];
      list.push(row.challenge_id);
      completedByFriend.set(row.user_id, list);
    }

    const friends: SocialFriend[] = friendIds.flatMap((id) => {
      const profile = profileById.get(id);
      return profile ? [mapFriend(profile, {
        streak: streakByFriend.get(id),
        completedChallengeIds: completedByFriend.get(id),
      })] : [];
    });

    const progressById = new Map<string, ChallengeProgressRow>();
    for (const row of rows<ChallengeProgressRow>(progress.data)) progressById.set(row.challenge_id, row);
    const mappedChallenges: WeeklyChallenge[] = rows<ChallengeRow>(challengeRows.data)
      .map((row) => mapChallenge(row, progressById.get(row.id)));

    const activities: ActivityItem[] = rows<ActivityRow>(friendActivities.data).map((row) => mapActivity(row));
    const seenRow = seen.data as { last_seen_at?: string | null; seen_request_ids?: unknown } | null;
    const seenAt = seenRow?.last_seen_at ?? null;
    const seenRequests = new Set(Array.isArray(seenRow?.seen_request_ids) ? seenRow.seen_request_ids : []);
    const unreadActivities = seenAt
      ? activities.filter((item) => Date.now() - item.minutesAgo * 60_000 > Date.parse(seenAt)).length
      : activities.filter((item) => item.minutesAgo * 60_000 <= RECENT_ACTIVITY_MS).length;
    const invitations = pending.map((row) => {
      const otherId = row.requester_id === userId ? row.addressee_id : row.requester_id;
      return mapInvitation(row, profileById.get(otherId), row.requester_id === userId ? 'sent' : 'received');
    });
    const unreadInvitations = invitations.filter((invite) => invite.status === 'received' && !seenRequests.has(invite.id)).length;

    return {
      buddy: buddyRow?.friend_id ? {
        friendId: buddyRow.friend_id,
        days: buddyRow.days ?? 0,
        weeklyDone: buddyRow.weekly_done ?? 0,
        weeklyTarget: buddyRow.weekly_target ?? 7,
        todayCompleted: buddyRow.last_completed_date === new Date().toISOString().slice(0, 10),
      } : null,
      friends,
      challenges: mappedChallenges,
      activities,
      invitations,
      inviteCode: ownProfile?.invite_code ?? '',
      unreadCount: unreadActivities + unreadInvitations,
      lastSeenActivityAt: seenAt ? Date.parse(seenAt) : null,
    };
  },

  markSeen: async (): Promise<void> => {
    const sb = getSupabaseClient();
    const userId = await currentUserId();
    if (!sb || !userId) return;
    const { data } = await sb.from('lingua_friendships').select('id,status')
      .eq('addressee_id', userId).eq('status', 'pending');
    await sb.from('lingua_social_seen').upsert({
      user_id: userId,
      last_seen_at: new Date().toISOString(),
      seen_request_ids: rows<{ id: string }>(data).map((row) => row.id),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
  },

  sendRequestByCode: async (code: string): Promise<void> => {
    const sb = getSupabaseClient();
    const userId = await currentUserId();
    if (!sb || !userId) throw new Error('socialSignInRequired');
    const { error } = await sb.rpc('lingua_send_friend_request', { p_code: normalizeInviteCode(code) });
    if (error) throw socialError(error);
  },

  respondToRequest: async (requestId: string, accept: boolean): Promise<void> => {
    const sb = getSupabaseClient();
    const userId = await currentUserId();
    if (!sb || !userId) throw new Error('socialSignInRequired');
    const { error } = await sb.rpc('lingua_respond_friend_request', { p_id: requestId, p_accept: accept });
    if (error) throw socialError(error);
  },

  joinChallenge: async (challengeId: string, joined: boolean): Promise<void> => {
    const sb = getSupabaseClient();
    const userId = await currentUserId();
    if (!sb || !userId) throw new Error('socialSignInRequired');
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const { data, error } = await sb.rpc('lingua_set_challenge_joined', {
      p_challenge_id: challengeId,
      p_joined: joined,
      p_local_date: localDate,
    });
    if (error) throw socialError(error);
    const awarded = typeof data === 'number' ? data : Number(data ?? 0);
    if (Number.isFinite(awarded) && awarded > 0) {
      useStore.setState((s) => ({
        farm: {
          ...s.farm,
          coins: s.farm.coins + awarded,
          totalEarned: s.farm.totalEarned + awarded,
        },
      }));
    }
  },

  completeBuddyDay: async (): Promise<void> => {
    const sb = getSupabaseClient();
    const userId = await currentUserId();
    if (!sb || !userId) throw new Error('socialSignInRequired');
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const { error } = await sb.rpc('lingua_complete_buddy_day', { p_local_date: localDate });
    if (error) throw socialError(error);
  },

  removeFriend: async (friendId: string): Promise<void> => {
    const sb = getSupabaseClient();
    const userId = await currentUserId();
    if (!sb || !userId) throw new Error('socialSignInRequired');
    const { error } = await sb.from('lingua_friendships').delete()
      .eq('status', 'accepted')
      .or(`and(requester_id.eq.${userId},addressee_id.eq.${friendId}),and(requester_id.eq.${friendId},addressee_id.eq.${userId})`);
    if (error) throw socialError(error);
  },

  recordChallengeSession: async ({ words, readingMinutes }: { words: number; readingMinutes: number }): Promise<void> => {
    const sb = getSupabaseClient();
    const userId = await currentUserId();
    if (!sb || !userId) return;
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const { data, error } = await sb.rpc('lingua_record_challenge_session', {
      p_words: Math.max(0, Math.floor(words)),
      p_reading_minutes: Math.max(0, Math.floor(readingMinutes)),
      p_local_date: localDate,
    });
    if (error) throw socialError(error);
    const awarded = typeof data === 'number' ? data : Number(data ?? 0);
    if (Number.isFinite(awarded) && awarded > 0) {
      useStore.setState((s) => ({
        farm: {
          ...s.farm,
          coins: s.farm.coins + awarded,
          totalEarned: s.farm.totalEarned + awarded,
        },
      }));
    }
  },
};
