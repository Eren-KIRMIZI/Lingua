/**
 * Pure row → UI conversions for the Supabase social adapter.
 * Kept separate from network code so the shape rules are unit-testable.
 */
import type { FarmAmbience } from '../farm/farmCatalog';
import type {
  ActivityItem, AvatarTone, FarmPreview, SocialFriend, SocialInvitation, WeeklyChallenge,
} from './types';

export interface ProfileRow {
  user_id: string;
  display_name?: string | null;
  avatar_tone?: string | null;
  invite_code?: string | null;
  weekly_goal?: number | null;
  weekly_words?: number | null;
  weekly_activity?: unknown;
  total_words?: number | null;
  learned_words?: number | null;
  current_streak?: number | null;
  farm?: unknown;
  updated_at?: string | null;
}

export interface ChallengeRow {
  id: string;
  slug?: string | null;
  title_tr: string;
  title_en: string;
  description_tr?: string | null;
  description_en?: string | null;
  target: number;
  unit_tr: string;
  unit_en: string;
  reward?: number | null;
  week_start: string;
  active?: boolean | null;
}

export interface ChallengeProgressRow {
  challenge_id: string;
  progress?: number | null;
  joined?: boolean | null;
}

export interface ActivityRow {
  id: string;
  actor_id: string;
  kind?: string | null;
  text_tr: string;
  text_en: string;
  created_at: string;
}

export interface FriendshipRow {
  id: string;
  requester_id: string;
  addressee_id: string;
  status?: string | null;
  created_at?: string | null;
}

const TONES: AvatarTone[] = ['green', 'blue', 'rose', 'amber', 'violet', 'lime'];
const AMBIENCES: FarmAmbience[] = ['morning', 'noon', 'sunset', 'night'];

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function boundedNumber(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

/** Farm coordinates are percentages: clamp into 0..100, don't replace with fallback. */
function coordinate(value: unknown, fallback = 50): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : fallback;
}

export function toAvatarTone(value: unknown, userId = ''): AvatarTone {
  if (typeof value === 'string' && (TONES as string[]).includes(value)) return value as AvatarTone;
  // Deterministic fallback keeps avatars stable across devices.
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return TONES[Math.abs(hash) % TONES.length];
}

export function toInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function normalizeInviteCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

export function toNumberArray(value: unknown): number[] {
  const raw = Array.isArray(value) ? value : [];
  const values = raw.slice(0, 7).map((entry) => boundedNumber(entry));
  return [...values, ...Array(Math.max(0, 7 - values.length)).fill(0)];
}

export function minutesAgo(iso: string | null | undefined, now = Date.now()): number {
  if (!iso) return 0;
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return 0;
  return Math.max(0, Math.floor((now - time) / 60_000));
}

export function lastActiveLabels(iso: string | null | undefined, now = Date.now()): { tr: string; en: string } {
  const minutes = minutesAgo(iso, now);
  if (minutes <= 5) return { tr: 'Şu an çevrimiçi', en: 'Online now' };
  if (minutes < 60) return { tr: `${minutes} dakika önce`, en: `${minutes} minutes ago` };
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return { tr: `${hours} saat önce`, en: `${hours} hours ago` };
  const days = Math.floor(hours / 24);
  return { tr: `${days} gün önce`, en: `${days} days ago` };
}

export function toFarmPreview(value: unknown): FarmPreview {
  const root = record(value) ?? {};
  const rawItems = Array.isArray(root.items) ? root.items.slice(0, 40) : [];
  const items = rawItems.flatMap((entry, index) => {
    const item = record(entry);
    if (!item || typeof item.itemId !== 'string' || !item.itemId) return [];
    return [{
      uid: typeof item.uid === 'string' && item.uid ? item.uid : `farm-${index}`,
      itemId: item.itemId,
      x: coordinate(item.x),
      y: coordinate(item.y),
      flip: item.flip === true,
    }];
  });
  const ambience = typeof root.ambience === 'string' && (AMBIENCES as string[]).includes(root.ambience)
    ? root.ambience as FarmAmbience
    : 'morning';
  return {
    items,
    ambience,
    rankTr: typeof root.rankTr === 'string' ? root.rankTr : '',
    rankEn: typeof root.rankEn === 'string' ? root.rankEn : '',
  };
}

