export interface ClientEnv {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

const trim = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

export const clientEnv: ClientEnv = {
  supabaseUrl: trim(import.meta.env.VITE_SUPABASE_URL),
  supabaseAnonKey: trim(import.meta.env.VITE_SUPABASE_ANON_KEY),
};

export function isSupabaseConfigured(): boolean {
  return clientEnv.supabaseUrl.length > 0 && clientEnv.supabaseAnonKey.length > 0;
}
