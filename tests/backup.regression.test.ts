import test from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_VERSION, isBackupFile, type BackupFile } from '../src/core/backup';
import {
  PERSIST_VERSION, defaultFarmState, defaultSettings, migratePersistedState,
  setPendingPackProgress, useStore,
} from '../src/core/store';
import { freshSrs } from '../src/core/srs';
import { localDateKey } from '../src/core/types';

const PACK_ID = 'lingua-en-core-v23';

const makeWord = (id: string, sourcePackId?: string) => ({
  id,
  word: id,
  phonetic: '/wɜːd/',
  level: 'A2',
  partOfSpeech: 'noun',
  meanings: [{ id: 'm1', senseType: 'primary', tr: 'kelime', en: 'word', register: 'daily', context: null }],
  examples: [],
  synonyms: [],
  antonyms: [],
  collocations: [],
  relatedWords: [],
  tags: [],
  sourcePackId,
  favorite: false,
  createdAt: 1000,
  srs: freshSrs(),
  stats: { reviews: 0, correct: 0, wrong: 0 },
}) as any;

function reset() {
  setPendingPackProgress({});
  useStore.setState({
    words: [], collections: [], reviewLogs: [], sessions: [],
    settings: { ...defaultSettings, onboarded: true },
    sampleData: false, installedPacks: [], mistakes: [], completedLessonIds: [],
    canDoSelfAssessment: {},
    farm: { ...defaultFarmState, items: [...defaultFarmState.items] },
    undoBuffer: null,
    importSnapshot: null,
  });
}

test('exportBackup writes v3 with compact progress and installed packs', () => {
  reset();
  const packWord = makeWord('en-core-1', PACK_ID);
  packWord.srs = { ...freshSrs(), state: 'learning', repetitions: 2, lastReview: 42 };
  packWord.favorite = true;
  packWord.notes = 'özel not';
  useStore.setState({
    words: [makeWord('w1'), packWord],
    mistakes: [{ id: 'm-private', category: 'vocabulary', userText: 'x', correction: 'y', explanationTr: 'z', count: 2, lastSeenAt: 1, resolved: false }] as any,
    completedLessonIds: ['lesson-1'],
    canDoSelfAssessment: { 'cando-a1-01': 'confident' },
    installedPacks: [PACK_ID],
  });

  const backup = useStore.getState().exportBackup();
  assert.equal(backup.version, BACKUP_VERSION);
  assert.equal(backup.version, 3);
  assert.deepEqual(backup.words.map((w) => w.id), ['w1'], 'pack words are not serialized');
  assert.equal(backup.wordProgress?.['en-core-1']?.[0], 'learning');
  assert.equal(backup.wordProgress?.['en-core-1']?.[10], 1, 'favorite is stored in the tuple');
  assert.equal(backup.wordProgress?.['en-core-1']?.[11], 'özel not');
  assert.equal(backup.wordProgress?.['w1'], undefined, 'user words live in words[]');
  assert.equal(backup.mistakes?.length, 1);
  assert.deepEqual(backup.completedLessonIds, ['lesson-1']);
  assert.deepEqual(backup.canDoSelfAssessment, { 'cando-a1-01': 'confident' });
  assert.deepEqual(backup.installedPacks, [PACK_ID]);
  assert.ok(isBackupFile(backup), 'exported backup must pass its own validator');
});

test('v3 backup avoids a dictionary-sized payload', () => {
  reset();
  const packWords = Array.from({ length: 400 }, (_, i) => makeWord(`en-core-${i}`, PACK_ID));
  packWords[0].srs = { ...freshSrs(), state: 'review', repetitions: 3 };
  useStore.setState({ words: [makeWord('user-1'), ...packWords], installedPacks: [PACK_ID] });

  const backup = useStore.getState().exportBackup();
  const compactBytes = JSON.stringify(backup).length;
  const legacyBytes = JSON.stringify({ ...backup, words: useStore.getState().words }).length;
  assert.ok(compactBytes < legacyBytes / 10, `v3 ${compactBytes} chars must be far below ${legacyBytes}`);
});

test('partialize persists user words only, with the progress overlay', () => {
  reset();
  const packWord = makeWord('en-core-1', PACK_ID);
  packWord.srs = { ...freshSrs(), state: 'learned', repetitions: 5 };
  useStore.setState({
    words: [makeWord('user-1'), packWord], installedPacks: [PACK_ID],
    canDoSelfAssessment: { 'cando-b1-02': 'developing' },
  });
  const options = (useStore as any).persist.getOptions();
  const persisted = options.partialize(useStore.getState());
  assert.deepEqual(persisted.words.map((w: any) => w.id), ['user-1']);
  assert.equal(persisted.wordProgress['en-core-1'][0], 'learned');
  assert.deepEqual(persisted.canDoSelfAssessment, { 'cando-b1-02': 'developing' });
});

