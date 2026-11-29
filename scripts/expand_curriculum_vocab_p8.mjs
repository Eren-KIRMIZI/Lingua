#!/usr/bin/env node
// Idempotent P8 C2 QA closure: adds the missing headword|POS pairs without
// changing any existing record, CEFR label or curriculum path membership.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { foldEnglish } from './lib/lookup_mirror.mjs';
import p8 from './content_vocab_p8.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const FILE = resolve(ROOT, 'public/datasets/vocab/c2.json');

const entries = Array.isArray(p8) ? p8 : [];
if (entries.length !== 106) throw new Error(`P8 expects 106 C2 records, found ${entries.length}`);
if (entries.some((entry) => entry.level !== 'C2')) throw new Error('P8 content must stay at C2');

const dataset = JSON.parse(readFileSync(FILE, 'utf8'));
const ids = new Set(dataset.words.map((w) => w.id));
const keys = new Set(dataset.words.map((w) => `${foldEnglish(w.word)}|${w.partOfSpeech}`));
let changed = 0;
const before = dataset.words.length;

for (const entry of entries) {
  if (ids.has(entry.id)) continue;
  const key = `${foldEnglish(entry.word)}|${entry.partOfSpeech}`;
  if (keys.has(key)) throw new Error(`P8 duplicate word|POS "${key}" already exists`);
  dataset.words.push(entry);
  ids.add(entry.id);
  keys.add(key);
  changed += 1;
}

if (changed > 0) {
  dataset.meta = dataset.meta ?? {};
  dataset.meta.totalCount = dataset.words.length;
  dataset.meta.generatedAt = new Date().toISOString();
  mkdirSync(resolve(ROOT, 'public/datasets/vocab'), { recursive: true });
  writeFileSync(FILE, `${JSON.stringify(dataset, null, 2)}\n`);
}

console.log(`[curriculum-p8] c2: ${before} -> ${dataset.words.length} (+${changed})`);
