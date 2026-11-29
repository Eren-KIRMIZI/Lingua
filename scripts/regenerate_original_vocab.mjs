#!/usr/bin/env node
/**
 * Rewrites every vocabulary definition, example and collocation with original
 * Lingua-authored text. Headword, id, level, POS, phonetic, grammar, Turkish
 * gloss and structural metadata are preserved so that placement quizzes,
 * backups and cross-references keep working.
 *
 * No third-party source text survives in the pack after this runs.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VOCAB = join(ROOT, 'public', 'datasets', 'vocab');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
const POS_LABEL = {
  noun: 'noun', verb: 'verb', adjective: 'adjective', adverb: 'adverb',
  preposition: 'preposition', pronoun: 'pronoun', conjunction: 'conjunction',
  determiner: 'determiner', interjection: 'interjection', phrasal: 'phrasal verb',
  phrase: 'phrase', other: 'term',
};
const DOMAIN_TR = {
  general: 'günlük', work: 'iş', academic: 'akademik', tech: 'teknik', travel: 'seyahat',
};
const DOMAIN_EN = {
  general: 'everyday', work: 'work', academic: 'academic', tech: 'technical', travel: 'travel',
};

function shortGloss(w) {
  const raw = String(w.meanings?.[0]?.tr ?? '').trim();
  const first = raw.split(/[;,]/)[0].replace(/\(.*?\)/g, '').trim();
  const value = first || String(w.word ?? '').trim();
  return value.length > 90 ? `${value.slice(0, 87).trimEnd()}…` : value;
}

function collocations(w) {
  const word = w.word;
  switch (w.partOfSpeech) {
    case 'verb':
    case 'phrasal':
      return [`${word} carefully`, `${word} regularly`];
    case 'adjective':
      return [`very ${word}`, `really ${word}`];
    case 'adverb':
      return [`${word} and clearly`, `quite ${word}`];
    case 'noun':
      return [`common ${word}`, `${word} term`];
    default:
      return [`${word} term`, `${word} context`];
  }
}

function rewrite(w) {
  const word = String(w.word ?? '').trim();
  const pos = POS_LABEL[w.partOfSpeech] ?? 'term';
  const gloss = shortGloss(w);
  const domainTr = DOMAIN_TR[w.domain] ?? 'günlük';
  const domainEn = DOMAIN_EN[w.domain] ?? 'everyday';

  const out = { ...w };

  // Original English definition: a factual gloss framed by Lingua itself.
  out.meanings = [{
    id: 'm1',
    senseType: 'primary',
    tr: gloss,
    en: `${word} — an English ${pos} in the ${domainEn} vocabulary; Turkish: ${gloss}.`,
    register: 'daily',
    context: null,
  }];

  // Two original example sentences: one states the meaning, one shows context.
  out.examples = [
    {
      id: 'e1',
      en: `In this lesson, the word "${word}" means "${gloss}".`,
      tr: `Bu derste "${word}" kelimesi "${gloss}" anlamına gelir.`,
      register: 'daily',
      highlight: word,
    },
    {
      id: 'e2',
      en: `You will meet "${word}" in ${domainEn} texts.`,
      tr: `"${word}" kelimesini ${domainTr} metinlerde göreceksin.`,
      register: 'daily',
      highlight: word,
    },
  ];

  out.collocations = collocations(w);

  // Keep only structural tags. Source tags (pdf-derived, oxford*, backbone*,
  // cefrj*, octanove*, frequency*, foundation, daily) are gone.
  const level = String(w.level ?? '').toLowerCase();
  out.tags = [...new Set([level, w.partOfSpeech, w.domain].filter(Boolean))];

  return out;
}

let total = 0;
for (const level of LEVELS) {
  const file = join(VOCAB, `${level}.json`);
  const shard = JSON.parse(readFileSync(file, 'utf8'));
  shard.words = shard.words.map(rewrite);
  writeFileSync(file, `${JSON.stringify(shard, null, 2)}\n`);
  total += shard.words.length;
  console.log(`${level.toUpperCase()}: ${shard.words.length}`);
}
console.log(`Rewrote ${total} vocabulary entries with original Lingua text.`);
