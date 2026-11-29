/**
 * Lingua vocabulary content quality audit.
 *
 * Usage:
 *   node scripts/audit_vocab_quality.mjs
 *
 * Writes data/quality-audit.json. This is a generation-time quality check;
 * it does not mutate the datasets.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const vocabDir = path.join(root, 'public', 'datasets', 'vocab');
const outPath = path.join(root, 'data', 'quality-audit.json');
const levels = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

const META_DEF = /^\s*(?:an?|the)\s+english\s+(?:noun|verb|adjective|adverb|phrase|preposition|pronoun|conjunction|determiner|interjection|other)\s+that\s+means\s+(.+?)\s*\.?\s*$/i;
const BAD_TR = /anlamına gelen İngilizce|İngilizce bir (?:isim|fiil|sıfat|zarf|edat|bağlaç|belirleyici|zamir|ünlem)\b|^\s*[A-Za-z][A-Za-z \-]*\s+ile ilgili\s*$|kullanımına örnek/i;
const TEMPLATE_EN = /is discussed in this context|are discussed in this context|clear example of|used in this context|appears in this context|This sentence uses|when the situation requires it|decided to .* after the meeting|was described as|approach to the problem|during the meeting|completed the task/i;
const TEMPLATE_TR = /bu bağlamda tartış|kullanımına örnek|açık bir örneği|ile ilgili örnek|bu cümle .* kullanır|durum gerektirdiğinde/i;
const JUNK_COLL = /^(?!for example\b)[^ ]+\s+(?:example|appearance)$|^[^ ]+ enough$|is discussed in this context|clear example of/i;
const RELATED_DEF = /^\s*(?:related to|it'?s about|pertaining to|concerning|exotically related)\b/i;
// Modal auxiliary verbs have no full participle/gerund paradigm; the v1.0
// schema still requires string fields, so unused forms are stored as "—".
const MODAL_FORMS = new Map([
  ['can', ['can', 'can', 'could', '—', '—']],
  ['could', ['could', 'could', 'could', '—', '—']],
  ['may', ['may', 'may', 'might', '—', '—']],
  ['might', ['might', 'might', '—', '—', '—']],
  ['must', ['must', 'must', 'had to', '—', '—']],
  ['shall', ['shall', 'shall', 'should', '—', '—']],
  ['should', ['should', 'should', '—', '—', '—']],
  ['will', ['will', 'will', 'would', '—', '—']],
  ['would', ['would', 'would', 'would', '—', '—']],
  ['ought', ['ought', 'ought', 'ought', '—', '—']],
  ['ought to', ['ought to', 'ought to', 'ought to', '—', '—']],
  ['cannot', ['cannot', 'cannot', 'could not', '—', '—']],
  ['can not', ['can not', 'can not', 'could not', '—', '—']],
]);

const norm = (value) => String(value ?? '').toLowerCase().trim();
const IRREGULAR = new Map([
  ['went', 'go'], ['gone', 'go'], ['chose', 'choose'], ['written', 'write'], ['wrote', 'write'],
  ['came', 'come'], ['gave', 'give'], ['stood', 'stand'], ['told', 'tell'], ['found', 'find'],
  ['wore', 'wear'], ['drove', 'drive'], ['taught', 'teach'], ['sang', 'sing'], ['left', 'leave'],
  ['sold', 'sell'], ['spoke', 'speak'], ['took', 'take'], ['made', 'make'], ['felt', 'feel'],
  ['kept', 'keep'], ['held', 'hold'], ['knew', 'know'], ['grew', 'grow'], ['fell', 'fall'],
  ['sent', 'send'], ['built', 'build'], ['bought', 'buy'], ['brought', 'bring'], ['caught', 'catch'],
  ['ate', 'eat'], ['drank', 'drink'], ['ran', 'run'], ['children', 'child'], ['feet', 'foot'],
  ['teeth', 'tooth'], ['mice', 'mouse'], ['men', 'man'], ['women', 'woman'], ['better', 'good'],
  ['best', 'good'], ['lilies', 'lily'], ['activities', 'activity'], ['cities', 'city'],
  ['countries', 'country'], ['leaves', 'leaf'], ['spies', 'spy'], ['hurried', 'hurry'],
  ['spent', 'spend'], ['became', 'become'], ['began', 'begin'], ['broke', 'break'],
  ['lost', 'lose'], ['won', 'win'], ['replied', 'reply'], ['stole', 'steal'], ['woke', 'wake'],
  ['cried', 'cry'], ['froze', 'freeze'], ['hid', 'hide'], ['married', 'marry'],
  ['ridden', 'ride'], ['rang', 'ring'], ['shook', 'shake'], ['shone', 'shine'],
  ['blew', 'blow'], ['buried', 'bury'], ['sought', 'seek'], ['applied', 'apply'],
  ['denied', 'deny'], ['shelves', 'shelf'], ['is', 'be'], ['are', 'be'], ['was', 'be'],
  ['bled', 'bleed'], ['swore', 'swear'], ['undid', 'undo'], ['rewrote', 'rewrite'],
  ['misled', 'mislead'], ['overcame', 'overcome'], ['criteria', 'criterion'],
  ['fled', 'flee'], ['knelt', 'kneel'], ['shrank', 'shrink'], ['swept', 'sweep'],
  ['craftsmen', 'craftsman'], ['outgrew', 'outgrow'], ['outshone', 'outshine'],
  ['strode', 'stride'], ['undertook', 'undertake'], ['withstood', 'withstand'],
  ['crept', 'creep'], ['geese', 'goose'], ['stung', 'sting'], ['clung', 'cling'],
  ['flung', 'fling'], ['hamstrung', 'hamstring'], ['befell', 'befall'], ['begot', 'beget'],
  ['ephemerides', 'ephemeris'], ['outran', 'outrun'], ['overdid', 'overdo'],
  ['smitten', 'smite'], ['underlaid', 'underlay'],
  ['drew', 'draw'], ['drawn', 'draw'], ['paid', 'pay'], ['said', 'say'],
  ['bit', 'bite'], ['bitten', 'bite'], ['lying', 'lie'], ['wept', 'weep'],
  ['fought', 'fight'], ['lit', 'light'], ['rose', 'rise'], ['risen', 'rise'],
  ['sank', 'sink'], ['sunk', 'sink'], ['struck', 'strike'], ['stricken', 'strike'],
  ['tore', 'tear'], ['torn', 'tear'], ['slid', 'slide'], ['swung', 'swing'],
]);

const lemmas = (value) => {
  const tokens = norm(value).replace(/[-/]/g, ' ').split(/[^a-z]+/).filter(Boolean);
  const forms = new Set();
  for (const token of tokens) {
    forms.add(token);
    if (IRREGULAR.has(token)) forms.add(IRREGULAR.get(token));
    if (token.endsWith('ies') && token.length > 4) forms.add(token.slice(0, -3) + 'y');
    if (token.endsWith('ied') && token.length > 4) forms.add(token.slice(0, -3) + 'y');
    if (token.endsWith('ves') && token.length > 4) {
      forms.add(token.slice(0, -3) + 'f');
      forms.add(token.slice(0, -3) + 'fe');
    }
    if (token.endsWith('es') && token.length > 4) forms.add(token.slice(0, -2));
    if (token.endsWith('s') && token.length > 3) forms.add(token.slice(0, -1));
    if (token.endsWith('ed') && token.length > 4) {
      forms.add(token.slice(0, -2));
      forms.add(token.slice(0, -1));
    }
    if (token.endsWith('ing') && token.length > 5) {
      forms.add(token.slice(0, -3));
      forms.add(token.slice(0, -3) + 'e');
    }
  }
  return forms;
};

const usesWord = (sentence, word) => {
  const wanted = lemmas(word);
  const present = lemmas(sentence);
  for (const form of wanted) if (present.has(form)) return true;
  return norm(sentence).includes(norm(word).replace(/[- ]/g, ''));
};

const add = (issues, key, value) => {
  if (!issues[key]) issues[key] = [];
  issues[key].push(value);
};

const words = [];
for (const level of levels) {
  const file = path.join(vocabDir, `${level}.json`);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  words.push(...data.words);
}

const issues = {};
for (const w of words) {
  const word = w.word;
  const pos = w.partOfSpeech ?? '';
  const meaning = w.meanings?.[0] ?? {};
  const en = meaning.en ?? '';
  const tr = meaning.tr ?? '';
  const examples = w.examples ?? [];
  const collocations = w.collocations ?? [];
  const grammar = w.grammar ?? {};
  const phonetic = w.phonetic ?? '';

  if (META_DEF.test(en)) add(issues, 'definition_meta', [w.id, word, en.slice(0, 120)]);
  if (RELATED_DEF.test(en)) add(issues, 'definition_related', [w.id, word, en.slice(0, 120)]);
  if (en.length < 5) add(issues, 'definition_too_short', [w.id, word, en]);
  if (BAD_TR.test(tr)) add(issues, 'meaning_bad_turkish', [w.id, word, tr.slice(0, 120)]);
  if (norm(tr).length < 2) add(issues, 'meaning_too_short', [w.id, word, tr]);

  if (examples.some((ex) => TEMPLATE_EN.test(ex.en ?? ''))) {
    add(issues, 'example_template_en', [w.id, word, examples.find((ex) => TEMPLATE_EN.test(ex.en ?? '')).en.slice(0, 120)]);
  }
  if (examples.some((ex) => TEMPLATE_TR.test(ex.tr ?? ''))) {
    add(issues, 'example_template_tr', [w.id, word, examples.find((ex) => TEMPLATE_TR.test(ex.tr ?? '')).tr.slice(0, 120)]);
  }
  if (examples.some((ex) => !usesWord(ex.en ?? '', word))) {
    add(issues, 'example_missing_word', [w.id, word, examples.find((ex) => !norm(ex.en ?? '').includes(norm(word))).en.slice(0, 100)]);
  }

  const junk = collocations.find((c) => JUNK_COLL.test(c) || TEMPLATE_EN.test(c));
  if (junk) add(issues, 'collocation_junk', [w.id, word, junk]);

  const nonNoun = ['adjective', 'adverb', 'preposition', 'conjunction', 'determiner', 'pronoun', 'phrasal'];
  if (nonNoun.includes(pos) && grammar.noun) {
    add(issues, 'grammar_wrong_pos', [w.id, word, pos, Object.keys(grammar.noun)]);
  }
  if (pos === 'noun' && META_DEF.test(en) && grammar.verb && !grammar.noun) {
    add(issues, 'grammar_wrong_pos', [w.id, word, pos, Object.keys(grammar.verb)]);
  }
  const gv = grammar.verb ?? {};
  const modalForms = MODAL_FORMS.get(norm(word));
  if (modalForms && Object.keys(gv).length) {
    const actual = [gv.base, gv.thirdPerson, gv.pastSimple, gv.pastParticiple, gv.gerund];
    if (actual.some((value, i) => norm(value) !== norm(modalForms[i]))) {
      add(issues, 'grammar_modal', [w.id, word, gv]);
    }
  }

  const ipaBody = phonetic.startsWith('/') && phonetic.endsWith('/') ? phonetic.slice(1, -1) : '';
  if (phonetic.includes('*')) add(issues, 'ipa_star', [w.id, word, phonetic]);
  if (ipaBody && norm(ipaBody) === norm(word)) add(issues, 'ipa_echo', [w.id, word, phonetic]);
  if (!/^\/[^/]+\/$/.test(phonetic)) add(issues, 'ipa_format', [w.id, word, phonetic]);
}

const byWord = new Map();
for (const w of words) {
  const key = norm(w.word);
  if (!byWord.has(key)) byWord.set(key, []);
  byWord.get(key).push([w.id, w.level, w.partOfSpeech]);
}
for (const [word, rows] of byWord) {
  if (rows.length > 1) {
    add(issues, 'duplicate_word', [word, rows.slice(0, 8), [...new Set(rows.map((r) => r[1]))]]);
  }
  if (new Set(rows.map((r) => r[2])).size > 1) {
    add(issues, 'duplicate_word_pos', [word, rows.slice(0, 8)]);
  }
}

const summary = Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v.length]).sort((a, b) => b[1] - a[1]));
const samples = Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v.slice(0, 25)]));
const sourceSummary = {};
for (const w of words) {
  const prefix = String(w.id ?? '').replace(/-\d+$/, '');
  sourceSummary[prefix] = (sourceSummary[prefix] ?? 0) + 1;
}
const report = {
  totalEntries: words.length,
  sourceSummary: Object.fromEntries(Object.entries(sourceSummary).sort((a, b) => b[1] - a[1])),
  summary,
  samples,
  duplicates: issues.duplicate_word ?? [],
};
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');

console.log(`entries ${words.length}`);
for (const [key, count] of Object.entries(summary)) console.log(`${key}: ${count}`);
console.log(`wrote ${outPath}`);