test('v1 backups without personalisation fields restore safely in replace and merge', () => {
  reset();
  const legacy: BackupFile = {
    app: 'lingua', version: 1, exportedAt: 123,
    words: [makeWord('legacy-1')],
    collections: [], reviewLogs: [], sessions: [],
    settings: { ...defaultSettings, dailyGoal: 7 },
    farm: { ...defaultFarmState, totalEarned: 90 },
  } as BackupFile;
  assert.ok(isBackupFile(legacy), 'v1 must remain readable');

  useStore.setState({
    completedLessonIds: ['keep-lesson'], installedPacks: ['keep-pack'],
    canDoSelfAssessment: { 'cando-a1-02': 'confident' },
  });
  assert.equal(useStore.getState().importBackup(legacy, 'replace'), 1);
  const afterReplace = useStore.getState();
  assert.equal(afterReplace.settings.dailyGoal, 7, 'replace restores settings');
  assert.deepEqual(afterReplace.completedLessonIds, [], 'missing v2 fields use defaults');
  assert.deepEqual(afterReplace.canDoSelfAssessment, {}, 'legacy backups reset can-do selections');
  assert.deepEqual(afterReplace.installedPacks, []);

  useStore.setState({
    completedLessonIds: ['keep-lesson'], installedPacks: ['keep-pack'],
    canDoSelfAssessment: { 'cando-a1-02': 'developing' },
  });
  assert.equal(useStore.getState().importBackup(legacy, 'merge'), 0);
  const afterMerge = useStore.getState();
  assert.deepEqual(afterMerge.completedLessonIds, ['keep-lesson'], 'merge keeps current progress when field is absent');
  assert.deepEqual(afterMerge.canDoSelfAssessment, { 'cando-a1-02': 'developing' });
  assert.deepEqual(afterMerge.installedPacks, ['keep-pack']);
});

test('v2 replace restores every user-owned slice', () => {
  reset();
  const backup = useStore.getState().exportBackup();
  const full: BackupFile = {
    ...backup,
    version: 2,
    wordProgress: undefined,
    words: [makeWord('new-1')],
    mistakes: [{ id: 'm-1', category: 'vocabulary', userText: 'a', correction: 'b', explanationTr: 'c', count: 1, lastSeenAt: 5, resolved: false }] as any,
    completedLessonIds: ['done-1', 'done-2'],
    canDoSelfAssessment: { 'cando-c1-03': 'confident' },
    installedPacks: ['pack-a'],
    settings: { ...defaultSettings, uiLang: 'en', dailyGoal: 42 },
  };

  useStore.getState().importBackup(full, 'replace');
  const s = useStore.getState();
  assert.equal(s.mistakes.length, 1);
  assert.deepEqual(s.completedLessonIds, ['done-1', 'done-2']);
  assert.deepEqual(s.canDoSelfAssessment, { 'cando-c1-03': 'confident' });
  assert.deepEqual(s.installedPacks, ['pack-a']);
  assert.equal(s.settings.uiLang, 'en');
  assert.equal(s.settings.dailyGoal, 42);
});

test('v3 replace relinks saved progress when the pack becomes available', () => {
  reset();
  const packWord = makeWord('en-core-1', PACK_ID);
  packWord.srs = { ...freshSrs(), state: 'learned', repetitions: 7, lapses: 1 };
  packWord.stats = { reviews: 9, correct: 8, wrong: 1 };
  packWord.favorite = true;
  packWord.notes = 'not';
  useStore.setState({ words: [makeWord('user-1'), packWord], installedPacks: [PACK_ID] });
  const backup = useStore.getState().exportBackup();

  // Fresh device: no packed words yet, so the overlay waits for the dataset.
  useStore.setState({ words: [], installedPacks: [] });
  setPendingPackProgress({});
  useStore.getState().importBackup(backup, 'replace');
  assert.deepEqual(useStore.getState().words.map((w) => w.id), ['user-1']);
  assert.equal(useStore.getState().installedPacks.includes(PACK_ID), false, 'missing pack is queued for re-install');
  assert.ok(useStore.getState().words.length >= 1);

  // Simulate the dataset loader installing the pack after the import.
  useStore.getState().installBuiltInPack(PACK_ID, [makeWord('en-core-1')], [], []);
  const restored = useStore.getState().words.find((w) => w.id === 'en-core-1');
  assert.ok(restored);
  assert.equal(restored.srs.state, 'learned');
  assert.equal(restored.srs.repetitions, 7);
  assert.deepEqual(restored.stats, { reviews: 9, correct: 8, wrong: 1 });
  assert.equal(restored.favorite, true);
  assert.equal(restored.notes, 'not');
  assert.equal(restored.sourcePackId, PACK_ID);
  assert.deepEqual(useStore.getState().installedPacks, [PACK_ID]);
});

