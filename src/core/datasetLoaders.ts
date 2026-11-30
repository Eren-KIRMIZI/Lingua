import type {
  CEFRLevel, GrammarCategory, GrammarLesson, MistakeCategory, MistakeEntry, SpeakingCategory, SpeakingLesson,
} from './linguaTypes';

export interface GrammarDataset {
  id: string;
  version: number;
  categories: { id: GrammarCategory; name: string; nameTr: string; icon: string }[];
  lessons: GrammarLesson[];
}

export interface SpeakingDataset {
  id: string;
  version: number;
  categories: { id: SpeakingCategory; name: string; nameTr: string }[];
  lessons: SpeakingLesson[];
}

export interface MistakesDataset {
  id: string;
  version: number;
  categories: { id: MistakeCategory; nameTr: string }[];
  mistakes: MistakeEntry[];
}

export interface ReadingQuestion {
  id: string;
  promptTr: string;
  optionsTr: string[];
  answerIndex: number;
  explanationTr: string;
}

export interface ReadingText {
  id: string;
  level: CEFRLevel;
  title: string;
  titleTr: string;
  topic: string;
  minutes: number;
  paragraphs: string[];
  translations: string[];
  focusWords: string[];
  focusGrammar: string[];
  questions: ReadingQuestion[];
}

export interface ReadingDataset {
  id: string;
  version: number;
  levels: string[];
  texts: ReadingText[];
}

export interface WritingTask {
  id: string;
  level: CEFRLevel;
  category: string;
  title: string;
  titleTr: string;
  topic: string;
  promptTr: string;
  structureTr: string[];
  targetWords: number;
  modelAnswerEn: string;
  modelAnswerTr: string;
  checklistTr: string[];
  focusWords: string[];
  focusGrammar: string[];
  learningObjectiveTr: string;
  learningObjectiveEn: string;
  communicativeFunctionTr: string;
  communicativeFunctionEn: string;
}

export interface WritingDataset {
  id: string;
  version: number;
  levels: string[];
  categories: { id: string; name: string; nameTr: string; icon: string }[];
  tasks: WritingTask[];
}

export interface ListeningQuestion {
  id: string;
  promptTr: string;
  optionsTr: string[];
  answerIndex: number;
  explanationTr: string;
}

export interface ListeningItem {
  id: string;
  level: CEFRLevel;
  category: string;
  title: string;
  titleTr: string;
  topic: string;
  transcript: string;
  transcriptTr: string;
  focusWords: string[];
  questions: ListeningQuestion[];
  learningObjectiveTr: string;
  learningObjectiveEn: string;
  communicativeFunctionTr: string;
  communicativeFunctionEn: string;
}

export interface ListeningDataset {
  id: string;
  version: number;
  levels: string[];
  categories: { id: string; name: string; nameTr: string; icon: string }[];
  items: ListeningItem[];
}

export type ThemeModule = 'grammar' | 'speaking' | 'reading' | 'writing' | 'listening';

export interface ThemeLink {
  module: ThemeModule;
  id: string;
  title: string;
  titleTr: string;
  topic: string;
  learningObjectiveTr: string;
}

export interface Theme {
  id: string;
  level: CEFRLevel;
  title: string;
  titleTr: string;
  summaryTr: string;
  objectiveTr: string;
  objectiveEn: string;
  icon: string;
  note: string;
  items: ThemeLink[];
}

export interface ThemeDataset {
  id: string;
  version: number;
  levels: string[];
  totalThemes: number;
  note: string;
  themes: Theme[];
}

export interface CandoDescriptor {
  id: string;
  level: CEFRLevel;
  skill: string;
  descriptorTr: string;
  descriptorEn: string;
  reflectionTr: string;
  reflectionEn: string;
}

export interface CandoDataset {
  id: string;
  version: number;
  levels: string[];
  totalDescriptors: number;
  skills: string[];
  note: string;
  descriptors: CandoDescriptor[];
}

interface GrammarIndex {
  id: string;
  version: number;
  levels: string[];
  categories: GrammarDataset['categories'];
}

