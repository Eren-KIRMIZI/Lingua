#!/usr/bin/env node
/**
 * Shared builders for the research-backed curriculum expansion.
 *
 * Every tuple is expanded into the exact lesson shape the dataset validators
 * require. Word connections are filtered against real vocabulary surface forms
 * so the generated lessons never introduce dangling references.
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

const SAFE = ['time', 'work', 'people', 'problem', 'question', 'result'];

export function resolveWords(candidates) {
  const out = [];
  for (const candidate of [...candidates, ...SAFE]) {
    if (out.length >= 3) break;
    if (!resolveSurfaceForm(candidate, vocabForms)) continue;
    if (!out.includes(candidate)) out.push(candidate);
  }
  if (out.length < 3) throw new Error(`Cannot resolve word connections: ${JSON.stringify(candidates)}`);
  return out;
}

/** Grammar tuple: id, cat, level, title, titleTr, summaryTr, formula, rules,
 *  examples, mistakes, words, quiz, objectives, functions */
export function g([
  id, category, level, title, titleTr, summaryTr, formula,
  rules, examples, mistakes, words, quiz,
  objectiveTr, objectiveEn, functionTr, functionEn,
]) {
  return {
    id,
    category,
    level,
    title,
    titleTr,
    summaryTr,
    formula,
    rulesTr: rules,
    examples: examples.map(([en, tr, highlight, explanationTr]) => ({ en, tr, highlight, explanationTr })),
    commonMistakes: mistakes.map(([wrong, right, whyTr]) => ({ wrong, right, whyTr })),
    wordConnections: resolveWords(words),
    quiz: quiz.map(([prompt, options, answerIndex, explanationTr]) => ({ prompt, options, answerIndex, explanationTr })),
    learningObjectiveTr: objectiveTr,
    learningObjectiveEn: objectiveEn,
    communicativeFunctionTr: functionTr,
    communicativeFunctionEn: functionEn,
  };
}

/** Speaking tuple: id, cat, level, title, titleTr, contextTr, phrases,
 *  dialogue, focus, prompts, objectives, functions */
export function s([
  id, category, level, title, titleTr, contextTr,
  phrases, dialogue, focus, prompts,
  objectiveTr, objectiveEn, functionTr, functionEn,
]) {
  const [pattern, ipa, tipTr, focusWords] = focus;
  return {
    id,
    category,
    level,
    title,
    titleTr,
    contextTr,
    keyPhrases: phrases.map(([en, tr, phonetic, register, phraseTip]) => ({
      en, tr, phonetic, register, tipTr: phraseTip ?? null,
    })),
    dialogue: dialogue.map(([speaker, role, en, tr, noteTr]) => ({ speaker, role, en, tr, noteTr: noteTr ?? null })),
    pronunciationFocus: { pattern, ipa, tipTr, words: focusWords },
    practicePrompts: prompts.map(([promptTr, sampleAnswerEn, sampleAnswerTr]) => ({
      promptTr, sampleAnswerEn, sampleAnswerTr,
    })),
    learningObjectiveTr: objectiveTr,
    learningObjectiveEn: objectiveEn,
    communicativeFunctionTr: functionTr,
    communicativeFunctionEn: functionEn,
  };
}
