const ERROR_LOG_KEY = 'lingua-local-error-log';
const MAX_ENTRIES = 20;

export interface LocalErrorEntry {
  kind: 'render' | 'error' | 'unhandledrejection';
  message: string;
  at: number;
  appVersion?: string;
}

/** Local-only diagnostics. Nothing is sent to a server without opt-in. */
export function logRuntimeError(kind: LocalErrorEntry['kind'], message: string, appVersion?: string): void {
  try {
    const raw = localStorage.getItem(ERROR_LOG_KEY);
    const previous = raw ? JSON.parse(raw) as LocalErrorEntry[] : [];
    const next = [{ kind, message: message.slice(0, 500), at: Date.now(), appVersion }, ...previous]
      .slice(0, MAX_ENTRIES);
    localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(next));
  } catch {
    // Diagnostic logging must never worsen a crash.
  }
}

export function readRuntimeErrorLog(): LocalErrorEntry[] {
  try {
    const raw = localStorage.getItem(ERROR_LOG_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as LocalErrorEntry[] : [];
  } catch {
    return [];
  }
}

/** Installs opt-out-free, local-only handlers for errors that escape React. */
export function installGlobalErrorLogging(appVersion?: string): void {
  window.addEventListener('error', (event) => {
    logRuntimeError('error', event.message || String(event.error ?? ''), appVersion);
  });
  window.addEventListener('unhandledrejection', (event) => {
    logRuntimeError('unhandledrejection', String(event.reason ?? ''), appVersion);
  });
}
