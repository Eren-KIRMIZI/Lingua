import test from 'node:test';
import assert from 'node:assert/strict';
import { tr } from '../src/localization/tr';
import { en } from '../src/localization/en';

function leafKeys(value: unknown, prefix = ''): string[] {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
      leafKeys(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

function leafValues(value: unknown): string[] {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.values(value as Record<string, unknown>).flatMap(leafValues);
  }
  return Array.isArray(value) ? value.map(String) : [String(value)];
}

const trKeys = leafKeys(tr).sort();
const enKeys = leafKeys(en).sort();

test('Turkish and English UI dictionaries have identical leaf keys', () => {
  assert.deepEqual(enKeys, trKeys, 'TR/EN key sets must stay in sync');
  assert.ok(trKeys.length > 0);
});

test('every UI dictionary leaf is a non-empty string', () => {
  for (const [lang, values] of [['tr', leafValues(tr)], ['en', leafValues(en)]] as const) {
    for (const value of values) {
      assert.ok(value.trim().length > 0, `${lang} dictionary contains a blank value`);
    }
  }
});
