import test from 'node:test';
import assert from 'node:assert/strict';
import { DAY, startOfDay } from '../src/core/types';
import { dueWords, freshSrs, isDue, isStruggling, overdueWords, recallRate, scheduleNext } from '../src/core/srs';
import { computeStreak, todayProgress, weeklyBars } from '../src/core/selectors';

const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);

const makeWord = (overrides: Record<string, unknown> = {}) => ({
  id: 'w1',
  word: 'run',
  srs: freshSrs(),
  stats: { reviews: 0, correct: 0, wrong: 0 },
  ...overrides,
}) as any;

test('rating 0 resets progress and schedules a short relearning interval', () => {
  const learned = { ...freshSrs(), ease: 2.5, interval: 10, repetitions: 4, state: 'review' as const };
  const next = scheduleNext(learned, 0, NOW);
  assert.equal(next.state, 'relearning');
  assert.equal(next.interval, 0);
  assert.equal(next.repetitions, 0);
  assert.equal(next.lapses, 1);
  assert.equal(next.due, NOW + 10 * 60_000);
  assert.ok(next.ease < learned.ease);
});

test('rating 2 advances 1 → 3 days and never decreases ease', () => {
  const first = scheduleNext(freshSrs(), 2, NOW);
  assert.equal(first.interval, 1);
  assert.equal(first.repetitions, 1);
  assert.equal(first.due, NOW + DAY);
  const second = scheduleNext(first, 2, NOW);
  assert.equal(second.interval, 3);
  assert.equal(second.ease, 2.5);
});

test('rating 3 eventually reaches learned state', () => {
  let srs = freshSrs();
  for (let i = 0; i < 4; i += 1) srs = scheduleNext(srs, 3, NOW);
  assert.equal(srs.state, 'learned');
  assert.ok(srs.interval >= 21);
});

test('due and overdue filters agree with today boundaries', () => {
  const now = startOfDay(NOW) + 10 * 3_600_000;
  const due = makeWord({ id: 'due', srs: { ...freshSrs(), due: now - 1000 } });
  const overdue = makeWord({ id: 'overdue', srs: { ...freshSrs(), due: startOfDay(now) - 1000 } });
  const future = makeWord({ id: 'future', srs: { ...freshSrs(), due: now + DAY } });
  assert.deepEqual(dueWords([due, overdue, future], now).map((w) => w.id), ['due', 'overdue']);
  assert.equal(isDue(due, now), true);
  assert.equal(isDue(future, now), false);
  assert.deepEqual(overdueWords([due, overdue, future], startOfDay(now)).map((w) => w.id), ['overdue']);
});

test('struggling and recall calculations use stable thresholds', () => {
  const lapsed = makeWord({ srs: { ...freshSrs(), lapses: 3 } });
  const weak = makeWord({ stats: { reviews: 4, correct: 1, wrong: 3 } });
  const fine = makeWord({ stats: { reviews: 4, correct: 3, wrong: 1 } });
  assert.equal(isStruggling(lapsed), true);
  assert.equal(isStruggling(weak), true);
  assert.equal(isStruggling(fine), false);
  assert.equal(recallRate([weak, fine]), 50);
  assert.equal(recallRate([]), 0);
});

test('daily progress counts distinct words with a passing rating', () => {
  const logs = [
    { id: '1', wordId: 'a', ts: NOW, rating: 2, correct: true, mode: 'meaning' },
    { id: '2', wordId: 'a', ts: NOW + 1000, rating: 3, correct: true, mode: 'meaning' },
    { id: '3', wordId: 'b', ts: NOW, rating: 1, correct: false, mode: 'meaning' },
  ] as any;
  assert.equal(todayProgress(logs, NOW), 1, 'only rating >= 2 counts for the daily goal');
  assert.equal(computeStreak(logs, NOW), 1);
  assert.equal(weeklyBars(logs, NOW).reduce((sum, bar) => sum + bar.count, 0), 2, 'weekly bars count all practiced words');
});
