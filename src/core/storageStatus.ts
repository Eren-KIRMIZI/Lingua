export interface StorageStatus {
  ok: boolean;
  lastSavedAt: number | null;
  error?: string;
}

type Listener = (status: StorageStatus) => void;

let status: StorageStatus = { ok: true, lastSavedAt: null };
const listeners = new Set<Listener>();

function publish(next: StorageStatus): void {
  status = next;
  for (const listener of listeners) listener(status);
}

export function getStorageStatus(): StorageStatus {
  return status;
}

export function subscribeStorageStatus(listener: Listener): () => void {
  listeners.add(listener);
  listener(status);
  return () => { listeners.delete(listener); };
}

export function reportStorageSaved(): void {
  if (status.ok && status.lastSavedAt) return;
  publish({ ok: true, lastSavedAt: Date.now() });
}

export function reportStorageFailed(reason: string): void {
  if (!status.ok && status.error === reason) return;
  publish({ ...status, ok: false, error: reason });
}
