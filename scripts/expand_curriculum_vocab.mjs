#!/usr/bin/env node
/**
 * Append the balanced A1–C1 phrase expansion to the vocabulary shards.
 *
 * Targets: +50 phrases per level for A1, A2, B1, B2 and C1; C2 is untouched.
 * The script is idempotent: neither an existing word id nor an existing
 * word+POS pair is ever overwritten, so a partial run can be repeated.
 *
 * Usage: node scripts/expand_curriculum_vocab.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { foldEnglish } from './lib/lookup_mirror.mjs';
import phrases from './content_vocab.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VOCAB = join(ROOT, 'public', 'datasets', 'vocab');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

const byLevel = new Map(LEVELS.map((level) => [level.toUpperCase(), []]));
for (const phrase of phrases) {
  const bucket = byLevel.get(phrase.level);
  if (!bucket) throw new Error(`Unexpected level ${phrase.level} for ${phrase.word}`);
  bucket.push(phrase);
}

const summary = {};
for (const level of LEVELS) {
  const file = join(VOCAB, `${level}.json`);
  const shard = JSON.parse(readFileSync(file, 'utf8'));
  const ids = new Set(shard.words.map((word) => word.id));
  const keys = new Set(shard.words.map((word) => `${foldEnglish(word.word)}|${word.partOfSpeech}`));
  let added = 0;
  for (const word of byLevel.get(level.toUpperCase()) ?? []) {
    const key = `${foldEnglish(word.word)}|${word.partOfSpeech}`;
    if (ids.has(word.id) || keys.has(key)) continue;
    shard.words.push(word);
    ids.add(word.id);
    keys.add(key);
    added += 1;
  }
  writeFileSync(file, `${JSON.stringify(shard, null, 2)}\n`);
  summary[level.toUpperCase()] = { added, total: shard.words.length };
}

console.log('[balanced-vocab]', summary);
