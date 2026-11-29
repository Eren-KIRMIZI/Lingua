#!/usr/bin/env node
/**
 * Lingua content cross-reference and empty-field validator.
 *
 * Complements scripts/build_and_validate_dataset.mjs (strict JSON schema):
 * this script checks that educational references actually resolve and that
 * no authored field is blank. The four curriculum objective fields are now
 * mandatory on every grammar and speaking lesson.
 *
 * Usage: node scripts/validate_content_references.mjs
 * Report: data/content-reference-report.json
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { foldEnglish, resolveSurfaceForm, surfaceFormsFor } from './lib/lookup_mirror.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const datasetsDir = join(root, 'public', 'datasets');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const OBJECTIVE_FIELDS = [
  'learningObjectiveTr',
  'learningObjectiveEn',
  'communicativeFunctionTr',
  'communicativeFunctionEn',
];
const READING_TOPICS = new Set([
  'daily life', 'travel', 'food', 'community', 'environment',
  'work', 'psychology', 'academic', 'literature', 'technology',
]);
const errors = [];
const warnings = [];
const stats = {};

const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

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

function blank(value) {
  return typeof value !== 'string' || value.trim().length === 0;
}

function assertText(value, loc) {
  if (blank(value)) err(`${loc}: empty or non-string text field`);
}

/** Phrase references are checked token-by-token, like tap-to-translate. */
function resolvePhrase(raw) {
  const tokens = String(raw).match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g) ?? [];
  return tokens.length > 0 && tokens.every((token) => resolveSurfaceForm(token, vocabForms));
}

function loadShards(module, key) {
  const out = [];
  for (const level of LEVELS) {
    const shard = readJson(`${module}/${level.toLowerCase()}.json`);
    if (!shard) continue;
    if (!Array.isArray(shard[key])) {
      err(`${module}/${level.toLowerCase()}.json: "${key}" must be an array`);
      continue;
    }
    shard[key].forEach((item, i) => out.push({ level, item, loc: `${module}/${level.toLowerCase()}.json[${i}] "${item?.id ?? '?'}"` }));
  }
  return out;
}

// ── Vocabulary: surface-form lookup index and collection references ─────────
const vocabRows = loadShards('vocab', 'words');
const vocabIds = new Set();
const vocabForms = new Set();
const wordKeys = new Map();
for (const { item: w, loc } of vocabRows) {
  if (!w?.id) continue;
  if (vocabIds.has(w.id)) err(`${loc}: duplicate word id "${w.id}"`);
  vocabIds.add(w.id);
  for (const form of surfaceFormsFor(w)) vocabForms.add(form);
  const key = `${foldEnglish(w.word)}|${w.partOfSpeech}`;
  if (wordKeys.has(key)) err(`${loc}: duplicate word|POS "${key}" (also ${wordKeys.get(key)})`);
  else wordKeys.set(key, loc);
  for (const field of ['word', 'phonetic']) assertText(w[field], `${loc}.${field}`);
  if (!Array.isArray(w.meanings) || w.meanings.length === 0) err(`${loc}: meanings must be non-empty`);
  else w.meanings.forEach((m, i) => {
    assertText(m?.tr, `${loc}.meanings[${i}].tr`);
    assertText(m?.en, `${loc}.meanings[${i}].en`);
  });
  if (!Array.isArray(w.examples) || w.examples.length === 0) err(`${loc}: examples must be non-empty`);
  else w.examples.forEach((e, i) => {
    assertText(e?.en, `${loc}.examples[${i}].en`);
    assertText(e?.tr, `${loc}.examples[${i}].tr`);
  });
}
const vocabIndex = readJson('vocab/index.json');
for (const c of vocabIndex?.collections ?? []) {
  for (const id of c.wordIds ?? []) {
    if (!vocabIds.has(id)) err(`vocab/index.json collection "${c.id}": unknown wordId "${id}"`);
  }
}
stats.vocabWords = vocabRows.length;
stats.vocabSurfaceForms = vocabForms.size;

