#!/usr/bin/env node
/**
 * Builds the P9 editorial theme dataset (24 Lingua themes, 4 per CEFR level).
 *
 * Every theme selector is resolved against the generated module shards, so the
 * published dataset contains explicit module + lesson id links only.
 *
 * Usage: node scripts/build_themes_dataset.mjs
 * Importing this module only defines the builder; it does not write files.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import themes from './content_themes_p9.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const MODULE_KEYS = {
  grammar: 'lessons',
  speaking: 'lessons',
  reading: 'texts',
  writing: 'tasks',
  listening: 'items',
};
const THEME_ID = /^theme-(a1|a2|b1|b2|c1|c2)-\d{2}$/;
const NOTE = 'Lingua editorial theme. Not an official CEFR topic list and not an endorsement by the Council of Europe.';

function readRecords(module, level) {
  const key = MODULE_KEYS[module];
  const file = join(root, 'public', 'datasets', module, `${level.toLowerCase()}.json`);
  const shard = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(shard[key])) throw new Error(`${module}/${level}: missing "${key}" array`);
  return shard[key];
}

function assertThemes(input) {
  if (!Array.isArray(input)) throw new Error('themes: content must be an array');
  if (input.length !== 24) throw new Error(`themes: expected 24 themes, got ${input.length}`);

  const seen = new Set();
  const counts = Object.fromEntries(LEVELS.map((level) => [level, 0]));
  input.forEach((theme, index) => {
    const loc = `themes[${index}]`;
    if (!THEME_ID.test(theme.id ?? '')) throw new Error(`${loc}: invalid theme id "${theme.id}"`);
    if (seen.has(theme.id)) throw new Error(`${loc}: duplicate id "${theme.id}"`);
    seen.add(theme.id);
    if (!LEVELS.includes(theme.level)) throw new Error(`${loc} (${theme.id}): invalid level "${theme.level}"`);
    if (!theme.id.startsWith(`theme-${theme.level.toLowerCase()}-`)) {
      throw new Error(`${loc} (${theme.id}): id prefix does not match level`);
    }
    counts[theme.level] += 1;
    for (const field of ['title', 'titleTr', 'summaryTr', 'objectiveTr', 'objectiveEn']) {
      if (typeof theme[field] !== 'string' || theme[field].trim().length === 0) {
        throw new Error(`${loc} (${theme.id}): empty field "${field}"`);
      }
    }
    if (!Array.isArray(theme.selectors) || theme.selectors.length === 0) {
      throw new Error(`${loc} (${theme.id}): selectors must be a non-empty array`);
    }
    theme.selectors.forEach((selector, selectorIndex) => {
      if (selector.module === 'reading' &&
          (typeof selector.objectiveTr !== 'string' || !selector.objectiveTr.trim())) {
        throw new Error(`${loc} (${theme.id}): selectors[${selectorIndex}] reading objectiveTr is empty`);
      }
    });
  });
  for (const level of LEVELS) {
    if (counts[level] !== 4) throw new Error(`themes: expected 4 themes for ${level}, got ${counts[level]}`);
  }
  return counts;
}

function resolveTheme(theme) {
  const items = [];
  const seen = new Set();
  for (const selector of theme.selectors) {
    if (!(selector.module in MODULE_KEYS)) throw new Error(`${theme.id}: invalid module "${selector.module}"`);
    if (!['category', 'topic'].includes(selector.matchBy)) throw new Error(`${theme.id}: invalid matchBy "${selector.matchBy}"`);
    if (typeof selector.match !== 'string' || !selector.match.trim()) throw new Error(`${theme.id}: empty selector match`);
    if (!Number.isInteger(selector.limit) || selector.limit < 1) throw new Error(`${theme.id}: invalid selector limit`);

    const matches = readRecords(selector.module, theme.level)
      .filter((record) => record[selector.matchBy] === selector.match)
      .sort((a, b) => String(a.id).localeCompare(String(b.id)))
      .slice(0, selector.limit);
    if (matches.length < selector.limit) {
      throw new Error(`${theme.id}: ${selector.module}/${selector.matchBy}="${selector.match}" needs ${selector.limit} records, found ${matches.length}`);
    }
    for (const record of matches) {
      const key = `${selector.module}:${record.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const learningObjectiveTr = typeof selector.objectiveTr === 'string' && selector.objectiveTr.trim()
        ? selector.objectiveTr
        : (record.learningObjectiveTr ?? '');
      if (!String(learningObjectiveTr).trim()) {
        throw new Error(`${theme.id}: ${key} has a blank learningObjectiveTr`);
      }
      items.push({
        module: selector.module,
        id: record.id,
        title: record.title,
        titleTr: record.titleTr,
        topic: record[selector.matchBy],
        learningObjectiveTr,
      });
    }
  }
  if (items.length === 0) throw new Error(`${theme.id}: no links resolved`);
  return {
    id: theme.id,
    level: theme.level,
    title: theme.title,
    titleTr: theme.titleTr,
    summaryTr: theme.summaryTr,
    objectiveTr: theme.objectiveTr,
    objectiveEn: theme.objectiveEn,
    icon: theme.icon,
    note: NOTE,
    items,
  };
}

function writeJson(file, value) {
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}

/** Writes the theme dataset deterministically; safe to run repeatedly. */
export function buildThemesDataset() {
  const counts = assertThemes(themes);
  const dir = join(root, 'public', 'datasets', 'themes');
  mkdirSync(dir, { recursive: true });

  writeJson(join(dir, 'index.json'), {
    id: 'lingua-themes',
    version: 1,
    levels: LEVELS,
    totalThemes: themes.length,
    note: NOTE,
  });

  for (const level of LEVELS) {
    const resolved = themes.filter((theme) => theme.level === level).map(resolveTheme);
    writeJson(join(dir, `${level.toLowerCase()}.json`), { level, themes: resolved });
  }

  console.log(`Themes dataset: ${themes.length} themes`);
  for (const level of LEVELS) console.log(`  ${level}: ${counts[level]} themes`);
}

function isDirectRun() {
  const entry = process.argv[1];
  return Boolean(entry) && pathToFileURL(resolve(entry)).href === import.meta.url;
}

if (isDirectRun()) buildThemesDataset();
