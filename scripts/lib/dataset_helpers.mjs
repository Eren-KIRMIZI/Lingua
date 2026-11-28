/**
 * Shared builders & validation helpers for Lingua curriculum expansion scripts.
 * Ensures strict compliance with build_and_validate_dataset.mjs (Schema v1.0).
 */
import fs from 'fs';
import path from 'path';

const ROOT = 'c:/Users/Eren/Documents/Lingua';

export function loadGlobalWordKeys() {
  const levels = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
  const keys = new Set();
  const ids = new Set();
  for (const l of levels) {
    const p = path.join(ROOT, 'public/datasets/vocab', `${l}.json`);
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    for (const w of data.words) {
      keys.add(`${w.word.toLowerCase()}|${w.partOfSpeech}`);
      ids.add(w.id);
    }
  }
  return { keys, ids };
}

export function makeEntry({
  id,
  word,
  phonetic,
  level,
  pos,
  domain = 'general',
  tr,
  en,
  tr2 = null,
  en2 = null,
  context2 = null,
  register = 'daily',
  ex1,
  ex2,
  collocations,
  synonyms = [],
  antonyms = [],
  relatedWords = [],
  grammar,
  turkishTrap = null,
  falseFriend = null,
  registerNote = null,
  tags = [],
}) {
  const meanings = [
    {
      id: 'm1',
      senseType: 'primary',
      tr,
      en,
      register,
      context: null,
    },
  ];
  if (tr2 && en2) {
    meanings.push({
      id: 'm2',
      senseType: 'secondary',
      tr: tr2,
      en: en2,
      register,
      context: context2,
    });
  }

  return {
    id,
    word,
    phonetic,
    level,
    partOfSpeech: pos,
    domain,
    meanings,
    examples: [
      {
        id: 'e1',
        en: ex1[0],
        tr: ex1[1],
        register,
        highlight: ex1[2] || word,
      },
      {
        id: 'e2',
        en: ex2[0],
        tr: ex2[1],
        register,
        highlight: ex2[2] || word,
      },
    ],
    collocations,
    synonyms,
    antonyms,
    relatedWords,
    grammar,
    usageNotes: {
      turkishTrap,
      falseFriend,
      registerNote,
    },
    tags: tags.length ? tags : [domain, level.toLowerCase()],
  };
}

export const nounG = (plural, countable = true) => ({
  noun: { plural: countable ? plural : '', countable },
});

export const verbG = (base, thirdPerson, pastSimple, pastParticiple, gerund, irregular = false, phrasal = false) => ({
  verb: { base, thirdPerson, pastSimple, pastParticiple, gerund, irregular, phrasal },
});

export const regVerbG = (base) => {
  const thirdPerson = base.endsWith('s') || base.endsWith('sh') || base.endsWith('ch') || base.endsWith('x') || base.endsWith('o')
    ? `${base}es`
    : base.endsWith('y') && !/[aeiou]y$/.test(base)
      ? `${base.slice(0, -1)}ies`
      : `${base}s`;
  let past = `${base}ed`;
  let gerund = `${base}ing`;
  if (base.endsWith('e') && !base.endsWith('ee')) {
    past = `${base}d`;
    gerund = `${base.slice(0, -1)}ing`;
  } else if (base.endsWith('y') && !/[aeiou]y$/.test(base)) {
    past = `${base.slice(0, -1)}ied`;
  }
  return verbG(base, thirdPerson, past, past, gerund, false, false);
};

export const adjG = (comparative, superlative) => ({
  adjective: { comparative, superlative },
});

export const advG = (position = 'mid') => ({
  adverb: { position },
});

export const otherG = (patternTr) => ({
  other: { patternTr },
});

export function appendUniqueWords(levelKey, entries, collectionId = null) {
  const { keys, ids } = loadGlobalWordKeys();
  const filePath = path.join(ROOT, 'public/datasets/vocab', `${levelKey}.json`);
  const shard = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  const added = [];
  for (const e of entries) {
    const key = `${e.word.toLowerCase()}|${e.partOfSpeech}`;
    if (keys.has(key) || ids.has(e.id)) continue;
    keys.add(key);
    ids.add(e.id);
    shard.words.push(e);
    added.push(e.id);
  }

  fs.writeFileSync(filePath, JSON.stringify(shard, null, 2), 'utf8');

  if (collectionId && added.length > 0) {
    const idxPath = path.join(ROOT, 'public/datasets/vocab/index.json');
    const idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
    const col = idx.collections.find((c) => c.id === collectionId);
    if (col) {
      const existingIds = new Set(col.wordIds);
      for (const id of added) {
        if (!existingIds.has(id)) col.wordIds.push(id);
      }
      fs.writeFileSync(idxPath, JSON.stringify(idx, null, 2), 'utf8');
    }
  }

  return { addedCount: added.length, totalCount: shard.words.length };
}
