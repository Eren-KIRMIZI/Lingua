#!/usr/bin/env node
/**
 * Deterministic, idempotent copy/grammar polish for the generated vocab shards.
 *
 * Usage:
 *   node scripts/polish_vocab_copy.mjs [--dry-run]
 *
 * The script only touches grammar.verb form strings, boilerplate definition /
 * example English copy, and empty relatedWords arrays. It never edits ids,
 * words, CEFR levels, parts of speech, tags, meanings[].tr, example translations
 * or highlights, and it never removes records. Missing paradigm slots use the
 * dataset's existing "—" convention (as in the modal verb entries).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const vocabDir = join(root, 'public', 'datasets', 'vocab');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
const DRY_RUN = process.argv.includes('--dry-run');

// Exact generated boilerplate; anything else is editorial copy and is left alone.
const DEFINITION = /^(.+) — an English (.+) in the (.+) vocabulary; Turkish: (.+)\.$/;
const EXAMPLE = /^In this lesson, the word "(.+?)" means "(.+)"\.$/;

// Twelve Lingua-original rewrites. Each keeps the headword, the English POS,
// the domain label and the exact Turkish gloss from the source string.
const DEFINITION_COPY = [
  (w, pos, domain, tr) => `${w} — an English ${pos} from the ${domain} word list; Turkish: ${tr}.`,
  (w, pos, domain, tr) => `In ${domain} vocabulary, ${w} is an English ${pos}; in Turkish, ${tr}.`,
  (w, pos, domain, tr) => `${w}: an English ${pos} used in ${domain} contexts; Turkish: ${tr}.`,
  (w, pos, domain, tr) => `The English ${pos} ${w} appears in ${domain} word lists; Turkish: ${tr}.`,
  (w, pos, domain, tr) => `${w} is an English ${pos} in ${domain} vocabulary, glossed in Turkish as ${tr}.`,
  (w, pos, domain, tr) => `Word: ${w}. Part of speech: English ${pos}. Domain: ${domain}. Turkish: ${tr}.`,
  (w, pos, domain, tr) => `${w} — English ${pos}, ${domain} vocabulary; Turkish gloss: ${tr}.`,
  (w, pos, domain, tr) => `For ${domain} vocabulary, ${w} is an English ${pos}; Turkish: ${tr}.`,
  (w, pos, domain, tr) => `An English ${pos} in the ${domain} word bank: ${w}; Turkish: ${tr}.`,
  (w, pos, domain, tr) => `${w} belongs to ${domain} vocabulary as an English ${pos}; Turkish: ${tr}.`,
  (w, pos, domain, tr) => `English ${pos} ${w} (${domain} vocabulary) — Turkish: ${tr}.`,
  (w, pos, domain, tr) => `The ${domain} vocabulary includes ${w}, an English ${pos}; Turkish: ${tr}.`,
];

// Example rewrites always contain the exact headword and the exact Turkish
// gloss, so an unchanged examples[].highlight stays inside the new sentence.
const EXAMPLE_COPY = [
  (w, tr) => `Our lesson introduces "${w}" with the Turkish meaning "${tr}".`,
  (w, tr) => `Here, "${w}" is used with the Turkish sense "${tr}".`,
  (w, tr) => `In this unit, "${w}" carries the meaning "${tr}".`,
  (w, tr) => `The word "${w}" appears here as "${tr}" in Turkish.`,
  (w, tr) => `For this lesson, "${w}" means "${tr}".`,
  (w, tr) => `"${w}" is presented in class with the Turkish gloss "${tr}".`,
  (w, tr) => `This lesson pairs "${w}" with its Turkish meaning "${tr}".`,
  (w, tr) => `You can read "${w}" here as "${tr}".`,
  (w, tr) => `Lingua introduces "${w}" through the Turkish meaning "${tr}".`,
  (w, tr) => `In class, "${w}" is glossed as "${tr}".`,
  (w, tr) => `Notice "${w}": the Turkish equivalent is "${tr}".`,
  (w, tr) => `The class example shows "${w}" with the Turkish translation "${tr}".`,
];

/** FNV-1a, stable across runs and independent of record order. */
function hash32(input) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

const pick = (bank, id) => bank[hash32(id) % bank.length];

const VOWELS = 'aeiou';
const singleSyllableCVC = (base) =>
  /^[a-z]+$/.test(base) &&
  base.length >= 3 &&
  new RegExp(`[^${VOWELS}wyx]$`).test(base) &&
  new RegExp(`[^${VOWELS}wyx][${VOWELS}][^${VOWELS}wyx]$`).test(base) &&
  (base.match(/[aeiou]+/g) ?? []).length === 1; // one vowel group: no vowel-vowel context

