import test from 'node:test';
import assert from 'node:assert/strict';
import { savePendingBackup } from '../src/core/cloudSync';
import type { BackupFile } from '../src/core/backup';

const backup: BackupFile = {
  app: 'lingua', version: 3, exportedAt: 1,
  words: [], collections: [], reviewLogs: [], sessions: [], settings: {} as BackupFile['settings'],
};

function withStorage(storage: Storage) {
  const previous = (globalThis as any).localStorage;
  (globalThis as any).localStorage = storage;
  return () => {
    if (previous === undefined) delete (globalThis as any).localStorage;
    else (globalThis as any).localStorage = previous;
  };
}

test('a successful queue write is reported as saved', () => {
  const data = new Map<string, string>();
  const restore = withStorage({
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() { return data.size; },
  } as Storage);
  try {
    assert.equal(savePendingBackup(backup), true);
    assert.ok(data.has('lingua-pending-cloud-backup'));
  } finally {
    restore();
  }
});

test('a quota error is reported instead of being swallowed', () => {
  const restore = withStorage({
    getItem: () => null,
    setItem: () => { throw new DOMException('QuotaExceededError', 'QuotaExceededError'); },
    removeItem: () => {},
    clear: () => {},
    key: () => null,
    length: 0,
  } as Storage);
  try {
    assert.equal(savePendingBackup(backup), false, 'callers must know the queue write failed');
  } finally {
    restore();
  }
});
