import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  mapActivity, mapChallenge, mapFriend, normalizeInviteCode, toAvatarTone, toNumberArray,
} from '../src/features/social/socialMapper';
import { mockSocialRepository, socialErrorMessageKey, setSocialRepository } from '../src/features/social/socialRepository';

const NOW = Date.parse('2026-11-29T12:00:00Z');

test('invite codes are normalized before the RPC lookup', () => {
  assert.equal(normalizeInviteCode('  lg-ab12cd34 '), 'LG-AB12CD34');
  assert.equal(normalizeInviteCode('LG AB12 CD34'), 'LGAB12CD34');
});

test('avatar tones fall back deterministically for unknown values', () => {
  assert.equal(toAvatarTone('rose'), 'rose');
  assert.equal(toAvatarTone(null, 'user-1'), toAvatarTone(null, 'user-1'));
  assert.equal(toAvatarTone('not-a-tone', 'user-1'), toAvatarTone(undefined, 'user-1'));
});

test('weekly activity always has seven buckets and rejects negatives', () => {
  assert.deepEqual(toNumberArray([1, -3, 2]), [1, 0, 2, 0, 0, 0, 0]);
  assert.equal(toNumberArray(undefined).length, 7);
});

test('friend mapping derives initials, online state and farm preview', () => {
  const friend = mapFriend({
    user_id: 'u-1',
    display_name: 'Ada Lovelace',
    avatar_tone: 'blue',
    weekly_goal: 120,
    weekly_words: 90,
    weekly_activity: [4, 2, 0, 6, 1, 0, 3],
    total_words: 500,
    learned_words: 120,
    current_streak: 7,
    farm: { items: [{ uid: 'a', itemId: 'bench', x: 400, y: -5 }], ambience: 'sunset', rankTr: 'Acemi' },
    updated_at: '2026-11-29T11:58:00Z',
  }, { completedChallengeIds: ['challenge-streak'], now: NOW }, 5);
  assert.equal(friend.initials, 'AL');
  assert.equal(friend.tone, 'blue');
  assert.equal(friend.online, true);
  assert.equal(friend.lastActiveEn, 'Online now');
  assert.equal(friend.weeklyActivity.length, 7);
  assert.deepEqual(friend.completedChallenges, ['challenge-streak']);
  assert.equal(friend.farm.ambience, 'sunset');
  assert.equal(friend.farm.items[0].x, 100);
  assert.equal(friend.farm.items[0].y, 0);
});

test('challenge mapping clamps progress and derives days left', () => {
  const challenge = mapChallenge({
    id: 'c-1', title_tr: 'Test', title_en: 'Test', target: 10,
    unit_tr: 'gün', unit_en: 'days', week_start: '2026-11-23', reward: 50,
  }, { challenge_id: 'c-1', progress: 99, joined: true }, NOW);
  assert.equal(challenge.progress, 10);
  assert.equal(challenge.joined, true);
  assert.equal(challenge.daysLeft, 1, 'Sunday is the last day of the seeded week');
});

test('activity mapping rejects unknown kinds and clamps age', () => {
  const activity = mapActivity({
    id: 'a-1', actor_id: 'u-2', kind: 'unknown',
    text_tr: 'x', text_en: 'x', created_at: '2026-11-30T12:00:00Z',
  }, NOW);
  assert.equal(activity.kind, 'words');
  assert.equal(activity.minutesAgo, 0);
});

test('mock adapter implements every write used by the screens', () => {
  assert.equal(mockSocialRepository.isMock, true);
  const before = mockSocialRepository.getSnapshot ? 1 : 0;
  assert.equal(before, 1);
  for (const method of ['markSeen', 'sendRequestByCode', 'respondToRequest', 'joinChallenge', 'completeBuddyDay'] as const) {
    assert.equal(typeof mockSocialRepository[method], 'function', `${method} must exist on the adapter`);
  }
  setSocialRepository(mockSocialRepository);
  setSocialRepository(null);
});

test('SQL errors are mapped to stable localization keys', () => {
  assert.equal(socialErrorMessageKey(new Error('rate_limited')), 'friends.socialRateLimited');
  assert.equal(socialErrorMessageKey(new Error('invalid_code')), 'friends.socialInvalidCode');
  assert.equal(socialErrorMessageKey(new Error('permission denied for table x')), 'friends.socialGenericError');
});

test('social schema declares RLS and the invite guard functions', () => {
  const sql = readFileSync(join(process.cwd(), 'supabase', 'schema.sql'), 'utf8');
  for (const object of [
    'public.lingua_profiles', 'public.lingua_friendships', 'public.lingua_challenges',
    'public.lingua_challenge_progress', 'public.lingua_activities',
    'public.lingua_buddy_streaks', 'public.lingua_social_seen',
  ]) {
    assert.ok(sql.includes(`create table if not exists ${object}`), `${object} table missing`);
    assert.ok(sql.includes(`alter table ${object} enable row level security`), `${object} RLS missing`);
  }
  for (const fn of [
    'lingua_is_accepted_friend', 'lingua_is_friend_request_peer', 'lingua_send_friend_request',
    'lingua_respond_friend_request', 'lingua_complete_buddy_day',
  ]) {
    assert.ok(sql.includes(`function public.${fn}`), `${fn} RPC missing`);
  }
  assert.ok(sql.includes('invite_code text not null unique default'), 'invite code must have a generated default');
  assert.ok(sql.includes('or public.lingua_is_friend_request_peer(user_id)'),
    'pending invite sender must be readable by the recipient');
  assert.ok(sql.includes('create policy "Read own and friend challenge progress"'),
    'friend challenge progress must be readable for completed badges');
  assert.ok(sql.includes("interval '1 hour'"), 'invite rate guard missing');
  assert.ok(sql.includes('create trigger lingua_friendships_write_guard'), 'friendship write guard trigger missing');
  assert.ok(
    sql.includes('before insert or update on public.lingua_friendships'),
    'write guard must cover direct inserts and updates',
  );
  assert.ok(sql.includes('create trigger lingua_friendships_cleanup'),
    'friendship deletion must clear the counterpart buddy streak',
  );
  assert.match(
    sql,
    /function public\.lingua_send_friend_request\(p_code text\)\s*\nreturns uuid language plpgsql security definer/,
    'invite-code lookup must run as SECURITY DEFINER to see non-friend profiles',
  );
});

test('pending invitation peers are fetched with their real profile names', () => {
  const adapter = readFileSync(
    join(process.cwd(), 'src', 'features', 'social', 'supabaseSocialRepository.ts'),
    'utf8',
  );
  assert.ok(adapter.includes('const pendingIds'), 'pending peers must be collected');
  assert.ok(adapter.includes("in('user_id', profileIds)"), 'profile query must include pending peers');
});

test('account deletion includes social rows and surfaces verification failures', () => {
  const root = process.cwd();
  const supabase = readFileSync(join(root, 'src', 'core', 'supabase.ts'), 'utf8');
  const cloud = readFileSync(join(root, 'src', 'core', 'cloudSync.ts'), 'utf8');
  const settings = readFileSync(join(root, 'src', 'features', 'settings', 'SettingsScreen.tsx'), 'utf8');
  assert.ok(supabase.includes('export async function deleteSocialData'), 'social delete helper missing');
  assert.ok(cloud.includes('await deleteSocialData(session.user.id)'), 'delete-all must clear social rows');
  assert.ok(cloud.includes("'social-unverified'"), 'social delete failure must be a stable problem code');
  assert.ok(settings.includes("'social-unverified':"), 'social delete failure must be visible in the UI');
});
