#!/usr/bin/env node
/**
 * Append the third balanced grammar and speaking round (P7).
 *
 * Targets: +2 lessons per level in both modules (12 each). Existing lesson
 * ids are never overwritten, so the script is safe to re-run. Importing this
 * module only defines the logic; the append runs when the file is executed.
 *
 * Usage: node scripts/expand_curriculum_p7.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import grammar from './content_grammar_p7.mjs';
import speaking from './content_speaking_p7.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATASETS = join(ROOT, 'public', 'datasets');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

function append(module, additions) {
  const byLevel = new Map(LEVELS.map((level) => [level.toUpperCase(), additions.filter((l) => l.level === level.toUpperCase())]));
  const summary = {};
  for (const level of LEVELS) {
    const file = join(DATASETS, module, `${level}.json`);
    const shard = JSON.parse(readFileSync(file, 'utf8'));
    const existing = new Set(shard.lessons.map((lesson) => lesson.id));
    let added = 0;
    for (const lesson of byLevel.get(level.toUpperCase())) {
      if (existing.has(lesson.id)) continue;
      shard.lessons.push(lesson);
      existing.add(lesson.id);
      added += 1;
    }
    writeFileSync(file, `${JSON.stringify(shard, null, 2)}\n`);
    summary[level.toUpperCase()] = { added, total: shard.lessons.length };
  }
  return summary;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  console.log('[balanced-curriculum-p7] grammar:', append('grammar', grammar));
  console.log('[balanced-curriculum-p7] speaking:', append('speaking', speaking));
}
