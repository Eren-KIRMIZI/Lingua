#!/usr/bin/env node
/**
 * Full P0 CEFR review queue exporter — READ ONLY.
 *
 * data/curriculum-alignment.json caps detail arrays at 500 items, so the 583
 * A1/A2 level mismatches cannot be reviewed from that file alone. This script
 * recomputes the complete queue from the same source datasets with the same
 * normalization rules as analyze_curriculum_gaps.mjs. It never edits a dataset,
 * a CEFR label or the grammar set; output is CSV only.
 *
 * Usage:
 *   node scripts/export_content_review_queue.mjs                # CSV to stdout
 *   node scripts/export_content_review_queue.mjs --out queue.csv
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const VALID_POS = new Set([
  'noun', 'verb', 'adjective', 'adverb', 'preposition',
  'pronoun', 'conjunction', 'determiner', 'interjection',
  'phrasal', 'phrase', 'other',
]);
const POS_ALIASES = new Map([
  ['n', 'noun'], ['n.', 'noun'], ['v', 'verb'], ['v.', 'verb'], ['vb', 'verb'],
  ['adj', 'adjective'], ['adj.', 'adjective'], ['adv', 'adverb'], ['adv.', 'adverb'],
  ['prep', 'preposition'], ['prep.', 'preposition'], ['pron', 'pronoun'],
  ['conj', 'conjunction'], ['det', 'determiner'], ['int', 'interjection'],
  ['phr', 'phrase'], ['phrasal verb', 'phrasal'],
]);

function readJson(relPath) {
  const full = join(root, relPath);
  if (!existsSync(full)) throw new Error(`Eksik zorunlu dosya: ${relPath}`);
  return JSON.parse(readFileSync(full, 'utf8'));
}

function normLevel(value) {
  return String(value ?? '').trim().toUpperCase() || '?';
}

function normHeadword(value) {
  return String(value ?? '').trim().toLowerCase();
}

function normPos(value) {
  const raw = String(value ?? '').trim().toLowerCase();
  if (!raw) return { pos: '', valid: false };
  const pos = POS_ALIASES.get(raw) ?? raw;
  return { pos, valid: VALID_POS.has(pos) };
}

function pairKey(headword, pos) {
  return `${headword}|${pos}`;
}

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const currentMap = new Map();
for (const level of LEVELS) {
  const shard = readJson(`public/datasets/vocab/${level.toLowerCase()}.json`);
  for (const word of Array.isArray(shard?.words) ? shard.words : []) {
    if (!word || typeof word !== 'object') continue;
    const headword = normHeadword(word.word);
    const pos = normPos(word.partOfSpeech);
    if (!headword || !pos.valid) continue;
    const key = pairKey(headword, pos.pos);
    if (!currentMap.has(key)) currentMap.set(key, []);
    currentMap.get(key).push({
      headword,
      pos: pos.pos,
      level: normLevel(word.level ?? level),
    });
  }
}

const backboneRaw = readJson('data/reference/cefr-backbone-v1.json');
let backboneRows = [];
if (Array.isArray(backboneRaw)) {
  backboneRows = backboneRaw;
} else {
  for (const key of ['entries', 'data', 'rows', 'words']) {
    if (Array.isArray(backboneRaw?.[key])) {
      backboneRows = backboneRaw[key];
      break;
    }
  }
}
if (backboneRows.length === 0) {
  throw new Error('cefr-backbone-v1.json içinde kayıt dizisi (entries) bulunamadı');
}

const backboneMap = new Map();
for (const row of backboneRows) {
  if (!row || typeof row !== 'object') continue;
  const headword = normHeadword(row.headword);
  const pos = normPos(row.pos);
  if (!headword || !pos.valid) continue;
  const key = pairKey(headword, pos.pos);
  if (!backboneMap.has(key)) backboneMap.set(key, []);
  backboneMap.get(key).push({
    headword,
    pos: pos.pos,
    level: normLevel(row.level),
    source: String(row.source ?? '(yok)'),
  });
}

const mismatches = new Map();
for (const [key, currentEntries] of currentMap) {
  for (const currentEntry of currentEntries) {
    for (const backboneEntry of backboneMap.get(key) ?? []) {
      if (currentEntry.level === backboneEntry.level) continue;
      const signature = `${key}|${currentEntry.level}/${backboneEntry.level}/${backboneEntry.source}`;
      if (!mismatches.has(signature)) {
        mismatches.set(signature, {
          headword: currentEntry.headword,
          pos: currentEntry.pos,
          currentLevel: currentEntry.level,
          backboneLevel: backboneEntry.level,
          source: backboneEntry.source,
          occurrences: 0,
        });
      }
      mismatches.get(signature).occurrences += 1;
    }
  }
}

const rows = [...mismatches.values()]
  .filter((item) => ['A1', 'A2'].includes(item.currentLevel) || ['A1', 'A2'].includes(item.backboneLevel))
  .sort((a, b) =>
    LEVELS.indexOf(a.currentLevel) - LEVELS.indexOf(b.currentLevel)
    || a.headword.localeCompare(b.headword)
    || a.pos.localeCompare(b.pos));

const header = 'priority,headword,pos,currentLevel,backboneLevel,source,occurrences,decision,reviewer,notes';
const lines = [header, ...rows.map((item) => [
  'P0', item.headword, item.pos, item.currentLevel, item.backboneLevel,
  item.source, item.occurrences, '', '', '',
].map(csvCell).join(','))];
const csv = `${lines.join('\r\n')}\r\n`;

const outIndex = process.argv.indexOf('--out');
if (outIndex >= 0) {
  const target = process.argv[outIndex + 1];
  if (!target) throw new Error('--out için dosya yolu gerekli');
  writeFileSync(resolve(process.cwd(), target), csv, 'utf8');
  process.stderr.write(`[content-review] ${rows.length} P0 satırı yazıldı: ${target}\n`);
} else {
  process.stdout.write(csv);
  process.stderr.write(`[content-review] ${rows.length} P0 satırı stdout’a yazıldı\n`);
}
