export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'preposition'
  | 'pronoun'
  | 'conjunction'
  | 'determiner'
  | 'interjection'
  | 'phrasal'
  | 'phrase'
  | 'other';

export type SenseType = 'primary' | 'secondary' | 'figurative';

export type UsageRegister = 'daily' | 'formal' | 'academic' | 'technical';

export type LearningDomain = 'general' | 'work' | 'academic' | 'tech' | 'travel';

export type LinguaSrsState = 'new' | 'learning' | 'review' | 'relearning' | 'learned';

export type LinguaStudyMode =
  | 'flashcard'
  | 'meaning'
  | 'reverseMeaning'
  | 'fillBlank'
  | 'listening'
  | 'writing'
  | 'matching'
  | 'hard';

export interface WordExample {
  id: string;
  en: string;
  tr: string;
  register?: UsageRegister;
  highlight?: string;
}

export interface WordMeaning {
  id: string;
  senseType?: SenseType;
  tr: string;
  en?: string;
  context?: string | null;
  register?: UsageRegister;
  examples?: WordExample[];
  synonyms?: string[];
  antonyms?: string[];
  collocations?: string[];
}

export interface WordUsageNotes {
  turkishTrap?: string | null;
  falseFriend?: string | null;
  registerNote?: string | null;
}

export type FrequencyBand = 'top1k' | 'top2k' | 'top3k' | 'top5k' | 'top10k' | 'extended';
export type WordFamilyRole = 'root' | 'inflection' | 'derivation' | 'compound' | 'phrase';
export type UsageGoal = 'productive' | 'receptive';

export interface WordFamilyMeta {
  id: string;
  root: string;
  role: WordFamilyRole;
  members?: string[];
}

export interface WordGrammar {
  noun?: {
    plural?: string;
    countable?: boolean;
  };
  verb?: {
    base: string;
    thirdPerson?: string;
    pastSimple?: string;
    pastParticiple?: string;
    gerund?: string;
    irregular?: boolean;
    phrasal?: boolean;
  };
  adjective?: {
    comparative?: string;
    superlative?: string;
  };
  adverb?: {
    derivedFrom?: string | null;
    position?: 'front' | 'mid' | 'end' | 'flexible';
  };
  other?: {
    patternTr?: string;
  };
}

export interface VocabularySrs {
  ease: number;
  interval: number;
  repetitions: number;
  lapses: number;
  due: number | null;
  lastReview: number | null;
  state: LinguaSrsState;
}

export interface VocabularyWord {
  id: string;
  word: string;
  phonetic?: string;
  pronunciation?: string;
  level: CEFRLevel;
  partOfSpeech: PartOfSpeech;
  domain?: LearningDomain;
  meanings: WordMeaning[];
  examples: WordExample[];
  synonyms: string[];
  antonyms: string[];
  collocations: string[];
  relatedWords: string[];
  tags: string[];
  frequencyBand?: FrequencyBand;
  wordFamily?: WordFamilyMeta;
  usageGoal?: UsageGoal;
  grammar?: WordGrammar;
  usageNotes?: WordUsageNotes;
  /** Set by built-in pack installation; such words are reproducible from datasets. */
  sourcePackId?: string;
  favorite: boolean;
  notes?: string;
  createdAt: number;
  srs: VocabularySrs;
  stats: {
    reviews: number;
    correct: number;
    wrong: number;
  };
}

export type MistakeCategory =
  | 'grammar'
  | 'vocabulary'
  | 'collocation'
  | 'spelling'
  | 'preposition'
  | 'tense';

export interface MistakeEntry {
  id: string;
  category: MistakeCategory;
  level?: CEFRLevel;
  userText: string;
  correction: string;
  explanationTr: string;
  turkishEquivalent?: string;
  wordId?: string;
  count: number;
  lastSeenAt: number;
  resolved: boolean;
}

export type LearningGoal = 'general' | 'work' | 'academic' | 'travel' | 'cs';

export interface UserProfile {
  id: string;
  email?: string;
  displayName?: string;
  currentLevel: CEFRLevel;
  targetLevel: CEFRLevel;
  dailyWordGoal: number;
  dailyMinutesGoal: number;
  goals: LearningGoal[];
  updatedAt: number;
}

export const CEFR_LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export type GrammarCategory =
  | 'nounsArticles'
  | 'pronounsDeterminers'
  | 'verbsAuxiliaries'
  | 'tenses'
  | 'modals'
  | 'adjectivesAdverbs'
  | 'prepositions'
  | 'sentenceForms'
  | 'conditionals'
  | 'passiveCausative'
  | 'reportedSpeech'
  | 'complexStructures';

export interface GrammarExample {
  en: string;
  tr: string;
  highlight?: string;
  explanationTr?: string;
}

export interface GrammarMistake {
  wrong: string;
  right: string;
  whyTr: string;
}

export interface GrammarQuizItem {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanationTr: string;
}

export interface GrammarLesson {
  id: string;
  category: GrammarCategory;
  level: CEFRLevel;
  title: string;
  titleTr: string;
  summaryTr: string;
  formula: string;
  rulesTr: string[];
  examples: GrammarExample[];
  commonMistakes: GrammarMistake[];
  wordConnections?: string[];
  learningObjectiveTr: string;
  learningObjectiveEn: string;
  communicativeFunctionTr: string;
  communicativeFunctionEn: string;
  quiz: GrammarQuizItem[];
}

export type SpeakingCategory =
  | 'introductions'
  | 'dailySituations'
  | 'travelHousing'
  | 'healthOfficial'
  | 'workInterviews'
  | 'meetingsDebate'
  | 'techEngineering'
  | 'fluencyPronunciation'
  | 'interactionStrategies'
  | 'mediation';

export interface SpeakingPhrase {
  en: string;
  tr: string;
  phonetic?: string;
  register: UsageRegister;
  tipTr?: string | null;
}

export interface DialogueTurn {
  speaker: string;
  role?: 'self' | 'partner';
  en: string;
  tr: string;
  noteTr?: string | null;
}

export interface SpeakingLesson {
  id: string;
  category: SpeakingCategory;
  level: CEFRLevel;
  title: string;
  titleTr: string;
  contextTr: string;
  learningObjectiveTr: string;
  learningObjectiveEn: string;
  communicativeFunctionTr: string;
  communicativeFunctionEn: string;
  keyPhrases: SpeakingPhrase[];
  dialogue: DialogueTurn[];
  pronunciationFocus?: {
    pattern: string;
    ipa: string;
    tipTr: string;
    words: string[];
  };
  practicePrompts: {
    promptTr: string;
    sampleAnswerEn: string;
    sampleAnswerTr: string;
  }[];
}

export const PARTS_OF_SPEECH: PartOfSpeech[] = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'preposition',
  'pronoun',
  'conjunction',
  'determiner',
  'interjection',
  'phrasal',
  'phrase',
  'other',
];

export const normalizeEnglish = (s: string): string =>
  s.normalize('NFC').trim().replace(/\s+/g, ' ');

export const foldEnglishSearch = (s: string): string =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en-US')
    .trim();