interface SpeakingIndex {
  id: string;
  version: number;
  levels: string[];
  categories: SpeakingDataset['categories'];
}

interface MistakesIndex {
  id: string;
  version: number;
  levels: string[];
  categories: MistakesDataset['categories'];
}

let grammarCache: GrammarDataset | null = null;
let speakingCache: SpeakingDataset | null = null;
let mistakesCache: MistakesDataset | null = null;
let readingCache: ReadingDataset | null = null;
let writingCache: WritingDataset | null = null;
let listeningCache: ListeningDataset | null = null;
let themesCache: ThemeDataset | null = null;
let candoCache: CandoDataset | null = null;

async function fetchShards<T>(basePath: string, levels: string[], extract: (data: Record<string, unknown>) => T[]): Promise<T[]> {
  const results = await Promise.all(
    levels.map(async (lvl) => {
      try {
        const res = await fetch(`${basePath}/${lvl.toLowerCase()}.json`);
        if (!res.ok) return [] as T[];
        const parsed = (await res.json()) as Record<string, unknown>;
        return extract(parsed);
      } catch {
        return [] as T[];
      }
    }),
  );
  return results.flat();
}

/** Loads and caches the A1-C2 English grammar curriculum from split level files. */
export async function loadGrammarDataset(): Promise<GrammarDataset | null> {
  if (grammarCache) return grammarCache;
  try {
    const idxRes = await fetch('/datasets/grammar/index.json');
    if (!idxRes.ok) return null;
    const index = (await idxRes.json()) as GrammarIndex;
    const levels = index.levels?.length ? index.levels : ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
    const lessons = await fetchShards<GrammarLesson>(
      '/datasets/grammar',
      levels,
      (d) => (Array.isArray(d.lessons) ? (d.lessons as GrammarLesson[]) : []),
    );
    grammarCache = { id: index.id, version: index.version, categories: index.categories, lessons };
    return grammarCache;
  } catch {
    return null;
  }
}

/** Loads a single CEFR level shard for grammar lessons. */
export async function loadGrammarLevel(level: CEFRLevel): Promise<GrammarLesson[]> {
  try {
    const res = await fetch(`/datasets/grammar/${level.toLowerCase()}.json`);
    if (!res.ok) return [];
    const data = (await res.json()) as { lessons?: GrammarLesson[] };
    return Array.isArray(data.lessons) ? data.lessons : [];
  } catch {
    return [];
  }
}

/** Loads and caches the A1-C2 English speaking & dialogues dataset from split level files. */
export async function loadSpeakingDataset(): Promise<SpeakingDataset | null> {
  if (speakingCache) return speakingCache;
  try {
    const idxRes = await fetch('/datasets/speaking/index.json');
    if (!idxRes.ok) return null;
    const index = (await idxRes.json()) as SpeakingIndex;
    const levels = index.levels?.length ? index.levels : ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
    const lessons = await fetchShards<SpeakingLesson>(
      '/datasets/speaking',
      levels,
      (d) => (Array.isArray(d.lessons) ? (d.lessons as SpeakingLesson[]) : []),
    );
    speakingCache = { id: index.id, version: index.version, categories: index.categories, lessons };
    return speakingCache;
  } catch {
    return null;
  }
}

/** Loads and caches the level-graded Reading Studio texts. */
export async function loadReadingDataset(): Promise<ReadingDataset | null> {
  if (readingCache) return readingCache;
  try {
    const idxRes = await fetch('/datasets/reading/index.json');
    if (!idxRes.ok) return null;
    const index = (await idxRes.json()) as { id: string; version: number; levels?: string[] };
    const levels = index.levels?.length ? index.levels : ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
    const texts = await fetchShards<ReadingText>('/datasets/reading', levels, (d) =>
      Array.isArray(d.texts) ? (d.texts as ReadingText[]) : [],
    );
    readingCache = { id: index.id, version: index.version, levels, texts };
    return readingCache;
  } catch {
    return null;
  }
}