test('v3 replace resets local pack progress to the imported snapshot', () => {
  reset();
  const pristine = makeWord('en-core-2', PACK_ID);
  useStore.setState({ words: [pristine], installedPacks: [PACK_ID] });
  const backup = useStore.getState().exportBackup();

  const dirty = makeWord('en-core-2', PACK_ID);
  dirty.favorite = true;
  dirty.stats = { reviews: 50, correct: 1, wrong: 49 };
  useStore.setState({ words: [dirty], installedPacks: [PACK_ID] });
  useStore.getState().importBackup(backup, 'replace');

  const restored = useStore.getState().words.find((w) => w.id === 'en-core-2');
  assert.equal(restored?.favorite, false);
  assert.deepEqual(restored?.stats, { reviews: 0, correct: 0, wrong: 0 });
});

test('v3 merge applies the overlay to local pack words without duplicating', () => {
  reset();
  const packWord = makeWord('en-core-3', PACK_ID);
  packWord.srs = { ...freshSrs(), state: 'review', repetitions: 4 };
  useStore.setState({ words: [packWord, makeWord('user-2')], installedPacks: [PACK_ID] });
  const backup = useStore.getState().exportBackup();

  useStore.setState({ words: [makeWord('en-core-3', PACK_ID)], installedPacks: [PACK_ID] });
  const added = useStore.getState().importBackup(backup, 'merge');
  assert.equal(added, 1, 'only the user-owned word is new');
  assert.equal(useStore.getState().words.filter((w) => w.id === 'en-core-3').length, 1);
  assert.equal(useStore.getState().words.find((w) => w.id === 'en-core-3')?.srs.repetitions, 4);
});

test('a replace import can be undone from its pre-import snapshot', () => {
  reset();
  useStore.setState({ words: [makeWord('current-1')], completedLessonIds: ['lesson-current'] });
  const incoming: BackupFile = {
    ...useStore.getState().exportBackup(),
    words: [makeWord('incoming-1')],
    completedLessonIds: ['lesson-incoming'],
  };

  useStore.getState().importBackup(incoming, 'replace');
  assert.equal(useStore.getState().words[0].id, 'incoming-1');
  assert.deepEqual(useStore.getState().completedLessonIds, ['lesson-incoming']);

  const restored = useStore.getState().undoImport();
  assert.equal(restored, 1);
  assert.equal(useStore.getState().words[0].id, 'current-1');
  assert.deepEqual(useStore.getState().completedLessonIds, ['lesson-current']);
  assert.equal(useStore.getState().importSnapshot, null, 'undo is single-use');
});

test('isBackupFile rejects malformed input before replace can wipe state', () => {
  assert.equal(isBackupFile(null), false);
  assert.equal(isBackupFile({ app: 'other', version: 2 }), false);
  assert.equal(isBackupFile({ app: 'lingua', version: 99, words: [] }), false);
  assert.equal(isBackupFile({
    app: 'lingua', version: 2, exportedAt: 1,
    words: {}, collections: [], reviewLogs: [], sessions: [], settings: {},
  }), false);
  assert.equal(isBackupFile({
    app: 'lingua', version: 3, exportedAt: 1,
    words: [], collections: [], reviewLogs: [], sessions: [], settings: {},
    wordProgress: { 'en-core-1': { id: 'en-core-1' } },
  }), false, 'v3 progress must use tuple values');
  assert.equal(isBackupFile({
    app: 'lingua', version: 3, exportedAt: 1,
    words: [], collections: [], reviewLogs: [], sessions: [], settings: {},
    canDoSelfAssessment: { 'cando-a1-01': 'mastered' },
  }), false, 'can-do values must be local status markers');
});

test('persist migration fills slices introduced after the unversioned store', () => {
  assert.equal(PERSIST_VERSION, 2);
  const migrated = migratePersistedState({
    settings: { dailyGoal: 3 },
    installedPacks: [PACK_ID, 'other-pack'],
    canDoSelfAssessment: { 'cando-a1-01': 'mastered' },
  }, 0);
  assert.deepEqual(migrated.installedPacks, ['other-pack'], 'stale core pack is re-installed and re-tagged');
  assert.deepEqual(migrated.completedLessonIds, []);
  assert.deepEqual(migrated.canDoSelfAssessment, {}, 'invalid can-do markers are dropped');
  assert.equal(migrated.settings?.dailyGoal, 3);
  assert.equal(migrated.settings?.uiLang, 'tr', 'defaults fill missing settings keys');
});

test('localDateKey follows the device timezone at the midnight boundary', () => {
  const original = process.env.TZ;
  try {
    const midnightIstanbul = Date.parse('2026-11-28T22:30:00Z');
    process.env.TZ = 'Europe/Istanbul';
    assert.equal(localDateKey(midnightIstanbul), '2026-11-29');
    process.env.TZ = 'UTC';
    assert.equal(localDateKey(midnightIstanbul), '2026-11-28');
    assert.equal(localDateKey(new Date(2026, 0, 5, 0, 30).getTime()), '2026-01-05');
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});
