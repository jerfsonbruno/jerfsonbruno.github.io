import { describe, it, expect } from 'vitest';
import { computeStats } from '../src/data/stats';
import type { Pub, Talk, Committee } from '../src/data/types';

const pub = (type: Pub['type']): Pub => ({ type, year: 2023, authors: ['A'], title: 't', venue: 'v' });
const talk = (kind: Talk['kind']): Talk => ({ title: 't', event: 'e', city: 'c', year: 2023, kind });

describe('computeStats', () => {
  it('counts articles (article + accepted), oral/poster talks and committees', () => {
    const r = computeStats({
      publications: [pub('article'), pub('accepted'), pub('chapter'), pub('abstract')],
      talks: [talk('oral'), talk('poster'), talk('keynote'), talk('course')],
      committees: [{ course: 'c', institution: 'i', year: 2024, title: 't' }],
    });
    expect(r).toEqual({ articles: 2, presentations: 2, committees: 1 });
  });
  it('returns zeros for empty data', () => {
    expect(computeStats({ publications: [], talks: [], committees: [] })).toEqual({ articles: 0, presentations: 0, committees: 0 });
  });
});
