#!/usr/bin/env node
/**
 * Append research-backed grammar and speaking lessons.
 *
 * Targets (approved in docs/CURRICULUM_SPEC.md): grammar 48 -> 73,
 * speaking 30 -> 45. The script is idempotent: an existing lesson id is never
 * overwritten, so it is safe to re-run after a partial failure.
 *
 * Usage: node scripts/expand_curriculum_research.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import grammarEarly from './research_grammar_early.mjs';
import grammarAdvanced from './research_grammar_advanced.mjs';
import grammarMastery from './research_grammar_mastery.mjs';
import speakingEarly from './research_speaking_early.mjs';
import speakingAdvanced from './research_speaking_advanced.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATASETS = join(ROOT, 'public', 'datasets');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

const GRAMMAR = [...grammarEarly, ...grammarAdvanced, ...grammarMastery];
const SPEAKING = [...speakingEarly, ...speakingAdvanced];

function append(module, key, additions) {
  const byLevel = new Map(LEVELS.map((level) => [level, additions.filter((l) => l.level === level.toUpperCase())]));
  const summary = {};
  for (const level of LEVELS) {
    const file = join(DATASETS, module, `${level}.json`);
    const shard = JSON.parse(readFileSync(file, 'utf8'));
    const existing = new Set(shard[key].map((item) => item.id));
    let added = 0;
    for (const lesson of byLevel.get(level)) {
      if (existing.has(lesson.id)) continue;
      shard[key].push(lesson);
      existing.add(lesson.id);
      added += 1;
    }
    writeFileSync(file, `${JSON.stringify(shard, null, 2)}\n`);
    summary[level.toUpperCase()] = { added, total: shard[key].length };
  }
  return summary;
}

const grammarSummary = append('grammar', 'lessons', GRAMMAR);
const speakingSummary = append('speaking', 'lessons', SPEAKING);

// New CEFR interaction/mediation categories used by the added speaking lessons.
const indexFile = join(DATASETS, 'speaking', 'index.json');
const index = JSON.parse(readFileSync(indexFile, 'utf8'));
const extraCategories = [
  { id: 'interactionStrategies', name: 'Interaction Strategies', nameTr: 'Etkileşim Stratejileri' },
  { id: 'mediation', name: 'Mediation & Summarising', nameTr: 'Aracılık ve Özetleme' },
];
let categoriesAdded = 0;
for (const category of extraCategories) {
  if (index.categories.some((c) => c.id === category.id)) continue;
  index.categories.push(category);
  categoriesAdded += 1;
}
writeFileSync(indexFile, `${JSON.stringify(index, null, 2)}\n`);

console.log('[research-curriculum] grammar:', grammarSummary);
console.log('[research-curriculum] speaking:', speakingSummary);
console.log(`[research-curriculum] speaking categories added: ${categoriesAdded}`);
