import { useStore } from '../core/store';
import { tr } from './tr';
import { en } from './en';
import { UiLang } from '../core/types';

const dicts: Record<UiLang, typeof tr> = { tr, en };

function resolve(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), obj);
}

export function translate(lang: UiLang, key: string, vars?: Record<string, string | number>): string {
  const dict = dicts[lang] ?? tr;
  const val = resolve(dict, key) ?? resolve(tr, key);
  if (Array.isArray(val)) return val.join(',');
  if (typeof val !== 'string') return key;
  let out: string = val;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{{${k}}}`, String(v));
  }
  return out;
}

export function useI18n() {
  const lang = useStore((s) => s.settings.uiLang);
  const safeLang: UiLang = lang === 'en' ? 'en' : 'tr';
  return {
    lang: safeLang,
    t: (key: string, vars?: Record<string, string | number>) => translate(safeLang, key, vars),
    weekdays: dicts[safeLang].stats.weekdays,
  };
}

export function useMeaning() {
  const meaningLang = useStore((s) => s.settings.meaningLang);
  return (w: { meanings: { tr: string; en?: string }[] }, index = 0): string => {
    const m = w.meanings[index];
    if (!m) return '';
    return meaningLang === 'en' && m.en ? m.en : m.tr;
  };
}

export function formatLocaleDate(ts: number, lang: UiLang): string {
  const locales: Record<UiLang, string> = { tr: 'tr-TR', en: 'en-US' };
  return new Date(ts).toLocaleDateString(locales[lang] ?? 'tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
}