export function mapFriend(
  row: ProfileRow,
  extras: { streak?: number; completedChallengeIds?: string[]; now?: number } = {},
  onlineThresholdMinutes = 5,
): SocialFriend {
  const name = typeof row.display_name === 'string' && row.display_name.trim()
    ? row.display_name.trim()
    : 'Lingua Learner';
  const now = extras.now ?? Date.now();
  const active = minutesAgo(row.updated_at, now);
  const labels = lastActiveLabels(row.updated_at, now);
  return {
    id: row.user_id,
    name,
    initials: toInitials(name),
    tone: toAvatarTone(row.avatar_tone, row.user_id),
    streak: boundedNumber(extras.streak ?? row.current_streak),
    weeklyWords: boundedNumber(row.weekly_words),
    weeklyGoal: Math.max(1, boundedNumber(row.weekly_goal, 100)),
    weeklyActivity: toNumberArray(row.weekly_activity),
    totalWords: boundedNumber(row.total_words),
    learnedWords: boundedNumber(row.learned_words),
    completedChallenges: Array.isArray(extras.completedChallengeIds) ? extras.completedChallengeIds : [],
    online: active <= onlineThresholdMinutes,
    lastActiveTr: labels.tr,
    lastActiveEn: labels.en,
    farm: toFarmPreview(row.farm),
  };
}

export function mapChallenge(row: ChallengeRow, progress: ChallengeProgressRow | undefined, now = Date.now()): WeeklyChallenge {
  const weekStart = Date.parse(`${row.week_start}T00:00:00Z`);
  const daysLeft = Number.isFinite(weekStart)
    ? Math.max(0, 7 - Math.floor((now - weekStart) / 86_400_000))
    : 7;
  return {
    id: row.id,
    titleTr: row.title_tr,
    titleEn: row.title_en,
    descriptionTr: row.description_tr ?? '',
    descriptionEn: row.description_en ?? '',
    progress: Math.min(boundedNumber(progress?.progress), row.target),
    target: row.target,
    unitTr: row.unit_tr,
    unitEn: row.unit_en,
    daysLeft,
    reward: boundedNumber(row.reward),
    joined: progress?.joined === true,
  };
}

const ACTIVITY_KINDS: ActivityItem['kind'][] = ['words', 'goal', 'farm', 'streak'];

export function mapActivity(row: ActivityRow, now = Date.now()): ActivityItem {
  const kind = typeof row.kind === 'string' && (ACTIVITY_KINDS as string[]).includes(row.kind)
    ? row.kind as ActivityItem['kind']
    : 'words';
  return {
    id: row.id,
    friendId: row.actor_id,
    textTr: row.text_tr,
    textEn: row.text_en,
    minutesAgo: minutesAgo(row.created_at, now),
    kind,
  };
}

export function mapInvitation(
  request: FriendshipRow,
  profile: ProfileRow | undefined,
  kind: 'received' | 'sent' = 'received',
): SocialInvitation {
  const name = profile
    ? (typeof profile.display_name === 'string' && profile.display_name.trim()
      ? profile.display_name.trim()
      : 'Lingua Learner')
    : 'Lingua Learner';
  return {
    id: request.id,
    name,
    initials: toInitials(name),
    tone: toAvatarTone(profile?.avatar_tone ?? null, profile?.user_id ?? request.id),
    status: kind,
    mutualTr: kind === 'sent' ? 'İstek gönderildi' : 'Arkadaşlık isteği',
    mutualEn: kind === 'sent' ? 'Request sent' : 'Friend request',
  };
}
