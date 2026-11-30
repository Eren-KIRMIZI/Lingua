import { registerPackReloader, useStore } from './store';
import { freshSrs } from './srs';
import { toast } from '../shared/toastStore';
import type {
  Collection, CEFRLevel, FrequencyBand, LearningDomain, PartOfSpeech, UsageGoal, Word, WordExample,
  WordFamilyMeta, WordGrammar, WordMeaning, WordUsageNotes,
} from './types';

const CORE_PACK_ID_PREFIX = 'lingua-en-core-v';

/** Derives the install key from the dataset index so pack id and version never drift. */
export function corePackId(id: string, version: number): string {
  return `${id}-v${version}`;
}

export interface PackLoadError {
  packId?: string;
  reason: string;
  at: number;
}

let lastPackError: PackLoadError | null = null;
/** Exposed for diagnostics/tests; null means the last attempt succeeded. */
export function getLastPackError(): PackLoadError | null {
  return lastPackError;
}

interface RawPackWord {
  id: string;
  word: string;
  phonetic?: string;
  level: CEFRLevel;
  partOfSpeech: PartOfSpeech;
  domain?: LearningDomain;
  meanings: WordMeaning[];
  examples?: WordExample[];
  collocations?: string[];
  synonyms?: string[];
  antonyms?: string[];
  relatedWords?: string[];
  tags?: string[];
  frequencyBand?: FrequencyBand;
  wordFamily?: WordFamilyMeta;
  usageGoal?: UsageGoal;
  grammar?: WordGrammar;
  usageNotes?: WordUsageNotes;
}

interface RawPackCollection {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  wordIds: string[];
}

interface RawVocabIndex {
  id: string;
  version: number;
  name: string;
  levels: string[];
  collections: RawPackCollection[];
}

interface RawVocabShard {
  level: CEFRLevel;
  words: RawPackWord[];
}

let inFlight: Promise<number> | null = null;

/** A v3 import may restore installedPacks before the dataset is on disk. */
registerPackReloader(() => { void ensureBuiltInPackLoaded(); });

function reportFailure(reason: string, packId?: string): number {
  lastPackError = { reason, packId, at: Date.now() };
  const tr = useStore.getState().settings.uiLang === 'tr';
  const message = tr
    ? 'Kelime paketi yüklenemedi. Bağlantını kontrol edip tekrar dene.'
    : 'The vocabulary pack could not be loaded. Check your connection and try again.';
  const retryLabel = tr ? 'Tekrar Dene' : 'Retry';
  toast(message, 'err', retryLabel, () => { void ensureBuiltInPackLoaded(); });
  return 0;
}

/**
 * Loads the built-in English CEFR A1-C2 core pack from split level files
 * (`/datasets/vocab/index.json` + `a1.json`..`c2.json`) once per index-derived
 * pack version and merges safely without overwriting user SRS progress.
 *
 * A missing/malformed index or any missing shard is a visible failure: no
 * partial pack is installed and the user gets a retry action.
 */
export function ensureBuiltInPackLoaded(): Promise<number> {
  const { installBuiltInPack } = useStore.getState();
  if (inFlight) return inFlight;

  inFlight = (async () => {
    let attemptedPackId: string | undefined;
    try {
      const idxRes = await fetch('/datasets/vocab/index.json');
      if (!idxRes.ok) return reportFailure(`index HTTP ${idxRes.status}`);
      const index = (await idxRes.json()) as RawVocabIndex;
      if (!index?.id || !Number.isFinite(index.version)) {
        return reportFailure('invalid pack index');
      }
      const packId = corePackId(index.id, index.version);
      attemptedPackId = packId;
      const state = useStore.getState();
      const packWordsLoaded = state.words.some((w) => w.sourcePackId === packId);
      if (state.installedPacks.includes(packId) && packWordsLoaded) {
        lastPackError = null;
        return 0;
      }
      const levelKeys = Array.isArray(index.levels) && index.levels.length > 0
        ? index.levels
        : ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

      const shards = await Promise.all(
        levelKeys.map(async (lvl) => {
          const r = await fetch(`/datasets/vocab/${lvl}.json`);
          if (!r.ok) return { lvl, words: null as RawPackWord[] | null };
          const shard = (await r.json()) as RawVocabShard;
          return { lvl, words: Array.isArray(shard?.words) ? shard.words : null };
        }),
      );

      const failed = shards.filter((s) => s.words === null).map((s) => s.lvl);
      if (failed.length > 0) {
        return reportFailure(`missing shards: ${failed.join(', ')}`, packId);
      }

      const allRawWords = shards.flatMap((s) => s.words ?? []);
      if (allRawWords.length === 0) {
        return reportFailure('pack contains no words', packId);
      }

      const baseTime = Date.now();
      const words: Word[] = allRawWords.map((item, idx) => ({
        id: item.id,
        word: item.word,
        phonetic: item.phonetic,
        level: item.level,
        partOfSpeech: item.partOfSpeech,
        domain: item.domain,
        meanings: item.meanings,
        examples: item.examples ?? [],
        synonyms: item.synonyms ?? [],
        antonyms: item.antonyms ?? [],
        collocations: item.collocations ?? [],
        relatedWords: item.relatedWords ?? [],
        tags: item.tags ?? [],
        frequencyBand: item.frequencyBand,
        wordFamily: item.wordFamily,
        usageGoal: item.usageGoal,
        grammar: item.grammar,
        usageNotes: item.usageNotes,
        favorite: false,
        createdAt: baseTime - (allRawWords.length - idx) * 1000,
        srs: freshSrs(),
        stats: { reviews: 0, correct: 0, wrong: 0 },
      }));

      const collections: Collection[] = (index.collections ?? []).map((c, idx) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        color: c.color,
        icon: c.icon,
        wordIds: c.wordIds,
        createdAt: baseTime - idx * 60_000,
      }));

      const retireIds = useStore.getState().installedPacks.filter(
        (id) => id.startsWith(CORE_PACK_ID_PREFIX) && id !== packId,
      );
      const added = installBuiltInPack(packId, words, collections, retireIds);
      lastPackError = null;
      return added;
    } catch (e) {
      return reportFailure(
        e instanceof Error ? e.message : 'unknown pack load error',
        attemptedPackId,
      );
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}