// Forms that are inflected variants or genuinely irregular verbs. Rewriting
// them as if they were regular CVC bases would invent nonsense such as
// "digged" or "didded", so they are deliberately left as regular-rule targets.
const NON_REGULAR_CVC_BASES = new Set([
  'bid', 'bet', 'cut', 'clad', 'dig', 'hit', 'let', 'put',
  'rid', 'set', 'shed', 'shut', 'split', 'spat', 'spin', 'wed', 'run',
]);

/** Spellings accepted as regular past forms (BrE doubled consonants included). */
function regularPastForms(base) {
  const forms = new Set([`${base}ed`, `${base}d`]);
  if (/[^aeiou]y$/.test(base)) forms.add(`${base.slice(0, -1)}ied`);
  // x is never doubled: fixed, not fixxed.
  if (/[^aeiouwyx][aeiou][^aeiouwyx]$/.test(base)) forms.add(`${base}${base.at(-1)}ed`);
  if (/e$/.test(base)) forms.add(`${base.slice(0, -1)}ed`);
  return forms;
}

// Correct paradigms [thirdPerson, pastSimple, pastParticiple, gerund]. They are
// used both for genuine base lemmas with wrongly generated forms and for
// recognising headwords that are themselves inflected forms.
const IRREGULAR_PARADIGMS = {
  be: ['is', 'was', 'been', 'being'],
  have: ['has', 'had', 'had', 'having'],
  do: ['does', 'did', 'done', 'doing'],
  go: ['goes', 'went', 'gone', 'going'],
  get: ['gets', 'got', 'got', 'getting'],
  see: ['sees', 'saw', 'seen', 'seeing'],
  speak: ['speaks', 'spoke', 'spoken', 'speaking'],
  take: ['takes', 'took', 'taken', 'taking'],
  break: ['breaks', 'broke', 'broken', 'breaking'],
  begin: ['begins', 'began', 'begun', 'beginning'],
  swim: ['swims', 'swam', 'swum', 'swimming'],
  shake: ['shakes', 'shook', 'shaken', 'shaking'],
  hide: ['hides', 'hid', 'hidden', 'hiding'],
  win: ['wins', 'won', 'won', 'winning'],
  meet: ['meets', 'met', 'met', 'meeting'],
  sit: ['sits', 'sat', 'sat', 'sitting'],
  run: ['runs', 'ran', 'run', 'running'],
  say: ['says', 'said', 'said', 'saying'],
  ring: ['rings', 'rang', 'rung', 'ringing'],
  fall: ['falls', 'fell', 'fallen', 'falling'],
  grow: ['grows', 'grew', 'grown', 'growing'],
  know: ['knows', 'knew', 'known', 'knowing'],
  make: ['makes', 'made', 'made', 'making'],
  come: ['comes', 'came', 'come', 'coming'],
  buy: ['buys', 'bought', 'bought', 'buying'],
  bring: ['brings', 'brought', 'brought', 'bringing'],
  build: ['builds', 'built', 'built', 'building'],
  drink: ['drinks', 'drank', 'drunk', 'drinking'],
  feel: ['feels', 'felt', 'felt', 'feeling'],
  give: ['gives', 'gave', 'given', 'giving'],
  teach: ['teaches', 'taught', 'taught', 'teaching'],
  tell: ['tells', 'told', 'told', 'telling'],
  wear: ['wears', 'wore', 'worn', 'wearing'],
  write: ['writes', 'wrote', 'written', 'writing'],
  become: ['becomes', 'became', 'become', 'becoming'],
  blow: ['blows', 'blew', 'blown', 'blowing'],
  choose: ['chooses', 'chose', 'chosen', 'choosing'],
  catch: ['catches', 'caught', 'caught', 'catching'],
  draw: ['draws', 'drew', 'drawn', 'drawing'],
  drive: ['drives', 'drove', 'driven', 'driving'],
  hold: ['holds', 'held', 'held', 'holding'],
  keep: ['keeps', 'kept', 'kept', 'keeping'],
  send: ['sends', 'sent', 'sent', 'sending'],
  sell: ['sells', 'sold', 'sold', 'selling'],
  stand: ['stands', 'stood', 'stood', 'standing'],
  steal: ['steals', 'stole', 'stolen', 'stealing'],
  eat: ['eats', 'ate', 'eaten', 'eating'],
  sing: ['sings', 'sang', 'sung', 'singing'],
  wake: ['wakes', 'woke', 'woken', 'waking'],
  pay: ['pays', 'paid', 'paid', 'paying'],
  bite: ['bites', 'bit', 'bitten', 'biting'],
  bleed: ['bleeds', 'bled', 'bled', 'bleeding'],
  weep: ['weeps', 'wept', 'wept', 'weeping'],
  swear: ['swears', 'swore', 'sworn', 'swearing'],
  undo: ['undoes', 'undid', 'undone', 'undoing'],
  rewrite: ['rewrites', 'rewrote', 'rewritten', 'rewriting'],
  fight: ['fights', 'fought', 'fought', 'fighting'],
  sink: ['sinks', 'sank', 'sunk', 'sinking'],
  strike: ['strikes', 'struck', 'struck', 'striking'],
  tear: ['tears', 'tore', 'torn', 'tearing'],
  flee: ['flees', 'fled', 'fled', 'fleeing'],
  sweep: ['sweeps', 'swept', 'swept', 'sweeping'],
  outgrow: ['outgrows', 'outgrew', 'outgrown', 'outgrowing'],
  outshine: ['outshines', 'outshone', 'outshone', 'outshining'],
  stride: ['strides', 'strode', 'stridden', 'striding'],
  undertake: ['undertakes', 'undertook', 'undertaken', 'undertaking'],
  shrink: ['shrinks', 'shrank', 'shrunk', 'shrinking'],
  slide: ['slides', 'slid', 'slid', 'sliding'],
  swing: ['swings', 'swung', 'swung', 'swinging'],
  cling: ['clings', 'clung', 'clung', 'clinging'],
  fling: ['flings', 'flung', 'flung', 'flinging'],
  hamstring: ['hamstrings', 'hamstrung', 'hamstrung', 'hamstringing'],
  befall: ['befalls', 'befell', 'befallen', 'befalling'],
  beget: ['begets', 'begot', 'begotten', 'begetting'],
  outrun: ['outruns', 'outran', 'outrun', 'outrunning'],
  overdo: ['overdoes', 'overdid', 'overdone', 'overdoing'],
  smite: ['smites', 'smote', 'smitten', 'smiting'],
  underlay: ['underlays', 'underlaid', 'underlaid', 'underlaying'],
  shoot: ['shoots', 'shot', 'shot', 'shooting'],
  burst: ['bursts', 'burst', 'burst', 'bursting'],
  dig: ['digs', 'dug', 'dug', 'digging'],
  feed: ['feeds', 'fed', 'fed', 'feeding'],
  spread: ['spreads', 'spread', 'spread', 'spreading'],
  lay: ['lays', 'laid', 'laid', 'laying'],
};

