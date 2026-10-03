import pt from './pt.json';
import en from './en.json';
import es from './es.json';

export type Locale = 'pt' | 'en' | 'es';
export const LOCALES: readonly Locale[] = ['pt', 'en', 'es'];
export const DEFAULT_LOCALE: Locale = 'pt';

// Route names are identical in all locales (/en/livro/, /es/livro/); only the prefix changes.
type Dict = { [k: string]: string | Dict };
export type Dicts = Record<Locale, Dict>;
const dicts: Dicts = { pt, en, es };

function lookup(dict: Dict | undefined, key: string): string | undefined {
  let cur: string | Dict | undefined = dict;
  for (const part of key.split('.')) {
    if (cur === undefined || typeof cur === 'string') return undefined;
    cur = cur[part];
  }
  return typeof cur === 'string' ? cur : undefined;
}

export function translate(d: Dicts, locale: Locale, key: string): string {
  return lookup(d[locale], key) ?? lookup(d[DEFAULT_LOCALE], key) ?? key;
}

export function t(locale: Locale, key: string): string {
  return translate(dicts, locale, key);
}

export function localePath(locale: Locale, path: string): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length && (LOCALES as readonly string[]).includes(parts[0])) parts.shift();
  return localePath(to, parts.join('/'));
}

export function detectLocale(languages: readonly string[]): Locale {
  for (const lang of languages) {
    const base = lang.toLowerCase().split('-')[0];
    if ((LOCALES as readonly string[]).includes(base)) return base as Locale;
  }
  return DEFAULT_LOCALE;
}
