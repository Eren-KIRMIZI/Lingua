#!/usr/bin/env node
/**
 * Lingua curriculum gate.
 *
 * Enforces the approved curriculum spec (docs/CURRICULUM_SPEC.md):
 *  - six vocabulary path collections exist, stay in range and never overlap;
 *  - C1 receives exactly 3,300 promoted C2 r4 words; C2 keeps 7,500 words;
 *  - C2/C1 ratio stays <= 1.6; archived words are outside every path;
 *  - every grammar/speaking/reading/writing/listening record carries the four objective fields.
 *
 * Lesson/task counts are checked against the approved P9 targets; a deviation
 * is reported as a non-blocking content-target warning.
 *
 * Usage: node scripts/validate_curriculum.mjs
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPORT = join(ROOT, 'data', 'curriculum-validation.json');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const PATH_RANGE = {
  A1: [1000, 1250], A2: [1500, 1800], B1: [2700, 3300],
  B2: [3100, 3600], C1: [4800, 5600], C2: [7000, 8000],
};
const PROMOTED = 3300;
const C2_PATH = 7500;
const ARCHIVE = 7084;
const OBJECTIVE_FIELDS = [
  'learningObjectiveTr', 'learningObjectiveEn',
  'communicativeFunctionTr', 'communicativeFunctionEn',
];
// [target, tolerance] — P8 closed writing/listening at four per level;
// P9 adds C1/C2 grammar and three speaking lessons per level, and expands
// writing/listening to twelve tasks/items per level.
const LESSON_TARGETS = {
  grammar: { A1: [16, 0], A2: [18, 0], B1: [20, 0], B2: [21, 0], C1: [36, 0], C2: [34, 0] },
  speaking: { A1: [15, 0], A2: [17, 0], B1: [18, 0], B2: [18, 0], C1: [16, 0], C2: [15, 0] },
  reading: { A1: [4, 1], A2: [4, 1], B1: [5, 1], B2: [5, 1], C1: [5, 1], C2: [4, 1] },
  mistakes: { A1: [10, 1], A2: [12, 1], B1: [13, 1], B2: [12, 1], C1: [10, 1], C2: [8, 1] },
  writing: { A1: [12, 0], A2: [12, 0], B1: [12, 0], B2: [12, 0], C1: [12, 0], C2: [12, 0] },
  listening: { A1: [12, 0], A2: [12, 0], B1: [12, 0], B2: [12, 0], C1: [12, 0], C2: [12, 0] },
};

const errors = [];
const warnings = [];
const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);
const read = (rel) => {
  const full = join(ROOT, rel);
  if (!existsSync(full)) { err(`missing ${rel}`); return null; }
  try { return JSON.parse(readFileSync(full, 'utf8')); }
  catch (e) { err(`invalid JSON ${rel}: ${e.message}`); return null; }
};

// ── Vocabulary paths ────────────────────────────────────────────────────────
const allWords = [];
for (const level of LEVELS) {
  const shard = read(`public/datasets/vocab/${level.toLowerCase()}.json`);
  if (shard?.words) allWords.push(...shard.words);
}
const wordById = new Map(allWords.map((w) => [w.id, w]));
const byLevel = Object.fromEntries(LEVELS.map((l) => [l, allWords.filter((w) => w.level === l)]));

const index = read('public/datasets/vocab/index.json');
const paths = {};
for (const level of LEVELS) {
  const id = `col-en-path-${level.toLowerCase()}`;
  const c = index?.collections?.find((x) => x.id === id);
  if (!c) { err(`missing curriculum collection ${id}`); continue; }
  if (c.kind !== 'curriculum') err(`${id}: kind must be "curriculum"`);
  if (c.level !== level) err(`${id}: level must be "${level}"`);
  if (!Array.isArray(c.wordIds)) { err(`${id}: wordIds must be an array`); continue; }
  paths[level] = c.wordIds;
  const [min, max] = PATH_RANGE[level];
  if (c.wordIds.length < min || c.wordIds.length > max) {
    err(`${id}: ${c.wordIds.length} words outside target range ${min}-${max}`);
  }
  const seen = new Set();
  for (const wid of c.wordIds) {
    if (!wordById.has(wid)) err(`${id}: unknown wordId "${wid}"`);
    if (seen.has(wid)) err(`${id}: duplicate wordId "${wid}"`);
    seen.add(wid);
  }
}

const seenAcross = new Map();
for (const [level, ids] of Object.entries(paths)) {
  for (const wid of ids) {
    if (seenAcross.has(wid)) err(`word "${wid}" appears in both ${seenAcross.get(wid)} and ${level} paths`);
    else seenAcross.set(wid, level);
  }
}

for (const level of ['A1', 'A2', 'B1', 'B2']) {
  if (!paths[level]) continue;
  const expected = new Set(byLevel[level].map((w) => w.id));
  const actual = new Set(paths[level]);
  if (expected.size !== actual.size || [...expected].some((id) => !actual.has(id))) {
    err(`${level} path must contain exactly all ${level}-labelled words`);
  }
}
if (paths.C1) {
  const c1Ids = new Set(paths.C1);
  const missing = byLevel.C1.filter((w) => !c1Ids.has(w.id));
  if (missing.length) err(`C1 path is missing ${missing.length} C1-labelled words`);
  const promoted = paths.C1.filter((id) => wordById.get(id)?.level === 'C2');
  if (promoted.length !== PROMOTED) err(`C1 path has ${promoted.length} promoted C2 words; expected ${PROMOTED}`);
  if (promoted.some((id) => !String(id).startsWith('en-r4-'))) err('C1 promoted words must come from the r4 pool');
}
if (paths.C2) {
  const c1Set = new Set(paths.C1 ?? []);
  if (paths.C2.length !== C2_PATH) err(`C2 path has ${paths.C2.length} words; expected ${C2_PATH}`);
  if (paths.C2.some((id) => wordById.get(id)?.level !== 'C2' || c1Set.has(id))) {
    err('C2 path contains a word that is not C2-labelled or was promoted to C1');
  }
}
if (paths.C1 && paths.C2) {
  const ratio = paths.C2.length / paths.C1.length;
  if (ratio > 1.6) err(`C2/C1 ratio ${ratio.toFixed(2)} exceeds 1.6`);
}
const archiveCount = byLevel.C2.filter((w) => !seenAcross.has(w.id)).length;
if (archiveCount !== ARCHIVE) err(`C2 archive has ${archiveCount} words; expected ${ARCHIVE}`);

// ── Grammar / speaking objectives ───────────────────────────────────────────
let lessonCount = 0;
let objectiveChecks = 0;
for (const mod of ['grammar', 'speaking', 'writing', 'listening']) {
  const key = mod === 'writing' ? 'tasks' : mod === 'listening' ? 'items' : 'lessons';
  for (const level of LEVELS) {
    const shard = read(`public/datasets/${mod}/${level.toLowerCase()}.json`);
    const lessons = shard?.[key] ?? [];
    lessonCount += lessons.length;
    for (const lesson of lessons) {
      for (const field of OBJECTIVE_FIELDS) {
        objectiveChecks += 1;
        if (typeof lesson?.[field] !== 'string' || !lesson[field].trim()) {
          err(`${mod}/${level} "${lesson?.id ?? '?'}": missing ${field}`);
        }
      }
    }
    const [target, tol] = LESSON_TARGETS[mod][level];
    if (lessons.length < target - tol || lessons.length > target + tol) {
      warn(`${mod}/${level}: ${lessons.length} lessons, target ${target} ±${tol}`);
    }
  }
}
for (const mod of ['reading', 'mistakes']) {
  for (const level of LEVELS) {
    const shard = read(`public/datasets/${mod}/${level.toLowerCase()}.json`);
    const key = mod === 'reading' ? 'texts' : 'mistakes';
    const n = (shard?.[key] ?? []).length;
    const [target, tol] = LESSON_TARGETS[mod][level];
    if (n < target - tol || n > target + tol) warn(`${mod}/${level}: ${n} items, target ${target} ±${tol}`);
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  paths: Object.fromEntries(LEVELS.map((l) => [l, paths[l]?.length ?? 0])),
  promotedToC1: paths.C1 ? paths.C1.filter((id) => wordById.get(id)?.level === 'C2').length : 0,
  archive: archiveCount,
  c2c1Ratio: paths.C1 && paths.C2 ? Number((paths.C2.length / paths.C1.length).toFixed(3)) : null,
  lessons: lessonCount,
  objectiveFieldsChecked: objectiveChecks,
  errors,
  warnings,
};
writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`);

console.log('[curriculum] paths:', report.paths);
console.log(`[curriculum] C1 promoted: ${report.promotedToC1}, archive: ${report.archive}, C2/C1: ${report.c2c1Ratio}`);
console.log(`[curriculum] objectives: ${objectiveChecks - errors.filter((e) => e.includes(': missing ')).length}/${objectiveChecks} filled across ${lessonCount} lessons`);
for (const w of warnings) console.log(`  ⚠ ${w}`);
for (const e of errors) console.error(`  ✖ ${e}`);
console.log(`[curriculum] ${errors.length} error(s), ${warnings.length} content-target warning(s)`);
console.log(`[curriculum] report: data/curriculum-validation.json`);
if (errors.length) process.exit(1);
