import { describe, it, expect } from 'vitest';
import { presentationsByYear } from '../src/lib/talks';
import { computeStats } from '../src/data/stats';
import { talks, publications, committees } from '../src/data';
import type { Talk } from '../src/data/types';

const tk = (title: string, year: number, kind: Talk['kind']): Talk => ({ title, event: 'e', city: 'c', year, kind });

describe('presentationsByYear', () => {
  it('groups by year desc, excludes keynote/course, keeps order stable', () => {
    const r = presentationsByYear([tk('a', 2020, 'oral'), tk('b', 2022, 'poster'), tk('k', 2022, 'keynote'), tk('c', 2020, 'poster'), tk('d', 2022, 'oral'), tk('x', 2021, 'course')]);
    expect(r.map((g) => g.year)).toEqual([2022, 2020]);
    expect(r[0].items.map((i) => i.title)).toEqual(['b', 'd']);
    expect(r[1].items.map((i) => i.title)).toEqual(['a', 'c']);
  });
  it('matches the home stat', () => {
    const n = presentationsByYear(talks).reduce((s, g) => s + g.items.length, 0);
    expect(n).toBe(computeStats({ publications, talks, committees }).presentations);
  });
});
