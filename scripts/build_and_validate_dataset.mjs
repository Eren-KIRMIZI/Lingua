#!/usr/bin/env node
/**
 * Lingua Multi-Dataset Validator v4
 * Enforces Lingua Dataset Standard v1.0 across ALL 7 split A1–C2 paths:
 *   1. public/datasets/vocab/{index,a1..c2}.json
 *   2. public/datasets/grammar/{index,a1..c2}.json
 *   3. public/datasets/speaking/{index,a1..c2}.json
 *   4. public/datasets/mistakes/{index,a1..c2}.json
 *   5. public/datasets/reading/{index,a1..c2}.json (+ cross-reference checks)
 *   6. public/datasets/writing/{index,a1..c2}.json
 *   7. public/datasets/listening/{index,a1..c2}.json
 *
 * Scope note: the editorial themes/ and cando/ datasets are NOT part of this
 * 7-module schema check. They are validated by scripts/validate_p9_datasets.mjs.
 *
 * Usage:
 *   node scripts/build_and_validate_dataset.mjs
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { foldEnglish, resolveSurfaceForm } from './lib/lookup_mirror.mjs';

const __dir = dirname(fileURLToPath(import.meta.url));
const root = join(__dir, '..');
const datasetsDir = join(root, 'public', 'datasets');

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LEVEL_KEYS = LEVELS.map((l) => l.toLowerCase());

const VALID_POS = [
  'noun', 'verb', 'adjective', 'adverb', 'preposition',
  'pronoun', 'conjunction', 'determiner', 'interjection',
  'phrasal', 'phrase', 'other',
];
const VALID_DOMAINS = ['general', 'work', 'academic', 'tech', 'travel'];
const VALID_REGISTERS = ['daily', 'formal', 'academic', 'technical'];
const VALID_SENSE_TYPES = ['primary', 'secondary', 'figurative'];
const VALID_FREQUENCY_BANDS = ['top1k', 'top2k', 'top3k', 'top5k', 'top10k', 'extended'];
const VALID_FAMILY_ROLES = ['root', 'inflection', 'derivation', 'compound', 'phrase'];
const VALID_USAGE_GOALS = ['productive', 'receptive'];

const VALID_GRAMMAR_CATS = [
  'nounsArticles', 'pronounsDeterminers', 'verbsAuxiliaries', 'tenses',
  'modals', 'adjectivesAdverbs', 'prepositions', 'sentenceForms',
  'conditionals', 'passiveCausative', 'reportedSpeech', 'complexStructures',
];

const VALID_SPEAKING_CATS = [
  'introductions', 'dailySituations', 'travelHousing', 'healthOfficial',
  'workInterviews', 'meetingsDebate', 'techEngineering', 'fluencyPronunciation',
  'interactionStrategies', 'mediation', 'onlineInteraction',
];

const VALID_MISTAKE_CATS = [
  'grammar', 'vocabulary', 'collocation', 'spelling', 'preposition', 'tense',
];

const VALID_WRITING_CATS = ['personal', 'everyday', 'workplace', 'academic', 'creative', 'digital'];
const VALID_LISTENING_CATS = ['daily', 'travel', 'workplace', 'academic', 'media', 'service'];
const VALID_OBJECTIVE_FIELDS = [
  'learningObjectiveTr', 'learningObjectiveEn',
  'communicativeFunctionTr', 'communicativeFunctionEn',
];

const LEVEL_MIN = { A1: 50, A2: 80, B1: 100, B2: 120, C1: 60, C2: 20 };

const errors = [];
const warnings = [];
const info = [];

const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

// Shared generation-time mirror of src/core/wordLookup.ts. Keeping this in
// one place prevents validator/runtime lookup drift.
const vocabSurfaceForms = new Set();
function addVocabForm(form) {
  if (typeof form !== 'string') return;
  const key = foldEnglish(form);
  if (key) vocabSurfaceForms.add(key);
}

function resolveFocusWord(raw) {
  return resolveSurfaceForm(raw, vocabSurfaceForms);
}

function readJson(relPath) {
  const full = join(datasetsDir, relPath);
  if (!existsSync(full)) {
    err(`Missing required dataset file: public/datasets/${relPath}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(full, 'utf8'));
  } catch (e) {
    err(`Invalid JSON in public/datasets/${relPath}: ${e.message}`);
    return null;
  }
}

// ── 1. Validate Vocabulary (vocab/index.json + vocab/a1..c2.json) ────────────
const vocabIndex = readJson('vocab/index.json');
if (!vocabIndex?.id || !Number.isFinite(vocabIndex?.version)) {
  err('vocab/index.json: "id" and numeric "version" are required for pack installation');
}
const seenWordKeys = new Map();
const seenWordIds = new Set();
const vocabLevelCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };

for (const lk of LEVEL_KEYS) {
  const expectedLevel = lk.toUpperCase();
  const shard = readJson(`vocab/${lk}.json`);
  if (!shard) continue;

  if (shard.level !== expectedLevel) {
    err(`vocab/${lk}.json: top-level "level" must be "${expectedLevel}", got "${shard.level}"`);
  }
  if (!Array.isArray(shard.words)) {
    err(`vocab/${lk}.json: "words" must be an array`);
    continue;
  }

  shard.words.forEach((w, i) => {
    const loc = `vocab/${lk}.json[${i}] "${w.word ?? '?'}"`;

    if (!w.id || typeof w.id !== 'string') err(`${loc}: missing "id"`);
    else if (seenWordIds.has(w.id)) err(`${loc}: duplicate id "${w.id}"`);
    else seenWordIds.add(w.id);

    addVocabForm(w.word);
    const g = w.grammar ?? {};
    for (const form of [
      g.verb?.base, g.verb?.thirdPerson, g.verb?.pastSimple, g.verb?.pastParticiple, g.verb?.gerund,
      g.noun?.plural, g.adjective?.comparative, g.adjective?.superlative,
    ]) addVocabForm(form);
    for (const rel of w.relatedWords ?? []) {
      if (foldEnglish(rel) === foldEnglish(w.word)) addVocabForm(rel);
    }

    if (!w.word || typeof w.word !== 'string') err(`${loc}: missing "word"`);
    else {
      const key = `${w.word.toLowerCase().trim()}|${w.partOfSpeech}`;
      if (seenWordKeys.has(key)) err(`${loc}: duplicate word+POS "${key}" (first in ${seenWordKeys.get(key)})`);
      else seenWordKeys.set(key, `vocab/${lk}.json`);
    }

    if (w.level !== expectedLevel) {
      err(`${loc}: level is "${w.level}" inside vocab/${lk}.json (must be "${expectedLevel}")`);
    } else {
      vocabLevelCounts[expectedLevel]++;
    }

    if (!w.phonetic || typeof w.phonetic !== 'string' || !w.phonetic.startsWith('/') || !w.phonetic.endsWith('/')) {
      err(`${loc}: "phonetic" must be IPA wrapped in /.../`);
    }
    if (!VALID_POS.includes(w.partOfSpeech)) err(`${loc}: invalid partOfSpeech "${w.partOfSpeech}"`);
    if (!VALID_DOMAINS.includes(w.domain)) err(`${loc}: invalid or missing domain "${w.domain}"`);

    // meanings
    if (!Array.isArray(w.meanings) || w.meanings.length === 0) {
      err(`${loc}: "meanings" must be non-empty array`);
    } else {
      if (w.meanings[0].senseType !== 'primary') {
        err(`${loc}: meanings[0].senseType must be "primary"`);
      }
      w.meanings.forEach((m, mi) => {
        const mloc = `${loc}.meanings[${mi}]`;
        if (!m.id) err(`${mloc}: missing "id"`);
        if (!VALID_SENSE_TYPES.includes(m.senseType)) err(`${mloc}: invalid senseType "${m.senseType}"`);
        if (!m.tr || typeof m.tr !== 'string') err(`${mloc}: missing "tr"`);
        if (!m.en || typeof m.en !== 'string') err(`${mloc}: missing "en"`);
        if (!VALID_REGISTERS.includes(m.register)) err(`${mloc}: invalid register "${m.register}"`);
        if (!('context' in m)) err(`${mloc}: missing "context" key (string or null)`);
      });
    }

    // examples (>= 2)
    if (!Array.isArray(w.examples) || w.examples.length < 2) {
      err(`${loc}: "examples" must have at least 2 sentences (has ${w.examples?.length ?? 0})`);
    } else {
      w.examples.forEach((e, ei) => {
        const eloc = `${loc}.examples[${ei}]`;
        if (!e.id) err(`${eloc}: missing "id"`);
        if (!e.en || typeof e.en !== 'string') err(`${eloc}: missing "en"`);
        if (!e.tr || typeof e.tr !== 'string') err(`${eloc}: missing "tr"`);
        if (!VALID_REGISTERS.includes(e.register)) err(`${eloc}: invalid register "${e.register}"`);
        if (!e.highlight || typeof e.highlight !== 'string') err(`${eloc}: missing "highlight"`);
      });
    }

    if (!Array.isArray(w.synonyms)) err(`${loc}: "synonyms" must be array`);
    if (!Array.isArray(w.antonyms)) err(`${loc}: "antonyms" must be array`);
    if (!Array.isArray(w.collocations) || w.collocations.length < 2) {
      err(`${loc}: "collocations" must have at least 2 items`);
    }
    if (!Array.isArray(w.relatedWords)) err(`${loc}: "relatedWords" must be array`);
    if (!Array.isArray(w.tags) || w.tags.length === 0) err(`${loc}: "tags" must be non-empty array`);

    // Optional v1.0-compatible metadata (validated when present)
    if (w.frequencyBand !== undefined && !VALID_FREQUENCY_BANDS.includes(w.frequencyBand)) {
      err(`${loc}: invalid frequencyBand "${w.frequencyBand}"`);
    }
    if (w.usageGoal !== undefined && !VALID_USAGE_GOALS.includes(w.usageGoal)) {
      err(`${loc}: invalid usageGoal "${w.usageGoal}"`);
    }
    if (w.wordFamily !== undefined) {
      const family = w.wordFamily;
      if (!family || typeof family !== 'object' || Array.isArray(family)) {
        err(`${loc}: "wordFamily" must be an object`);
      } else {
        if (!family.id || typeof family.id !== 'string') err(`${loc}: wordFamily.id must be a string`);
        if (!family.root || typeof family.root !== 'string') err(`${loc}: wordFamily.root must be a string`);
        if (!VALID_FAMILY_ROLES.includes(family.role)) err(`${loc}: invalid wordFamily.role "${family.role}"`);
        if (family.members !== undefined && !Array.isArray(family.members)) {
          err(`${loc}: wordFamily.members must be an array`);
        }
      }
    }

    // grammar
    if (!w.grammar || typeof w.grammar !== 'object') {
      err(`${loc}: missing "grammar" object`);
    } else {
      const pos = w.partOfSpeech;
      if (pos === 'noun') {
        if (!w.grammar.noun || typeof w.grammar.noun.countable !== 'boolean' || typeof w.grammar.noun.plural !== 'string') {
          err(`${loc}: grammar.noun must define plural (string) and countable (boolean)`);
        }
      } else if (pos === 'verb' || pos === 'phrasal') {
        const v = w.grammar.verb;
        if (!v || !v.base || !v.thirdPerson || !v.pastSimple || !v.pastParticiple || !v.gerund) {
          err(`${loc}: grammar.verb must define base, thirdPerson, pastSimple, pastParticiple, gerund`);
        }
      } else if (pos === 'adjective') {
        if (!w.grammar.adjective || !w.grammar.adjective.comparative || !w.grammar.adjective.superlative) {
          err(`${loc}: grammar.adjective must define comparative and superlative`);
        }
      } else if (pos === 'adverb') {
        if (!w.grammar.adverb || !w.grammar.adverb.position) {
          err(`${loc}: grammar.adverb must define position`);
        }
      } else if (!w.grammar.other || !w.grammar.other.patternTr) {
        err(`${loc}: grammar.other.patternTr required for ${pos}`);
      }
    }

    // usageNotes
    if (!w.usageNotes || typeof w.usageNotes !== 'object') {
      err(`${loc}: missing "usageNotes" object`);
    } else {
      for (const k of ['turkishTrap', 'falseFriend', 'registerNote']) {
        if (!(k in w.usageNotes)) err(`${loc}: usageNotes missing "${k}" key (string or null)`);
      }
    }
  });
}

if (vocabIndex?.collections) {
  vocabIndex.collections.forEach((c, i) => {
    if (!c.id || !c.name) err(`vocab/index.json collections[${i}]: missing id/name`);
    for (const wid of c.wordIds ?? []) {
      if (!seenWordIds.has(wid)) err(`vocab/index.json collections[${i}] "${c.id}": unknown wordId "${wid}"`);
    }
  });
}

// ── 2. Validate Grammar (grammar/index.json + grammar/a1..c2.json) ───────────
readJson('grammar/index.json');
const seenGrammarIds = new Set();
const grammarLevelCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };

for (const lk of LEVEL_KEYS) {
  const expectedLevel = lk.toUpperCase();
  const shard = readJson(`grammar/${lk}.json`);
  if (!shard) continue;

  if (shard.level !== expectedLevel) {
    err(`grammar/${lk}.json: top-level "level" must be "${expectedLevel}"`);
  }
  if (!Array.isArray(shard.lessons)) {
    err(`grammar/${lk}.json: "lessons" must be an array`);
    continue;
  }

  shard.lessons.forEach((l, i) => {
    const loc = `grammar/${lk}.json[${i}] "${l.id ?? '?'}"`;
    if (!l.id) err(`${loc}: missing "id"`);
    else if (seenGrammarIds.has(l.id)) err(`${loc}: duplicate id`);
    else seenGrammarIds.add(l.id);

    if (l.level !== expectedLevel) err(`${loc}: level "${l.level}" does not match ${expectedLevel}`);
    else grammarLevelCounts[expectedLevel]++;

    if (!VALID_GRAMMAR_CATS.includes(l.category)) err(`${loc}: invalid category "${l.category}"`);
    if (!l.title || !l.titleTr || !l.summaryTr || !l.formula) err(`${loc}: missing title/titleTr/summaryTr/formula`);
    if (!Array.isArray(l.rulesTr) || l.rulesTr.length < 3) err(`${loc}: rulesTr must have >= 3 items`);

    if (!Array.isArray(l.examples) || l.examples.length < 3) {
      err(`${loc}: examples must have >= 3 items`);
    } else {
      l.examples.forEach((e, ei) => {
        if (!e.en || !e.tr || !e.highlight || !e.explanationTr) {
          err(`${loc}.examples[${ei}]: must define en, tr, highlight, explanationTr`);
        }
      });
    }

    if (!Array.isArray(l.commonMistakes) || l.commonMistakes.length < 2) {
      err(`${loc}: commonMistakes must have >= 2 items`);
    } else {
      l.commonMistakes.forEach((m, mi) => {
        if (!m.wrong || !m.right || !m.whyTr) err(`${loc}.commonMistakes[${mi}]: must define wrong, right, whyTr`);
      });
    }

    if (!Array.isArray(l.wordConnections) || l.wordConnections.length < 3) {
      err(`${loc}: wordConnections must have >= 3 items`);
    }

    if (!Array.isArray(l.quiz) || l.quiz.length < 2) {
      err(`${loc}: quiz must have >= 2 questions`);
    } else {
      l.quiz.forEach((q, qi) => {
        if (!q.prompt || !Array.isArray(q.options) || q.options.length !== 4) err(`${loc}.quiz[${qi}]: need prompt + 4 options`);
        if (typeof q.answerIndex !== 'number' || q.answerIndex < 0 || q.answerIndex >= 4) err(`${loc}.quiz[${qi}]: invalid answerIndex`);
        if (!q.explanationTr) err(`${loc}.quiz[${qi}]: missing explanationTr`);
      });
    }
  });
}

// ── 3. Validate Speaking (speaking/index.json + speaking/a1..c2.json) ────────
readJson('speaking/index.json');
const seenSpeakingIds = new Set();
const speakingLevelCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };

for (const lk of LEVEL_KEYS) {
  const expectedLevel = lk.toUpperCase();
  const shard = readJson(`speaking/${lk}.json`);
  if (!shard) continue;

  if (shard.level !== expectedLevel) {
    err(`speaking/${lk}.json: top-level "level" must be "${expectedLevel}"`);
  }
  if (!Array.isArray(shard.lessons)) {
    err(`speaking/${lk}.json: "lessons" must be an array`);
    continue;
  }

  shard.lessons.forEach((l, i) => {
    const loc = `speaking/${lk}.json[${i}] "${l.id ?? '?'}"`;
    if (!l.id) err(`${loc}: missing "id"`);
    else if (seenSpeakingIds.has(l.id)) err(`${loc}: duplicate id`);
    else seenSpeakingIds.add(l.id);

    if (l.level !== expectedLevel) err(`${loc}: level "${l.level}" does not match ${expectedLevel}`);
    else speakingLevelCounts[expectedLevel]++;

    if (!VALID_SPEAKING_CATS.includes(l.category)) err(`${loc}: invalid category "${l.category}"`);
    if (!l.title || !l.titleTr || !l.contextTr) err(`${loc}: missing title/titleTr/contextTr`);

    if (!Array.isArray(l.keyPhrases) || l.keyPhrases.length < 4) {
      err(`${loc}: keyPhrases must have >= 4 items`);
    } else {
      l.keyPhrases.forEach((kp, ki) => {
        if (!kp.en || !kp.tr || !kp.phonetic || !VALID_REGISTERS.includes(kp.register) || !('tipTr' in kp)) {
          err(`${loc}.keyPhrases[${ki}]: must define en, tr, phonetic, register, tipTr`);
        }
      });
    }

    if (!Array.isArray(l.dialogue) || l.dialogue.length < 4) {
      err(`${loc}: dialogue must have >= 4 turns`);
    } else {
      let hasSelf = false;
      l.dialogue.forEach((d, di) => {
        if (!d.speaker || (d.role !== 'self' && d.role !== 'partner') || !d.en || !d.tr || !('noteTr' in d)) {
          err(`${loc}.dialogue[${di}]: must define speaker, role (self|partner), en, tr, noteTr`);
        }
        if (d.role === 'self') hasSelf = true;
      });
      if (!hasSelf) err(`${loc}: dialogue must include at least one "self" turn`);
    }

    if (!l.pronunciationFocus || !l.pronunciationFocus.pattern || !l.pronunciationFocus.ipa || !l.pronunciationFocus.tipTr || !Array.isArray(l.pronunciationFocus.words) || l.pronunciationFocus.words.length < 4) {
      err(`${loc}: pronunciationFocus incomplete`);
    }

    if (!Array.isArray(l.practicePrompts) || l.practicePrompts.length < 2) {
      err(`${loc}: practicePrompts must have >= 2 prompts`);
    } else {
      l.practicePrompts.forEach((p, pi) => {
        if (!p.promptTr || !p.sampleAnswerEn || !p.sampleAnswerTr) {
          err(`${loc}.practicePrompts[${pi}]: must define promptTr, sampleAnswerEn, sampleAnswerTr`);
        }
      });
    }
  });
}

// ── 4. Validate Mistakes (mistakes/index.json + mistakes/a1..c2.json) ────────
readJson('mistakes/index.json');
const seenMistakeIds = new Set();
const mistakeLevelCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };

for (const lk of LEVEL_KEYS) {
  const expectedLevel = lk.toUpperCase();
  const shard = readJson(`mistakes/${lk}.json`);
  if (!shard) continue;

  if (shard.level !== expectedLevel) {
    err(`mistakes/${lk}.json: top-level "level" must be "${expectedLevel}"`);
  }
  if (!Array.isArray(shard.mistakes)) {
    err(`mistakes/${lk}.json: "mistakes" must be an array`);
    continue;
  }

  shard.mistakes.forEach((m, i) => {
    const loc = `mistakes/${lk}.json[${i}] "${m.id ?? '?'}"`;
    if (!m.id) err(`${loc}: missing "id"`);
    else if (seenMistakeIds.has(m.id)) err(`${loc}: duplicate id`);
    else seenMistakeIds.add(m.id);

    if (m.level !== expectedLevel) err(`${loc}: level "${m.level}" does not match ${expectedLevel}`);
    else mistakeLevelCounts[expectedLevel]++;

    if (!VALID_MISTAKE_CATS.includes(m.category)) err(`${loc}: invalid category "${m.category}"`);
    if (!m.userText || !m.correction || !m.turkishEquivalent || !m.explanationTr) {
      err(`${loc}: must define userText, correction, turkishEquivalent, explanationTr`);
    }
  });
}

// ── 5. Validate Reading (reading/index.json + reading/a1..c2.json) ──────────
readJson('reading/index.json');
const seenReadingIds = new Set();
const pendingNextReads = [];
const readingLevelCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };

for (const lk of LEVEL_KEYS) {
  const expectedLevel = lk.toUpperCase();
  const shard = readJson(`reading/${lk}.json`);
  if (!shard) continue;
  if (shard.level !== expectedLevel) err(`reading/${lk}.json: top-level "level" must be "${expectedLevel}"`);
  if (!Array.isArray(shard.texts)) {
    err(`reading/${lk}.json: "texts" must be an array`);
    continue;
  }
  shard.texts.forEach((tx, i) => {
    const loc = `reading/${lk}.json[${i}] "${tx.id ?? '?'}"`;
    if (!tx.id) err(`${loc}: missing "id"`);
    else if (seenReadingIds.has(tx.id)) err(`${loc}: duplicate id "${tx.id}"`);
    else seenReadingIds.add(tx.id);
    if (tx.level !== expectedLevel) err(`${loc}: level "${tx.level}" does not match ${expectedLevel}`);
    else readingLevelCounts[expectedLevel]++;
    if (!tx.title || !tx.titleTr || !tx.topic) err(`${loc}: missing title/titleTr/topic`);
    if (!Array.isArray(tx.paragraphs) || tx.paragraphs.length === 0) err(`${loc}: paragraphs must be non-empty`);
    if (!Array.isArray(tx.translations) || tx.translations.length !== tx.paragraphs?.length) {
      err(`${loc}: translations must have one entry per paragraph`);
    }
    if (!Array.isArray(tx.focusWords) || tx.focusWords.length === 0) err(`${loc}: focusWords must be non-empty`);
    for (const fw of tx.focusWords ?? []) {
      if (!resolveFocusWord(fw)) err(`${loc}: focusWord "${fw}" cannot be resolved to any vocabulary word`);
    }
    if (!Array.isArray(tx.focusGrammar)) err(`${loc}: focusGrammar must be an array`);
    for (const gid of tx.focusGrammar ?? []) {
      if (!seenGrammarIds.has(gid)) err(`${loc}: focusGrammar "${gid}" does not exist in grammar dataset`);
    }
    const levelIndex = LEVELS.indexOf(tx.level);
    if (levelIndex >= 0 && levelIndex < LEVELS.length - 1) {
      pendingNextReads.push({ loc, nextId: `read-${LEVELS[levelIndex + 1].toLowerCase()}-01` });
    }
    if (!Array.isArray(tx.questions) || tx.questions.length < 2) {
      err(`${loc}: questions must have >= 2 items`);
    } else {
      tx.questions.forEach((q, qi) => {
        const qloc = `${loc}.questions[${qi}]`;
        if (!q.id || !q.promptTr || !q.explanationTr) err(`${qloc}: missing id/promptTr/explanationTr`);
        if (!Array.isArray(q.optionsTr) || q.optionsTr.length < 2) err(`${qloc}: optionsTr must have >= 2 items`);
        if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex >= q.optionsTr.length) {
          err(`${qloc}: answerIndex out of range`);
        }
      });
    }
  });
}

for (const { loc, nextId } of pendingNextReads) {
  if (!seenReadingIds.has(nextId)) err(`${loc}: next-level text "${nextId}" does not exist`);
}

// ── 6. Validate Writing (writing/index.json + writing/a1..c2.json) ───────────
readJson('writing/index.json');
const seenWritingIds = new Set();
const writingLevelCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };

for (const lk of LEVEL_KEYS) {
  const expectedLevel = lk.toUpperCase();
  const shard = readJson(`writing/${lk}.json`);
  if (!shard) continue;
  if (shard.level !== expectedLevel) err(`writing/${lk}.json: top-level "level" must be "${expectedLevel}"`);
  if (!Array.isArray(shard.tasks)) {
    err(`writing/${lk}.json: "tasks" must be an array`);
    continue;
  }
  shard.tasks.forEach((task, i) => {
    const loc = `writing/${lk}.json[${i}] "${task.id ?? '?'}"`;
    if (!task.id) err(`${loc}: missing "id"`);
    else if (seenWritingIds.has(task.id)) err(`${loc}: duplicate id`);
    else seenWritingIds.add(task.id);
    if (task.level !== expectedLevel) err(`${loc}: level "${task.level}" does not match ${expectedLevel}`);
    else writingLevelCounts[expectedLevel]++;
    if (!VALID_WRITING_CATS.includes(task.category)) err(`${loc}: invalid category "${task.category}"`);
    for (const field of ['title', 'titleTr', 'topic', 'promptTr', 'modelAnswerEn', 'modelAnswerTr']) {
      if (typeof task[field] !== 'string' || !task[field].trim()) err(`${loc}: missing or empty "${field}"`);
    }
    for (const field of ['structureTr', 'checklistTr', 'focusWords']) {
      if (!Array.isArray(task[field]) || task[field].length < 3) err(`${loc}: "${field}" must have >= 3 items`);
      else task[field].forEach((value, vi) => {
        if (typeof value !== 'string' || !value.trim()) err(`${loc}.${field}[${vi}]: must be non-empty text`);
      });
    }
    if (!Number.isInteger(task.targetWords) || task.targetWords <= 0) err(`${loc}: targetWords must be a positive integer`);
    for (const fw of task.focusWords ?? []) {
      if (typeof fw === 'string' && fw.trim() && !resolveFocusWord(fw)) err(`${loc}: focusWord "${fw}" cannot be resolved`);
    }
    if (!Array.isArray(task.focusGrammar) || task.focusGrammar.length < 1) {
      err(`${loc}: focusGrammar must reference at least one grammar lesson`);
    }
    for (const gid of task.focusGrammar ?? []) {
      if (!seenGrammarIds.has(gid)) err(`${loc}: focusGrammar "${gid}" does not exist in grammar dataset`);
    }
    for (const field of VALID_OBJECTIVE_FIELDS) {
      if (typeof task[field] !== 'string' || !task[field].trim()) err(`${loc}: missing or empty "${field}"`);
    }
  });
}

// ── 7. Validate Listening (listening/index.json + listening/a1..c2.json) ─────
readJson('listening/index.json');
const seenListeningIds = new Set();
const listeningLevelCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };

for (const lk of LEVEL_KEYS) {
  const expectedLevel = lk.toUpperCase();
  const shard = readJson(`listening/${lk}.json`);
  if (!shard) continue;
  if (shard.level !== expectedLevel) err(`listening/${lk}.json: top-level "level" must be "${expectedLevel}"`);
  if (!Array.isArray(shard.items)) {
    err(`listening/${lk}.json: "items" must be an array`);
    continue;
  }
  shard.items.forEach((item, i) => {
    const loc = `listening/${lk}.json[${i}] "${item.id ?? '?'}"`;
    if (!item.id) err(`${loc}: missing "id"`);
    else if (seenListeningIds.has(item.id)) err(`${loc}: duplicate id`);
    else seenListeningIds.add(item.id);
    if (item.level !== expectedLevel) err(`${loc}: level "${item.level}" does not match ${expectedLevel}`);
    else listeningLevelCounts[expectedLevel]++;
    if (!VALID_LISTENING_CATS.includes(item.category)) err(`${loc}: invalid category "${item.category}"`);
    for (const field of ['title', 'titleTr', 'topic', 'transcript', 'transcriptTr']) {
      if (typeof item[field] !== 'string' || !item[field].trim()) err(`${loc}: missing or empty "${field}"`);
    }
    if (!Array.isArray(item.focusWords) || item.focusWords.length < 3) err(`${loc}: focusWords must have >= 3 items`);
    for (const fw of item.focusWords ?? []) {
      if (typeof fw === 'string' && fw.trim() && !resolveFocusWord(fw)) err(`${loc}: focusWord "${fw}" cannot be resolved`);
    }
    if (!Array.isArray(item.questions) || item.questions.length !== 2) {
      err(`${loc}: questions must have exactly 2 items`);
    } else {
      item.questions.forEach((q, qi) => {
        const qloc = `${loc}.questions[${qi}]`;
        if (!q.id || typeof q.promptTr !== 'string' || !q.promptTr.trim() || typeof q.explanationTr !== 'string' || !q.explanationTr.trim()) {
          err(`${qloc}: missing id/promptTr/explanationTr`);
        }
        if (!Array.isArray(q.optionsTr) || q.optionsTr.length !== 3 || q.optionsTr.some((o) => typeof o !== 'string' || !o.trim())) {
          err(`${qloc}: optionsTr must have 3 non-empty items`);
        }
        if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex >= (q.optionsTr?.length ?? 0)) {
          err(`${qloc}: answerIndex out of range`);
        }
      });
    }
    for (const field of VALID_OBJECTIVE_FIELDS) {
      if (typeof item[field] !== 'string' || !item[field].trim()) err(`${loc}: missing or empty "${field}"`);
    }
  });
}

// ── Summary & Volume Warnings ────────────────────────────────────────────────
const totalVocab = Object.values(vocabLevelCounts).reduce((a, b) => a + b, 0);
const totalGrammar = Object.values(grammarLevelCounts).reduce((a, b) => a + b, 0);
const totalSpeaking = Object.values(speakingLevelCounts).reduce((a, b) => a + b, 0);
const totalMistakes = Object.values(mistakeLevelCounts).reduce((a, b) => a + b, 0);
const totalReading = Object.values(readingLevelCounts).reduce((a, b) => a + b, 0);
const totalWriting = Object.values(writingLevelCounts).reduce((a, b) => a + b, 0);
const totalListening = Object.values(listeningLevelCounts).reduce((a, b) => a + b, 0);

info.push(`Vocabulary : ${totalVocab} words across A1–C2 (${vocabIndex?.collections?.length ?? 0} collections)`);
info.push(`Grammar    : ${totalGrammar} lessons across A1–C2`);
info.push(`Speaking   : ${totalSpeaking} modules across A1–C2`);
info.push(`Mistakes   : ${totalMistakes} entries across A1–C2`);
info.push(`Reading    : ${totalReading} graded texts across A1–C2`);
info.push(`Writing    : ${totalWriting} tasks across A1–C2`);
info.push(`Listening  : ${totalListening} items across A1–C2 (device TTS, no audio files)\n`);
info.push(`Level Breakdown (Vocab / Grammar / Speaking / Mistakes / Reading / Writing / Listening):`);

LEVELS.forEach((lvl) => {
  const vc = vocabLevelCounts[lvl];
  const min = LEVEL_MIN[lvl];
  const status = vc >= min ? '✓' : `target ${min} (need ${min - vc})`;
  info.push(
    `  ${lvl}: vocab=${String(vc).padStart(3)}  grammar=${String(grammarLevelCounts[lvl]).padStart(2)}  speaking=${String(speakingLevelCounts[lvl]).padStart(2)}  mistakes=${String(mistakeLevelCounts[lvl]).padStart(2)}  reading=${String(readingLevelCounts[lvl]).padStart(2)}  writing=${String(writingLevelCounts[lvl]).padStart(2)}  listening=${String(listeningLevelCounts[lvl]).padStart(2)}  | ${status}`,
  );
  if (vc < min) warn(`Vocab ${lvl}: ${vc} words (content target minimum: ${min})`);
});

const passed = errors.length === 0;
const report = {
  timestamp: new Date().toISOString(),
  schemaVersion: '1.0',
  layout: 'split-by-cefr-level',
  passed,
  checks: [
    'vocab: index + A1–C2 shards',
    'grammar: index + A1–C2 shards',
    'speaking: index + A1–C2 shards',
    'mistakes: index + A1–C2 shards',
    'reading: index + A1–C2 shards + cross-references',
    'writing: index + A1–C2 shards',
    'listening: index + A1–C2 shards',
  ],
  coverageNote: 'themes and cando are validated by scripts/validate_p9_datasets.mjs, not by this 7-module schema check',
  summary: {
    vocab: { total: totalVocab, byLevel: vocabLevelCounts },
    grammar: { total: totalGrammar, byLevel: grammarLevelCounts },
    speaking: { total: totalSpeaking, byLevel: speakingLevelCounts },
    mistakes: { total: totalMistakes, byLevel: mistakeLevelCounts },
    reading: { total: totalReading, byLevel: readingLevelCounts },
    writing: { total: totalWriting, byLevel: writingLevelCounts },
    listening: { total: totalListening, byLevel: listeningLevelCounts },
  },
  errorCount: errors.length,
  warningCount: warnings.length,
  errors,
  warnings,
};

console.log('\n📚 Lingua Multi-Dataset Validator v4 (A1–C2 Split Architecture)\n');
console.log(info.join('\n'));
console.log('');

if (errors.length > 0) {
  console.log(`❌ ${errors.length} schema error(s):`);
  errors.slice(0, 30).forEach((e) => console.log(`   • ${e}`));
  if (errors.length > 30) console.log(`   ... and ${errors.length - 30} more (see report)`);
} else {
  console.log('✅ 0 schema errors across ALL 7 A1–C2 paths (Vocab, Grammar, Speaking, Mistakes, Reading, Writing, Listening)!');
  console.log('   (themes and cando are validated separately by scripts/validate_p9_datasets.mjs)');
}

if (warnings.length > 0) {
  console.log(`\n⚠  ${warnings.length} volume target note(s):`);
  warnings.forEach((w) => console.log(`   • ${w}`));
}

const dataDir = join(root, 'data');
if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
const reportPath = join(dataDir, 'validation-report.json');
writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
console.log(`\n📄 Report → ${reportPath}\n`);

if (!passed) process.exit(1);
