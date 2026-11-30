import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  BACKUP_VERSION, applyWordProgress, buildWordProgress, isCanDoSelfAssessment, resetPackWord,
  type BackupFile, type WordProgressMap,
} from './backup';
import {
  CanDoSelfAssessment, CanDoStatus, Collection, MistakeEntry, Rating, ReviewLog,
  SessionRecord, Settings, StudyMode, Word, localDateKey, uid,
} from './types';
import { freshSrs, scheduleNext } from './srs';
import { buildSeed } from './seed';
import { DEFAULT_TURKISH_MISTAKES } from './mistakesSeed';
import { idbStorage } from './idbStorage';
import { createDeferredPersistStorage } from './deferredPersistStorage';
import { computeStreak, todayProgress } from './selectors';
import { FARM_CATALOG_MAP, FarmAmbience, getUnlockedFarmTier, isItemUnlocked } from '../features/farm/farmCatalog';

export interface FarmPlacedItem {
  uid: string;
  itemId: string;
  x: number; // 6..94 (% of meadow width)
  y: number; // 24..92 (% of meadow height)
  flip?: boolean;
}

export interface FarmState {
  coins: number;
  totalEarned: number;
  ambience: FarmAmbience;
  items: FarmPlacedItem[];
  rewardCooldowns: Record<string, number>;
  lastDailyGoalBonusDate: string | null;
  awardedStreakMilestones: number[];
}

const STARTER_MEADOW_ITEMS: FarmPlacedItem[] = [
  { uid: 'starter-home', itemId: 'starter_cottage', x: 50, y: 50 },
  { uid: 'starter-path', itemId: 'stone_path', x: 50, y: 59 },
  { uid: 'starter-bush-l', itemId: 'bush', x: 42, y: 52 },
  { uid: 'starter-bush-r', itemId: 'bush', x: 58, y: 52 },
  { uid: 'starter-flower', itemId: 'flowerpot', x: 55, y: 56 },
];

const WORD_REWARD_COOLDOWN_MS = 4 * 60 * 60 * 1000; // Prevent infinite coin farming on same word

export const defaultFarmState: FarmState = {
  coins: 60,
  totalEarned: 60,
  ambience: 'noon',
  items: STARTER_MEADOW_ITEMS,
  rewardCooldowns: {},
  lastDailyGoalBonusDate: null,
  awardedStreakMilestones: [],
};

export const defaultSettings: Settings = {
  uiLang: 'tr',
  meaningLang: 'tr',
  dailyGoal: 10,
  currentLevel: 'A2',
  targetLevel: 'B2',
  learningGoals: [],
  theme: 'light',
  palette: 'lingua',
  fontScale: 1,
  density: 'comfortable',
  ttsRate: 0.9,
  ttsAccent: 'en-US',
  soundOn: true,
  reduceMotion: false,
  writingTolerance: 'case',
  onboarded: false,
  notificationsOn: false,
  notificationInterval: 60,
  notificationContent: 'wordMeaning',
  notificationTimesOn: false,
  notificationTimes: ['20:00'],
  notifyOnOpen: false,
  quietHoursOn: false,
  quietStart: '22:00',
  quietEnd: '08:00',
  widgets: [{
    id: 'w-default',
    name: 'Widget 1',
    config: {
      type: 'word', size: 'medium',
      bg: '#F4F1E8', text: '#18231F', accent: '#D6F36A',
      border: '#D8D5CB', borderWidth: 0, font: 'serif', fontScale: 1,
      radius: 16, align: 'left',
      detailed: true, showLevel: true, showMeaning: true, showExample: false,
      source: 'all', collectionId: null, refreshMinutes: 60,
    },
  }],
  updateRepo: '',
  updateChannel: 'stable',
  learnLevels: [],
};

interface UndoBuffer {
  words: Word[];
  logs: ReviewLog[];
  collections: Collection[];
}

export type { BackupFile } from './backup';

const CORE_PACK_PREFIX = 'lingua-en-core-v';

/** State slices written to storage; see partialize() below. */
type PersistedState = Pick<
  AppState,
  'collections' | 'reviewLogs' | 'sessions' | 'settings' | 'sampleData'
  | 'installedPacks' | 'mistakes' | 'completedLessonIds' | 'canDoSelfAssessment' | 'farm'
