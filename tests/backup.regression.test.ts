import test from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_VERSION, isBackupFile, type BackupFile } from '../src/core/backup';
import {
  PERSIST_VERSION, defaultFarmState, defaultSettings, migratePersistedState, useStore,
} from '../src/core/store';
import { freshSrs } from '../src/core/srs';
import { localDateKey } from '../src/core/types';

const makeWord = (id: string) => ({
  id,
  word: id,
  phonetic: '/wɜːd/',
  level: 'A2',
  partOfSpeech: 'noun',
  meanings: [{ id: `m-${id}`, senseType: 'primary', tr: 'kelime', en: 'word', register: 'daily', context: null }],
  examples: [],
  synonyms: [],
  antonyms: [],
  collocations: [],
  relatedWords: [],
  tags: [],
  favorite: false,
  createdAt: 1000,
  srs: freshSrs(),
  stats: { reviews: 0, correct: 0, wrong: 0 },
}) as any;

function reset() {
  useStore.setState({
    words: [], collections: [], reviewLogs: [], sessions: [],
    settings: { ...defaultSettings, onboarded: true },
    sampleData: false, installedPacks: [], mistakes: [], completedLessonIds: [],
    farm: { ...defaultFarmState, items: [...defaultFarmState.items] },
    undoBuffer: null,
    importSnapshot: null,
  });
}

test('exportBackup writes v2 with mistakes, lesson progress and installed packs', () => {
  reset();
  useStore.setState({
    words: [makeWord('w1')],
    mistakes: [{ id: 'm-private', category: 'vocabulary', userText: 'x', correction: 'y', explanationTr: 'z', count: 2, lastSeenAt: 1, resolved: false }] as any,
    completedLessonIds: ['lesson-1'],
    installedPacks: ['lingua-en-core-v23'],
  });

  const backup = useStore.getState().exportBackup();
  assert.equal(backup.version, BACKUP_VERSION);
  assert.equal(backup.version, 2);
  assert.equal(backup.mistakes?.length, 1);
  assert.deepEqual(backup.completedLessonIds, ['lesson-1']);
  assert.deepEqual(backup.installedPacks, ['lingua-en-core-v23']);
  assert.ok(isBackupFile(backup), 'exported backup must pass its own validator');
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

  useStore.setState({ completedLessonIds: ['keep-lesson'], installedPacks: ['keep-pack'] });
  assert.equal(useStore.getState().importBackup(legacy, 'replace'), 1);
  const afterReplace = useStore.getState();
  assert.equal(afterReplace.settings.dailyGoal, 7, 'replace restores settings');
  assert.deepEqual(afterReplace.completedLessonIds, [], 'missing v2 fields use defaults');
  assert.deepEqual(afterReplace.installedPacks, []);

  useStore.setState({ completedLessonIds: ['keep-lesson'], installedPacks: ['keep-pack'] });
  assert.equal(useStore.getState().importBackup(legacy, 'merge'), 0);
  const afterMerge = useStore.getState();
  assert.deepEqual(afterMerge.completedLessonIds, ['keep-lesson'], 'merge keeps current progress when field is absent');
  assert.deepEqual(afterMerge.installedPacks, ['keep-pack']);
});

test('v2 replace restores every user-owned slice', () => {
  reset();
  const backup = useStore.getState().exportBackup();
  const full: BackupFile = {
    ...backup,
    words: [makeWord('new-1')],
    mistakes: [{ id: 'm-1', category: 'vocabulary', userText: 'a', correction: 'b', explanationTr: 'c', count: 1, lastSeenAt: 5, resolved: false }] as any,
    completedLessonIds: ['done-1', 'done-2'],
    installedPacks: ['pack-a'],
    settings: { ...defaultSettings, uiLang: 'en', dailyGoal: 42 },
  };

  useStore.getState().importBackup(full, 'replace');
  const s = useStore.getState();
  assert.equal(s.mistakes.length, 1);
  assert.deepEqual(s.completedLessonIds, ['done-1', 'done-2']);
  assert.deepEqual(s.installedPacks, ['pack-a']);
  assert.equal(s.settings.uiLang, 'en');
  assert.equal(s.settings.dailyGoal, 42);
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
});

test('persist migration fills slices introduced after the unversioned store', () => {
  assert.equal(PERSIST_VERSION, 1);
  const migrated = migratePersistedState({ settings: { dailyGoal: 3 } }, 0);
  assert.deepEqual(migrated.installedPacks, []);
  assert.deepEqual(migrated.completedLessonIds, []);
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
