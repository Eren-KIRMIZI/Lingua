#!/usr/bin/env node
/**
 * Lingua — P9 dataset validator (themes + can-do).
 *
 * The 7-module schema validator does not cover these two datasets. This script
 * checks the published themes and can-do shards, their cross-module links and
 * the "no automatic score" invariant, then writes data/p9-validation-report.json.
 *
 * Usage: node scripts/validate_p9_datasets.mjs
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const datasetsDir = join(root, 'public', 'datasets');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const MODULE_KEYS = {
  grammar: 'lessons',
  speaking: 'lessons',
  reading: 'texts',
  writing: 'tasks',
  listening: 'items',
};

const errors = [];
const err = (msg) => errors.push(msg);
const blank = (value) => typeof value !== 'string' || value.trim().length === 0;

const counts = {
  themes: {
    total: 0,
    byLevel: Object.fromEntries(LEVELS.map((level) => [level, 0])),
    items: 0,
    blankObjectives: 0,
    brokenLinks: 0,
    duplicateLinks: 0,
  },
  cando: {
    total: 0,
    byLevel: Object.fromEntries(LEVELS.map((level) => [level, 0])),
    duplicateIds: 0,
    scoreFields: 0,
  },
};

function readJson(rel) {
  const full = join(datasetsDir, rel);
  if (!existsSync(full)) {
    err(`Missing dataset file: public/datasets/${rel}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(full, 'utf8'));
  } catch (e) {
    err(`Invalid JSON in public/datasets/${rel}: ${e.message}`);
    return null;
  }
}

function requireNonBlank(value, loc, field) {
  if (blank(value)) err(`${loc}: missing or blank "${field}"`);
}

// ── Resolve every module record id once, per level ───────────────────────────
const moduleRecords = {};
for (const [module, key] of Object.entries(MODULE_KEYS)) {
  const byId = new Map();
  for (const level of LEVELS) {
    const rel = `${module}/${level.toLowerCase()}.json`;
    const shard = readJson(rel);
    if (!Array.isArray(shard?.[key])) {
      if (shard) err(`${rel}: "${key}" must be an array`);
      continue;
    }
    for (const record of shard[key]) {
      if (typeof record?.id === 'string' && record.id) {
        if (!byId.has(record.id)) byId.set(record.id, new Set());
        byId.get(record.id).add(level);
      }
    }
  }
  moduleRecords[module] = byId;
}

// ── Themes ───────────────────────────────────────────────────────────────────
const themesIndex = readJson('themes/index.json');
if (themesIndex && themesIndex.totalThemes !== 24) {
  err(`themes/index.json: totalThemes must be 24, got ${String(themesIndex.totalThemes)}`);
}

for (const level of LEVELS) {
  const rel = `themes/${level.toLowerCase()}.json`;
  const shard = readJson(rel);
  if (!shard) continue;
  if (shard.level !== level) err(`${rel}: top-level "level" must be "${level}", got "${String(shard.level)}"`);
  if (!Array.isArray(shard.themes)) {
    err(`${rel}: "themes" must be an array`);
    continue;
  }

  counts.themes.byLevel[level] += shard.themes.length;
  shard.themes.forEach((theme, i) => {
    const loc = `${rel}[${i}] "${theme?.id ?? '?'}"`;
    for (const field of ['id', 'title', 'titleTr', 'summaryTr', 'objectiveTr', 'objectiveEn', 'icon']) {
      requireNonBlank(theme?.[field], loc, field);
    }
    if (theme?.level !== level) err(`${loc}: level is "${String(theme?.level)}", expected "${level}"`);
    if (!Array.isArray(theme?.items)) {
      err(`${loc}: "items" must be an array`);
      return;
    }

    const links = new Set();
    theme.items.forEach((item, j) => {
      const iloc = `${loc}.items[${j}]`;
      counts.themes.items += 1;
      if (blank(item?.learningObjectiveTr)) {
        counts.themes.blankObjectives += 1;
        err(`${iloc}: learningObjectiveTr is blank`);
      }

      const module = item?.module;
      const key = `${String(module)}:${String(item?.id)}`;
      if (links.has(key)) {
        counts.themes.duplicateLinks += 1;
        err(`${iloc}: duplicate item link "${key}"`);
      } else {
        links.add(key);
      }

      if (!Object.hasOwn(MODULE_KEYS, module)) {
        counts.themes.brokenLinks += 1;
        err(`${iloc}: unknown module "${String(module)}" in link "${key}"`);
        return;
      }
      const linkLevels = moduleRecords[module].get(item?.id);
      if (!linkLevels || linkLevels.size === 0) {
        counts.themes.brokenLinks += 1;
        err(`${iloc}: link "${key}" does not resolve to a real record in ${module} shards`);
      } else if (!linkLevels.has(level)) {
        counts.themes.brokenLinks += 1;
        err(`${iloc}: link "${key}" does not resolve in the ${level} ${module} shard (found in ${[...linkLevels].join(', ')})`);
      }
    });
  });
}

counts.themes.total = Object.values(counts.themes.byLevel).reduce((a, b) => a + b, 0);
if (counts.themes.total !== 24) err(`themes: expected 24 themes across shards, got ${counts.themes.total}`);
for (const level of LEVELS) {
  if (counts.themes.byLevel[level] !== 4) {
    err(`themes/${level.toLowerCase()}.json: expected 4 themes, got ${counts.themes.byLevel[level]}`);
  }
}

// ── Can-do descriptors ───────────────────────────────────────────────────────
const candoIndex = readJson('cando/index.json');
if (candoIndex && candoIndex.totalDescriptors !== 36) {
  err(`cando/index.json: totalDescriptors must be 36, got ${String(candoIndex.totalDescriptors)}`);
}

const candoDocs = [['cando/index.json', candoIndex]];
const candoIds = new Set();
for (const level of LEVELS) {
  const rel = `cando/${level.toLowerCase()}.json`;
  const shard = readJson(rel);
  if (!shard) continue;
  candoDocs.push([rel, shard]);
  if (shard.level !== level) err(`${rel}: top-level "level" must be "${level}", got "${String(shard.level)}"`);
  if (!Array.isArray(shard.descriptors)) {
    err(`${rel}: "descriptors" must be an array`);
    continue;
  }

  counts.cando.byLevel[level] += shard.descriptors.length;
  shard.descriptors.forEach((descriptor, i) => {
    const loc = `${rel}[${i}] "${descriptor?.id ?? '?'}"`;
    for (const field of ['id', 'descriptorTr', 'descriptorEn', 'reflectionTr']) {
      requireNonBlank(descriptor?.[field], loc, field);
    }
    if (!blank(descriptor?.id)) {
      if (candoIds.has(descriptor.id)) {
        counts.cando.duplicateIds += 1;
        err(`${loc}: duplicate descriptor id "${descriptor.id}"`);
      } else {
        candoIds.add(descriptor.id);
      }
    }
    if (descriptor?.level !== level) err(`${loc}: level is "${String(descriptor?.level)}", expected "${level}"`);
  });
}

function checkNoScore(value, loc) {
  if (Array.isArray(value)) {
    value.forEach((item, i) => checkNoScore(item, `${loc}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (key === 'score') {
        counts.cando.scoreFields += 1;
        err(`${loc}: "score" field is not allowed in the can-do dataset`);
      } else {
        checkNoScore(child, `${loc}.${key}`);
      }
    }
  }
}
for (const [rel, doc] of candoDocs) {
  if (doc) checkNoScore(doc, rel);
}

counts.cando.total = Object.values(counts.cando.byLevel).reduce((a, b) => a + b, 0);
if (counts.cando.total !== 36) err(`cando: expected 36 descriptors across shards, got ${counts.cando.total}`);
for (const level of LEVELS) {
  if (counts.cando.byLevel[level] !== 6) {
    err(`cando/${level.toLowerCase()}.json: expected 6 descriptors, got ${counts.cando.byLevel[level]}`);
  }
}

// ── Report ───────────────────────────────────────────────────────────────────
const passed = errors.length === 0;
const report = {
  timestamp: new Date().toISOString(),
  schemaVersion: 1,
  passed,
  counts,
  errorCount: errors.length,
  errors,
};

const dataDir = join(root, 'data');
if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
const reportPath = join(dataDir, 'p9-validation-report.json');
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

console.log('\n🧭 Lingua P9 dataset validation (themes + can-do)\n');
console.log(`  themes  : ${counts.themes.total}/24 (${LEVELS.map((l) => `${l}=${counts.themes.byLevel[l]}`).join(', ')})`);
console.log(`            items=${counts.themes.items} blankObjectives=${counts.themes.blankObjectives} brokenLinks=${counts.themes.brokenLinks} duplicateLinks=${counts.themes.duplicateLinks}`);
console.log(`  can-do  : ${counts.cando.total}/36 (${LEVELS.map((l) => `${l}=${counts.cando.byLevel[l]}`).join(', ')})`);
console.log(`            duplicateIds=${counts.cando.duplicateIds} scoreFields=${counts.cando.scoreFields}`);
if (errors.length > 0) {
  console.log(`\n❌ ${errors.length} P9 dataset error(s):`);
  errors.slice(0, 30).forEach((e) => console.log(`   • ${e}`));
  if (errors.length > 30) console.log(`   ... and ${errors.length - 30} more (see report)`);
} else {
  console.log('\n✅ themes and can-do datasets passed P9 validation.');
}
console.log(`\n📄 Report → ${reportPath}\n`);
if (!passed) process.exit(1);
