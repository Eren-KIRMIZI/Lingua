export interface ClientEnv {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

const trim = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

// Vite injects `import.meta.env`; the Node-based regression runner imports
// the same modules without it, so keep the direct references (for Vite's
// static replacement) behind a runtime guard.
const hasViteEnv = typeof import.meta.env !== 'undefined';

export const clientEnv: ClientEnv = {
  supabaseUrl: trim(hasViteEnv ? import.meta.env.VITE_SUPABASE_URL : ''),
  supabaseAnonKey: trim(hasViteEnv ? import.meta.env.VITE_SUPABASE_ANON_KEY : ''),
};

export function isSupabaseConfigured(): boolean {
  return clientEnv.supabaseUrl.length > 0 && clientEnv.supabaseAnonKey.length > 0;
}
