#!/usr/bin/env node
/**
 * Builders for the balanced vocabulary expansion.
 *
 * IPA is assembled from phonetics already present in the six vocabulary
 * shards. A small, explicit fallback covers components that only appear as
 * inflected forms in the existing data. The builder never edits existing
 * records; it only produces new, schema-valid phrase entries.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { foldEnglish } from './lookup_mirror.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

const componentIpa = new Map();
for (const level of LEVELS) {
  const shard = JSON.parse(readFileSync(join(ROOT, 'public', 'datasets', 'vocab', `${level}.json`), 'utf8'));
  for (const word of shard.words ?? []) {
    const key = foldEnglish(word.word);
    if (key && !componentIpa.has(key) && typeof word.phonetic === 'string') {
      componentIpa.set(key, word.phonetic);
    }
  }
}

/** Only components missing from every shard; values are plain English IPA. */
const IPA_FALLBACK = {
  babysitting: '/ˈbeɪbiˌsɪtɪŋ/',
  boarding: '/ˈbɔːdɪŋ/',
  charging: '/ˈtʃɑːdʒɪŋ/',
  checking: '/ˈtʃekɪŋ/',
  detector: '/dɪˈtektər/',
  guided: '/ˈɡaɪdɪd/',
  listening: '/ˈlɪsnɪŋ/',
  making: '/ˈmeɪkɪŋ/',
  notes: '/nəʊts/',
  sales: '/seɪlz/',
  savings: '/ˈseɪvɪŋz/',
  solving: '/ˈsɒlvɪŋ/',
  taking: '/ˈteɪkɪŋ/',
  thinking: '/ˈθɪŋkɪŋ/',
};

const REGISTER = {
  general: 'daily',
  travel: 'daily',
  work: 'formal',
  academic: 'academic',
  tech: 'technical',
};
const BAND = { A1: 'top2k', A2: 'top3k', B1: 'top5k', B2: 'top10k', C1: 'extended' };
const stripIpa = (value) => String(value).replace(/^\//, '').replace(/\/$/, '');

export function phraseIpa(phrase) {
  const body = String(phrase)
    .trim()
    .split(/\s+/)
    .map((token) => {
      const key = foldEnglish(token);
      const found = componentIpa.get(key) ?? IPA_FALLBACK[key];
      if (!found) throw new Error(`No IPA source for phrase component "${token}" in "${phrase}"`);
      return stripIpa(found);
    })
    .join(' ');
  return `/${body}/`;
}

/**
 * Row shape:
 *   [phrase, level, turkishGloss, domain, exampleEn, exampleTr, collocation1, collocation2]
 */
export function buildPhraseEntry(row, sequence) {
  const [phrase, level, tr, domain, exampleEn, exampleTr, coll1, coll2] = row;
  const key = String(level).toUpperCase();
  if (!['A1', 'A2', 'B1', 'B2', 'C1'].includes(key)) {
    throw new Error(`Invalid balanced vocabulary level "${level}" for "${phrase}"`);
  }
  if (!foldEnglish(tr)) throw new Error(`Missing Turkish gloss for "${phrase}"`);

  const register = REGISTER[domain] ?? 'daily';
  const gloss = String(tr).replace(/\.+$/, '');
  const id = `en-r6-${key.toLowerCase()}-${String(sequence).padStart(3, '0')}`;
  const familyId = `fam-r6-${foldEnglish(phrase).replace(/\s+/g, '-')}`;

  return {
    id,
    word: phrase,
    phonetic: phraseIpa(phrase),
    level: key,
    partOfSpeech: 'phrase',
    domain,
    frequencyBand: BAND[key],
    wordFamily: {
      id: familyId,
      root: phrase,
      role: 'phrase',
      members: [phrase],
    },
    usageGoal: key === 'C1' ? 'receptive' : 'productive',
    meanings: [
      {
        id: 'm1',
        senseType: 'primary',
        tr: gloss,
        en: `${phrase} — an English phrase in the ${domain} vocabulary; Turkish: ${gloss}.`,
        register,
        context: null,
      },
    ],
    examples: [
      {
        id: 'e1',
        en: exampleEn,
        tr: exampleTr,
        register,
        highlight: phrase,
      },
      {
        id: 'e2',
        en: `You can use the phrase "${phrase}" when you talk about ${foldEnglish(gloss)}.`,
        tr: `Bu derste "${phrase}" ifadesi "${gloss}" anlamında kullanılır.`,
        register,
        highlight: phrase,
      },
    ],
    synonyms: [],
    antonyms: [],
    collocations: [coll1, coll2],
    relatedWords: [],
    grammar: {
      other: {
        patternTr: `Bu ifade "${gloss}" anlamında kullanılır; yaygın kalıp: "${coll1}".`,
      },
    },
    usageNotes: {
      turkishTrap: null,
      falseFriend: null,
      registerNote: register === 'daily'
        ? 'Günlük konuşma ve yazıda doğal bir ifadedir.'
        : 'Bu ifade daha çok resmî, akademik veya teknik bağlamda görülür.',
    },
    tags: [key.toLowerCase(), 'phrase', domain],
  };
}

export function buildPhraseEntries(rows) {
  const seenPhrase = new Set();
  const sequence = {};
  const out = [];
  for (const row of rows) {
    const phrase = foldEnglish(row[0]);
    if (seenPhrase.has(phrase)) throw new Error(`Duplicate balanced phrase "${row[0]}"`);
    seenPhrase.add(phrase);
    const level = String(row[1]).toUpperCase();
    sequence[level] = (sequence[level] ?? 0) + 1;
    out.push(buildPhraseEntry(row, sequence[level]));
  }
  return out;
}
