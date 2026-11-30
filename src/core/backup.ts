import type {
  CanDoSelfAssessment, Collection, MistakeEntry, ReviewLog, SessionRecord, Settings,
  SrsState, Word, WordExample, WordMeaning,
} from './types';
import { freshSrs } from './srs';

/**
 * v3 stores only user-owned word bodies. Built-in pack words are re-read from
 * the dataset index/shards and re-linked with `wordProgress`, so cloud/local
 * backups no longer carry tens of MB of reproducible dictionary content.
 */
export const BACKUP_VERSION = 3 as const;
export type BackupVersion = 1 | 2 | 3;

/**
 * Compact progress tuple keyed by word id. Positional encoding keeps even the
 * worst case (every pack word studied) below the 4 MB API body limit.
 *
 * [state, ease, interval, repetitions, lapses, due, lastReview,
 *  reviews, correct, wrong, favorite, notes?, meanings?, examples?]
 */
export type WordProgressTuple = [
  SrsState, number, number, number, number, number | null, number | null,
  number, number, number, 0 | 1, string?, WordMeaning[]?, WordExample[]?,
];
export type WordProgressMap = Record<string, WordProgressTuple>;

export interface BackupFile {
  app: 'lingua';
  version: BackupVersion;
  exportedAt: number;
  /** v3: user-created words only; v1/v2: every word (legacy format). */
  words: Word[];
  collections: Collection[];
  reviewLogs: ReviewLog[];
  sessions: SessionRecord[];
  settings: Settings;
  /** Kept loose here so the store owns the canonical FarmState shape. */
  farm?: unknown;
  /** v2-only. Older backups omit them; import must fill defaults. */
  mistakes?: MistakeEntry[];
  completedLessonIds?: string[];
  installedPacks?: string[];
  /** v3-only: compact progress overlay keyed by built-in word id. */
  wordProgress?: WordProgressMap;
  /** P9: can-do self-assessment selections. Older backups omit them. */
  canDoSelfAssessment?: CanDoSelfAssessment;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

const CANDO_STATUSES = new Set(['notYet', 'developing', 'confident']);

/** Can-do entries are local self-assessment markers, never scores. */
export function isCanDoSelfAssessment(value: unknown): value is CanDoSelfAssessment {
  if (!isRecord(value)) return false;
  return Object.values(value).every((status) => typeof status === 'string' && CANDO_STATUSES.has(status));
}

/** Defensive check for file imports, cloud pulls and queued offline backups. */
export function isBackupFile(value: unknown): value is BackupFile {
  if (!isRecord(value)) return false;
  return value.app === 'lingua'
    && (value.version === 1 || value.version === 2 || value.version === 3)
    && typeof value.exportedAt === 'number'
    && Array.isArray(value.words)
    && Array.isArray(value.collections)
    && Array.isArray(value.reviewLogs)
    && Array.isArray(value.sessions)
    && isRecord(value.settings)
    && (value.farm === undefined || isRecord(value.farm))
    && (value.mistakes === undefined || Array.isArray(value.mistakes))
    && (value.completedLessonIds === undefined || Array.isArray(value.completedLessonIds))
    && (value.installedPacks === undefined || Array.isArray(value.installedPacks))
    && (value.wordProgress === undefined || (
      isRecord(value.wordProgress)
      && Object.values(value.wordProgress).every(
        (entry) => Array.isArray(entry) && typeof entry[0] === 'string' && entry.length >= 11,
      )
    ))
    && (value.canDoSelfAssessment === undefined || isCanDoSelfAssessment(value.canDoSelfAssessment));
}

const FRESH_SRS = freshSrs();
/** Dataset ids are m1/e1…; uid()-generated ids mean the user added an entry. */
const DATASET_MEANING_ID = /^m\d+$/;
const DATASET_EXAMPLE_ID = /^e\d+$/;

/** Returns a tuple only when a pack word carries user-owned state. */
export function progressFromWord(w: Word): WordProgressTuple | null {
  const srs = w.srs;
  const hasSrs = srs.state !== FRESH_SRS.state
    || srs.repetitions > 0
    || srs.lapses > 0
    || srs.lastReview !== null
    || srs.due !== null
    || srs.interval > 0
    || srs.ease !== FRESH_SRS.ease;
  const hasStats = w.stats.reviews > 0;
  const customMeanings = w.meanings.some((m) => !DATASET_MEANING_ID.test(m.id));
  const customExamples = w.examples.some((e) => !DATASET_EXAMPLE_ID.test(e.id));
  if (!hasSrs && !hasStats && !w.favorite && !w.notes?.trim() && !customMeanings && !customExamples) {
    return null;
  }
  const tuple: WordProgressTuple = [
    srs.state, srs.ease, srs.interval, srs.repetitions, srs.lapses, srs.due, srs.lastReview,
    w.stats.reviews, w.stats.correct, w.stats.wrong, w.favorite ? 1 : 0,
  ];
  if (w.notes?.trim()) tuple[11] = w.notes;
  if (customMeanings) tuple[12] = w.meanings;
  if (customExamples) tuple[13] = w.examples;
  return tuple;
}

/** Builds the compact overlay written to v3 backups and persisted state. */
export function buildWordProgress(words: Word[]): WordProgressMap {
  const out: WordProgressMap = {};
  for (const w of words) {
    // Only built-in words need re-linking; user-owned words travel in `words`.
    if (!w.sourcePackId) continue;
    const tuple = progressFromWord(w);
    if (tuple) out[w.id] = tuple;
  }
  return out;
}

/** Clears user state from a re-installed pack word before the overlay is applied. */
export function resetPackWord(w: Word): Word {
  return {
    ...w,
    favorite: false,
    notes: undefined,
    srs: freshSrs(),
    stats: { reviews: 0, correct: 0, wrong: 0 },
  };
}

/** Re-applies a v3 overlay tuple to a re-installed built-in word. */
export function applyWordProgress(w: Word, tuple?: WordProgressTuple): Word {
  if (!tuple) return w;
  return {
    ...w,
    srs: {
      ease: tuple[1], interval: tuple[2], repetitions: tuple[3], lapses: tuple[4],
      due: tuple[5], lastReview: tuple[6], state: tuple[0],
    },
    stats: { reviews: tuple[7], correct: tuple[8], wrong: tuple[9] },
    favorite: tuple[10] === 1,
    ...(tuple[11] !== undefined ? { notes: tuple[11] } : {}),
    ...(tuple[12] !== undefined ? { meanings: tuple[12] } : {}),
    ...(tuple[13] !== undefined ? { examples: tuple[13] } : {}),
  };
}

/** Exported for the advisory sizing script and diagnostics. */
export function hasUserProgress(w: Word): boolean {
  return progressFromWord(w) !== null;
}
