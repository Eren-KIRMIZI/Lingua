import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultFarmState, defaultSettings, useStore, type BackupFile } from '../src/core/store';
import { freshSrs } from '../src/core/srs';
import { DEFAULT_TURKISH_MISTAKES } from '../src/core/mistakesSeed';

const makeWord = (id: string, headword: string, overrides: Record<string, unknown> = {}) => ({
  id,
  word: headword,
  phonetic: '/rʌn/',
  level: 'A1',
  partOfSpeech: 'verb',
  domain: 'general',
  meanings: [{ id: `m-${id}`, senseType: 'primary', tr: 'koşmak', en: 'to move fast', register: 'daily', context: null }],
  examples: [],
  synonyms: [],
  antonyms: [],
  collocations: [],
  relatedWords: [],
  tags: ['test'],
  grammar: { verb: { base: headword, thirdPerson: `${headword}s`, pastSimple: `${headword}ned`, pastParticiple: `${headword}ned`, gerund: `${headword}ning` } },
  usageNotes: { turkishTrap: null, falseFriend: null, registerNote: null },
  favorite: false,
  createdAt: 1000,
  srs: freshSrs(),
  stats: { reviews: 0, correct: 0, wrong: 0 },
  ...overrides,
}) as any;

function reset() {
  useStore.setState({
    words: [],
    collections: [],
    reviewLogs: [],
    sessions: [],
    settings: { ...defaultSettings, onboarded: true },
    installedPacks: [],
    mistakes: [],
    completedLessonIds: [],
    farm: { ...defaultFarmState, items: [...defaultFarmState.items] },
    undoBuffer: null,
  });
}

test('pack v22 → v23 refresh preserves SRS, favorites and collection word ids', () => {
  reset();
  useStore.setState({
    words: [
      makeWord('user-a', 'run', { srs: { ...freshSrs(), repetitions: 3, interval: 5, state: 'review' }, favorite: true }),
      makeWord('user-b', 'stop'),
    ],
  });

  const v22 = useStore.getState().installBuiltInPack(
    'lingua-en-core-v22',
    [makeWord('pack-a', 'run'), makeWord('pack-b', 'stop')],
    [{ id: 'col-old', name: 'Old', color: '#fff', icon: 'book', wordIds: ['pack-a', 'pack-b'] } as any],
  );
  assert.equal(v22, 0, 'pack words dedupe against existing headword|POS');
  assert.ok(useStore.getState().installedPacks.includes('lingua-en-core-v22'));
  const mappedCol = useStore.getState().collections.find((c) => c.id === 'col-old');
  assert.ok(mappedCol?.wordIds.includes('user-a'));

  useStore.getState().review('user-a', 2, 'meaning', true);
  const before = useStore.getState().words.find((w) => w.id === 'user-a')!;
  assert.equal(before.srs.repetitions, 4);
  assert.equal(before.favorite, true);

  const refreshed = makeWord('pack-a2', 'run', {
    meanings: [{ id: 'new-m', senseType: 'primary', tr: 'koşmak (yeni)', en: 'to run', register: 'daily', context: null }],
  });
  const v23 = useStore.getState().installBuiltInPack(
    'lingua-en-core-v23',
    [refreshed, makeWord('pack-b2', 'stop')],
    [{ id: 'col-old', name: 'Old', color: '#fff', icon: 'book', wordIds: ['pack-a2'] } as any],
    ['lingua-en-core-v22'],
  );
  assert.equal(v23, 0);
  const packs = useStore.getState().installedPacks;
  assert.ok(packs.includes('lingua-en-core-v23'));
  assert.ok(!packs.includes('lingua-en-core-v22'));

  const after = useStore.getState().words.find((w) => w.id === 'user-a')!;
  assert.equal(after.srs.repetitions, before.srs.repetitions);
  assert.equal(after.srs.due, before.srs.due);
  assert.equal(after.favorite, true);
  assert.equal(after.meanings[0].en, 'to run');
  assert.equal(useStore.getState().words.length, 2, 'no duplicate words installed');
});

test('backup replace restores progress; merge never duplicates and never loses higher farm earnings', () => {
  reset();
  const words = [makeWord('w1', 'run', { srs: { ...freshSrs(), lapses: 2 } }), makeWord('w2', 'stop')];
  useStore.setState({ words, farm: { ...defaultFarmState, coins: 140, totalEarned: 200 } });
  const backup: BackupFile = useStore.getState().exportBackup();
  assert.equal(backup.app, 'lingua');
  assert.equal(backup.words.length, 2);

  useStore.setState({ words: [], collections: [], reviewLogs: [], farm: { ...defaultFarmState } });
  const restored = useStore.getState().importBackup(backup, 'replace');
  assert.equal(restored, 2);
  assert.equal(useStore.getState().words.find((w) => w.id === 'w1')?.srs.lapses, 2);
  assert.equal(useStore.getState().farm.totalEarned, 200);

  const mergeBackup: BackupFile = {
    ...backup,
    words: [backup.words[0], makeWord('w3', 'children')],
    farm: { ...defaultFarmState, coins: 10, totalEarned: 10 },
  };
  const added = useStore.getState().importBackup(mergeBackup, 'merge');
  assert.equal(added, 1);
  assert.equal(useStore.getState().words.length, 3);
  assert.equal(useStore.getState().farm.totalEarned, 200, 'older farm snapshot must not overwrite progress');
});

