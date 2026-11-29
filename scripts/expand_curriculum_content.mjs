#!/usr/bin/env node
/**
 * Append the remaining P5b reading and mistake-book content.
 *
 * Targets in docs/CURRICULUM_SPEC.md: reading 12 -> 27, mistakes 58 -> 65.
 * Like the speech/grammar expansion, this script is idempotent: an existing
 * id is never overwritten, so a partial run can safely be repeated.
 *
 * Usage: node scripts/expand_curriculum_content.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import reading from './content_reading.mjs';
import mistakes from './content_mistakes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATASETS = join(ROOT, 'public', 'datasets');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

function append(module, key, additions) {
  const summary = {};
  for (const level of LEVELS) {
    const file = join(DATASETS, module, `${level}.json`);
    const shard = JSON.parse(readFileSync(file, 'utf8'));
    const existing = new Set(shard[key].map((item) => item.id));
    let added = 0;
    for (const item of additions.filter((x) => x.level === level.toUpperCase())) {
      if (existing.has(item.id)) continue;
      shard[key].push(item);
      existing.add(item.id);
      added += 1;
    }
    writeFileSync(file, `${JSON.stringify(shard, null, 2)}\n`);
    summary[level.toUpperCase()] = { added, total: shard[key].length };
  }
  return summary;
}

console.log('[content-curriculum] reading:', append('reading', 'texts', reading));
console.log('[content-curriculum] mistakes:', append('mistakes', 'mistakes', mistakes));
