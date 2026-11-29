import test from 'node:test';
import assert from 'node:assert/strict';
import { sessionSummary } from '../src/core/selectors';
import { freshSrs } from '../src/core/srs';
import type { SessionRecord, Word } from '../src/core/types';

const makeWord = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  word: id,
  level: 'A1',
  partOfSpeech: 'noun',
  meanings: [],
  examples: [],
  srs: freshSrs(),
  stats: { reviews: 0, correct: 0, wrong: 0, ...(overrides.stats ?? {}) },
  ...overrides,
}) as Word;

const session: SessionRecord = {
  id: 's1',
  mode: 'flashcard',
  ts: 1000,
  total: 3,
  correct: 2,
  wrong: 1,
  hard: 1,
  durationSec: 30,
  correctWordIds: ['run', 'stop'],
  reviewWordIds: ['children'],
};

test('session summary comes from saved session outcomes, not global struggling words', () => {
  const words = [
    makeWord('run'),
    makeWord('stop'),
    makeWord('children'),
    makeWord('global-hard', { stats: { reviews: 9, correct: 0, wrong: 9 } }),
  ];

  const summary = sessionSummary(session, words);
  assert.deepEqual(summary.learned.map((w) => w.id), ['run', 'stop']);
  assert.deepEqual(summary.review.map((w) => w.id), ['children']);
  assert.ok(!summary.review.some((w) => w.id === 'global-hard'));
});

test('session summary is read-only and tolerates older sessions without word ids', () => {
  const words = [makeWord('run')];
  const before = JSON.stringify(words[0]);
  const summary = sessionSummary({ ...session, correctWordIds: undefined, reviewWordIds: undefined }, words);
  assert.deepEqual(summary, { learned: [], review: [] });
  assert.equal(JSON.stringify(words[0]), before, 'summary must never mutate SRS or word state');
});
