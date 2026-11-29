#!/usr/bin/env node
/**
 * Builds the six curriculum-path collections from the existing 28,573 words.
 *
 * No CEFR label is changed and no word is deleted. Lower levels keep their
 * full word set; C1 receives 3,300 reviewed words from the C2 r4 pool; C2
 * keeps 7,500 words; the remaining 6,978 C2 words stay in the archive as
 * searchable vocabulary outside the guided path.
 *
 * Usage: node scripts/build_curriculum_paths.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VOCAB = join(ROOT, 'public', 'datasets', 'vocab');
const INDEX_PATH = join(VOCAB, 'index.json');
const REVIEW_PATH = join(ROOT, 'data', 'curriculum-path-review.csv');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const PROMOTE_COUNT = 3300;
const C2_PATH_COUNT = 7500;

const BAND_RANK = {
  top1k: 6, top2k: 5, top3k: 4, top5k: 3, top10k: 2, extended: 1,
};
const DOMAIN_RANK = { academic: 4, work: 4, tech: 3, travel: 2, general: 1 };

const all = [];
for (const level of LEVELS) {
  const shard = JSON.parse(readFileSync(join(VOCAB, `${level.toLowerCase()}.json`), 'utf8'));
  all.push(...shard.words);
}

/** Deterministic ordering: frequent first, then domain value, then short and familiar forms. */
function score(w) {
  return {
    band: BAND_RANK[w.frequencyBand] ?? 0,
    domain: DOMAIN_RANK[w.domain] ?? 0,
    length: String(w.word).length,
    id: String(w.id),
  };
}
function compare(a, b) {
  const x = score(a);
  const y = score(b);
  return y.band - x.band || y.domain - x.domain || x.length - y.length || x.id.localeCompare(y.id);
}

const byLevel = Object.fromEntries(LEVELS.map((l) => [l, all.filter((w) => w.level === l)]));
const r4Pool = byLevel.C2.filter((w) => String(w.id).startsWith('en-r4-')).sort(compare);
if (r4Pool.length < PROMOTE_COUNT) throw new Error(`C2 r4 pool too small: ${r4Pool.length}`);

const promoted = r4Pool.slice(0, PROMOTE_COUNT);
const promotedIds = new Set(promoted.map((w) => w.id));
const remainingC2 = byLevel.C2.filter((w) => !promotedIds.has(w.id)).sort(compare);
const c2Path = remainingC2.slice(0, C2_PATH_COUNT);
const c2PathIds = new Set(c2Path.map((w) => w.id));
const archived = remainingC2.slice(C2_PATH_COUNT);

const paths = {
  A1: byLevel.A1.map((w) => w.id),
  A2: byLevel.A2.map((w) => w.id),
  B1: byLevel.B1.map((w) => w.id),
  B2: byLevel.B2.map((w) => w.id),
  C1: [...byLevel.C1.map((w) => w.id), ...promoted.map((w) => w.id)],
  C2: c2Path.map((w) => w.id),
};

const NAMES = {
  A1: ['A1 Müfredat Yolu', 'A1 seviyesinin tam kelime listesi — temel günlük dil'],
  A2: ['A2 Müfredat Yolu', 'A2 seviyesinin tam kelime listesi — günlük hayat ve basit iş İngilizcesi'],
  B1: ['B1 Müfredat Yolu', 'B1 seviyesinin tam kelime listesi — bağımsız kullanım'],
  B2: ['B2 Müfredat Yolu', 'B2 seviyesinin tam kelime listesi — akademik ve profesyonel bağlam'],
  C1: ['C1 Müfredat Yolu', 'C1 seviyesi + C2 havuzundan seçilmiş 3.300 köprü kelime'],
  C2: ['C2 Müfredat Yolu', 'C2 ileri seviye kelime listesi — kalan r4 girdileri arşivde tutulur'],
};
const COLORS = {
  A1: '#2E7D55', A2: '#3E8E63', B1: '#4C8C8C', B2: '#3F6E93', C1: '#6B5B95', C2: '#8B4F70',
};

const index = JSON.parse(readFileSync(INDEX_PATH, 'utf8'));
index.collections = (index.collections ?? []).filter((c) => c.id && !c.id.startsWith('col-en-path-'));
for (const level of LEVELS) {
  index.collections.push({
    id: `col-en-path-${level.toLowerCase()}`,
    name: NAMES[level][0],
    description: NAMES[level][1],
    color: COLORS[level],
    icon: 'graduation',
    kind: 'curriculum',
    level,
    wordIds: paths[level],
  });
}
writeFileSync(INDEX_PATH, `${JSON.stringify(index, null, 2)}\n`);

// Review artifact: every C2 decision is auditable without touching CEFR labels.
const decision = new Map();
for (const w of promoted) decision.set(w.id, 'c1-promote');
for (const w of c2Path) decision.set(w.id, 'c2-path');
for (const w of archived) decision.set(w.id, 'archive');
const csv = ['id,word,level,frequencyBand,domain,decision,score'];
for (const w of [...promoted, ...c2Path, ...archived]) {
  const s = score(w);
  const cell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  csv.push([w.id, w.word, w.level, w.frequencyBand, w.domain, decision.get(w.id), `${s.band}.${s.domain}.${s.length}`].map(cell).join(','));
}
writeFileSync(REVIEW_PATH, `${csv.join('\r\n')}\r\n`);

console.log(`Curriculum paths: ${LEVELS.map((l) => `${l}=${paths[l].length}`).join(', ')}`);
console.log(`C1 promoted from C2 r4: ${promoted.length}; C2 path: ${c2Path.length}; archive: ${archived.length}`);
console.log(`Review CSV: ${REVIEW_PATH}`);