// ── Grammar: category refs, word connections, authored fields ──────────────
const grammarIndex = readJson('grammar/index.json');
const grammarCategories = new Set((grammarIndex?.categories ?? []).map((c) => c.id));
const grammarIds = new Set();
for (const { item: l, loc } of loadShards('grammar', 'lessons')) {
  if (!l?.id) continue;
  if (grammarIds.has(l.id)) err(`${loc}: duplicate grammar id "${l.id}"`);
  grammarIds.add(l.id);
  if (!grammarCategories.has(l.category)) err(`${loc}: unknown category "${l.category}"`);
  for (const field of ['title', 'titleTr', 'summaryTr', 'formula']) assertText(l[field], `${loc}.${field}`);
  (l.wordConnections ?? []).forEach((w, i) => {
    assertText(w, `${loc}.wordConnections[${i}]`);
    if (!blank(w) && !resolvePhrase(w)) {
      err(`${loc}.wordConnections[${i}] "${w}" cannot be resolved to vocabulary words`);
    }
  });
  for (const field of OBJECTIVE_FIELDS) assertText(l[field], `${loc}.${field}`);
}
stats.grammarLessons = grammarIds.size;

// ── Speaking: category refs, TTS/shadowing text, honest description ────────
const speakingIndex = readJson('speaking/index.json');
const speakingCategories = new Set((speakingIndex?.categories ?? []).map((c) => c.id));
const speakingIds = new Set();
for (const { item: l, loc } of loadShards('speaking', 'lessons')) {
  if (!l?.id) continue;
  if (speakingIds.has(l.id)) err(`${loc}: duplicate speaking id "${l.id}"`);
  speakingIds.add(l.id);
  if (!speakingCategories.has(l.category)) err(`${loc}: unknown category "${l.category}"`);
  for (const field of ['title', 'titleTr', 'contextTr']) assertText(l[field], `${loc}.${field}`);
  (l.keyPhrases ?? []).forEach((p, i) => {
    for (const field of ['en', 'tr', 'phonetic']) assertText(p?.[field], `${loc}.keyPhrases[${i}].${field}`);
  });
  (l.dialogue ?? []).forEach((d, i) => {
    for (const field of ['en', 'tr']) assertText(d?.[field], `${loc}.dialogue[${i}].${field}`);
  });
  for (const field of OBJECTIVE_FIELDS) assertText(l[field], `${loc}.${field}`);
}
stats.speakingLessons = speakingIds.size;

// ── Reading: focus word/grammar refs and text/translation alignment ────────
const readingIds = new Set();
let readingTextCount = 0;
for (const { item: tx, loc } of loadShards('reading', 'texts')) {
  if (!tx?.id) continue;
  if (readingIds.has(tx.id)) err(`${loc}: duplicate reading id "${tx.id}"`);
  readingIds.add(tx.id);
  readingTextCount += 1;
  for (const field of ['title', 'titleTr', 'topic']) assertText(tx[field], `${loc}.${field}`);
  // Sprint 1.4: eski / bilinmeyen seviye ve konu etiketleri sessizce geçmez.
  if (!LEVELS.includes(tx.level)) err(`${loc}.level: unknown/legacy CEFR label "${tx.level}"`);
  if (!READING_TOPICS.has(tx.topic)) err(`${loc}.topic: unknown/legacy topic label "${tx.topic}"`);
  for (const legacyField of ['cefr', 'levelName', 'difficultyLabel', 'seviye']) {
    if (tx[legacyField] !== undefined) err(`${loc}: legacy label field "${legacyField}" must be removed`);
  }
  if (!Array.isArray(tx.paragraphs) || tx.paragraphs.length === 0) err(`${loc}: paragraphs must be non-empty`);
  tx.paragraphs?.forEach((p, i) => assertText(p, `${loc}.paragraphs[${i}]`));
  if (!Array.isArray(tx.translations) || tx.translations.length !== (tx.paragraphs?.length ?? -1)) {
    err(`${loc}: translations must match paragraph count`);
  } else {
    tx.translations.forEach((p, i) => assertText(p, `${loc}.translations[${i}]`));
  }
  if (!Array.isArray(tx.focusWords) || tx.focusWords.length === 0) err(`${loc}: focusWords must be non-empty`);
  (tx.focusWords ?? []).forEach((fw, i) => {
    assertText(fw, `${loc}.focusWords[${i}]`);
    if (!blank(fw) && !resolveSurfaceForm(fw, vocabForms)) {
      err(`${loc}.focusWords[${i}] "${fw}" cannot be resolved to a vocabulary word`);
    }
  });
  (tx.focusGrammar ?? []).forEach((gid, i) => {
    assertText(gid, `${loc}.focusGrammar[${i}]`);
    if (!blank(gid) && !grammarIds.has(gid)) err(`${loc}.focusGrammar[${i}] "${gid}" does not exist in grammar dataset`);
  });
  (tx.questions ?? []).forEach((q, qi) => {
    for (const field of ['promptTr', 'explanationTr']) assertText(q?.[field], `${loc}.questions[${qi}].${field}`);
    (q?.optionsTr ?? []).forEach((o, oi) => assertText(o, `${loc}.questions[${qi}].optionsTr[${oi}]`));
  });
}
for (const level of LEVELS.slice(0, -1)) {
  const nextId = `read-${LEVELS[LEVELS.indexOf(level) + 1].toLowerCase()}-01`;
  if (!readingIds.has(nextId)) err(`Reading: next-level text "${nextId}" is missing`);
}
stats.readingTexts = readingTextCount;

