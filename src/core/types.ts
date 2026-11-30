export * from './linguaTypes';
import type {
  CEFRLevel,
  FrequencyBand,
  LearningGoal,
  LinguaSrsState,
  LinguaStudyMode,
  PartOfSpeech,
  UsageGoal,
  VocabularySrs,
  VocabularyWord,
  WordFamilyRole,
} from './linguaTypes';
import { CEFR_LEVELS, PARTS_OF_SPEECH } from './linguaTypes';

export type Level = CEFRLevel;
/** Self-assessment only. Never converted into a score or a certificate. */
export type CanDoStatus = 'notYet' | 'developing' | 'confident';
export type CanDoSelfAssessment = Record<string, CanDoStatus>;
export type WordType = PartOfSpeech;
export type SrsState = LinguaSrsState;
export type StudyMode = LinguaStudyMode;
export type SrsData = VocabularySrs;
export type Word = VocabularyWord;

export type Rating = 0 | 1 | 2 | 3; // again, hard, good, easy
export type UiLang = 'tr' | 'en';
export type MeaningLang = 'tr' | 'en';
export type TtsAccent = 'en-US' | 'en-GB';

export interface Collection {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  wordIds: string[];
  createdAt: number;
}

export interface ReviewLog {
  id: string;
  wordId: string;
  ts: number;
  mode: StudyMode;
  rating: Rating;
  correct: boolean;
}

export interface SessionRecord {
  id: string;
  mode: StudyMode;
  ts: number;
  total: number;
  correct: number;
  wrong: number;
  hard: number;
  durationSec: number;
  level?: Level | null;
  /** Word-level outcomes captured from the session itself (Sprint 2.1). */
  correctWordIds?: string[];
  reviewWordIds?: string[];
}

export type WidgetType = 'word' | 'list' | 'compact' | 'goal' | 'review' | 'quiz';

export interface WidgetConfig {
  type: WidgetType;
  size: 'small' | 'medium' | 'large';
  bg: string;
  bgOpacity?: number; // 20 - 100
  text: string;
  accent: string;
  border: string;
  borderWidth: number;
  font: 'sans' | 'serif' | 'mono';
  fontScale: number;
  radius: number;
  align: 'left' | 'center';
  detailed: boolean;
  showLevel: boolean;
  showMeaning: boolean;
  showExample: boolean;
  listCount?: number; // 3, 4, 5
  source: 'all' | 'favorites' | 'daily' | 'collection';
  collectionId: string | null;
  refreshMinutes: number;
}

export interface WidgetDesign {
  id: string;
  name: string;
  config: WidgetConfig;
}

export interface Settings {
  uiLang: UiLang;
  meaningLang: MeaningLang;
  dailyGoal: number;
  currentLevel: CEFRLevel;
  targetLevel: CEFRLevel;
  learningGoals: LearningGoal[];
  theme: 'light' | 'dark' | 'system';
  palette: string;
  fontScale: number;
  density: 'comfortable' | 'compact';
  ttsRate: number;
  ttsAccent: TtsAccent;
  soundOn: boolean;
  reduceMotion: boolean;
  writingTolerance: 'strict' | 'case';
  onboarded: boolean;
  notificationsOn: boolean;
  notificationInterval: number; // minutes
  notificationContent: 'word' | 'wordMeaning' | 'quiz';
  notificationTimesOn: boolean;
  notificationTimes: string[]; // daily "HH:MM"
  notifyOnOpen: boolean;
  quietHoursOn: boolean;
  quietStart: string; // "HH:MM"
  quietEnd: string; // "HH:MM"
  widgets: WidgetDesign[];
  updateRepo: string;
  updateChannel: 'stable' | 'beta';
  learnLevels?: Level[];
}

export const WORD_TYPES: WordType[] = PARTS_OF_SPEECH;
export const LEVELS: Level[] = CEFR_LEVELS;
export const LEARN_LEVELS: Level[] = CEFR_LEVELS;
export const FREQUENCY_BANDS: FrequencyBand[] = ['top1k', 'top2k', 'top3k', 'top5k', 'top10k', 'extended'];
export const USAGE_GOALS: UsageGoal[] = ['productive', 'receptive'];
export const FAMILY_ROLES: WordFamilyRole[] = ['root', 'inflection', 'derivation', 'compound', 'phrase'];

export function matchesSelectedLevels(wordLevel: Level | null, selected: Level[]): boolean {
  if (selected.length === 0) return true;
  if (!wordLevel) return false;
  return selected.includes(wordLevel);
}

export const uid = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

export const DAY = 86_400_000;

export const startOfDay = (ts: number): number => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/** Local calendar day (YYYY-MM-DD) for goal keys and backup filenames. */
export const localDateKey = (ts: number): string => {
  const d = new Date(ts);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};