> & {
  /** v2: user-created words only; pack words are re-read from the dataset. */
  words: Word[];
  wordProgress: WordProgressMap;
};

/**
 * Overlay waiting for a pack that is not installed yet (e.g. right after a v3
 * import on a fresh device). Ephemeral: it is derived from live words on every
 * persist write and re-created from persisted `wordProgress` during merge().
 */
let pendingPackProgress: WordProgressMap = {};
export function setPendingPackProgress(entries: WordProgressMap = {}): void {
  pendingPackProgress = entries && typeof entries === 'object' && !Array.isArray(entries) ? { ...entries } : {};
}
export function getPendingPackProgress(): WordProgressMap {
  return pendingPackProgress;
}

/** Built-inPack registers this so a v3 import can re-load missing datasets. */
let packReloader: (() => void) | null = null;
export function registerPackReloader(fn: (() => void) | null): void {
  packReloader = fn;
}
function requestPackReload(): void {
  if (packReloader) queueMicrotask(packReloader);
}

/** Bump when the persisted state shape changes; old states go through migrate(). */
export const PERSIST_VERSION = 2;

function normalizeCanDo(value: unknown): CanDoSelfAssessment {
  return isCanDoSelfAssessment(value) ? { ...value } : {};
}

/** Normalizes pre-versioned and partially written persisted state. */
export function migratePersistedState(persisted: unknown, fromVersion: number): Partial<AppState> {
  const p = (persisted ?? {}) as Partial<AppState>;
  const canDoSelfAssessment = normalizeCanDo(p.canDoSelfAssessment);
  if (fromVersion >= PERSIST_VERSION) return { ...p, canDoSelfAssessment };
  return {
    ...p,
    canDoSelfAssessment,
    // Drop stale core pack ids so the loader can re-install and tag those
    // words with sourcePackId; their SRS state is preserved by installBuiltInPack.
    installedPacks: (Array.isArray(p.installedPacks) ? p.installedPacks : [])
      .filter((id) => !id.startsWith(CORE_PACK_PREFIX)),
    mistakes: Array.isArray(p.mistakes) && p.mistakes.length > 0 ? p.mistakes : DEFAULT_TURKISH_MISTAKES,
    completedLessonIds: Array.isArray(p.completedLessonIds) ? p.completedLessonIds : [],
    settings: { ...defaultSettings, ...(p.settings ?? {}) },
  };
}

interface AppState {
  words: Word[];
  collections: Collection[];
  reviewLogs: ReviewLog[];
  sessions: SessionRecord[];
  settings: Settings;
  sampleData: boolean;
  installedPacks: string[];
  mistakes: MistakeEntry[];
  completedLessonIds: string[];
  /** P9: local self-assessment markers only; never a score. */
  canDoSelfAssessment: CanDoSelfAssessment;
  farm: FarmState;
  undoBuffer: UndoBuffer | null;
  /** Full pre-import state; ephemeral (not persisted) and used by Undo Import. */
  importSnapshot: BackupFile | null;

  addWord: (w: Word) => void;
  updateWord: (w: Word) => void;
  deleteWords: (ids: string[]) => void;
  undoDelete: () => void;
  clearUndo: () => void;
  toggleFavorite: (id: string) => void;
  setFavoriteBulk: (ids: string[], fav: boolean) => void;
  addMeaning: (wordId: string, tr: string, en?: string) => void;
  review: (wordId: string, rating: Rating, mode: StudyMode, correct: boolean) => void;
  addToReviewList: (ids: string[]) => void;
  addSession: (s: SessionRecord) => void;
  toggleMistakeResolved: (id: string) => void;
  addMistake: (m: Omit<MistakeEntry, 'id' | 'count' | 'lastSeenAt' | 'resolved'>) => void;
  markLessonCompleted: (lessonId: string, result?: { correct: number; total: number }) => void;
  setCanDoStatus: (descriptorId: string, status: CanDoStatus) => void;
  buyAndPlaceFarmItem: (itemId: string, x: number, y: number) => string | null;
  moveFarmItem: (placedUid: string, x: number, y: number) => void;
  flipFarmItem: (placedUid: string) => void;
  removeFarmItem: (placedUid: string) => number;
  setFarmAmbience: (ambience: FarmAmbience) => void;