// Which paradigm slot an inflected headword represents. If a headword equals
// its own lemma (e.g. "run", "cut"), it is not treated as an inflected form.
const INFLECTED_SLOTS = new Map();
for (const [lemma, forms] of Object.entries(IRREGULAR_PARADIGMS)) {
  ['thirdPerson', 'pastSimple', 'pastParticiple', 'gerund'].forEach((field, index) => {
    const key = forms[index].toLowerCase();
    if (!INFLECTED_SLOTS.has(key)) INFLECTED_SLOTS.set(key, { lemma, fields: new Set() });
    INFLECTED_SLOTS.get(key).fields.add(field);
  });
}
// Present/past forms of "be" that are not in the four-slot paradigm tuple.
INFLECTED_SLOTS.set('am', { lemma: 'be', fields: new Set() });
INFLECTED_SLOTS.set('are', { lemma: 'be', fields: new Set() });
INFLECTED_SLOTS.set('were', { lemma: 'be', fields: new Set(['pastSimple']) });

// Ambiguous headwords with a valid regular paradigm of their own are left as
// they are: "found" (to establish), "lie" (sense-dependent), "light"/"kneel"
// (both past forms are in use), "man" (manned).
const AMBIGUOUS_LEMMAS = new Set(['found', 'lie', 'light', 'kneel', 'man']);

const X_VERBS = new Set(['fix', 'mix', 'fax', 'vex']);
const SPECIAL_CVC_OVERRIDES = {
  fix: ['fixes', 'fixed', 'fixed', 'fixing'],
  mix: ['mixes', 'mixed', 'mixed', 'mixing'],
  fax: ['faxes', 'faxed', 'faxed', 'faxing'],
  vex: ['vexes', 'vexed', 'vexed', 'vexing'],
  fit: ['fits', 'fitted', 'fitted', 'fitting'],
  quit: ['quits', 'quitted', 'quitted', 'quitting'],
};

const VERB_FIELDS = ['thirdPerson', 'pastSimple', 'pastParticiple', 'gerund'];
const sameForms = (g, forms) => VERB_FIELDS.every((field, index) => g[field] === forms[index]);

