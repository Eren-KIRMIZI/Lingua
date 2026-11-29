import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeferredPersistStorage, flushDeferredPersist } from '../src/core/deferredPersistStorage';

function memoryStorage() {
  const data = new Map<string, string>();
  let writes = 0;
  let removes = 0;
  return {
    data,
    get writes() { return writes; },
    get removes() { return removes; },
    getItem: async (name: string): Promise<string | null> => data.get(name) ?? null,
    setItem: async (name: string, value: string): Promise<void> => { writes += 1; data.set(name, value); },
    removeItem: async (name: string): Promise<void> => { removes += 1; data.delete(name); },
  };
}

const payload = (n: number) => ({ state: { n }, version: 1 });

test('rapid setItem calls collapse into one deferred write', async () => {
  const mem = memoryStorage();
  const s = createDeferredPersistStorage<{ n: number }>(mem, { delayMs: 25 });
  try {
    for (let i = 0; i < 6; i += 1) s.setItem('k', payload(i));
    assert.equal(mem.writes, 0, 'serialization must not happen inside setItem');
    await s.flush();
    assert.equal(mem.writes, 1);
    assert.deepEqual(JSON.parse(mem.data.get('k')!), payload(5));
  } finally {
    s.dispose();
  }
});

test('flush writes the newest state and getItem reads the same format', async () => {
  const mem = memoryStorage();
  const s = createDeferredPersistStorage<{ n: number }>(mem, { delayMs: 25 });
  try {
    s.setItem('k', payload(1));
    s.setItem('k', payload(2));
    // getItem must flush the queue first, otherwise rehydration would read
    // stale data from a previous session.
    assert.deepEqual(await s.getItem('k'), payload(2));
    assert.equal(mem.writes, 1);
  } finally {
    s.dispose();
  }
});

test('removeItem cancels a queued write so deleted data cannot return', async () => {
  const mem = memoryStorage();
  const s = createDeferredPersistStorage<{ n: number }>(mem, { delayMs: 25 });
  try {
    s.setItem('k', payload(9));
    await s.removeItem('k');
    await s.flush();
    assert.equal(mem.writes, 0, 'the queued write must be dropped');
    assert.equal(mem.removes, 1);
    assert.equal(mem.data.has('k'), false);
  } finally {
    s.dispose();
  }
});

test('the coalescing timer persists state without an explicit flush', async () => {
  const mem = memoryStorage();
  const s = createDeferredPersistStorage<{ n: number }>(mem, { delayMs: 5 });
  try {
    s.setItem('k', payload(7));
    await new Promise((resolve) => setTimeout(resolve, 60));
    assert.equal(mem.writes, 1);
    assert.deepEqual(JSON.parse(mem.data.get('k')!), payload(7));
  } finally {
    s.dispose();
  }
});

test('flushDeferredPersist drains every live store', async () => {
  const memA = memoryStorage();
  const memB = memoryStorage();
  const a = createDeferredPersistStorage<{ n: number }>(memA, { delayMs: 25 });
  const b = createDeferredPersistStorage<{ n: number }>(memB, { delayMs: 25 });
  try {
    a.setItem('k', payload(1));
    b.setItem('k', payload(2));
    await flushDeferredPersist();
    assert.equal(memA.writes, 1);
    assert.equal(memB.writes, 1);
  } finally {
    a.dispose();
    b.dispose();
  }
});
