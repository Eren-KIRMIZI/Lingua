/**
 * Generation-time mirror of src/core/wordLookup.ts.
 *
 * Keep this in sync with the runtime lookup: the dataset validator and the
 * content reference tests use these helpers so a reading focus word is
 * checked against exactly the forms the app can resolve at runtime.
 */

export function foldEnglish(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en-US')
    .trim();
}

export const IRREGULAR_FORMS = {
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

function hasDoubledFinalConsonant(stem) {
  if (stem.length < 2) return false;
  const last = stem.slice(-1);
  return last === stem.slice(-2, -1) && /[^aeiou]/.test(last);
}

export function naiveLemmas(token) {
  const out = [];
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

/** Collects every surface form the runtime index would contain for one word. */
export function surfaceFormsFor(word) {
  const forms = new Set();
  const add = (value) => {
    const key = foldEnglish(value);
    if (key) forms.add(key);
  };
  add(word.word);
  const g = word.grammar ?? {};
  for (const form of [
    g.verb?.base, g.verb?.thirdPerson, g.verb?.pastSimple, g.verb?.pastParticiple, g.verb?.gerund,
    g.noun?.plural, g.adjective?.comparative, g.adjective?.superlative,
  ]) add(form);
  for (const rel of word.relatedWords ?? []) {
    if (foldEnglish(rel) === foldEnglish(word.word)) add(rel);
  }
  return forms;
}

/** Resolves a token through direct, irregular and naive lemma fallbacks. */
export function resolveSurfaceForm(raw, forms) {
  const token = foldEnglish(raw).replace(/[’']s$/, '');
  if (!token || !/^[a-z]+$/.test(token)) return false;
  if (forms.has(token)) return true;
  const irregular = IRREGULAR_FORMS[token];
  if (irregular && forms.has(irregular)) return true;
  for (const lemma of naiveLemmas(token)) {
    if (forms.has(lemma)) return true;
    const mapped = IRREGULAR_FORMS[lemma];
    if (mapped && forms.has(mapped)) return true;
  }
  return false;
}
