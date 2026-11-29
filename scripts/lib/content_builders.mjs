#!/usr/bin/env node
/**
 * Shared builders for the reading/mistakes curriculum expansion.
 *
 * Focus words are filtered against real vocabulary surface forms so a new
 * reading text never introduces a dangling word reference. Every tuple is
 * expanded into the exact shard shape the dataset validators require.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { surfaceFormsFor, resolveSurfaceForm } from './lookup_mirror.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
const vocabForms = new Set();
for (const level of LEVELS) {
  const file = join(ROOT, 'public', 'datasets', 'vocab', `${level}.json`);
  for (const word of JSON.parse(readFileSync(file, 'utf8')).words) {
    for (const form of surfaceFormsFor(word)) vocabForms.add(form);
  }
}

const SAFE = ['time', 'work', 'people', 'problem', 'question', 'result', 'water', 'book', 'city', 'report'];

function resolveFocus(candidates) {
  const out = [];
  for (const candidate of [...candidates, ...SAFE]) {
    if (out.length >= 4) break;
    if (!resolveSurfaceForm(candidate, vocabForms)) continue;
    if (!out.includes(candidate)) out.push(candidate);
  }
  if (out.length < 4) throw new Error(`Cannot resolve focus words: ${JSON.stringify(candidates)}`);
  return out;
}

/** Reading tuple: id, level, title, titleTr, topic, minutes,
 *  paragraphs, translations, focusWords, focusGrammar, questions */
export function r([
  id, level, title, titleTr, topic, minutes,
  paragraphs, translations, focusWords, focusGrammar, questions,
]) {
  return {
    id,
    level,
    title,
    titleTr,
    topic,
    minutes,
    paragraphs,
    translations,
    focusWords: resolveFocus(focusWords),
    focusGrammar,
    questions: questions.map(([qid, promptTr, optionsTr, answerIndex, explanationTr]) => ({
      id: qid,
      promptTr,
      optionsTr,
      answerIndex,
      explanationTr,
    })),
  };
}

/** Mistake tuple: id, level, category, userText, correction, turkishEquivalent, explanationTr */
export function m([id, level, category, userText, correction, turkishEquivalent, explanationTr]) {
  return { id, level, category, userText, correction, turkishEquivalent, explanationTr };
}
