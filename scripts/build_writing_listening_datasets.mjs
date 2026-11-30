#!/usr/bin/env node
/**
 * Builds the Writing Studio and Listening Lab datasets from authored content.
 *
 * Usage: node scripts/build_writing_listening_datasets.mjs
 * Importing this module only defines the builder; it does not write files.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import writingTasksBase from './content_writing.mjs';
import listeningItemsBase from './content_listening.mjs';
import writingTasksP9 from './content_writing_p9.mjs';
import listeningItemsP9 from './content_listening_p9.mjs';

const writingTasks = [...writingTasksBase, ...writingTasksP9];
const listeningItems = [...listeningItemsBase, ...listeningItemsP9];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const OBJECTIVE_FIELDS = [
  'learningObjectiveTr',
  'learningObjectiveEn',
  'communicativeFunctionTr',
  'communicativeFunctionEn',
];

const WRITING_CATEGORIES = [
  { id: 'personal', name: 'Kişisel / Personal', nameTr: 'Kişisel', icon: 'user' },
  { id: 'everyday', name: 'Günlük / Everyday', nameTr: 'Günlük', icon: 'sun' },
  { id: 'workplace', name: 'İş / Workplace', nameTr: 'İş', icon: 'briefcase' },
  { id: 'academic', name: 'Akademik / Academic', nameTr: 'Akademik', icon: 'graduation' },
  { id: 'creative', name: 'Yaratıcı / Creative', nameTr: 'Yaratıcı', icon: 'sparkles' },
  { id: 'digital', name: 'Dijital / Digital', nameTr: 'Dijital', icon: 'message' },
];

const LISTENING_CATEGORIES = [
  { id: 'daily', name: 'Günlük / Daily', nameTr: 'Günlük', icon: 'sun' },
  { id: 'travel', name: 'Seyahat / Travel', nameTr: 'Seyahat', icon: 'plane' },
  { id: 'workplace', name: 'İş / Workplace', nameTr: 'İş', icon: 'briefcase' },
  { id: 'academic', name: 'Akademik / Academic', nameTr: 'Akademik', icon: 'graduation' },
  { id: 'media', name: 'Medya / Media', nameTr: 'Medya', icon: 'play' },
  { id: 'service', name: 'Hizmet / Service', nameTr: 'Hizmet', icon: 'help' },
];

function assertContent(items, label, categories) {
  if (!Array.isArray(items)) throw new Error(`${label}: content must be an array`);
  if (items.length !== 72) throw new Error(`${label}: expected 72 items, got ${items.length}`);

  const categoryIds = new Set(categories.map((c) => c.id));
  const seenIds = new Set();
  const counts = Object.fromEntries(LEVELS.map((level) => [level, 0]));

  items.forEach((item, index) => {
    const loc = `${label}[${index}]`;
    if (!item || typeof item.id !== 'string' || !item.id.trim()) {
      throw new Error(`${loc}: missing or invalid id`);
    }
    if (seenIds.has(item.id)) throw new Error(`${loc}: duplicate id "${item.id}"`);
    seenIds.add(item.id);

    if (!LEVELS.includes(item.level)) throw new Error(`${loc} (${item.id}): invalid level "${item.level}"`);
    counts[item.level] += 1;

    if (!categoryIds.has(item.category)) {
      throw new Error(`${loc} (${item.id}): invalid category "${item.category}"`);
    }
    for (const field of OBJECTIVE_FIELDS) {
      if (typeof item[field] !== 'string' || item[field].trim().length === 0) {
        throw new Error(`${loc} (${item.id}): empty objective field "${field}"`);
      }
    }
  });

  for (const level of LEVELS) {
    if (counts[level] !== 12) {
      throw new Error(`${label}: expected 12 items for ${level}, got ${counts[level]}`);
    }
  }
  return counts;
}

function groupByLevel(items) {
  const grouped = Object.fromEntries(LEVELS.map((level) => [level, []]));
  for (const item of items) grouped[item.level].push(item);
  return grouped;
}

function writeJson(file, value) {
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}

/** Writes both datasets deterministically; safe to run repeatedly. */
export function buildDatasets() {
  const writingCounts = assertContent(writingTasks, 'writing', WRITING_CATEGORIES);
  const listeningCounts = assertContent(listeningItems, 'listening', LISTENING_CATEGORIES);

  const writingDir = join(root, 'public', 'datasets', 'writing');
  const listeningDir = join(root, 'public', 'datasets', 'listening');
  mkdirSync(writingDir, { recursive: true });
  mkdirSync(listeningDir, { recursive: true });

  writeJson(join(writingDir, 'index.json'), {
    id: 'lingua-writing',
    version: 1,
    levels: LEVELS,
    categories: WRITING_CATEGORIES,
    totalTasks: writingTasks.length,
    note: 'Writing Studio görevleri; hedef kelimeler vocab, dilbilgisi referansları grammar veri setinden çözülür.',
  });
  writeJson(join(listeningDir, 'index.json'), {
    id: 'lingua-listening',
    version: 1,
    levels: LEVELS,
    categories: LISTENING_CATEGORIES,
    totalTasks: listeningItems.length,
    note: 'Listening Lab metinleri; ses cihaz TTS ile üretilir, sorular metindeki bilgiye dayanır.',
  });

  const groupedWriting = groupByLevel(writingTasks);
  const groupedListening = groupByLevel(listeningItems);
  for (const level of LEVELS) {
    const file = level.toLowerCase();
    writeJson(join(writingDir, `${file}.json`), { level, tasks: groupedWriting[level] });
    writeJson(join(listeningDir, `${file}.json`), { level, items: groupedListening[level] });
  }

  console.log(`Writing dataset: ${writingTasks.length} tasks`);
  for (const level of LEVELS) console.log(`  ${level}: ${writingCounts[level]} tasks`);
  console.log(`Listening dataset: ${listeningItems.length} items`);
  for (const level of LEVELS) console.log(`  ${level}: ${listeningCounts[level]} items`);
}

function isDirectRun() {
  const entry = process.argv[1];
  return Boolean(entry) && pathToFileURL(resolve(entry)).href === import.meta.url;
}

if (isDirectRun()) buildDatasets();