test('lesson coins require a passing quiz result, never mere completion', () => {
  reset();
  const before = useStore.getState().farm.coins;

  useStore.getState().markLessonCompleted('grammar-pass', { correct: 3, total: 3 });
  assert.ok(useStore.getState().completedLessonIds.includes('grammar-pass'));
  assert.equal(useStore.getState().farm.coins, before + 20);

  useStore.getState().markLessonCompleted('grammar-pass', { correct: 3, total: 3 });
  assert.equal(useStore.getState().farm.coins, before + 20, 'recompletion must not pay twice');

  useStore.getState().markLessonCompleted('reading-fail', { correct: 1, total: 3 });
  assert.ok(useStore.getState().completedLessonIds.includes('reading-fail'));
  assert.equal(useStore.getState().farm.coins, before + 20, 'failing quiz must not pay');

  useStore.getState().markLessonCompleted('speaking-manual');
  assert.ok(useStore.getState().completedLessonIds.includes('speaking-manual'));
  assert.equal(useStore.getState().farm.coins, before + 20, 'manual speaking completion must not pay');
});

test('resetAll erases every user-owned slice while keeping the UI language', () => {
  reset();
  useStore.setState({
    words: [makeWord('private-word', 'run')],
    reviewLogs: [{ id: 'l1', wordId: 'private-word', ts: 1, mode: 'flashcard', rating: 3, correct: true }],
    sessions: [{ id: 's1', mode: 'flashcard', ts: 1, total: 1, correct: 1, wrong: 0, hard: 0, durationSec: 1 }],
    mistakes: [
      ...DEFAULT_TURKISH_MISTAKES,
      { id: 'private-mistake', category: 'vocabulary', userText: 'x', correction: 'y', explanationTr: 'z', count: 1, lastSeenAt: 1, resolved: false },
    ],
    completedLessonIds: ['private-lesson'],
    farm: { ...defaultFarmState, coins: 999, totalEarned: 999, items: [] },
    settings: { ...defaultSettings, uiLang: 'en', onboarded: true, theme: 'dark', dailyGoal: 99 },
  });

  useStore.getState().resetAll();
  const s = useStore.getState();

  assert.equal(s.words.length, 0);
  assert.equal(s.collections.length, 0);
  assert.equal(s.reviewLogs.length, 0);
  assert.equal(s.sessions.length, 0);
  assert.equal(s.completedLessonIds.length, 0);
  assert.ok(!s.mistakes.some((m) => m.id === 'private-mistake'), 'personal mistakes must be erased');
  assert.equal(s.farm.coins, defaultFarmState.coins, 'farm earnings must be erased');
  assert.equal(s.farm.items.length, defaultFarmState.items.length, 'starter meadow restored');
  assert.equal(s.settings.theme, defaultSettings.theme, 'custom settings must be erased');
  assert.equal(s.settings.dailyGoal, defaultSettings.dailyGoal);
  assert.equal(s.settings.uiLang, 'en', 'language stays readable after erasure');
  assert.equal(s.settings.onboarded, true, 'no onboarding loop after erasure');
});

test('one review updates SRS, stats, logs, daily goal and coins consistently', () => {
  reset();
  useStore.setState({
    settings: { ...defaultSettings, dailyGoal: 1, onboarded: true },
    words: [makeWord('w1', 'run')],
  });
  const coinsBefore = useStore.getState().farm.coins;
  useStore.getState().review('w1', 2, 'meaning', true);
  const s = useStore.getState();
  const w = s.words[0];
  assert.equal(w.srs.repetitions, 1);
  assert.equal(w.stats.reviews, 1);
  assert.equal(w.stats.correct, 1);
  assert.equal(s.reviewLogs.length, 1);
  assert.equal(s.reviewLogs[0].wordId, 'w1');
  assert.equal(s.farm.coins, coinsBefore + 4 + 30, 'correct answer + one-time daily goal bonus');
  assert.equal(s.farm.totalEarned, coinsBefore + 4 + 30);
});

test('removeSample deletes only seed sessions and preserves user sessions added via addSession', () => {
  reset();
  useStore.getState().seedSample();
  const seeded = useStore.getState().sessions.filter((sess) => sess.id.startsWith('seed-session-'));
  assert.equal(seeded.length, 4, 'sample data includes four signed seed sessions');

  useStore.getState().addSession({
    id: 'user-session-1',
    mode: 'flashcard',
    ts: Date.now(),
    total: 5,
    correct: 4,
    wrong: 1,
    hard: 0,
    durationSec: 60,
  });
  assert.equal(useStore.getState().sessions.length, 5);

  useStore.getState().removeSample();
  const remaining = useStore.getState().sessions;
  assert.equal(remaining.length, 1, 'user session must survive sample removal');
  assert.equal(remaining[0].id, 'user-session-1');
  assert.ok(!remaining.some((sess) => sess.id.startsWith('seed-session-')), 'all seed sessions must be gone');
});