  saveCollection: (c: Collection) => void;
  deleteCollection: (id: string) => void;
  setCollectionWords: (id: string, wordIds: string[]) => void;
  assignToCollection: (collectionId: string, wordIds: string[]) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  seedSample: () => void;
  removeSample: () => void;
  installBuiltInPack: (packId: string, packWords: Word[], packCollections: Collection[], retirePackIds?: string[]) => number;
  resetAll: () => void;
  exportBackup: () => BackupFile;
  importBackup: (b: BackupFile, mode: 'merge' | 'replace') => number;
  undoImport: () => number;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      words: [],
      collections: [],
      reviewLogs: [],
      sessions: [],
      settings: defaultSettings,
      sampleData: false,
      installedPacks: [],
      mistakes: DEFAULT_TURKISH_MISTAKES,
      completedLessonIds: [],
      canDoSelfAssessment: {},
      farm: defaultFarmState,
      undoBuffer: null,
      importSnapshot: null,

      addWord: (w) => set((s) => ({ words: [w, ...s.words] })),
      updateWord: (w) => set((s) => ({ words: s.words.map((x) => (x.id === w.id ? w : x)) })),

      deleteWords: (ids) => {
        const s = get();
        const idSet = new Set(ids);
        set({
          undoBuffer: {
            words: s.words.filter((w) => idSet.has(w.id)),
            logs: s.reviewLogs.filter((l) => idSet.has(l.wordId)),
            collections: s.collections,
          },
          words: s.words.filter((w) => !idSet.has(w.id)),
          reviewLogs: s.reviewLogs.filter((l) => !idSet.has(l.wordId)),
          collections: s.collections.map((c) => ({ ...c, wordIds: c.wordIds.filter((id) => !idSet.has(id)) })),
        });
      },
      undoDelete: () => {
        const s = get();
        if (!s.undoBuffer) return;
        const existing = new Set(s.words.map((w) => w.id));
        set({
          words: [...s.undoBuffer.words.filter((w) => !existing.has(w.id)), ...s.words],
          reviewLogs: [...s.reviewLogs, ...s.undoBuffer.logs],
          collections: s.undoBuffer.collections,
          undoBuffer: null,
        });
      },
      clearUndo: () => set({ undoBuffer: null }),

      toggleFavorite: (id) =>
        set((s) => ({ words: s.words.map((w) => (w.id === id ? { ...w, favorite: !w.favorite } : w)) })),
      setFavoriteBulk: (ids, fav) => {
        const idSet = new Set(ids);
        set((s) => ({ words: s.words.map((w) => (idSet.has(w.id) ? { ...w, favorite: fav } : w)) }));
      },
      addMeaning: (wordId, tr, en) =>
        set((s) => ({
          words: s.words.map((w) =>
            w.id === wordId ? { ...w, meanings: [...w.meanings, { id: uid(), tr, en }] } : w),
        })),

