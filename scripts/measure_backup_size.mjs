#!/usr/bin/env node
/**
 * Advisory backup-size measurement (no build step, no network).
 *
 * Reconstructs a representative built-in pack from public/datasets/vocab and
 * compares the legacy v2 payload (every word) with the v3 payload (user words
 * plus a compact progress overlay). Run with:
 *
 *   node scripts/measure_backup_size.mjs
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(readFileSync(join(root, 'public/datasets', rel), 'utf8'));
const index = read('vocab/index.json');
const shards = index.levels.map((level) => read(`vocab/${String(level).toLowerCase()}.json`));
const rawWords = shards.flatMap((shard) => shard.words);

const freshSrs = () => ({
  ease: 2.5, interval: 0, repetitions: 0, lapses: 0, due: null, lastReview: null, state: 'new',
});
const base = Date.now();
const words = rawWords.map((w, i) => ({
  id: w.id,
  word: w.word,
  phonetic: w.phonetic,
  level: w.level,
  partOfSpeech: w.partOfSpeech,
  domain: w.domain,
  meanings: w.meanings,
  examples: w.examples ?? [],
  synonyms: w.synonyms ?? [],
  antonyms: w.antonyms ?? [],
  collocations: w.collocations ?? [],
  relatedWords: w.relatedWords ?? [],
  tags: w.tags ?? [],
  frequencyBand: w.frequencyBand,
  wordFamily: w.wordFamily,
  usageGoal: w.usageGoal,
  grammar: w.grammar,
  usageNotes: w.usageNotes,
  sourcePackId: `${index.id}-v${index.version}`,
  favorite: false,
  createdAt: base - (rawWords.length - i) * 1000,
  srs: freshSrs(),
  stats: { reviews: 0, correct: 0, wrong: 0 },
}));

const shell = {
  app: 'lingua', version: 3, exportedAt: base,
  collections: index.collections ?? [],
  reviewLogs: [], sessions: [],
  settings: {}, farm: {}, mistakes: [], completedLessonIds: [],
  installedPacks: [`${index.id}-v${index.version}`],
};
// Worst-case overlay: every word has been studied at least once.
const tuple = (w) => [
  w.srs.state, w.srs.ease, w.srs.interval, w.srs.repetitions, w.srs.lapses,
  w.srs.due, w.srs.lastReview, w.stats.reviews, w.stats.correct, w.stats.wrong, 0,
];
const worstProgress = Object.fromEntries(words.map((w) => [w.id, tuple(w)]));
const typicalProgress = Object.fromEntries(words.slice(0, 500).map((w) => [w.id, tuple(w)]));
const legacyBytes = JSON.stringify({ ...shell, version: 2, words }).length;
const v3Bytes = JSON.stringify({ ...shell, words: [], wordProgress: worstProgress }).length;
const typicalBytes = JSON.stringify({ ...shell, words: [], wordProgress: typicalProgress }).length;
const mb = (n) => (n / (1024 * 1024)).toFixed(2);

console.log(`Pack: ${index.id}-v${index.version} (${words.length} words)`);
console.log(`legacy v2 backup: ${mb(legacyBytes)} MB (${legacyBytes.toLocaleString()} chars)`);
console.log(`v3, 500 studied:  ${mb(typicalBytes)} MB`);
console.log(`v3, all studied:  ${mb(v3Bytes)} MB`);
console.log(`reduction: ${(100 * (1 - v3Bytes / legacyBytes)).toFixed(1)}% worst case`);
console.log(`API body limit 4 MB: legacy ${legacyBytes < 4 * 1024 * 1024 ? 'fits' : 'EXCEEDED'}, v3 ${v3Bytes < 4 * 1024 * 1024 ? 'fits' : 'EXCEEDED'}`);
