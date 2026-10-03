import { describe, it, expect } from 'vitest';
import { groupByYear, compareWithinYear } from '../src/lib/pubs';
import type { Pub } from '../src/data/types';
import { publications } from '../src/data';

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

const d = (title: string, date?: string, type: Pub['type'] = 'article', year = 2026): Pub => ({ ...p(type, year, title), ...(date ? { date } : {}) });
const order = (items: Pub[]) => groupByYear(items)[0].items.map((i) => i.title);

describe('within-year ordering', () => {
  it('puts accepted before published in the same year', () => {
    expect(order([d('pub', '2026-12-01'), d('acc', undefined, 'accepted')])).toEqual(['acc', 'pub']);
  });
  it('orders dated articles by date desc, incl. partial dates', () => {
    expect(order([d('a', '2026-03'), d('b', '2026-03-15')])).toEqual(['b', 'a']);
    expect(order([d('a', '2026'), d('b', '2026-05')])).toEqual(['b', 'a']);
    expect(order([d('a', '2026-01-01'), d('b', '2026-09-14')])).toEqual(['b', 'a']);
  });
  it('puts dated before undated and keeps undated stable', () => {
    expect(order([d('u1'), d('x', '2026-02'), d('u2'), d('u3')])).toEqual(['x', 'u1', 'u2', 'u3']);
  });
  it('keeps years descending and non-articles after articles', () => {
    const g = groupByYear([d('ch', '2026-12', 'chapter'), d('ar', '2026-01'), d('old', '2020-01', 'article', 2020)]);
    expect(g.map((x) => x.year)).toEqual([2026, 2020]);
    expect(g[0].items.map((i) => i.title)).toEqual(['ar', 'ch']);
  });
  it('compareWithinYear is exported and sign-correct', () => {
    expect(compareWithinYear(d('a', '2026-05'), d('b', '2026-01'))).toBeLessThan(0);
  });
  it('real data: JCGS first in 2026', () => {
    expect(groupByYear(publications)[0].items[0].doi).toBe('10.1080/10618600.2026.2734222');
  });
});