      review: (wordId, rating, mode, correct) => {
        const now = Date.now();
        set((s) => {
          let earned = 0;
          const lastWordReward = s.farm.rewardCooldowns?.[wordId] ?? 0;
          const canRewardWord = now - lastWordReward >= WORD_REWARD_COOLDOWN_MS;
          let updatedCooldowns = s.farm.rewardCooldowns ?? {};

          const nextWords = s.words.map((w) => {
            if (w.id !== wordId) return w;
            const nextSrs = scheduleNext(w.srs, rating, now);
            if (correct && canRewardWord) {
              earned += rating >= 2 ? 4 : 2;
              updatedCooldowns = { ...updatedCooldowns, [wordId]: now };
            }
            if (w.srs.state !== 'learned' && nextSrs.state === 'learned') {
              earned += 15;
            }
            return {
              ...w,
              srs: nextSrs,
              stats: {
                reviews: w.stats.reviews + 1,
                correct: w.stats.correct + (correct ? 1 : 0),
                wrong: w.stats.wrong + (correct ? 0 : 1),
              },
            };
          });

          const nextLogs = [...s.reviewLogs, { id: uid(), wordId, ts: now, mode, rating, correct }];
          const todayKey = localDateKey(now);
          let nextDailyBonusDate = s.farm.lastDailyGoalBonusDate;
          if (
            nextDailyBonusDate !== todayKey
            && s.settings.dailyGoal > 0
            && todayProgress(nextLogs, now) >= s.settings.dailyGoal
          ) {
            earned += 30;
            nextDailyBonusDate = todayKey;
          }

          const streak = computeStreak(nextLogs, now);
          let nextMilestones = s.farm.awardedStreakMilestones ?? [];
          if (streak >= 7 && streak % 7 === 0 && !nextMilestones.includes(streak)) {
            earned += 100;
            nextMilestones = [...nextMilestones, streak];
          }

          return {
            words: nextWords,
            reviewLogs: nextLogs,
            farm: {
              ...s.farm,
              coins: s.farm.coins + earned,
              totalEarned: s.farm.totalEarned + earned,
              rewardCooldowns: updatedCooldowns,
              lastDailyGoalBonusDate: nextDailyBonusDate,
              awardedStreakMilestones: nextMilestones,
            },
          };
        });
      },
      addToReviewList: (ids) => {
        const idSet = new Set(ids);
        const now = Date.now();
        set((s) => ({
          words: s.words.map((w) =>
            idSet.has(w.id) ? { ...w, srs: { ...w.srs, due: now, state: w.srs.state === 'new' ? 'learning' : w.srs.state } } : w),
        }));
      },
      addSession: (sess) =>
        set((s) => {
          const bonus = sess.correct > 0 ? Math.min(20, Math.max(5, Math.round((sess.correct / Math.max(1, sess.total)) * 15))) : 0;
          return {
            sessions: [sess, ...s.sessions],
            farm: bonus > 0
              ? { ...s.farm, coins: s.farm.coins + bonus, totalEarned: s.farm.totalEarned + bonus }
              : s.farm,
          };
        }),
      toggleMistakeResolved: (id) =>
        set((s) => ({
          mistakes: s.mistakes.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m)),
        })),
      addMistake: (entry) =>
        set((s) => ({
          mistakes: [
            { ...entry, id: uid(), count: 1, lastSeenAt: Date.now(), resolved: false },
            ...s.mistakes,
          ],
        })),
      markLessonCompleted: (lessonId, result) =>
        set((s) => {
          if (s.completedLessonIds.includes(lessonId)) return s;
          // Sprint 2.2: completion alone never pays. A quiz result is required,
          // and only a passing result earns the lesson coin reward.
          const earned = result && result.total > 0 && result.correct / result.total >= 0.7 ? 20 : 0;
          return {
            completedLessonIds: [...s.completedLessonIds, lessonId],
            farm: earned > 0
              ? { ...s.farm, coins: s.farm.coins + earned, totalEarned: s.farm.totalEarned + earned }
              : s.farm,
          };
        }),
      setCanDoStatus: (descriptorId, status) =>
        set((s) => (s.canDoSelfAssessment[descriptorId] === status
          ? s
          : { canDoSelfAssessment: { ...s.canDoSelfAssessment, [descriptorId]: status } })),
      buyAndPlaceFarmItem: (itemId, x, y) => {
        const s = get();
        const item = FARM_CATALOG_MAP[itemId];
        if (!item) return null;
        const tier = getUnlockedFarmTier(s.words, s.settings.currentLevel);
        if (!isItemUnlocked(item, tier.level)) return null;
        if (s.farm.coins < item.cost) return null;
        const placedUid = uid();
        const clampedX = Math.max(6, Math.min(94, Math.round(x * 10) / 10));
        const clampedY = Math.max(26, Math.min(93, Math.round(y * 10) / 10));
        set({
          farm: {
            ...s.farm,
            coins: s.farm.coins - item.cost,
            items: [...s.farm.items, { uid: placedUid, itemId: item.id, x: clampedX, y: clampedY }],
          },
        });
        return placedUid;
      },
      moveFarmItem: (placedUid, x, y) => {
        const clampedX = Math.max(6, Math.min(94, Math.round(x * 10) / 10));
        const clampedY = Math.max(26, Math.min(93, Math.round(y * 10) / 10));
        set((s) => ({
          farm: {
            ...s.farm,
            items: s.farm.items.map((it) => (it.uid === placedUid ? { ...it, x: clampedX, y: clampedY } : it)),
          },
        }));
      },
      flipFarmItem: (placedUid) =>
        set((s) => ({
          farm: {
            ...s.farm,
            items: s.farm.items.map((it) => (it.uid === placedUid ? { ...it, flip: !it.flip } : it)),
          },
        })),
      removeFarmItem: (placedUid) => {
        const s = get();
        const existing = s.farm.items.find((it) => it.uid === placedUid);
        if (!existing) return 0;
        const item = FARM_CATALOG_MAP[existing.itemId];
        if (item?.starter) return 0;
        const refund = Math.round((item?.cost ?? 0) * 0.7);
        set({
          farm: {
            ...s.farm,
            coins: s.farm.coins + refund,
            items: s.farm.items.filter((it) => it.uid !== placedUid),
          },
        });
        return refund;
      },
      setFarmAmbience: (ambience) =>
        set((s) => ({ farm: { ...s.farm, ambience } })),

      saveCollection: (c) =>
        set((s) => {
          const exists = s.collections.some((x) => x.id === c.id);
          return { collections: exists ? s.collections.map((x) => (x.id === c.id ? c : x)) : [...s.collections, c] };
        }),
      deleteCollection: (id) => set((s) => ({ collections: s.collections.filter((c) => c.id !== id) })),
      setCollectionWords: (id, wordIds) =>
        set((s) => ({ collections: s.collections.map((c) => (c.id === id ? { ...c, wordIds } : c)) })),
      assignToCollection: (collectionId, wordIds) =>
        set((s) => ({
          collections: s.collections.map((c) =>
            c.id === collectionId ? { ...c, wordIds: [...new Set([...c.wordIds, ...wordIds])] } : c),
        })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      seedSample: () => {
        const seed = buildSeed(Date.now());
        set({ ...seed, sampleData: true });
      },
      removeSample: () => {
        const s = get();
        const seedIds = new Set(s.words.filter((w) => w.id.startsWith('seed-')).map((w) => w.id));
        set({
          words: s.words.filter((w) => !seedIds.has(w.id)),
          reviewLogs: s.reviewLogs.filter((l) => !seedIds.has(l.wordId)),
          collections: s.collections
            .filter((c) => !c.id.startsWith('col-'))
            .map((c) => ({ ...c, wordIds: c.wordIds.filter((id) => !seedIds.has(id)) })),
          sessions: s.sessions.filter((sess) => !sess.id.startsWith('seed-session-')),
          sampleData: false,
        });
      },

      installBuiltInPack: (packId, packWords, packCollections, retirePackIds = []) => {
        const s = get();
        if (s.installedPacks.includes(packId) && s.words.some((w) => w.sourcePackId === packId)) return 0;
        const overlay = new Map(Object.entries(pendingPackProgress));

        const existingIds = new Set(s.words.map((w) => w.id));
        const existingByKey = new Map<string, string>();
        for (const w of s.words) {
          existingByKey.set(`${w.word.normalize('NFC').toLocaleLowerCase('en-US')}|${w.partOfSpeech}`, w.id);
        }

        const idRemap = new Map<string, string>();
        const packById = new Map<string, Word>();
        const toAdd: Word[] = [];
        for (const pw of packWords) {
          if (existingIds.has(pw.id)) {
            idRemap.set(pw.id, pw.id);
            packById.set(pw.id, pw);
            continue;
          }
          const key = `${pw.word.normalize('NFC').toLocaleLowerCase('en-US')}|${pw.partOfSpeech}`;
          const matchId = existingByKey.get(key);
          if (matchId) {
            idRemap.set(pw.id, matchId);
            packById.set(matchId, pw);
            continue;
          }
          idRemap.set(pw.id, pw.id);
          toAdd.push({ ...pw, sourcePackId: packId });
        }

        const updatedWords = s.words.map((w) => {
          const pw = packById.get(w.id);
          if (!pw) return w;
          // Refresh pack metadata (meanings/examples/grammar/usageNotes) while preserving user SRS & favorites
          return {
            ...w,
            sourcePackId: packId,
            phonetic: pw.phonetic ?? w.phonetic,
            meanings: pw.meanings.length >= w.meanings.length ? pw.meanings : w.meanings,
            examples: pw.examples.length >= w.examples.length ? pw.examples : w.examples,
            synonyms: pw.synonyms.length >= w.synonyms.length ? pw.synonyms : w.synonyms,
            antonyms: pw.antonyms.length >= w.antonyms.length ? pw.antonyms : w.antonyms,
            collocations: pw.collocations.length >= w.collocations.length ? pw.collocations : w.collocations,
            relatedWords: pw.relatedWords.length >= w.relatedWords.length ? pw.relatedWords : w.relatedWords,
            frequencyBand: pw.frequencyBand ?? w.frequencyBand,
            wordFamily: pw.wordFamily ?? w.wordFamily,
            usageGoal: pw.usageGoal ?? w.usageGoal,
            grammar: pw.grammar ?? w.grammar,
            usageNotes: pw.usageNotes ?? w.usageNotes,
          };
        });

        const existingColMap = new Map(s.collections.map((c) => [c.id, c]));
        const nextCols = [...s.collections];
        for (const pc of packCollections) {
          const mappedWordIds = [...new Set(pc.wordIds.map((wid) => idRemap.get(wid) ?? wid))];
          const existingCol = existingColMap.get(pc.id);
          if (existingCol) {
            const idx = nextCols.findIndex((c) => c.id === pc.id);
            if (idx >= 0) {
              nextCols[idx] = {
                ...existingCol,
                wordIds: [...new Set([...existingCol.wordIds, ...mappedWordIds])],
              };
            }
          } else {
            nextCols.push({ ...pc, wordIds: mappedWordIds });
          }
        }

        // A v3 restore may arrive before the dataset is available. Link the
        // saved progress to the freshly installed word ids, then drop only
        // those overlay entries (entries for other packs stay pending).
        const linkedWords = [...updatedWords, ...toAdd].map((w) => applyWordProgress(w, overlay.get(w.id)));
        const linkedIds = new Set(linkedWords.map((w) => w.id));
        for (const id of linkedIds) delete pendingPackProgress[id];

        set({
          words: linkedWords,
          collections: nextCols,
          installedPacks: [...new Set([...s.installedPacks.filter((id) => !retirePackIds.includes(id)), packId])],
        });
        return toAdd.length;
      },

      resetAll: () => {
        // Sprint 5.4: a local erase must include every user-owned slice, not
        // just words. UI language is kept so the confirmation stays readable.
        setPendingPackProgress({});
        const { uiLang } = get().settings;
        set({
          words: [], collections: [], reviewLogs: [], sessions: [],
          sampleData: false, installedPacks: [], undoBuffer: null, importSnapshot: null,
          mistakes: DEFAULT_TURKISH_MISTAKES,
          completedLessonIds: [],
          canDoSelfAssessment: {},
          farm: { ...defaultFarmState, items: STARTER_MEADOW_ITEMS.map((it) => ({ ...it })) },
          settings: { ...defaultSettings, uiLang, onboarded: true },
        });
      },

      exportBackup: () => {
        const s = get();
        return {
          app: 'lingua', version: BACKUP_VERSION, exportedAt: Date.now(),
          words: s.words.filter((w) => !w.sourcePackId),
          wordProgress: buildWordProgress(s.words),
          collections: s.collections,
          reviewLogs: s.reviewLogs, sessions: s.sessions, settings: s.settings, farm: s.farm,
          mistakes: s.mistakes, completedLessonIds: s.completedLessonIds,
          canDoSelfAssessment: s.canDoSelfAssessment,
          installedPacks: s.installedPacks,
        };
      },
      importBackup: (b, mode) => {
        const s = get();
        const incoming = (b && typeof b === 'object' ? b : {}) as Partial<BackupFile>;
        if (incoming.app !== 'lingua' || !Array.isArray(incoming.words)) return 0;
        const snapshot = get().exportBackup();

        const isV3 = incoming.version === 3;
        const progress: WordProgressMap = isV3 && incoming.wordProgress
          && typeof incoming.wordProgress === 'object' && !Array.isArray(incoming.wordProgress)
          ? incoming.wordProgress
          : {};
        const overlay = new Map(Object.entries(progress));
        const incomingPacks = Array.isArray(incoming.installedPacks) ? incoming.installedPacks : [];
        const collections = Array.isArray(incoming.collections) ? incoming.collections : [];
        const reviewLogs = Array.isArray(incoming.reviewLogs) ? incoming.reviewLogs : [];
        const sessions = Array.isArray(incoming.sessions) ? incoming.sessions : [];
        const mistakes = Array.isArray(incoming.mistakes) ? incoming.mistakes : null;
        const completedLessonIds = Array.isArray(incoming.completedLessonIds) ? incoming.completedLessonIds : null;
        const canDoSelfAssessment = isCanDoSelfAssessment(incoming.canDoSelfAssessment)
          ? { ...incoming.canDoSelfAssessment }
          : null;
        const incomingFarm = incoming.farm as Partial<FarmState> | undefined;

        // v3 packs are reproducible: keep the local copy, reset user state and
        // replay the compact overlay. v1/v2 keep their full legacy word list.
        const keptPackWords = isV3
          ? s.words
            .filter((w) => Boolean(w.sourcePackId) && incomingPacks.includes(w.sourcePackId!))
            .map((w) => applyWordProgress(resetPackWord(w), overlay.get(w.id)))
          : [];
        const presentPackIds = new Set(keptPackWords.map((w) => w.sourcePackId!));
        const missingPacks = isV3
          ? incomingPacks.filter((id) => id.startsWith(CORE_PACK_PREFIX) && !presentPackIds.has(id))
          : [];
        setPendingPackProgress(isV3 && missingPacks.length > 0 ? progress : {});
        if (missingPacks.length > 0) requestPackReload();
        const nextPacks = (current: string[]) => [
          ...new Set([
            ...current.filter((id) => !missingPacks.includes(id)),
            ...incomingPacks.filter((id) => !missingPacks.includes(id)),
          ]),
        ];

        if (mode === 'replace') {
          const words = isV3
            ? [...incoming.words, ...keptPackWords]
            : incoming.words;
          set({
            words, collections, reviewLogs, sessions,
            settings: incoming.settings && typeof incoming.settings === 'object'
              ? { ...defaultSettings, ...incoming.settings }
              : s.settings,
            farm: incomingFarm
              ? {
                  ...defaultFarmState,
                  ...incomingFarm,
                  items: Array.isArray(incomingFarm.items)
                    ? incomingFarm.items
                    : defaultFarmState.items.map((it) => ({ ...it })),
                }
              : { ...defaultFarmState, items: defaultFarmState.items.map((it) => ({ ...it })) },
            mistakes: mistakes ?? DEFAULT_TURKISH_MISTAKES,
            completedLessonIds: completedLessonIds ?? [],
            canDoSelfAssessment: canDoSelfAssessment ?? {},
            installedPacks: isV3 ? nextPacks([]) : (incomingPacks.length ? incomingPacks : []),
            sampleData: false,
            undoBuffer: null,
            importSnapshot: snapshot,
          });
          return words.length;
        }

        const existing = new Set(s.words.map((w) => w.id));
        const newWords = incoming.words.filter((w) => !existing.has(w.id));
        const linkedWords = isV3
          ? [...newWords, ...s.words.map((w) => (overlay.has(w.id) ? applyWordProgress(w, overlay.get(w.id)) : w))]
          : [...newWords, ...s.words];
        const existingColsMap = new Map(s.collections.map((c) => [c.id, c]));
        const mergedCols = [...s.collections];
        for (const c of collections) {
          const ex = existingColsMap.get(c.id);
          if (ex) {
            const idx = mergedCols.findIndex((x) => x.id === c.id);
            if (idx >= 0) mergedCols[idx] = { ...ex, wordIds: [...new Set([...ex.wordIds, ...c.wordIds])] };
          } else {
            mergedCols.push(c);
          }
        }
        const existingLogs = new Set(s.reviewLogs.map((l) => l.id));
        const existingMistakes = new Set(s.mistakes.map((m) => m.id));
        set({
          words: linkedWords,
          collections: mergedCols,
          reviewLogs: [...s.reviewLogs, ...reviewLogs.filter((l) => !existingLogs.has(l.id))],
          sessions: [...sessions, ...s.sessions],
          farm: incomingFarm && (incomingFarm.totalEarned ?? 0) > s.farm.totalEarned
            ? { ...defaultFarmState, ...incomingFarm }
            : s.farm,
          mistakes: mistakes
            ? [...s.mistakes, ...mistakes.filter((m) => !existingMistakes.has(m.id))]
            : s.mistakes,
          completedLessonIds: completedLessonIds
            ? [...new Set([...s.completedLessonIds, ...completedLessonIds])]
            : s.completedLessonIds,
          canDoSelfAssessment: canDoSelfAssessment
            ? { ...s.canDoSelfAssessment, ...canDoSelfAssessment }
            : s.canDoSelfAssessment,
          installedPacks: isV3 ? nextPacks(s.installedPacks) : (incomingPacks.length ? [...new Set([...s.installedPacks, ...incomingPacks])] : s.installedPacks),
          importSnapshot: snapshot,
        });
        return newWords.length;
      },
      undoImport: () => {
        const snapshot = get().importSnapshot;
        if (!snapshot) return 0;
        const restored = get().importBackup(snapshot, 'replace');
        set({ importSnapshot: null });
        return restored;
      },
    }),
    {
      name: 'lingua-studio-v1',
      version: PERSIST_VERSION,
      storage: createDeferredPersistStorage<PersistedState>(idbStorage),
      // merge() below fills any slice the migration did not touch.
      migrate: (persisted, fromVersion) => migratePersistedState(persisted, fromVersion) as PersistedState,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState> & Partial<PersistedState>;
        // Progress for pack words must survive a reload even when the dataset
        // is fetched later. installBuiltInPack() relinks and clears it.
        setPendingPackProgress(
          p.wordProgress && typeof p.wordProgress === 'object' && !Array.isArray(p.wordProgress)
            ? p.wordProgress
            : {},
        );
        const learnedCount = Array.isArray(p.words) ? p.words.filter((w) => w.srs?.state === 'learned').length : 0;
        const reviewCount = Array.isArray(p.reviewLogs) ? p.reviewLogs.length : 0;
        const retroactive = 60 + learnedCount * 10 + reviewCount * 2;
        const farm: FarmState = p.farm
          ? {
              ...defaultFarmState,
              ...p.farm,
              items: Array.isArray(p.farm.items) && p.farm.items.length > 0
                ? p.farm.items
                : defaultFarmState.items,
              rewardCooldowns: p.farm.rewardCooldowns ?? {},
              lastDailyGoalBonusDate: p.farm.lastDailyGoalBonusDate ?? null,
              awardedStreakMilestones: Array.isArray(p.farm.awardedStreakMilestones)
                ? p.farm.awardedStreakMilestones
                : [],
            }
          : { ...defaultFarmState, coins: retroactive, totalEarned: retroactive };

        return {
          ...current,
          ...p,
          installedPacks: Array.isArray(p.installedPacks) ? p.installedPacks : [],
          mistakes: Array.isArray(p.mistakes) && p.mistakes.length > 0 ? p.mistakes : DEFAULT_TURKISH_MISTAKES,
          completedLessonIds: Array.isArray(p.completedLessonIds) ? p.completedLessonIds : [],
          canDoSelfAssessment: normalizeCanDo(p.canDoSelfAssessment),
          settings: { ...defaultSettings, ...(p.settings ?? {}) },
          farm,
        };
      },
      partialize: (s): PersistedState => ({
        // Built-in word bodies are reproducible; only user words are written.
        words: s.words.filter((w) => !w.sourcePackId),
        wordProgress: buildWordProgress(s.words),
        collections: s.collections, reviewLogs: s.reviewLogs,
        sessions: s.sessions, settings: s.settings, sampleData: s.sampleData,
        installedPacks: s.installedPacks, mistakes: s.mistakes,
        completedLessonIds: s.completedLessonIds,
        canDoSelfAssessment: s.canDoSelfAssessment, farm: s.farm,
      }),
    },
  ),
);

/** Creates a blank new English vocabulary word entry. */
export const newWord = (): Word => ({
  id: uid(),
  word: '',
  phonetic: '',
  level: 'A2',
  partOfSpeech: 'noun',
  meanings: [{ id: uid(), tr: '', en: '' }],
  examples: [],
  synonyms: [],
  antonyms: [],
  collocations: [],
  relatedWords: [],
  tags: [],
  favorite: false,
  createdAt: Date.now(),
  srs: freshSrs(),
  stats: { reviews: 0, correct: 0, wrong: 0 },
});
