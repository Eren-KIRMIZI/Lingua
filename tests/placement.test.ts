import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLACEMENT_SAMPLE_SIZE, scorePlacement, type PlacementAnswer, type PlacementQuestion,
} from '../src/core/placement';
import { tr } from '../src/localization/tr';
import { en } from '../src/localization/en';

function makeQuestion(id: string, level: PlacementQuestion['level']): PlacementQuestion {
  return {
    id,
    level,
    prompt: `prompt-${id}`,
    context: undefined,
    options: ['a', 'b', 'c', 'd'],
    answerIndex: 0,
    explanationTr: 'açıklama',
    source: 'vocab',
  };
}

test('placement result is explicitly a per-level sample estimate', () => {
  assert.equal(PLACEMENT_SAMPLE_SIZE, 3);
  const questions = [
    makeQuestion('q1', 'A1'), makeQuestion('q2', 'A1'), makeQuestion('q3', 'A1'),
  ];
  const answers: PlacementAnswer[] = questions.map((q) => ({ questionId: q.id, answerIndex: 0 }));
  const result = scorePlacement(questions, answers);

  assert.equal(result.level, 'A2', 'passing A1 estimates the next reachable level');
  assert.equal(result.total, 3);
  assert.equal(result.sampleSizePerLevel, 3);
  assert.equal(result.preliminary, true, 'result must never be presented as a certified level');
  assert.equal(result.byLevel.A1.passed, true);
});

test('both locales carry the preliminary/sample caveat', () => {
  for (const dict of [tr, en]) {
    assert.match(dict.placement.sampleNote, /\{\{n\}\}/);
    assert.ok(dict.placement.sampleBadge.length > 0);
    assert.match(dict.placement.result, /\{\{level\}\}/);
  }
});
