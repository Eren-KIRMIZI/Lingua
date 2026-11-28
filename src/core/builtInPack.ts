import { useStore } from './store';
import { freshSrs } from './srs';
import type {
  Collection, CEFRLevel, FrequencyBand, LearningDomain, PartOfSpeech, UsageGoal, Word, WordExample,
  WordFamilyMeta, WordGrammar, WordMeaning, WordUsageNotes,
} from './types';

const CORE_PACK_ID_PREFIX = 'lingua-en-core-v';

/** Derives the install key from the dataset index so pack id and version never drift. */
export function corePackId(id: string, version: number): string {
  return `${id}-v${version}`;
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

/**
 * Loads the built-in English CEFR A1-C2 core pack from split level files
 * (`/datasets/vocab/index.json` + `a1.json`..`c2.json`) once per index-derived
 * pack version and merges safely without overwriting user SRS progress.
 */
export function ensureBuiltInPackLoaded(): Promise<number> {
  const { installBuiltInPack } = useStore.getState();
  if (inFlight) return inFlight;

  inFlight = (async () => {
    try {
      const idxRes = await fetch('/datasets/vocab/index.json');
      if (!idxRes.ok) return 0;
      const index = (await idxRes.json()) as RawVocabIndex;
      if (!index.id || !Number.isFinite(index.version)) return 0;
      const packId = corePackId(index.id, index.version);
      if (useStore.getState().installedPacks.includes(packId)) return 0;
      const levelKeys = Array.isArray(index.levels) && index.levels.length > 0
        ? index.levels
        : ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

      const shards = await Promise.all(
        levelKeys.map(async (lvl) => {
          try {
            const r = await fetch(`/datasets/vocab/${lvl}.json`);
            if (!r.ok) return [] as RawPackWord[];
            const shard = (await r.json()) as RawVocabShard;
            return Array.isArray(shard.words) ? shard.words : [];
          } catch {
            return [] as RawPackWord[];
          }
        }),
      );

      const allRawWords = shards.flat();
      if (allRawWords.length === 0) return 0;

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
      return installBuiltInPack(packId, words, collections, retireIds);
    } catch {
      return 0;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}
