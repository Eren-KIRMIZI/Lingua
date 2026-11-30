import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'] as const;
const EXPECTED_PATHS: Record<string, number> = {
  a1: 1247, a2: 1788, b1: 3021, b2: 3439, c1: 5350, c2: 7500,
};

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(join(root, relativePath), 'utf8')) as T;
}

type Word = { id: string; level: string; word: string; partOfSpeech?: string };
type VocabShard = { words: Word[] };
type Collection = { id: string; kind?: string; level?: string; wordIds: string[] };
type VocabIndex = { collections: Collection[] };
type Lesson = Record<string, unknown> & { id: string };
type LessonShard = { lessons: Lesson[] };

const index = readJson<VocabIndex>('public/datasets/vocab/index.json');
const words = LEVELS.flatMap((level) => readJson<VocabShard>(`public/datasets/vocab/${level}.json`).words);
const byId = new Map(words.map((w) => [w.id, w]));
const paths = new Map(
  LEVELS.map((level) => {
    const collection = index.collections.find((c) => c.id === `col-en-path-${level}`);
    assert.ok(collection, `missing curriculum path ${level}`);
    return [level, collection] as const;
  }),
);
const allPathIds = new Set<string>();
for (const level of LEVELS) {
  for (const id of paths.get(level)!.wordIds) allPathIds.add(id);
}

test('curriculum paths have the approved balanced counts', () => {
  for (const level of LEVELS) {
    assert.equal(paths.get(level)?.wordIds.length, EXPECTED_PATHS[level], `${level} path count`);
    assert.equal(paths.get(level)?.kind, 'curriculum');
    assert.equal(paths.get(level)?.level, level.toUpperCase());
  }
  const ratio = EXPECTED_PATHS.c2 / EXPECTED_PATHS.c1;
  assert.ok(ratio <= 1.6, `C2/C1 ratio ${ratio} must stay <= 1.6`);
  assert.ok(EXPECTED_PATHS.a1 < EXPECTED_PATHS.a2);
  assert.ok(EXPECTED_PATHS.a2 < EXPECTED_PATHS.b1);
  assert.ok(EXPECTED_PATHS.b1 < EXPECTED_PATHS.b2);
  assert.ok(EXPECTED_PATHS.b2 < EXPECTED_PATHS.c1);
  assert.ok(EXPECTED_PATHS.c1 < EXPECTED_PATHS.c2);
});

test('no word appears in two curriculum paths and every id resolves', () => {
  const seen = new Set<string>();
  for (const level of LEVELS) {
    for (const id of paths.get(level)!.wordIds) {
      assert.ok(byId.has(id), `${level} path has unknown id ${id}`);
      assert.ok(!seen.has(id), `${id} appears in more than one path`);
      seen.add(id);
    }
  }
  assert.equal(seen.size, Object.values(EXPECTED_PATHS).reduce((a, b) => a + b, 0));
});

test('C1 promotion and C2 archive follow the approved rule without relabelling', () => {
  const c1 = paths.get('c1')!.wordIds;
  const promoted = c1.filter((id) => byId.get(id)?.level === 'C2');
  assert.equal(promoted.length, 3300);
  assert.ok(promoted.every((id) => id.startsWith('en-r4-')));
  const archived = words.filter((w) => w.level === 'C2' && !allPathIds.has(w.id));
  assert.equal(archived.length, 7084);
  const promotedSet = new Set(promoted);
  assert.ok(paths.get('c2')!.wordIds.every((id) => byId.get(id)?.level === 'C2' && !promotedSet.has(id)));
});

test('all grammar and speaking lessons carry the four objective fields', () => {
  const fields = [
    'learningObjectiveTr', 'learningObjectiveEn',
    'communicativeFunctionTr', 'communicativeFunctionEn',
  ];
  let lessons = 0;
  for (const module of ['grammar', 'speaking']) {
    for (const level of LEVELS) {
      const shard = readJson<LessonShard>(`public/datasets/${module}/${level}.json`);
      for (const lesson of shard.lessons) {
        lessons += 1;
        for (const field of fields) {
          assert.equal(typeof lesson[field], 'string', `${lesson.id}.${field} must be a string`);
          assert.ok((lesson[field] as string).trim().length > 0, `${lesson.id}.${field} must be non-empty`);
        }
      }
    }
  }
  assert.equal(lessons, 244);
  assert.equal(lessons * fields.length, 976);
});

test('balanced rounds add phrases and two lessons per level without touching C2', () => {
  for (const prefix of ['en-r6-', 'en-r7-', 'en-r8-']) {
    const phrases = words.filter((w) => w.id.startsWith(prefix));
    assert.equal(phrases.length, 250, `${prefix} phrases`);
    assert.equal(phrases.filter((w) => w.level === 'C2').length, 0);
    for (const level of LEVELS.filter((l) => l !== 'c2')) {
      assert.equal(phrases.filter((w) => w.level === level.toUpperCase()).length, 50, `${prefix} ${level} phrases`);
    }
  }

  const rounds = {
    grammar: ['gram2-', 'gram3-', 'gram4-'],
    speaking: ['spk2-', 'spk3-', 'spk4-'],
  } as const;
  for (const module of ['grammar', 'speaking'] as const) {
    for (const prefix of rounds[module]) {
      const additions = LEVELS.flatMap((level) =>
        readJson<LessonShard>(`public/datasets/${module}/${level}.json`).lessons
          .filter((lesson) => lesson.id.startsWith(prefix)));
      assert.equal(additions.length, 12, `${module} ${prefix} additions`);
      assert.equal(additions.filter((l) => l.level === 'C2').length, 2);
      for (const level of LEVELS) {
        assert.equal(additions.filter((l) => l.level === level.toUpperCase()).length, 2, `${module} ${prefix} ${level}`);
      }
    }
  }
});