// ── Writing: task schema, focus refs and objective fields ──────────────────
const writingIndex = readJson('writing/index.json');
const writingCategories = new Set((writingIndex?.categories ?? []).map((c) => c.id));
const writingIds = new Set();
let writingTaskCount = 0;
for (const { item: task, loc } of loadShards('writing', 'tasks')) {
  if (!task?.id) continue;
  if (writingIds.has(task.id)) err(`${loc}: duplicate writing id "${task.id}"`);
  writingIds.add(task.id);
  writingTaskCount += 1;
  if (!writingCategories.has(task.category)) err(`${loc}: unknown category "${task.category}"`);
  for (const field of ['title', 'titleTr', 'topic', 'promptTr', 'modelAnswerEn', 'modelAnswerTr']) {
    assertText(task[field], `${loc}.${field}`);
  }
  for (const [field, min] of [['structureTr', 3], ['checklistTr', 3], ['focusWords', 3]]) {
    if (!Array.isArray(task[field]) || task[field].length < min) err(`${loc}.${field}: expected at least ${min} items`);
    else task[field].forEach((value, i) => assertText(value, `${loc}.${field}[${i}]`));
  }
  if (!Number.isFinite(task.targetWords) || task.targetWords <= 0) err(`${loc}.targetWords: invalid target`);
  (task.focusWords ?? []).forEach((fw, i) => {
    if (!blank(fw) && !resolveSurfaceForm(fw, vocabForms)) {
      err(`${loc}.focusWords[${i}] "${fw}" cannot be resolved to a vocabulary word`);
    }
  });
  (task.focusGrammar ?? []).forEach((gid, i) => {
    assertText(gid, `${loc}.focusGrammar[${i}]`);
    if (!blank(gid) && !grammarIds.has(gid)) err(`${loc}.focusGrammar[${i}] "${gid}" does not exist in grammar dataset`);
  });
  for (const field of OBJECTIVE_FIELDS) assertText(task[field], `${loc}.${field}`);
}
stats.writingTasks = writingTaskCount;