function polishVerb(word, stats, inflectedValues) {
  const g = word.grammar?.verb;
  if (!g) return;
  const base = typeof g.base === 'string' ? g.base : word.word;
  const key = base.toLowerCase();
  const before = JSON.stringify(g);
  const next = { ...g };

  // 0a. Explicit corrections for x-endings and the two short CVC verbs whose
  // doubled form is standard even though their base is protected above.
  const special = SPECIAL_CVC_OVERRIDES[key];
  // These paradigms are pinned. Always return here: `quitted` is not a
  // regularPastForms() spelling, so falling through to step 4 would flip the
  // irregular flag on every other run.
  if (special) {
    const changed = !sameForms(g, special) || g.irregular !== false;
    if (changed) {
      VERB_FIELDS.forEach((field, index) => { next[field] = special[index]; });
      next.irregular = false;
      if (X_VERBS.has(key)) stats.xVerbs += 1;
      else stats.fitQuit += 1;
    }
    word.grammar.verb = next;
    return;
  }

  // 0b. True base lemmas whose generated forms are impossible.
  const paradigm = IRREGULAR_PARADIGMS[key];
  if (paradigm && !AMBIGUOUS_LEMMAS.has(key) && (!sameForms(g, paradigm) || g.irregular !== true)) {
    VERB_FIELDS.forEach((field, index) => { next[field] = paradigm[index]; });
    next.irregular = true;
    stats.irregularBases += 1;
    word.grammar.verb = next;
    return;
  }

  // 0c. Headwords that are themselves inflected forms: keep only the slot(s)
  // the surface form legitimately fills and dash the rest, as modal entries do.
  const inflected = INFLECTED_SLOTS.get(key);
  if (inflected && inflected.lemma !== key) {
    const target = VERB_FIELDS.map((field) => (inflected.fields.has(field) ? base : '—'));
    if (!sameForms(g, target) || g.irregular !== true) {
      VERB_FIELDS.forEach((field, index) => { next[field] = target[index]; });
      next.irregular = true;
      stats.inflectedHeadwords += 1;
      word.grammar.verb = next;
      return;
    }
  }

  if (g.irregular === true) return;

  // 1. Silent-final-e verbs written with "-eed"/"-eing".
  if (/e$/.test(base) && (g.pastSimple === `${base}ed` || g.pastParticiple === `${base}ed`)) {
    next.pastSimple = `${base}d`;
    next.pastParticiple = `${base}d`;
    // "see"/"oversee" keep their double e: seeing, overseeing.
    next.gerund = /ee$/.test(base) ? `${base}ing` : `${base.slice(0, -1)}ing`;
  }

  // 2. Consonant + y verbs written as "satisfys" / "satisfyed".
  if (/[^aeiou]y$/.test(base) &&
      (g.thirdPerson === `${base}s` || g.pastSimple === `${base}ed` || g.pastParticiple === `${base}ed`)) {
    const stem = `${base.slice(0, -1)}`;
    next.thirdPerson = `${stem}ies`;
    next.pastSimple = `${stem}ied`;
    next.pastParticiple = `${stem}ied`;
  }

  // 3. Single-syllable CVC verbs missing the doubled final consonant.
  if (singleSyllableCVC(base) &&
      g.pastSimple === `${base}ed` && g.pastParticiple === `${base}ed` &&
      !NON_REGULAR_CVC_BASES.has(base) && !inflectedValues.has(base)) {
    const last = base.at(-1);
    next.pastSimple = `${base}${last}ed`;
    next.pastParticiple = `${base}${last}ed`;
    next.gerund = `${base}${last}ing`;
  }

  // 4. Only now decide whether the remaining forms are genuinely irregular.
  if (!/\s/.test(base) && g.phrasal !== true) {
    const forms = regularPastForms(base);
    if (!forms.has(next.pastSimple) || !forms.has(next.pastParticiple)) {
      next.irregular = true;
    }
  }

  if (JSON.stringify(next) === before) return;
  if (g.pastSimple === `${base}ed` && next.pastSimple === `${base}d`) stats.eVerbs += 1;
  if (/[^aeiou]y$/.test(base) && next.thirdPerson === `${base.slice(0, -1)}ies` && g.thirdPerson !== next.thirdPerson) stats.yVerbs += 1;
  if (singleSyllableCVC(base) && next.pastSimple === `${base}${base.at(-1)}ed` && g.pastSimple !== next.pastSimple) stats.cvcVerbs += 1;
  if (g.irregular !== true && next.irregular === true) stats.irregularFlags += 1;
  word.grammar.verb = next;
}

