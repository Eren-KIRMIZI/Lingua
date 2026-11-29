#!/usr/bin/env node
// Idempotent third balanced-round phrase expansion (P7).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import p7 from './content_vocab_p7.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const DIR = resolve(ROOT, 'public/datasets/vocab');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

const buckets = new Map(LEVELS.map((l) => [l, []]));
for (const entry of p7) {
  const level = String(entry.level).toLowerCase();
  if (!buckets.has(level)) throw new Error(`Unexpected P7 phrase level: ${entry.level}`);
  buckets.get(level).push(entry);
}
for (const level of LEVELS.slice(0, 5)) {
  const list = buckets.get(level);
  if (list.length !== 50) throw new Error(`P7 expects 50 new ${level} phrases, found ${list.length}`);
}

let changed = 0;
for (const level of LEVELS) {
  const file = resolve(DIR, `${level}.json`);
  const dataset = JSON.parse(readFileSync(file, 'utf8'));
  const ids = new Set(dataset.words.map((w) => w.id));
  const before = dataset.words.length;
  for (const entry of buckets.get(level)) {
    if (ids.has(entry.id)) continue;
    dataset.words.push(entry);
    ids.add(entry.id);
    changed += 1;
  }
  if (dataset.words.length === before) continue;
  dataset.meta = dataset.meta ?? {};
  dataset.meta.totalCount = dataset.words.length;
  dataset.meta.generatedAt = new Date().toISOString();
  mkdirSync(DIR, { recursive: true });
  writeFileSync(file, `${JSON.stringify(dataset, null, 2)}\n`);
  console.log(`[balanced-curriculum-p7] ${level}: ${before} -> ${dataset.words.length}`);
}
console.log(`[balanced-curriculum-p7] inserted ${changed} new balanced phrases`);
