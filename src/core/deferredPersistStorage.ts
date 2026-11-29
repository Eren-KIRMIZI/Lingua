import type { PersistStorage, StateStorage, StorageValue } from 'zustand/middleware';
import { reportStorageFailed } from './storageStatus';

/**
 * Zustand persist storage that defers JSON.stringify and the underlying write.
 *
 * The default `createJSONStorage` serializes the *entire* persisted state on
 * every `set()`. With 28k words that is ~240 ms of main-thread work per action.
 * Here the latest state object per key is queued and serialized once per
 * coalescing window; pagehide/visibilitychange flush pending work immediately.
 *
 * The on-disk format is unchanged (`JSON.stringify(StorageValue<S>)`), so
 * existing backups written by `createJSONStorage` remain readable.
 */

export interface DeferredPersistStorage<S> extends PersistStorage<S, void> {
  /** Serialize and write all queued state now. */
  flush: () => Promise<void>;
  /** Cancel queued work and detach this instance from global flush. */
  dispose: () => void;
}

interface Flushable {
  flush: () => Promise<void>;
  dispose: () => void;
}

interface Options {
  /** Coalescing window in milliseconds. Default: 250. */
  delayMs?: number;
}

const instances = new Set<Flushable>();
let listenersAttached = false;

function attachLifecycleListeners(): void {
  if (listenersAttached || typeof window === 'undefined') return;
  const flushAll = () => {
    for (const instance of instances) void instance.flush();
  };
  window.addEventListener('pagehide', flushAll);
  window.addEventListener('beforeunload', flushAll);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushAll();
    });
  }
  listenersAttached = true;
}

export function createDeferredPersistStorage<S>(
  storage: StateStorage,
  options: Options = {},
): DeferredPersistStorage<S> {
  const delayMs = Math.max(0, options.delayMs ?? 250);
  const pending = new Map<string, StorageValue<S>>();
  let timer: ReturnType<typeof setTimeout> | null = null;
  let chain: Promise<void> = Promise.resolve();
  let instance: DeferredPersistStorage<S>;

  const runFlush = (): Promise<void> => {
    if (pending.size === 0) return chain;
    // Snapshot the queue before awaiting: writes arriving mid-flush belong to
    // the next window and must not be lost or written out of order.
    const entries = [...pending.entries()];
    pending.clear();
    chain = chain
      .then(async () => {
        for (const [name, value] of entries) {
          await storage.setItem(name, JSON.stringify(value));
        }
      })
      .catch(() => {
        // idbStorage already reports quota/availability problems; this is a
        // last-resort signal and must never reject into Zustand's set().
        reportStorageFailed('persist-flush');
      });
    return chain;
  };

  const schedule = (): void => {
    if (timer !== null) return;
    // One timer per queue window: a burst of updates cannot starve the write,
    // so maxWait == delayMs even under continuous state changes.
    timer = setTimeout(() => {
      timer = null;
      void runFlush();
    }, delayMs);
  };

  const flush = (): Promise<void> => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    return runFlush();
  };

  instance = {
    getItem: async (name: string): Promise<StorageValue<S> | null> => {
      await flush();
      const raw = await storage.getItem(name);
      if (raw === null || raw === undefined) return null;
      return JSON.parse(raw) as StorageValue<S>;
    },

    setItem: (name: string, value: StorageValue<S>): void => {
      pending.set(name, value);
      schedule();
    },

    removeItem: async (name: string): Promise<void> => {
      // A queued write must never resurrect data after "delete all". Chaining
      // after the in-flight flush also ensures a started write is removed.
      pending.delete(name);
      if (pending.size === 0 && timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      await chain;
      await storage.removeItem(name);
    },

    flush,
    dispose: () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      pending.clear();
      instances.delete(instance);
    },
  };

  instances.add(instance);
  attachLifecycleListeners();
  return instance;
}

/** Flush every deferred store (e.g. from a native app lifecycle event). */
export async function flushDeferredPersist(): Promise<void> {
  await Promise.all([...instances].map((instance) => instance.flush()));
}
