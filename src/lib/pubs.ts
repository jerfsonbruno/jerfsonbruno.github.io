import type { Pub } from '../data/types';

export const TYPE_ORDER: Pub['type'][] = ['article', 'accepted', 'chapter', 'full-paper', 'abstract', 'ip'];

export interface PubGroup { year: number; items: Pub[] }

/** Groups publications by year (newest first); within a year, items follow TYPE_ORDER. */
export function groupByYear(pubs: Pub[], opts: { types?: Pub['type'][]; limit?: number } = {}): PubGroup[] {
  const { types, limit } = opts;
  let list = types ? pubs.filter((p) => types.includes(p.type)) : [...pubs];
  const years = [...new Set(list.map((p) => p.year))].sort((a, b) => b - a);
  const ordered = years.flatMap((year) =>
    TYPE_ORDER.flatMap((type) => list.filter((p) => p.year === year && p.type === type)),
  );
  list = limit === undefined ? ordered : ordered.slice(0, limit);
  const kept = [...new Set(list.map((p) => p.year))];
  return kept.map((year) => ({ year, items: list.filter((p) => p.year === year) }));
}
