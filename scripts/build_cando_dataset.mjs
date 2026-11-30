#!/usr/bin/env node
/**
 * Builds the P9 can-do self-assessment dataset (36 descriptors, 6 per level).
 *
 * Descriptors are Lingua-authored and English Profile informed. They are not
 * an official CEFR list; the app never turns a selection into a score.
 *
 * Usage: node scripts/build_cando_dataset.mjs
 * Importing this module only defines the builder; it does not write files.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import descriptors from './content_cando_p9.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const SKILLS = ['understanding', 'spokenInteraction', 'spokenProduction', 'writing', 'mediation', 'strategies'];
const CANDO_ID = /^cando-(a1|a2|b1|b2|c1|c2)-\d{2}$/;
const NOTE = 'Lingua can-do self-assessment only. English Profile informed wording; not an official CEFR descriptor list or endorsement, and never an automatic score.';

function assertContent(input) {
  if (!Array.isArray(input)) throw new Error('cando: content must be an array');
  if (input.length !== 36) throw new Error(`cando: expected 36 descriptors, got ${input.length}`);

  const seen = new Set();
  const counts = Object.fromEntries(LEVELS.map((level) => [level, 0]));
  input.forEach((item, index) => {
    const loc = `cando[${index}]`;
    if (!CANDO_ID.test(item.id ?? '')) throw new Error(`${loc}: invalid descriptor id "${item.id}"`);
    if (seen.has(item.id)) throw new Error(`${loc}: duplicate id "${item.id}"`);
    seen.add(item.id);
    if (!LEVELS.includes(item.level)) throw new Error(`${loc} (${item.id}): invalid level "${item.level}"`);
    if (!item.id.startsWith(`cando-${item.level.toLowerCase()}-`)) {
      throw new Error(`${loc} (${item.id}): id prefix does not match level`);
    }
    counts[item.level] += 1;
    if (!SKILLS.includes(item.skill)) throw new Error(`${loc} (${item.id}): invalid skill "${item.skill}"`);
    for (const field of ['descriptorTr', 'descriptorEn', 'reflectionTr', 'reflectionEn']) {
      if (typeof item[field] !== 'string' || item[field].trim().length === 0) {
        throw new Error(`${loc} (${item.id}): empty field "${field}"`);
      }
    }
  });
  for (const level of LEVELS) {
    if (counts[level] !== 6) throw new Error(`cando: expected 6 descriptors for ${level}, got ${counts[level]}`);
  }
  for (const level of LEVELS) {
    const skills = input.filter((item) => item.level === level).map((item) => item.skill);
    if (new Set(skills).size !== SKILLS.length) throw new Error(`cando/${level}: each skill must appear exactly once`);
  }
  return counts;
}

function writeJson(file, value) {
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}

/** Writes the can-do dataset deterministically; safe to run repeatedly. */
export function buildCandoDataset() {
  const counts = assertContent(descriptors);
  const dir = join(root, 'public', 'datasets', 'cando');
  mkdirSync(dir, { recursive: true });

  writeJson(join(dir, 'index.json'), {
    id: 'lingua-cando',
    version: 1,
    levels: LEVELS,
    totalDescriptors: descriptors.length,
    skills: SKILLS,
    note: NOTE,
  });

  for (const level of LEVELS) {
    const levelDescriptors = descriptors.filter((item) => item.level === level);
    writeJson(join(dir, `${level.toLowerCase()}.json`), { level, descriptors: levelDescriptors });
  }

  console.log(`Can-do dataset: ${descriptors.length} descriptors`);
  for (const level of LEVELS) console.log(`  ${level}: ${counts[level]} descriptors`);
}

function isDirectRun() {
  const entry = process.argv[1];
  return Boolean(entry) && pathToFileURL(resolve(entry)).href === import.meta.url;
}

if (isDirectRun()) buildCandoDataset();
