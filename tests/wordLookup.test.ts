import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLookupIndex, lookupToken, tokenizeText } from '../src/core/wordLookup';

// Minimal dataset-shaped fixtures; only fields used by the lookup matter.
const word = (id: string, headword: string, partOfSpeech = 'noun', grammar: Record<string, unknown> = {}) =>
  ({ id, word: headword, partOfSpeech, grammar }) as any;

const index = buildLookupIndex([
  word('run', 'run', 'verb', {
    verb: { base: 'run', thirdPerson: 'runs', pastSimple: 'ran', pastParticiple: 'run', gerund: 'running' },
  }),
  word('stop', 'stop', 'verb', {
    verb: { base: 'stop', thirdPerson: 'stops', pastSimple: 'stopped', pastParticiple: 'stopped', gerund: 'stopping' },
  }),
  word('child', 'child', 'noun', { noun: { plural: 'children', countable: true } }),
  word('light-n', 'light', 'noun', { noun: { plural: 'lights', countable: true } }),
  word('light-v', 'light', 'verb', {
    verb: { base: 'light', thirdPerson: 'lights', pastSimple: 'lit', pastParticiple: 'lit', gerund: 'lighting' },
  }),
  word('emma', 'Emma'),
]);

test('running → run resolves through the declared gerund form', () => {
  assert.equal(lookupToken(index, 'running'), 'run');
  assert.equal(lookupToken(index, 'RUNNING'), 'run');
});

test('stopped → stop works through both the paradigm and doubled-consonant fallback', () => {
  assert.equal(lookupToken(index, 'stopped'), 'stop');
  assert.equal(lookupToken(index, 'stopping'), 'stop');
});

test('children → child uses the irregular lemma map', () => {
  assert.equal(lookupToken(index, 'children'), 'child');
});

test('same spelling with different parts of speech keeps both headwords and POS-specific inflections', () => {
  assert.equal(index.get('light'), 'light-n');
  assert.equal(index.get('lights'), 'light-n'); // first-write wins for the shared surface form
  assert.equal(index.get('lit'), 'light-v'); // verb-only paradigm still resolves
  assert.notEqual(index.get('light'), index.get('lit'));
});

test('tap-to-translate tokenization preserves punctuation and resolves each word', () => {
  const text = 'While the children were running, Emma stopped.';
  const tokens = tokenizeText(text);
  assert.equal(tokens.map((t) => t.value).join(''), text);
  const resolved = tokens.filter((t) => t.word).map((t) => lookupToken(index, t.value));
  assert.ok(resolved.includes('child'));
  assert.ok(resolved.includes('run'));
  assert.ok(resolved.includes('stop'));
  assert.ok(resolved.includes('emma'));
  assert.ok(tokens.some((t) => !t.word && t.value === ','));
});

test('possessive form strips the trailing apostrophe-s before lookup', () => {
  assert.equal(lookupToken(index, 'Emma’s'), 'emma');
  assert.equal(lookupToken(index, "Emma's"), 'emma');
});