// ── Listening: item schema, transcript, questions and objective fields ─────
const listeningIndex = readJson('listening/index.json');
const listeningCategories = new Set((listeningIndex?.categories ?? []).map((c) => c.id));
const listeningIds = new Set();
let listeningItemCount = 0;
for (const { item: entry, loc } of loadShards('listening', 'items')) {
  if (!entry?.id) continue;
  if (listeningIds.has(entry.id)) err(`${loc}: duplicate listening id "${entry.id}"`);
  listeningIds.add(entry.id);
  listeningItemCount += 1;
  if (!listeningCategories.has(entry.category)) err(`${loc}: unknown category "${entry.category}"`);
  for (const field of ['title', 'titleTr', 'topic', 'transcript', 'transcriptTr']) {
    assertText(entry[field], `${loc}.${field}`);
  }
  if (!Array.isArray(entry.focusWords) || entry.focusWords.length < 3) err(`${loc}.focusWords: expected at least 3 items`);
  (entry.focusWords ?? []).forEach((fw, i) => {
    assertText(fw, `${loc}.focusWords[${i}]`);
    if (!blank(fw) && !resolveSurfaceForm(fw, vocabForms)) {
      err(`${loc}.focusWords[${i}] "${fw}" cannot be resolved to a vocabulary word`);
    }
  });
  if (!Array.isArray(entry.questions) || entry.questions.length !== 2) err(`${loc}.questions: expected exactly 2 questions`);
  (entry.questions ?? []).forEach((q, qi) => {
    for (const field of ['promptTr', 'explanationTr']) assertText(q?.[field], `${loc}.questions[${qi}].${field}`);
    if (!Array.isArray(q?.optionsTr) || q.optionsTr.length !== 3) err(`${loc}.questions[${qi}].optionsTr: expected 3 options`);
    else q.optionsTr.forEach((o, oi) => assertText(o, `${loc}.questions[${qi}].optionsTr[${oi}]`));
    if (!Number.isInteger(q?.answerIndex) || q.answerIndex < 0 || (Array.isArray(q?.optionsTr) && q.answerIndex >= q.optionsTr.length)) {
      err(`${loc}.questions[${qi}].answerIndex: invalid answer index`);
    }
  });
  for (const field of OBJECTIVE_FIELDS) assertText(entry[field], `${loc}.${field}`);
}
stats.listeningItems = listeningItemCount;

// ── Mistakes: category refs and non-blank corrections ──────────────────────
const mistakesIndex = readJson('mistakes/index.json');
const mistakeCategories = new Set((mistakesIndex?.categories ?? []).map((c) => c.id));
const mistakeIds = new Set();
for (const { item: m, loc } of loadShards('mistakes', 'mistakes')) {
  if (!m?.id) continue;
  if (mistakeIds.has(m.id)) err(`${loc}: duplicate mistake id "${m.id}"`);
  mistakeIds.add(m.id);
  if (!mistakeCategories.has(m.category)) err(`${loc}: unknown category "${m.category}"`);
  for (const field of ['userText', 'correction', 'turkishEquivalent', 'explanationTr']) assertText(m[field], `${loc}.${field}`);
}
stats.mistakes = mistakeIds.size;

const passed = errors.length === 0;
const report = {
  timestamp: new Date().toISOString(),
  passed,
  errorCount: errors.length,
  warningCount: warnings.length,
  stats,
  errors,
  warnings,
  checks: [
    'vocab: unique id + word|POS, non-blank fields, collection wordIds',
    'grammar: category + wordConnections resolve to vocabulary surface forms',
    'speaking: category + TTS/shadowing text fields',
    'reading: focusWords/focusGrammar references, paragraph/translation alignment',
    'writing: category + plan/checklist + focus references + objective fields',
    'listening: category + transcript/questions + focus references + objective fields',
    'mistakes: category + correction fields',
  ],
};

const dataDir = join(root, 'data');
if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
writeFileSync(join(dataDir, 'content-reference-report.json'), JSON.stringify(report, null, 2), 'utf8');

console.log('\n🔗 Lingua content reference validation\n');
console.log(Object.entries(stats).map(([k, v]) => `  ${k}: ${v}`).join('\n'));
if (errors.length > 0) {
  console.log(`\n❌ ${errors.length} content reference error(s):`);
  errors.slice(0, 30).forEach((e) => console.log(`   • ${e}`));
  if (errors.length > 30) console.log(`   ... and ${errors.length - 30} more (see report)`);
} else {
  console.log('\n✅ 0 broken cross-references / blank content fields.');
}
if (warnings.length > 0) {
  console.log(`\n⚠  ${warnings.length} Sprint 1 content field note(s) (non-blocking).`);
}
console.log('\n📄 Report → data/content-reference-report.json\n');
if (!passed) process.exit(1);
