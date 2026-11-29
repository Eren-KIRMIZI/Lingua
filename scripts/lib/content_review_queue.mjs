#!/usr/bin/env node
/**
 * Shared, read-only computation of the full P0 CEFR review queue.
 *
 * Both scripts/export_content_review_queue.mjs (CSV) and
 * scripts/generate_level_review_report.mjs (readable markdown) use this module
 * so the two views can never disagree. data/curriculum-alignment.json caps its
 * detail arrays at 500 items; this recomputes the complete 583-row queue from
 * the same source datasets with the same normalization rules. It never edits
 * a dataset, a CEFR label or the grammar set.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIB_DIR = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = join(LIB_DIR, '..', '..');

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const VALID_POS = new Set([
  'noun', 'verb', 'adjective', 'adverb', 'preposition',
  'pronoun', 'conjunction', 'determiner', 'interjection',
  'phrasal', 'phrase', 'other',
]);
export const POS_ALIASES = new Map([
  ['n', 'noun'], ['n.', 'noun'], ['v', 'verb'], ['v.', 'verb'], ['vb', 'verb'],
  ['adj', 'adjective'], ['adj.', 'adjective'], ['adv', 'adverb'], ['adv.', 'adverb'],
  ['prep', 'preposition'], ['prep.', 'preposition'], ['pron', 'pronoun'],
  ['conj', 'conjunction'], ['det', 'determiner'], ['int', 'interjection'],
  ['phr', 'phrase'], ['phrasal verb', 'phrasal'],
]);

export function readJson(root, relPath) {
  const full = join(root, relPath);
  if (!existsSync(full)) throw new Error(`Eksik zorunlu dosya: ${relPath}`);
  return JSON.parse(readFileSync(full, 'utf8'));
}

export function normLevel(value) {
  return String(value ?? '').trim().toUpperCase() || '?';
}

export function normHeadword(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function normPos(value) {
  const raw = String(value ?? '').trim().toLowerCase();
  if (!raw) return { pos: '', valid: false };
  const pos = POS_ALIASES.get(raw) ?? raw;
  return { pos, valid: VALID_POS.has(pos) };
}

export function pairKey(headword, pos) {
  return `${headword}|${pos}`;
}

/** Collects every unique P0 mismatch signature. Read-only. */
export function collectP0Rows(root = DEFAULT_ROOT) {
  const currentMap = new Map();
  for (const level of LEVELS) {
    const shard = readJson(root, `public/datasets/vocab/${level.toLowerCase()}.json`);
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

  const backboneRaw = readJson(root, 'data/reference/cefr-backbone-v1.json');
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

  return [...mismatches.values()]
    .filter((item) => ['A1', 'A2'].includes(item.currentLevel) || ['A1', 'A2'].includes(item.backboneLevel))
    .sort((a, b) =>
      LEVELS.indexOf(a.currentLevel) - LEVELS.indexOf(b.currentLevel)
      || a.headword.localeCompare(b.headword)
      || a.pos.localeCompare(b.pos));
}
