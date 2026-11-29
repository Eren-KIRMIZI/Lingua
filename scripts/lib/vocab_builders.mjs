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
  binding: '/ˈbaɪndɪŋ/',
  boarding: '/ˈbɔːdɪŋ/',
  boots: '/buːts/',
  charging: '/ˈtʃɑːdʒɪŋ/',
  checking: '/ˈtʃekɪŋ/',
  chips: '/tʃɪps/',
  closing: '/ˈkləʊzɪŋ/',
  coding: '/ˈkəʊdɪŋ/',
  detector: '/dɪˈtektər/',
  filing: '/ˈfaɪlɪŋ/',
  findings: '/ˈfaɪndɪŋz/',
  fitting: '/ˈfɪtɪŋ/',
  framing: '/ˈfreɪmɪŋ/',
  guided: '/ˈɡaɪdɪd/',
  informed: '/ɪnˈfɔːmd/',
  institutional: '/ˌɪnstɪˈtjuːʃənəl/',
  keeping: '/ˈkiːpɪŋ/',
  listening: '/ˈlɪsnɪŋ/',
  login: '/ˈlɒɡɪn/',
  making: '/ˈmeɪkɪŋ/',
  metadata: '/ˈmetədeɪtə/',
  notes: '/nəʊts/',
  preprint: '/ˈpriːprɪnt/',
  reasoning: '/ˈriːzənɪŋ/',
  sampling: '/ˈsɑːmplɪŋ/',
  sales: '/seɪlz/',
  savings: '/ˈseɪvɪŋz/',
  shared: '/ʃeəd/',
  sleeves: '/sliːvz/',
  socks: '/sɒks/',
  solving: '/ˈsɒlvɪŋ/',
  speeding: '/ˈspiːdɪŋ/',
  supporting: '/səˈpɔːtɪŋ/',
  taking: '/ˈteɪkɪŋ/',
  thinking: '/ˈθɪŋkɪŋ/',
  works: '/wɜːks/',
  // P8 C2 QA closure: headwords absent from every published shard.
  individualism: '/ˌɪndɪˈvɪdʒuəlɪzəm/',
  metalled: '/ˈmetəld/',
  materialism: '/məˈtɪəriəlɪzəm/',
  spuriously: '/ˈspjʊəriəsli/',
  voracity: '/vɔːˈræsəti/',
  habitation: '/ˌhæbɪˈteɪʃən/',
  modernism: '/ˈmɒdənɪzəm/',
  materialize: '/məˈtɪəriəlaɪz/',
  pervasiveness: '/pəˈveɪsɪvnəs/',
  notoriously: '/nəʊˈtɔːriəsli/',
  haphazardly: '/ˌhæpˈhæzədli/',
  inducement: '/ɪnˈdjuːsmənt/',
  lamentation: '/ˌlæmenˈteɪʃən/',
  flagging: '/ˈflæɡɪŋ/',
  posterity: '/pɒˈsterəti/',
  intrinsically: '/ɪnˈtrɪnsɪkli/',
  nonchalantly: '/ˈnɒnʃələntli/',
  ponderously: '/ˈpɒndərəsli/',
  superfluously: '/sʊˈpɜːfluəsli/',
  magnanimously: '/ˌmæɡnəˈnɪməsli/',
  magnanimity: '/ˌmæɡnəˈnɪməti/',
  redundantly: '/rɪˈdʌndəntli/',
  rhetorical: '/rɪˈtɒrɪkəl/',
  rhetorically: '/rɪˈtɒrɪkəli/',
  flighty: '/ˈflaɪti/',
  sandwiched: '/ˈsændwɪtʃt/',
  singe: '/sɪndʒ/',
  presentational: '/ˌprezenˈteɪʃənəl/',
  plume: '/pluːm/',
  hauntingly: '/ˈhɔːntɪŋli/',
  scholarly: '/ˈskɒləli/',
  patchy: '/ˈpætʃi/',
  jarring: '/ˈdʒɑːrɪŋ/',
  standing: '/ˈstændɪŋ/',
  selectivity: '/ˌsɪlekˈtɪvəti/',
  subsidy: '/ˈsʌbsədi/',
  tacitly: '/ˈtæsɪtli/',
  taciturnity: '/ˌtæsɪˈtɜːnəti/',
  surreptitiously: '/ˌsʌrəpˈtɪʃəsli/',
  seedy: '/ˈsiːdi/',
  incongruously: '/ɪnˈkɒŋɡruəsli/',
  incongruity: '/ˌɪnkɒŋˈɡruːəti/',
  incise: '/ɪnˈsaɪz/',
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
export function buildPhraseEntry(row, sequence, prefix = 'r6') {
  const [phrase, level, tr, domain, exampleEn, exampleTr, coll1, coll2] = row;
  const key = String(level).toUpperCase();
  if (!['A1', 'A2', 'B1', 'B2', 'C1'].includes(key)) {
    throw new Error(`Invalid balanced vocabulary level "${level}" for "${phrase}"`);
  }
  if (!foldEnglish(tr)) throw new Error(`Missing Turkish gloss for "${phrase}"`);

  const register = REGISTER[domain] ?? 'daily';
  const gloss = String(tr).replace(/\.+$/, '');
  const id = `en-${prefix}-${key.toLowerCase()}-${String(sequence).padStart(3, '0')}`;
  const familyId = `fam-${prefix}-${foldEnglish(phrase).replace(/\s+/g, '-')}`;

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

export function buildPhraseEntries(rows, prefix = 'r6') {
  const seenPhrase = new Set();
  const sequence = {};
  const out = [];
  for (const row of rows) {
    const phrase = foldEnglish(row[0]);
    if (seenPhrase.has(phrase)) throw new Error(`Duplicate balanced phrase "${row[0]}"`);
    seenPhrase.add(phrase);
    const level = String(row[1]).toUpperCase();
    sequence[level] = (sequence[level] ?? 0) + 1;
    out.push(buildPhraseEntry(row, sequence[level], prefix));
  }
  return out;
}

/** IPA for a single headword, reusing a phonetic already published in any shard. */
export function wordIpa(word) {
  const key = foldEnglish(word);
  const found = componentIpa.get(key) ?? IPA_FALLBACK[key];
  if (!found) throw new Error(`No IPA source for C2 headword "${word}"`);
  return `/${stripIpa(found)}/`;
}

const P8_UNCOUNTABLE_NOUNS = new Set([
  'individualism', 'materialism', 'modernism', 'pervasiveness', 'repute',
  'pluck', 'repose', 'voracity', 'posterity', 'dribble', 'selectivity',
  'standing', 'taciturnity',
]);
const P8_NOUN_PLURALS = {
  echo: 'echoes',
  blitz: 'blitzes',
  egalitarian: 'egalitarians',
  perquisite: 'perquisites',
  rebuke: 'rebukes',
  subsidy: 'subsidies',
  incongruity: 'incongruities',
};
const P8_VERB_FORMS = {
  ally: ['allies', 'allied', 'allied', 'allying'],
  'materialize': ['materializes', 'materialized', 'materialized', 'materializing'],
  merit: ['merits', 'merited', 'merited', 'meriting'],
  singe: ['singes', 'singed', 'singed', 'singeing'],
};
const P8_ADJECTIVE_FORMS = {
  flighty: ['flightier', 'flightiest'],
  patchy: ['patchier', 'patchiest'],
  seedy: ['seedier', 'seediest'],
};

function p8Grammar(word, pos) {
  if (pos === 'noun') {
    const plural = P8_UNCOUNTABLE_NOUNS.has(foldEnglish(word))
      ? '—'
      : (P8_NOUN_PLURALS[foldEnglish(word)] ?? `${word}s`);
    return { noun: { plural, countable: plural !== '—' } };
  }
  if (pos === 'verb') {
    const key = foldEnglish(word);
    const forms = P8_VERB_FORMS[key] ?? [`${word}s`, `${word}ed`, `${word}ed`, `${word}ing`];
    return {
      verb: {
        base: word,
        thirdPerson: forms[0],
        pastSimple: forms[1],
        pastParticiple: forms[2],
        gerund: forms[3],
      },
    };
  }
  if (pos === 'adjective') {
    const forms = P8_ADJECTIVE_FORMS[foldEnglish(word)] ?? [`more ${word}`, `most ${word}`];
    return { adjective: { comparative: forms[0], superlative: forms[1] } };
  }
  if (pos === 'adverb') {
    return { adverb: { position: 'before the main verb or after the auxiliary verb' } };
  }
  return { other: { patternTr: `Bu kayıt "${word}" başlığını ${pos} olarak kullanır.` } };
}

/**
 * Row shape for the P8 C2 QA closure:
 *   [word, pos, TurkishGloss, EnglishGloss, domain, exampleEn, exampleTr, collocation1, collocation2]
 */
export function buildWordEntry(row, sequence, prefix = 'r9') {
  const [word, pos, trGloss, enGloss, domain, exampleEn, exampleTr, coll1, coll2] = row;
  const key = String(pos).toLowerCase().trim();
  if (!['noun', 'verb', 'adjective', 'adverb'].includes(key)) {
    throw new Error(`Unsupported P8 part of speech "${pos}" for "${word}"`);
  }
  if (!foldEnglish(trGloss) || !foldEnglish(enGloss)) {
    throw new Error(`Missing gloss for "${word}"`);
  }

  const gloss = String(trGloss).replace(/\.+$/, '');
  const register = REGISTER[domain] ?? 'daily';
  const id = `en-${prefix}-c2-${String(sequence).padStart(3, '0')}`;
  const familyId = `fam-${prefix}-${foldEnglish(word).replace(/\s+/g, '-')}`;

  return {
    id,
    word,
    phonetic: wordIpa(word),
    level: 'C2',
    partOfSpeech: key,
    domain,
    frequencyBand: 'extended',
    wordFamily: {
      id: familyId,
      root: word,
      role: 'root',
      members: [word],
    },
    usageGoal: 'receptive',
    meanings: [
      {
        id: 'm1',
        senseType: 'primary',
        tr: gloss,
        en: `${word} — ${String(enGloss).replace(/\.+$/, '')} (Turkish: ${gloss}).`,
        register,
        context: null,
      },
    ],
    examples: [
      { id: 'e1', en: exampleEn, tr: exampleTr, register, highlight: word },
      {
        id: 'e2',
        en: `You can use the word "${word}" when you talk about ${foldEnglish(gloss)}.`,
        tr: `Bu derste "${word}" kelimesi "${gloss}" anlamında kullanılır.`,
        register,
        highlight: word,
      },
    ],
    synonyms: [],
    antonyms: [],
    collocations: [coll1, coll2],
    relatedWords: [],
    grammar: p8Grammar(word, key),
    usageNotes: {
      turkishTrap: null,
      falseFriend: null,
      registerNote: 'Bu C2 kaydı daha çok uzun metinlerde, akademik ya da edebî bağlamda görülür.',
    },
    tags: ['c2', key, domain],
  };
}

export function buildWordEntries(rows, prefix = 'r9') {
  const seen = new Set();
  let sequence = 0;
  const out = [];
  for (const row of rows) {
    const key = `${foldEnglish(row[0])}|${String(row[1]).toLowerCase().trim()}`;
    if (seen.has(key)) throw new Error(`Duplicate C2 headword|POS "${key}"`);
    seen.add(key);
    sequence += 1;
    out.push(buildWordEntry(row, sequence, prefix));
  }
  return out;
}
