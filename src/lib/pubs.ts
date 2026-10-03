import type { Pub } from '../data/types';

export const TYPE_ORDER: Pub['type'][] = ['article', 'accepted', 'chapter', 'full-paper', 'abstract', 'ip'];

export interface PubGroup { year: number; items: Pub[] }

const ARTICLES: Pub['type'][] = ['article', 'accepted'];
const key = (d: string) => (d.length === 4 ? `${d}-00-00` : d.length === 7 ? `${d}-00` : d);

/** Order inside one year: type group, then accepted first, then dated (desc) before undated; otherwise 0 (stable). */
export function compareWithinYear(a: Pub, b: Pub): number {
  const ga = ARTICLES.includes(a.type) ? 0 : 1 + TYPE_ORDER.indexOf(a.type);
  const gb = ARTICLES.includes(b.type) ? 0 : 1 + TYPE_ORDER.indexOf(b.type);
  if (ga !== gb) return ga - gb;
  if (ga !== 0) return 0;
  if ((a.type === 'accepted') !== (b.type === 'accepted')) return a.type === 'accepted' ? -1 : 1;
  if (a.date && b.date) { const ka = key(a.date), kb = key(b.date); return ka < kb ? 1 : ka > kb ? -1 : 0; }
  if (a.date) return -1;
  if (b.date) return 1;
  return 0;
}

/** Groups publications by year (newest first); within a year, items follow TYPE_ORDER. */
export function groupByYear(pubs: Pub[], opts: { types?: Pub['type'][]; limit?: number } = {}): PubGroup[] {
  const { types, limit } = opts;
  let list = types ? pubs.filter((p) => types.includes(p.type)) : [...pubs];
  const years = [...new Set(list.map((p) => p.year))].sort((a, b) => b - a);
  const ordered = years.flatMap((year) => list.filter((p) => p.year === year).sort(compareWithinYear));
  list = limit === undefined ? ordered : ordered.slice(0, limit);
  const kept = [...new Set(list.map((p) => p.year))];
  return kept.map((year) => ({ year, items: list.filter((p) => p.year === year) }));
}