/** Loads and caches the A1-C2 Turkish-English mistakes dataset from split level files. */
export async function loadMistakesDataset(): Promise<MistakesDataset | null> {
  if (mistakesCache) return mistakesCache;
  try {
    const idxRes = await fetch('/datasets/mistakes/index.json');
    if (!idxRes.ok) return null;
    const index = (await idxRes.json()) as MistakesIndex;
    const levels = index.levels?.length ? index.levels : ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
    const rawItems = await fetchShards<Omit<MistakeEntry, 'count' | 'lastSeenAt' | 'resolved'>>(
      '/datasets/mistakes',
      levels,
      (d) => (Array.isArray(d.mistakes) ? (d.mistakes as Omit<MistakeEntry, 'count' | 'lastSeenAt' | 'resolved'>[]) : []),
    );
    const mistakes: MistakeEntry[] = rawItems.map((m) => ({
      ...m,
      count: 1,
      lastSeenAt: 0,
      resolved: false,
    }));
    mistakesCache = { id: index.id, version: index.version, categories: index.categories, mistakes };
    return mistakesCache;
  } catch {
    return null;
  }
}

/** Loads and caches the A1-C2 Writing Studio tasks from split level files. */
export async function loadWritingDataset(): Promise<WritingDataset | null> {
  if (writingCache) return writingCache;
  try {
    const idxRes = await fetch('/datasets/writing/index.json');
    if (!idxRes.ok) return null;
    const index = (await idxRes.json()) as Omit<WritingDataset, 'tasks'>;
    const levels = index.levels?.length ? index.levels : ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const tasks = await fetchShards<WritingTask>('/datasets/writing', levels, (d) =>
      Array.isArray(d.tasks) ? (d.tasks as WritingTask[]) : [],
    );
    writingCache = { id: index.id, version: index.version, levels, categories: index.categories, tasks };
    return writingCache;
  } catch {
    return null;
  }
}

/** Loads and caches the A1-C2 Listening Lab items from split level files. */
export async function loadListeningDataset(): Promise<ListeningDataset | null> {
  if (listeningCache) return listeningCache;
  try {
    const idxRes = await fetch('/datasets/listening/index.json');
    if (!idxRes.ok) return null;
    const index = (await idxRes.json()) as Omit<ListeningDataset, 'items'>;
    const levels = index.levels?.length ? index.levels : ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const items = await fetchShards<ListeningItem>('/datasets/listening', levels, (d) =>
      Array.isArray(d.items) ? (d.items as ListeningItem[]) : [],
    );
    listeningCache = { id: index.id, version: index.version, levels, categories: index.categories, items };
    return listeningCache;
  } catch {
    return null;
  }
}

/** Loads and caches the A1-C2 Lingua editorial theme packs. */
export async function loadThemesDataset(): Promise<ThemeDataset | null> {
  if (themesCache) return themesCache;
  try {
    const idxRes = await fetch('/datasets/themes/index.json');
    if (!idxRes.ok) return null;
    const index = (await idxRes.json()) as ThemeDataset;
    const levels = index.levels?.length ? index.levels : ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const themes = await fetchShards<Theme>('/datasets/themes', levels, (d) =>
      Array.isArray(d.themes) ? (d.themes as Theme[]) : [],
    );
    themesCache = { ...index, levels, themes };
    return themesCache;
  } catch {
    return null;
  }
}

/** Loads and caches the A1-C2 can-do self-assessment descriptors. */
export async function loadCandoDataset(): Promise<CandoDataset | null> {
  if (candoCache) return candoCache;
  try {
    const idxRes = await fetch('/datasets/cando/index.json');
    if (!idxRes.ok) return null;
    const index = (await idxRes.json()) as CandoDataset;
    const levels = index.levels?.length ? index.levels : ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const descriptors = await fetchShards<CandoDescriptor>('/datasets/cando', levels, (d) =>
      Array.isArray(d.descriptors) ? (d.descriptors as CandoDescriptor[]) : [],
    );
    candoCache = { ...index, levels, descriptors };
    return candoCache;
  } catch {
    return null;
  }
}
