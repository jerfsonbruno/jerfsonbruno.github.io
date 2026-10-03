import { describe, it, expect } from 'vitest';
import { groupByYear } from '../src/lib/pubs';
import type { Pub } from '../src/data/types';

const p = (type: Pub['type'], year: number, title: string): Pub => ({ type, year, title, authors: [], venue: 'V' });
const data = [p('abstract', 2023, 'a'), p('article', 2023, 'b'), p('accepted', 2026, 'c'), p('article', 2019, 'd'), p('article', 2023, 'e')];

describe('groupByYear', () => {
  it('sorts years newest first and items by type order', () => {
    const g = groupByYear(data);
    expect(g.map((x) => x.year)).toEqual([2026, 2023, 2019]);
    expect(g[1].items.map((i) => i.title)).toEqual(['b', 'e', 'a']);
  });
  it('filters by type and limits the item count', () => {
    const g = groupByYear(data, { types: ['article', 'accepted'], limit: 2 });
    expect(g.map((x) => x.year)).toEqual([2026, 2023]);
    expect(g.flatMap((x) => x.items).map((i) => i.title)).toEqual(['c', 'b']);
  });
  it('returns [] for empty input', () => { expect(groupByYear([])).toEqual([]); });
});
