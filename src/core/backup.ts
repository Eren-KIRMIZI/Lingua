import type {
  Collection, MistakeEntry, ReviewLog, SessionRecord, Settings, Word,
} from './types';

/** v2 adds mistakes, completed lessons and installed packs to the backup. */
export const BACKUP_VERSION = 2 as const;
export type BackupVersion = 1 | 2;

export interface BackupFile {
  app: 'lingua';
  version: BackupVersion;
  exportedAt: number;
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
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/** Defensive check for file imports, cloud pulls and queued offline backups. */
export function isBackupFile(value: unknown): value is BackupFile {
  if (!isRecord(value)) return false;
  return value.app === 'lingua'
    && (value.version === 1 || value.version === 2)
    && typeof value.exportedAt === 'number'
    && Array.isArray(value.words)
    && Array.isArray(value.collections)
    && Array.isArray(value.reviewLogs)
    && Array.isArray(value.sessions)
    && isRecord(value.settings)
    && (value.farm === undefined || isRecord(value.farm))
    && (value.mistakes === undefined || Array.isArray(value.mistakes))
    && (value.completedLessonIds === undefined || Array.isArray(value.completedLessonIds))
    && (value.installedPacks === undefined || Array.isArray(value.installedPacks));
}
