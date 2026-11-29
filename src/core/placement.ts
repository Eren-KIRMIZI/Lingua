import type { CEFRLevel, GrammarLesson, VocabularyWord } from './types';
import { LEVELS } from './types';

export interface PlacementQuestion {
  id: string;
  level: CEFRLevel;
  prompt: string;
  context?: string;
  options: string[];
  answerIndex: number;
  explanationTr: string;
  source: 'vocab' | 'grammar';
}

export interface PlacementAnswer {
  questionId: string;
  answerIndex: number;
}

export interface PlacementResult {
  level: CEFRLevel;
  correct: number;
  total: number;
  byLevel: Record<CEFRLevel, { correct: number; total: number; passed: boolean }>;
  passedSteps: number;
  /** A result is always a small sample estimate, never a certified level. */
  sampleSizePerLevel: number;
  preliminary: true;
}

/** 3 questions per level is a sample, not a reliable certified placement. */
export const PLACEMENT_SAMPLE_SIZE = 3;

const EMPTY_STEP = { correct: 0, total: 0, passed: false };

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickStable<T>(items: T[], seed: string, count: number): T[] {
  if (items.length <= count) return [...items];
  const scored = items.map((item, i) => ({ item, i, score: hash(`${seed}:${i}`) }));
  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, count).map((x) => x.item);
}

function shuffleSeeded<T>(items: T[], seed: string): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = hash(`${seed}:${i}`) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Builds a level-gated adaptive placement test: 3 questions per CEFR level.
 * Questions are deterministic for a given dataset so a retake is comparable.
 */
export function buildPlacementQuestions(words: VocabularyWord[], lessons: GrammarLesson[]): PlacementQuestion[] {
  const out: PlacementQuestion[] = [];
  for (const level of LEVELS) {
    const pool = words.filter((w) => w.level === level && w.meanings[0]?.tr);
    const vocab = pickStable(pool, `vocab-${level}`, 2).map((w, i) => {
      const answer = w.meanings[0].tr;
      const distractors = pickStable(
        pool.filter((x) => x.id !== w.id && x.meanings[0].tr !== answer && x.partOfSpeech === w.partOfSpeech),
        `distract-${w.id}`,
        3,
      ).map((x) => x.meanings[0].tr);
      const fallback = pool.filter((x) => x.id !== w.id && x.meanings[0].tr !== answer).map((x) => x.meanings[0].tr);
      const options = shuffleSeeded([answer, ...distractors, ...fallback].slice(0, 4), `opts-${w.id}`);
      return {
        id: `pl-${level}-v${i}-${w.id}`,
        level,
        prompt: `“${w.word}” kelimesinin temel anlamı nedir?`,
        context: w.phonetic,
        options,
        answerIndex: Math.max(0, options.indexOf(answer)),
        explanationTr: `${w.word} → ${answer}${w.examples[0] ? ` · ${w.examples[0].en}` : ''}`,
        source: 'vocab' as const,
      };
    });

    const levelLessons = lessons.filter((l) => l.level === level && l.quiz.length > 0);
    const lesson = pickStable(levelLessons, `grammar-${level}`, 1)[0];
    const grammar: PlacementQuestion[] = lesson
      ? [{
          id: `pl-${level}-g-${lesson.id}`,
          level,
          prompt: lesson.quiz[0].prompt,
          context: lesson.titleTr,
          options: lesson.quiz[0].options,
          answerIndex: lesson.quiz[0].answerIndex,
          explanationTr: lesson.quiz[0].explanationTr,
          source: 'grammar',
        }]
      : [];

    out.push(...shuffleSeeded([...vocab, ...grammar], `level-${level}`));
  }
  return out;
}

export function scorePlacement(questions: PlacementQuestion[], answers: PlacementAnswer[]): PlacementResult {
  const byLevel = Object.fromEntries(LEVELS.map((l) => [l, { ...EMPTY_STEP }])) as PlacementResult['byLevel'];
  const byId = new Map(answers.map((a) => [a.questionId, a.answerIndex]));
  let passedSteps = 0;

  for (const q of questions) {
    const step = byLevel[q.level];
    if (!step) continue;
    // Once a level is failed, later levels are not administered.
    if (passedSteps < LEVELS.indexOf(q.level)) continue;
    step.total += 1;
    if (byId.get(q.id) === q.answerIndex) step.correct += 1;
    if (step.total === PLACEMENT_SAMPLE_SIZE) {
      step.passed = step.correct >= 2;
      if (step.passed) passedSteps += 1;
    }
  }

  const level = LEVELS[Math.min(passedSteps, LEVELS.length - 1)];
  const total = Object.values(byLevel).reduce((n, s) => n + s.total, 0);
  const correct = Object.values(byLevel).reduce((n, s) => n + s.correct, 0);
  return {
    level, correct, total, byLevel, passedSteps,
    sampleSizePerLevel: PLACEMENT_SAMPLE_SIZE,
    preliminary: true,
  };
}

/** Returns the next question in the level-gated flow, or null when the test is finished. */
export function nextPlacementQuestion(questions: PlacementQuestion[], answers: PlacementAnswer[]): PlacementQuestion | null {
  const answerMap = new Map(answers.map((a) => [a.questionId, a.answerIndex]));
  for (let step = 0; step < LEVELS.length; step++) {
    const level = LEVELS[step];
    const levelQuestions = questions.filter((q) => q.level === level);
    const answered = levelQuestions.filter((q) => answerMap.has(q.id));
    if (answered.length < Math.min(PLACEMENT_SAMPLE_SIZE, levelQuestions.length)) {
      return levelQuestions.find((q) => !answerMap.has(q.id)) ?? null;
    }
    const correct = answered.filter((q) => answerMap.get(q.id) === q.answerIndex).length;
    if (correct < 2) return null;
  }
  return null;
}