test('P9 adds C1/C2 grammar, per-level speaking, themes and can-do descriptors', () => {
  const grammar = LEVELS.flatMap((level) =>
    readJson<LessonShard>(`public/datasets/grammar/${level}.json`).lessons);
  const speaking = LEVELS.flatMap((level) =>
    readJson<LessonShard>(`public/datasets/speaking/${level}.json`).lessons);
  const p9Grammar = grammar.filter((lesson) => lesson.id.startsWith('gram9-'));
  assert.equal(p9Grammar.length, 36, 'grammar9 total');
  assert.equal(p9Grammar.filter((lesson) => lesson.level === 'C1').length, 18);
  assert.equal(p9Grammar.filter((lesson) => lesson.level === 'C2').length, 18);
  const p9Speaking = speaking.filter((lesson) => lesson.id.startsWith('spk9-'));
  assert.equal(p9Speaking.length, 18, 'speaking9 total');
  for (const level of LEVELS) {
    assert.equal(p9Speaking.filter((lesson) => lesson.level === level.toUpperCase()).length, 3, `speaking9 ${level}`);
  }

  type ThemeLink = { module: string; id: string };
  type ThemeShard = { themes: { id: string; level: string; items: ThemeLink[] }[] };
  type CandoShard = { descriptors: { id: string; level: string }[] };
  const themeShards = LEVELS.map((level) => readJson<ThemeShard>(`public/datasets/themes/${level}.json`));
  const themes = themeShards.flatMap((shard) => shard.themes);
  assert.equal(themes.length, 24, 'theme total');
  for (const level of LEVELS) {
    assert.equal(themeShards.find((shard) => shard.themes[0]?.level === level.toUpperCase())?.themes.length ?? 0, 4, `themes ${level}`);
  }
  const moduleKeys = { grammar: 'lessons', speaking: 'lessons', reading: 'texts', writing: 'tasks', listening: 'items' } as const;
  const idsByModule = new Map<string, Set<string>>();
  for (const [module, key] of Object.entries(moduleKeys)) {
    idsByModule.set(module, new Set(LEVELS.flatMap((level) =>
      (readJson<Record<string, Lesson[]>>(`public/datasets/${module}/${level}.json`)[key] ?? []).map((item) => item.id))));
  }
  for (const theme of themes) {
    assert.ok(theme.items.length > 0, `${theme.id} has links`);
    for (const link of theme.items) {
      assert.ok(idsByModule.get(link.module)?.has(link.id), `${theme.id} has broken link ${link.module}:${link.id}`);
    }
  }

  const cando = LEVELS.flatMap((level) =>
    readJson<CandoShard>(`public/datasets/cando/${level}.json`).descriptors);
  assert.equal(cando.length, 36, 'can-do total');
  for (const level of LEVELS) {
    assert.equal(cando.filter((item) => item.level === level.toUpperCase()).length, 6, `can-do ${level}`);
  }
});

test('writing and listening cover every level with complete objective fields', () => {
  const fields = [
    'learningObjectiveTr', 'learningObjectiveEn',
    'communicativeFunctionTr', 'communicativeFunctionEn',
  ];
  const modules = [
    { dir: 'writing', key: 'tasks' },
    { dir: 'listening', key: 'items' },
  ] as const;
  const ids = new Set<string>();
  for (const { dir, key } of modules) {
    let count = 0;
    for (const level of LEVELS) {
      const shard = readJson<Record<string, unknown>>(`public/datasets/${dir}/${level}.json`);
      const records = shard[key] as Lesson[];
      assert.ok(Array.isArray(records), `${dir}/${level}.${key} must be an array`);
      assert.equal(records.length, 12, `${dir}/${level} item count`);
      for (const record of records) {
        count += 1;
        assert.ok(!ids.has(record.id), `duplicate lesson id ${record.id}`);
        ids.add(record.id);
        assert.equal(record.level, level.toUpperCase());
        for (const field of fields) {
          assert.equal(typeof record[field], 'string', `${record.id}.${field} must be a string`);
          assert.ok((record[field] as string).trim().length > 0, `${record.id}.${field} must be non-empty`);
        }
      }
    }
    assert.equal(count, 72, `${dir} total`);
  }
});

test('P8 adds 106 original C2 QA records without relabelling or touching paths', () => {
  const c2 = words.filter((w) => w.id.startsWith('en-r9-'));
  assert.equal(c2.length, 106);
  assert.ok(c2.every((w) => w.level === 'C2'), 'every P8 record stays at C2');
  assert.ok(c2.every((w) => !allPathIds.has(w.id)), 'P8 records are outside every curriculum path');
  const keys = new Set(c2.map((w) => `${w.word.trim().toLowerCase()}|${w.partOfSpeech}`));
  assert.equal(keys.size, 106, 'each P8 headword|POS pair is unique');
  assert.ok(c2.every((w, index) => w.id === `en-r9-c2-${String(index + 1).padStart(3, '0')}`), 'P8 ids are sequential');
});
