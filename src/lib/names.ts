import raw from '../data/names.yaml';
import type { Locale } from '../i18n';

type Entry = Record<Locale, string>;
const DATA = raw as { names?: Record<string, Entry>; places?: Record<string, Entry> };
const NAMES = DATA.names ?? {};
const PLACES = DATA.places ?? {};
const PLACE_RE = new RegExp(
  `\\b(${Object.keys(PLACES).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${'$'}{}()|[\\]\\\\]/g, '\\\\$&')).join('|')})\\b`,
  'g',
);

/** Exact-match lookup of institution/organization/course names; unmapped input is returned unchanged. */
export function localizeName(name: string, locale: Locale): string {
  if (!Object.prototype.hasOwnProperty.call(NAMES, name)) return name;
  return NAMES[name]?.[locale] ?? name;
}

/** Translates country/city tokens inside a place string; unmapped tokens pass through. */
export function localizePlace(place: string, locale: Locale): string {
  if (locale === 'en' || Object.keys(PLACES).length === 0) return place;
  return place.replace(PLACE_RE, (w) => PLACES[w]?.[locale] ?? w);
}
