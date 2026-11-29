import type { FarmAmbience } from '../farm/farmCatalog';

export type AvatarTone = 'lime' | 'green' | 'blue' | 'rose' | 'amber' | 'violet';

export interface FarmPreview {
  items: Array<{ uid: string; itemId: string; x: number; y: number; flip?: boolean }>;
  ambience: FarmAmbience;
  rankTr: string;
  rankEn: string;
}

export interface SocialFriend {
  id: string;
  name: string;
  initials: string;
  tone: AvatarTone;
  streak: number;
  weeklyWords: number;
  weeklyGoal: number;
  weeklyActivity: number[];
  totalWords: number;
  learnedWords: number;
  completedChallenges: string[];
  online: boolean;
  lastActiveTr: string;
  lastActiveEn: string;
  farm: FarmPreview;
}

export interface BuddyStreak {
  friendId: string;
  days: number;
  weeklyDone: number;
  weeklyTarget: number;
  todayCompleted: boolean;
}

export interface WeeklyChallenge {
  id: string;
  titleTr: string;
  titleEn: string;
  descriptionTr: string;
  descriptionEn: string;
  progress: number;
  target: number;
  unitTr: string;
  unitEn: string;
  daysLeft: number;
  reward: number;
  joined: boolean;
}

export interface ActivityItem {
  id: string;
  friendId: string | null;
  textTr: string;
  textEn: string;
  minutesAgo: number;
  kind: 'words' | 'goal' | 'farm' | 'streak';
}

export type InvitationStatus = 'received' | 'sent' | 'expired' | 'suggested';

export interface SocialInvitation {
  id: string;
  name: string;
  initials: string;
  tone: AvatarTone;
  status: InvitationStatus;
  mutualTr: string;
  mutualEn: string;
}

export interface SocialSnapshot {
  buddy: BuddyStreak | null;
  friends: SocialFriend[];
  challenges: WeeklyChallenge[];
  activities: ActivityItem[];
  invitations: SocialInvitation[];
  inviteCode: string;
  /** Unseen invitations + activities since the Friends screen was last opened. */
  unreadCount: number;
  lastSeenActivityAt: number | null;
}
