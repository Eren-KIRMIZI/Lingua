import test from 'node:test';
import assert from 'node:assert/strict';
import { useStore, defaultFarmState, defaultSettings } from '../src/core/store';
import { useToasts } from '../src/shared/toastStore';
import { corePackId, ensureBuiltInPackLoaded, getLastPackError } from '../src/core/builtInPack';

const INDEX = { id: 'lingua-en-core', version: 99, levels: ['a1', 'a2'], collections: [] };
const rawWord = (id: string, word: string) => ({
  id,
  word,
  level: 'A1',
  partOfSpeech: 'noun',
  phonetic: '/wɜːd/',
  meanings: [{ id: 'm1', senseType: 'primary', tr: 'kelime', en: 'word', register: 'daily', context: null }],
  grammar: { noun: { plural: `${word}s`, countable: true } },
  usageNotes: { turkishTrap: null, falseFriend: null, registerNote: null },
  tags: ['test'],
});

type FetchStub = (input: string | URL | Request) => Promise<any>;

function stubFetch(missingLevel?: string) {
  const fn: FetchStub = async (input) => {
    const url = String(input);
    if (url.endsWith('/datasets/vocab/index.json')) {
      return { ok: true, status: 200, json: async () => INDEX };
    }
    const level = url.split('/').pop();
    if (level === `${missingLevel}.json`) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ level: level?.toUpperCase(), words: [rawWord(`w-${level}`, `word-${level}`)] }) };
  };
  globalThis.fetch = fn as typeof fetch;
}

function reset() {
  useStore.setState({
    words: [],
    collections: [],
    installedPacks: [],
    settings: { ...defaultSettings, uiLang: 'tr', onboarded: true },
    farm: { ...defaultFarmState, items: [...defaultFarmState.items] },
  });
  useToasts.setState({ toasts: [] });
}

test('pack id always comes from the dataset index', () => {
  assert.equal(corePackId('lingua-en-core', 23), 'lingua-en-core-v23');
  assert.equal(corePackId('lingua-en-core', 24), 'lingua-en-core-v24');
});

test('a complete pack is installed and marked with the index-derived version', async () => {
  reset();
  stubFetch();
  const added = await ensureBuiltInPackLoaded();
  assert.equal(added, 2);
  assert.deepEqual(useStore.getState().installedPacks, ['lingua-en-core-v99']);
  assert.equal(getLastPackError(), null);
});

test('a missing shard is a visible error and never installs a partial pack', async () => {
  reset();
  stubFetch('a2');
  const added = await ensureBuiltInPackLoaded();
  assert.equal(added, 0);
  assert.deepEqual(useStore.getState().installedPacks, []);
  assert.equal(useStore.getState().words.length, 0);
  assert.match(getLastPackError()?.reason ?? '', /a2/);
  const toasts = useToasts.getState().toasts;
  assert.equal(toasts.length, 1);
  assert.equal(toasts[0].kind, 'err');
  assert.ok(toasts[0].actionLabel);
});

test('an unreadable index is reported instead of silently loading zero words', async () => {
  reset();
  globalThis.fetch = (async () => ({ ok: false, status: 500 })) as typeof fetch;
  const added = await ensureBuiltInPackLoaded();
  assert.equal(added, 0);
  assert.match(getLastPackError()?.reason ?? '', /index/);
  assert.equal(useToasts.getState().toasts.length, 1);
});

test('reloads pack words after v2 rehydration when installedPacks is persisted without pack word bodies', async () => {
  reset();
  useStore.setState({ installedPacks: ['lingua-en-core-v99'], words: [] });
  stubFetch();
  const added = await ensureBuiltInPackLoaded();
  assert.equal(added, 2);
  assert.equal(useStore.getState().words.length, 2);
  assert.ok(useStore.getState().words.every((w) => w.sourcePackId === 'lingua-en-core-v99'));
});