function polishCopy(word, stats) {
  for (const meaning of word.meanings ?? []) {
    const match = typeof meaning?.en === 'string' ? meaning.en.match(DEFINITION) : null;
    if (!match) continue;
    const [, headword, pos, domain, tr] = match;
    meaning.en = pick(DEFINITION_COPY, word.id)(headword, pos, domain, tr);
    stats.definitions += 1;
  }
  const first = word.examples?.[0];
  const match = typeof first?.en === 'string' ? first.en.match(EXAMPLE) : null;
  if (match) {
    const [, headword, tr] = match;
    const rewritten = pick(EXAMPLE_COPY, word.id)(headword, tr);
    // Defensive: never break an existing highlight.
    if (!first.highlight || rewritten.includes(first.highlight)) {
      first.en = rewritten;
      stats.examples += 1;
    }
  }
}

function polishRelations(word, headwords, stats) {
  if (!Array.isArray(word.relatedWords) || word.relatedWords.length !== 0) return;
  const candidates = [];
  const seen = new Set();
  const add = (surface) => {
    const entry = headwords.get(String(surface).toLowerCase());
    if (!entry) return;
    const canonical = entry.surface;
    const key = canonical.toLowerCase();
    if (seen.has(key)) return;
    if (key === String(word.word).toLowerCase() && entry.count < 2) return; // exclude self
    seen.add(key);
    candidates.push(canonical);
  };
  for (const member of word.wordFamily?.members ?? []) add(member);
  const sameHeadword = headwords.get(String(word.word).toLowerCase());
  if (sameHeadword && sameHeadword.count > 1) add(word.word);
  if (candidates.length === 0) {
    stats.relationsStillEmpty += 1;
    return;
  }
  word.relatedWords = candidates.slice(0, 4);
  stats.relationsFilled += 1;
}

function main() {
  const shards = LEVELS.map((level) => ({
    level,
    file: join(vocabDir, `${level}.json`),
    data: JSON.parse(readFileSync(join(vocabDir, `${level}.json`), 'utf8')),
  }));
  const allWords = shards.flatMap((shard) => shard.data.words ?? []);

  const headwords = new Map();
  for (const word of allWords) {
    const key = String(word.word).toLowerCase();
    const entry = headwords.get(key) ?? { surface: word.word, count: 0 };
    entry.count += 1;
    headwords.set(key, entry);
  }
  const inflectedValues = new Set();
  for (const word of allWords) {
    const g = word.grammar?.verb;
    if (!g) continue;
    for (const value of [g.pastSimple, g.pastParticiple]) {
      if (value && value !== `${g.base}ed` && value !== `${g.base}d`) inflectedValues.add(String(value).toLowerCase());
    }
  }

  const stats = {
    eVerbs: 0, yVerbs: 0, cvcVerbs: 0, irregularFlags: 0,
    xVerbs: 0, fitQuit: 0, irregularBases: 0, inflectedHeadwords: 0,
    definitions: 0, examples: 0, relationsFilled: 0, relationsStillEmpty: 0,
  };
  for (const word of allWords) {
    polishVerb(word, stats, inflectedValues);
    polishCopy(word, stats);
    polishRelations(word, headwords, stats);
  }

  if (!DRY_RUN) {
    for (const shard of shards) {
      writeFileSync(shard.file, `${JSON.stringify(shard.data, null, 2)}\n`, 'utf8');
    }
  }
  console.log(`${DRY_RUN ? 'Dry run' : 'Wrote'} ${shards.length} vocab shards (${allWords.length} words)`);
  console.log(`  -e verbs fixed: ${stats.eVerbs}`);
  console.log(`  consonant+y verbs fixed: ${stats.yVerbs}`);
  console.log(`  CVC verbs fixed: ${stats.cvcVerbs}`);
  console.log(`  x-ending verbs corrected: ${stats.xVerbs}`);
  console.log(`  fit/quit paradigms corrected: ${stats.fitQuit}`);
  console.log(`  genuine irregular base paradigms corrected: ${stats.irregularBases}`);
  console.log(`  inflected-form headwords given — convention: ${stats.inflectedHeadwords}`);
  console.log(`  irregular flags corrected: ${stats.irregularFlags}`);
  console.log(`  boilerplate definitions rewritten: ${stats.definitions}`);
  console.log(`  boilerplate examples rewritten: ${stats.examples}`);
  console.log(`  empty relatedWords filled: ${stats.relationsFilled} (still empty: ${stats.relationsStillEmpty})`);
}

function isDirectRun() {
  const entry = process.argv[1];
  return Boolean(entry) && pathToFileURL(resolve(entry)).href === import.meta.url;
}
if (isDirectRun()) main();
