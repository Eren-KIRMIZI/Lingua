import type { VocabularyWord } from './types';
import { foldEnglishSearch } from './types';

/** Surface form -> word id. Built once from the vocabulary dataset. */
export type LookupIndex = Map<string, string>;

const IRREGULAR: Record<string, string> = {
  went: 'go', gone: 'go', goes: 'go', going: 'go',
  came: 'come', saw: 'see', seen: 'see', ate: 'eat', eaten: 'eat',
  wrote: 'write', written: 'write', took: 'take', taken: 'take',
  made: 'make', ran: 'run', swam: 'swim', flew: 'fly',
  bought: 'buy', brought: 'bring', caught: 'catch', taught: 'teach',
  thought: 'think', said: 'say', told: 'tell', felt: 'feel',
  found: 'find', gave: 'give', given: 'give', got: 'get', gotten: 'get',
  had: 'have', has: 'have', was: 'be', were: 'be', is: 'be', are: 'be', am: 'be', been: 'be', being: 'be',
  did: 'do', does: 'do', done: 'do',
  children: 'child', men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth', mice: 'mouse', people: 'person',
  better: 'good', best: 'good', worse: 'bad', worst: 'bad', more: 'much', most: 'much', less: 'little', least: 'little',
  its: 'it', theirs: 'they', ours: 'we', yours: 'you', himself: 'him', herself: 'her', themselves: 'them',
};

function add(index: LookupIndex, form: string | undefined, id: string) {
  if (!form) return;
  const key = foldEnglishSearch(form);
  if (key && !index.has(key)) index.set(key, id);
}

/**
 * Includes headwords and every inflected form declared in the dataset standard
 * (verb paradigms, noun plurals, adjective degrees, related words).
 */
export function buildLookupIndex(words: VocabularyWord[]): LookupIndex {
  const index: LookupIndex = new Map();
  for (const w of words) {
    add(index, w.word, w.id);
    const g = w.grammar;
    if (g?.verb) {
      add(index, g.verb.base, w.id);
      add(index, g.verb.thirdPerson, w.id);
      add(index, g.verb.pastSimple, w.id);
      add(index, g.verb.pastParticiple, w.id);
      add(index, g.verb.gerund, w.id);
    }
    add(index, g?.noun?.plural, w.id);
    add(index, g?.adjective?.comparative, w.id);
    add(index, g?.adjective?.superlative, w.id);
    for (const rel of w.relatedWords ?? []) {
      if (foldEnglishSearch(rel) === foldEnglishSearch(w.word)) add(index, rel, w.id);
    }
    for (const col of w.collocations ?? []) {
      // Keep the headword reachable through common collocations, but never
      // bind a whole phrase to a single id (the phrase itself is a token).
      if (col.split(' ').length === 2 && col.toLowerCase().includes(w.word.toLowerCase())) add(index, col, w.id);
    }
  }
  return index;
}

function hasDoubledFinalConsonant(stem: string): boolean {
  if (stem.length < 2) return false;
  const last = stem.slice(-1);
  return last === stem.slice(-2, -1) && /[^aeiou]/.test(last);
}

function naiveLemmas(token: string): string[] {
  const out: string[] = [];
  if (token.length > 4 && token.endsWith('ies')) out.push(`${token.slice(0, -3)}y`);
  if (token.length > 3 && token.endsWith('es')) out.push(token.slice(0, -2), token.slice(0, -1));
  if (token.length > 2 && token.endsWith('s')) out.push(token.slice(0, -1));
  if (token.length > 4 && token.endsWith('ing')) {
    const stem = token.slice(0, -3);
    out.push(stem, `${stem}e`);
    if (hasDoubledFinalConsonant(stem)) out.push(stem.slice(0, -1));
  }
  if (token.length > 4 && token.endsWith('ed')) {
    const stem = token.slice(0, -2);
    out.push(stem, `${stem}e`);
    if (hasDoubledFinalConsonant(stem)) out.push(stem.slice(0, -1));
  }
  if (token.length > 5 && token.endsWith('ly')) out.push(token.slice(0, -2));
  return out;
}

/** Resolves an inflected surface form to a word id, or null. */
export function lookupToken(index: LookupIndex, raw: string): string | null {
  const token = foldEnglishSearch(raw).replace(/[’']s$/, '');
  if (!token || !/^[a-z]+$/.test(token)) return null;
  if (index.has(token)) return index.get(token) ?? null;
  const irregular = IRREGULAR[token];
  if (irregular && index.has(irregular)) return index.get(irregular) ?? null;
  for (const lemma of naiveLemmas(token)) {
    if (index.has(lemma)) return index.get(lemma) ?? null;
    if (IRREGULAR[lemma] && index.has(IRREGULAR[lemma])) return index.get(IRREGULAR[lemma]) ?? null;
  }
  return null;
}

export interface TextToken {
  id: number;
  value: string;
  word: boolean;
}

/** Splits text into words and non-words while preserving every character. */
export function tokenizeText(text: string): TextToken[] {
  const matches = text.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*|\s+|[^\sA-Za-z]+/g) ?? [];
  return matches.map((value, id) => ({ id, value, word: /^[A-Za-z]/.test(value) }));
}
